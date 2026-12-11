import asyncio, json, glob
import sys,os;sys.path.insert(0,os.path.dirname(__file__))
from _common import *
serve()
from playwright.async_api import async_playwright
PH=sorted(str(x) for x in PHOTOS.glob('*.jpg'))
WW=(52.09080,5.12140)
async def main():
    async with async_playwright() as p:
        b=await launch(p)
        ctx=await b.new_context(viewport={'width':393,'height':852},accept_downloads=True,geolocation={'latitude':52.15610,'longitude':5.38780},permissions=['geolocation'])
        hosts=set(); refused=[]; errs=[]; dialogs=[]
        ctx.on('request',lambda r: hosts.add(r.url.split('/')[2]) if r.url.startswith('http') else None)
        pg=await ctx.new_page()
        pg.on('console',lambda m: refused.append(m.text) if ('Content Security Policy' in m.text or 'Refused' in m.text) else None)
        pg.on('pageerror',lambda e: errs.append(str(e))); pg.on('dialog',lambda d:(dialogs.append(d.message),asyncio.ensure_future(d.dismiss())))
        await pg.goto('http://localhost:8765/'); await wait_text(pg,'#offlineVal','^Ja$')
        print('A. installatie: offline-status Ja, verzoeken aan server:',len(log()))
        check(True,'installatie klaar voor offline gebruik')
        LOG.write_text('')
        # --- normaal gebruik: geen verzoeken meer naar de server ---
        await pg.reload(); await pg.wait_for_timeout(800); await pg.reload(); await pg.wait_for_timeout(800)
        await pg.click('.tabbar [data-tab=inst]')
        for n,v in [('naam','Test Gebruiker'),('merk','Merk'),('type','Model'),('kenteken','xx-123-x'),('sinds','2026-01-01')]:
            await pg.fill(f'#carForm input[name={n}]',v); await pg.dispatch_event(f'#carForm input[name={n}]','change')
        await pg.click('[data-act=addhome]'); await pg.wait_for_timeout(400)
        await pg.fill('#sf input[name=adres]','Voorbeeldstraat 12, 1234 AB Dorp'); await pg.click('[data-loc=adres]'); await pg.wait_for_timeout(600); await pg.click('#sdone'); await pg.wait_for_timeout(500)
        await pg.click('[data-act=addfav]'); await pg.wait_for_timeout(400)
        await pg.fill('#sf input[name=label]','Kantoor'); await pg.fill('#sf input[name=adres]','Werkweg 5, 2345 CD Stad'); await pg.click('#sdone'); await pg.wait_for_timeout(500)
        favs=await pg.evaluate("new Promise(r=>{const q=indexedDB.open('rittenregistratie');q.onsuccess=()=>{const t=q.result.transaction('kv').objectStore('kv').get('favs');t.onsuccess=()=>r(t.result)}})")
        print('B. vaste adressen:',[(f['label'],f['lat'] is not None) for f in favs])
        check([(f['label'],f['lat'] is not None) for f in favs]==[('Thuis',True),('Kantoor',False)],'Thuis met locatie, Kantoor zonder')
        # dag aan foto's
        await pg.click('.tabbar [data-tab=ritten]')
        await pg.set_input_files('#libIn',PH[:4]); await pg.wait_for_selector('#legs .leg',timeout=120000)
        stops=await pg.eval_on_selector_all('input.a[data-stop]',"els=>els.map(e=>e.value)")
        print('C. adressen na foto\'s (alleen lokaal herkend):',stops)
        check(stops[0]=='Voorbeeldstraat 12, 1234 AB Dorp' and all(not x for x in stops[1:3]),'foto bij Thuis herkend, onbekende plekken leeg')
        ins=await pg.query_selector_all('input.a[data-stop]')
        await ins[1].fill('Klantlaan 40, 3456 EF Plaats'); await ins[2].fill('Werkweg 5, 2345 CD Stad')
        await pg.click('#sf button[type=submit]'); await pg.wait_for_timeout(800)
        places=await pg.evaluate("new Promise(r=>{const q=indexedDB.open('rittenregistratie');q.onsuccess=()=>{const t=q.result.transaction('kv').objectStore('kv').get('places');t.onsuccess=()=>r(t.result)}})")
        print('D. geleerde plekken:',[(x['adres'],x['n']) for x in places])
        # geleerde plek herkennen bij een nieuwe foto op die plek
        await ctx.set_geolocation({'latitude':WW[0]+0.0004,'longitude':WW[1]})
        await pg.set_input_files('#camIn',PH[1]); await wait_text(pg,'#readState','herkend|zeker|Geen'); await pg.wait_for_timeout(600)
        print('E. herkenning geleerde plek:',await pg.input_value('#locIn'),'|',await pg.inner_text('#locNote'))
        check(await pg.input_value('#locIn')=='Klantlaan 40, 3456 EF Plaats','geleerde plek herkend bij een nieuwe foto (GPS uit de foto)')
        await pg.click('#sclose'); await pg.wait_for_timeout(500)
        # onbekende plek
        # De app accepteert een locatie tot 60 s oud (maximumAge), dus de vorige positie zou terugkomen.
        # Daarom een tweede pagina met een eigen locatie, maar met dezelfde opslag (vaste adressen en geleerde plekken).
        await ctx.set_geolocation({'latitude':53.2,'longitude':6.56}); pg2=await ctx.new_page(); await pg2.goto(URL); await pg2.wait_for_timeout(700)
        await pg2.evaluate("navigator.geolocation.getCurrentPosition(()=>{},()=>{},{maximumAge:0})")
        await pg2.click('[data-act=start]'); await pg2.wait_for_timeout(400); await pg2.fill('#sf input[name=van]','x'); await pg2.click('[data-loc=van]')
        await wait_text(pg2,'#tmsg','Nieuwe plek|Geen toegang',15)
        print('F. onbekende plek, veld leeg:',repr(await pg2.input_value('#sf input[name=van]')),'|',await pg2.inner_text('#tmsg'))
        check(await pg2.input_value('#sf input[name=van]')=='','onbekende plek: veld leeg, niets opgezocht')
        await pg2.close()
        # export met formule-adres
        await pg.evaluate("""new Promise(r=>{const q=indexedDB.open('rittenregistratie');q.onsuccess=()=>{const t=q.result.transaction('rides','readwrite');t.objectStore('rides').put({id:'evil',datum:'2026-12-10',karakter:'zakelijk',begin:18806,eind:18810,van:'=HYPERLINK("http://x")',naar:'+31 test'});t.oncomplete=()=>r(1)}})""")
        await pg.reload(); await pg.wait_for_timeout(600); await pg.click('.tabbar [data-tab=overzicht]')
        async with pg.expect_download() as d: await pg.click('#ov [data-act=export]')
        csv=open(await (await d.value).path(),encoding='utf-8-sig').read()
        line=[l for l in csv.splitlines() if 'HYPERLINK' in l][0]
        print('G. export formule-cel:',line)
        check('"\'=HYPERLINK' in line and "'+31" in line,'export neutraliseert formules')
        await pg.click('.alert button:not(.p)') if await pg.query_selector('.alert') else None
        server_during_use=log()
        print('H. verzoeken aan server tijdens normaal gebruik:',server_during_use or 'geen')
        check(all(x.startswith('GET /sw.js') for x in server_during_use),'tijdens gebruik alleen de updatecontrole van sw.js')
        # kwaadaardige back-up
        evil={'app':'bartje','gemaakt':'2026-12-10T10:00:00Z','car':{'naam':'<img src=x onerror=alert(1)>'},'favs':[{'id':'"><img src=x onerror=alert(2)>','label':'<script>alert(3)</script>','adres':'x'}],
              'rides':[{'id':'a','datum':'2026-12-<img src=x onerror=alert(4)>','begin':1,'eind':2},{'id':'b"><img src=x onerror=alert(5)>','datum':'2026-12-01','begin':'100','eind':'120','van':'<img src=x onerror=alert(6)>','naar':'B','karakter':'<b>'}]}
        open(str(OUT/'evil.json'),'w').write(json.dumps(evil))
        await pg.click('.tabbar [data-tab=inst]'); await pg.set_input_files('#restoreFile',str(OUT/'evil.json')); await pg.wait_for_timeout(500); await pg.click('.alert button.d'); await pg.wait_for_timeout(800)
        await pg.click('.tabbar [data-tab=ritten]'); await pg.wait_for_timeout(500); await pg.click('.tabbar [data-tab=inst]'); await pg.wait_for_timeout(300)
        n=await pg.evaluate("new Promise(r=>{const q=indexedDB.open('rittenregistratie');q.onsuccess=()=>{const t=q.result.transaction('rides').objectStore('rides').getAll();t.onsuccess=()=>r(t.result.map(x=>[x.datum,x.karakter,x.van]))}})")
        print('I. na kwaadaardige back-up: ritten',n,'| uitgevoerde scripts/dialogen:',dialogs or 'geen','| img-tags in pagina:',await pg.evaluate("document.querySelectorAll('img[src=\"x\"]').length"))
        check(not dialogs and n==[['2026-12-01','zakelijk','<img src=x onerror=alert(6)>']],'kwaadaardige back-up: alleen geldige rit, als tekst, geen scripts')
        # update-knop: alleen dan contact
        LOG.write_text(''); await pg.click('[data-act=update]'); await pg.wait_for_timeout(2500)
        print('J. update-knop:',await pg.inner_text('#tmsg'),'| verzoeken:',log())
        print('K. alle hosts die de browser benaderde:',sorted(hosts))
        check(sorted(hosts)==['localhost:8765'],'alleen localhost benaderd')
        print('L. CSP-weigeringen:',refused or 'geen','| paginafouten:',errs or 'geen')
        check(not refused and not errs,'geen CSP-meldingen en geen paginafouten')
        await b.close()
asyncio.run(main())
finish()
