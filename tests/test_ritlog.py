# Test: straal per vast adres, ritlog inlezen, controleren, vaste routes, privacy.
import asyncio, json, glob, re, time
import sys,os;sys.path.insert(0,os.path.dirname(__file__))
from _common import *
serve()
from playwright.async_api import async_playwright
PH=sorted(str(x) for x in PHOTOS.glob('*.jpg'))
THUIS='Voorbeeldstraat 12, 1234 AB Dorp'; KANT='Werkweg 5, 2345 CD Stad'; KLANT='Klantlaan 40, 3456 EF Plaats'
SEED=f"""new Promise(r=>{{const q=indexedDB.open('rittenregistratie',1);q.onupgradeneeded=()=>{{const d=q.result;d.createObjectStore('rides',{{keyPath:'id'}});d.createObjectStore('kv')}};q.onsuccess=()=>{{const db=q.result;const t=db.transaction(['rides','kv'],'readwrite');const R=t.objectStore('rides'),K=t.objectStore('kv');
 const ride=(id,datum,b,e,van,naar,et)=>R.put({{id,datum,karakter:'zakelijk',begin:b,eind:e,van,naar,route:'',omrij:0,bijz:'',eindtijd:et}});
 ride('r1','2026-12-07',9800,9847,'{THUIS}','{KANT}','2026-12-07T07:40:00.000Z');ride('r2','2026-12-07',9847,9894,'{KANT}','{THUIS}','2026-12-07T16:40:00.000Z');
 ride('r3','2026-12-08',9894,9941,'{THUIS}','{KANT}','2026-12-08T07:40:00.000Z');ride('r4','2026-12-08',9941,9988,'{KANT}','{THUIS}','2026-12-08T16:40:00.000Z');
 K.put([{{id:'f1',label:'Thuis',adres:'{THUIS}',karakter:'',straal:200,lat:52.37,lon:4.89}},{{id:'f2',label:'Kantoor',adres:'{KANT}',karakter:'zakelijk',lat:52.09,lon:5.12}},{{id:'f3',label:'Klant',adres:'{KLANT}',karakter:'zakelijk',straal:100,lat:52.15,lon:5.3}}],'favs');
 K.put({{naam:'Test',merk:'Merk',type:'Model',kenteken:'XX-123-X',sinds:'2026-01-01'}},'car');K.put({{lastBackup:new Date().toISOString(),changes:0}},'meta');
 t.oncomplete=()=>r(1)}}}})"""
LOGTXT="""start;2026-12-10T08:00:00+01:00;52,3715;4,8900
stop;2026-12-10T08:45:00+01:00;52,0916;5,1200
start;2026-12-10T12:00:00+01:00;52,0916;5,1200
stop;2026-12-10T12:01:00+01:00;52,0917;5,1201
start;2026-12-10T13:00:00+01:00;52,0900;5,1200
stop;2026-12-10T13:20:00+01:00;52,1512;5,3000
start;2026-12-10T13:23:00+01:00;52,1512;5,3000
stop;2026-12-10T14:00:00+01:00;52,2000;5,0000
start;2026-12-10T17:00:00+01:00;52,2000;5,0000
stop;2026-12-10T17:40:00+01:00;52,3702;4,8901
start;2026-12-11T09:00:00+01:00;52.3701;4.8900
stop;2026-12-11T09:50:00+01:00;52.1512;5.3000
dit is geen regel
<img src=x onerror=alert(1)>;2026-12-11T10:00:00+01:00;1;1
start;2026-12-11T19:00:00+01:00;52,37;4,89
"""
LOGLOC="""start;12 dec 2026 om 08:00;52,3715;4,8900
stop;12 december 2026 om 08:45:10;52,0916;5,1200
start;Dec 13, 2026 at 5:00 PM;52,0916;5,1200
stop;13 Dec 2026 at 17:40;52,3702;4,8901
start;31 feb 2026 om 10:00;52,37;4,89
"""
LOGSIRI="""start;2026-12-14T08:00:00+01:00;52,3715;4,8900;prive
stop;2026-12-14T08:30:00+01:00;52,2000;5,0000
start;2026-12-14T08:33:00+01:00;52,2000;5,0000
stop;2026-12-14T09:00:00+01:00;52,1512;5,3000
start;2026-12-15T08:00:00+01:00;52,3715;4,8900;Privé
stop;2026-12-15T09:00:00+01:00;52,1512;5,3000;zakelijk
start;2026-12-16T08:00:00+01:00;52,3715;4,8900;onzin
stop;2026-12-16T09:00:00+01:00;52,1512;5,3000
"""
KV="k=>new Promise(r=>{const q=indexedDB.open('rittenregistratie');q.onsuccess=()=>{const t=q.result.transaction('kv').objectStore('kv').get(k);t.onsuccess=()=>r(t.result)}})"
RIDES="()=>new Promise(r=>{const q=indexedDB.open('rittenregistratie');q.onsuccess=()=>{const t=q.result.transaction('rides').objectStore('rides').getAll();t.onsuccess=()=>r(t.result)}})"
async def main():
    open(str(OUT/'ritlog.txt'),'w').write(LOGTXT)
    async with async_playwright() as p:
        b=await launch(p)
        ctx=await b.new_context(viewport={'width':393,'height':852},accept_downloads=True,geolocation={'latitude':52.37,'longitude':4.89},permissions=['geolocation'])
        hosts=set(); csp=[]; errs=[]; dialogs=[]
        ctx.on('request',lambda r: hosts.add(r.url.split('/')[2]) if r.url.startswith('http') else None)
        pg=await ctx.new_page()
        pg.on('console',lambda m: csp.append(m.text) if ('Content Security Policy' in m.text or 'Refused' in m.text) else None)
        pg.on('pageerror',lambda e: errs.append(str(e))); pg.on('dialog',lambda d:(dialogs.append(d.message),asyncio.ensure_future(d.dismiss())))
        await pg.goto('http://localhost:8765/'); await pg.evaluate(SEED); await pg.reload(); await pg.wait_for_timeout(800)
        # 1. vaste route in de kaart
        q=await pg.inner_text('#hero')
        print('1. vaste routes in kaart:', re.findall(r'Kantoor · [\d.]+ km',q))
        check(re.findall(r'Kantoor · [\d.]+ km',q)==['Kantoor · 47 km'],'vaste route naar Kantoor met 47 km')
        await pg.click('[data-quick="0"]'); await pg.wait_for_timeout(300)
        print('   snelle rit: naar =',await pg.input_value('#sf input[name=naar]'),'| voorstel:',await pg.inner_text('#sugBox'))
        await pg.click('#sclose'); await pg.wait_for_timeout(450)
        await pg.screenshot(path=str(OUT/'s9_hero.png'))
        # 2. ritlog inlezen
        await pg.set_input_files('#logFile',str(OUT/'ritlog.txt')); await pg.wait_for_timeout(600)
        print('2. melding:',await pg.inner_text('#tmsg'))
        drafts=await pg.evaluate(KV,'drafts')
        for d in drafts: print('   concept',d['start'][5:16],'|',d['van'] or '(onbekend)','->',d['naar'] or '(onbekend)','| hemels',d['hemels'])
        print('   alert/dialogen:',dialogs,'| img in pagina:',await pg.eval_on_selector_all('#drafts img','e=>e.length'))
        check(len(drafts)==4 and drafts[0]['van']==THUIS and drafts[0]['naar']==KANT and not dialogs,'4 concepten, eerste van Thuis naar Kantoor, geen dialogen')
        await pg.screenshot(path=str(OUT/'s9_drafts.png'),full_page=True)
        # 3. eerste concept bevestigen met het routevoorstel
        await pg.click('#drafts [data-draft]'); await pg.wait_for_timeout(400)
        print('3. beginstand:',await pg.input_value('#sf input[name=begin]'),'| van:',await pg.input_value('#sf input[name=van]'),'| naar:',await pg.input_value('#sf input[name=naar]'),'| voorstel:',await pg.inner_text('#sugBox'))
        await pg.screenshot(path=str(OUT/'s9_sheet.png'))
        await pg.click('[data-sug]'); await pg.click('#sdone'); await pg.wait_for_timeout(600)
        rides=await pg.evaluate(RIDES); r=[x for x in rides if x.get('bron')=='ritlog']
        print('   opgeslagen:',[(x['begin'],x['eind'],x['naar'][:8],x.get('log')) for x in r],'| concepten over:',len(await pg.evaluate(KV,'drafts')))
        check([(x['begin'],x['eind']) for x in r]==[(9988,10035)] and len(await pg.evaluate(KV,'drafts'))==3,'eerste concept bevestigd met het routevoorstel')
        # 4. tweede: onbekende bestemming invullen, schatting gebruiken
        await pg.click('#drafts [data-draft]'); await pg.wait_for_timeout(400)
        print('4. begin:',await pg.input_value('#sf input[name=begin]'),'| naar:',repr(await pg.input_value('#sf input[name=naar]')),'| voorstel:',await pg.inner_text('#sugBox'))
        check(await pg.input_value('#sf input[name=naar]')=='' and 'schatting' in await pg.inner_text('#sugBox'),'onbekende bestemming leeg, schatting als voorstel')
        await pg.fill('#sf input[name=naar]','Industrieweg 9, 4567 GH Ergens'); await pg.dispatch_event('#sf input[name=naar]','input')
        # eindstand uit een foto
        await pg.set_input_files('#draftIn',PH[0]); await wait_text(pg,'#tmsg','ingevuld|Geen|lukte',90)
        print('   foto:',await pg.inner_text('#tmsg'),'| eind =',await pg.input_value('#sf input[name=eind]'))
        await pg.fill('#sf input[name=eind]',''); await pg.dispatch_event('#sf input[name=eind]','input'); await pg.wait_for_timeout(200)
        print('   voorstel na leegmaken:',await pg.inner_text('#sugBox'))
        await pg.click('[data-sug]'); await pg.click('#sdone'); await pg.wait_for_timeout(600)
        pl=await pg.evaluate(KV,'places'); print('   geleerde plekken:',[x['adres'] for x in pl])
        # 5. derde concept: van is nu de geleerde plek
        await pg.click('#drafts [data-draft]'); await pg.wait_for_timeout(400)
        print('5. van (net geleerd):',await pg.input_value('#sf input[name=van]'),'| naar:',await pg.input_value('#sf input[name=naar]'))
        check(await pg.input_value('#sf input[name=van]')=='Industrieweg 9, 4567 GH Ergens','net geleerde plek wordt herkend')
        await pg.click('[data-act=deldraft]'); await pg.wait_for_timeout(300); await pg.click('.alert button.d'); await pg.wait_for_timeout(500)
        print('   na "Niet mijn rit": concepten',len(await pg.evaluate(KV,'drafts')))
        check(len(await pg.evaluate(KV,'drafts'))==1,'Niet mijn rit verwijdert het concept')
        # 6. zelfde bestand opnieuw
        await pg.set_input_files('#logFile',str(OUT/'ritlog.txt')); await pg.wait_for_timeout(600)
        print('6. opnieuw inlezen:',await pg.inner_text('#tmsg'),'| concepten',len(await pg.evaluate(KV,'drafts')))
        check('Geen nieuwe ritten' in await pg.inner_text('#tmsg') and len(await pg.evaluate(KV,'drafts'))==1,'zelfde bestand niet dubbel ingelezen')
        # 7. overzicht
        await pg.click('.tabbar [data-tab=overzicht]'); await pg.wait_for_timeout(300)
        print('7. controle:',[l for l in (await pg.inner_text('#ov')).split('\n') if 'ritlog' in l])
        # 8. straal aanpassen in het blad
        await pg.click('.tabbar [data-tab=inst]'); await pg.click('[data-fav="f3"]'); await pg.wait_for_timeout(300)
        print('8. straal Klant gekozen:',await pg.eval_on_selector('.seg[data-seg=straal] .on','e=>e.textContent'))
        await pg.click('.seg[data-seg=straal] [data-v="200"]'); await pg.click('#sdone'); await pg.wait_for_timeout(400)
        await pg.click('.tabbar [data-tab=ritten]'); await pg.wait_for_timeout(300)
        print('   laatste concept nu naar:',re.findall(r'naar [^\n]+',await pg.inner_text('#drafts')))
        check('naar Klant' in await pg.inner_text('#drafts'),'grotere straal herkent Klant')
        await pg.click('.tabbar [data-tab=inst]'); await pg.wait_for_timeout(200)
        await pg.click('.steps summary'); await pg.wait_for_timeout(200)
        el=await pg.query_selector('.steps'); await el.scroll_into_view_if_needed(); await pg.screenshot(path=str(OUT/'s9_inst.png'))
        print('   menu-item zichtbaar:',await pg.eval_on_selector('#menuLog','e=>!e.hidden'))
        # 9. back-up bevat concepten en ritlogTot
        async with pg.expect_download() as dl: await pg.click('#backupBox [data-act=backup]')
        d=await dl.value; data=json.load(open(await d.path()))
        print('9. back-up: versie',data['versie'],'| concepten',len(data['drafts']),'| ritlogTot',data['ritlogTot'],'| rit met log',sum(1 for x in data['rides'] if x.get('log')))
        check(len(data['drafts'])==1 and data['ritlogTot'] and sum(1 for x in data['rides'] if x.get('log'))==2,'back-up bevat concepten, ritlogTot en ritten met log')
        # 10. datum niet als ISO: Nederlandse en Engelse notatie van Opdrachten
        open(str(OUT/'ritlog2.txt'),'w').write(LOGTXT+LOGLOC)
        n0=len(await pg.evaluate(KV,'drafts'))
        await pg.set_input_files('#logFile',str(OUT/'ritlog2.txt')); await pg.wait_for_timeout(600)
        new=[d['start'] for d in await pg.evaluate(KV,'drafts') if d['start']>='2026-12-12']
        print('10. gelokaliseerd:',await pg.inner_text('#tmsg'),'| nieuw',len(await pg.evaluate(KV,'drafts'))-n0,'| starts',sorted(new))
        check(len(new)==2,'Nederlandse en Engelse datum ingelezen, 31 februari overgeslagen')
        # 11. Siri: optioneel vijfde veld prive/zakelijk
        open(str(OUT/'ritlog3.txt'),'w').write(LOGTXT+LOGLOC+LOGSIRI)
        await pg.set_input_files('#logFile',str(OUT/'ritlog3.txt')); await pg.wait_for_timeout(600)
        ds=sorted([(d['start'][:16],d.get('karakter')) for d in await pg.evaluate(KV,'drafts') if d['start']>='2026-12-14'])
        print('11. Siri:',await pg.inner_text('#tmsg'),'| concepten',ds,'| lijst privé:',(await pg.inner_text('#drafts')).count('privé'))
        check(ds==[('2026-12-14T07:00','prive'),('2026-12-15T07:00','prive'),('2026-12-16T07:00',None)],'vijfde veld privé gelezen, onzin genegeerd')
        kv=await pg.evaluate(KV,'drafts'); pid=[d['id'] for d in kv if d.get('karakter')=='prive'][0]
        await pg.click(f'#drafts [data-draft="{pid}"]'); await pg.wait_for_timeout(400)
        print('    blad: soort =',await pg.eval_on_selector('.seg[data-seg=karakter] .on','e=>e.dataset.v'))
        check(await pg.eval_on_selector('.seg[data-seg=karakter] .on','e=>e.dataset.v')=='prive','privéconcept opent als privé')
        await pg.click('#sclose'); await pg.wait_for_timeout(450)
        print('NETWERK hosts:',hosts,'| CSP:',csp,'| fouten:',errs)
        check(hosts=={'localhost:8765'} and not csp and not errs,'alleen localhost, geen CSP-meldingen, geen fouten')
        await b.close()
asyncio.run(main())
finish()
