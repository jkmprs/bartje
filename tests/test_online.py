# Test: adressen online opzoeken (opt-in). PDOK wordt nagebootst: deze test gaat zelf nooit naar buiten.
import asyncio, json, re
import sys,os;sys.path.insert(0,os.path.dirname(__file__))
from _common import *
serve()
from playwright.async_api import async_playwright
KLANT='Klantlaan 40, 3456 EF Plaats'
LOGTXT="""start;2026-12-10T08:00:00+01:00;52,1000;5,2000
stop;2026-12-10T08:45:00+01:00;52,2000;5,3000
"""
KV="k=>new Promise(r=>{const q=indexedDB.open('rittenregistratie');q.onsuccess=()=>{const t=q.result.transaction('kv').objectStore('kv').get(k);t.onsuccess=()=>r(t.result)}})"
async def main():
    open(str(OUT/'ritlog_online.txt'),'w').write(LOGTXT)
    async with async_playwright() as p:
        b=await launch(p)
        ctx=await b.new_context(viewport={'width':393,'height':852},geolocation={'latitude':52.15,'longitude':5.3},permissions=['geolocation'])
        pdok=[]; hosts=set(); csp=[]; errs=[]
        async def fake(route):
            u=route.request.url; pdok.append(u)
            q=dict(x.split('=',1) for x in u.split('?',1)[1].split('&'))
            if q['lat'].startswith('52.2'):   # kwaadaardig antwoord: mag nooit als HTML in de pagina komen
                doc={'straatnaam':'<img src=x onerror=alert(1)>','huis_nlt':'1','postcode':'9999ZZ','woonplaatsnaam':'Nergens','afstand':5}
            else: doc={'straatnaam':'Klantlaan','huis_nlt':'40','postcode':'3456EF','woonplaatsnaam':'Plaats','afstand':12.3}
            await route.fulfill(status=200,content_type='application/json',headers={'Access-Control-Allow-Origin':'*'},body=json.dumps({'response':{'docs':[doc]}}))
        await ctx.route('https://api.pdok.nl/**',fake)
        ctx.on('request',lambda r: hosts.add(r.url.split('/')[2]) if r.url.startswith('http') else None)
        pg=await ctx.new_page()
        pg.on('console',lambda m: csp.append(m.text) if ('Content Security Policy' in m.text or 'Refused' in m.text) else None)
        pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(800)
        async def here_van():
            await pg.click('.tabbar [data-tab=ritten]'); await pg.click('[data-act=start]'); await pg.wait_for_timeout(400)
            await pg.fill('#sf input[name=van]',''); await pg.click('[data-loc=van]'); await pg.wait_for_timeout(800)
            v=await pg.input_value('#sf input[name=van]'); await pg.click('#sclose'); await pg.wait_for_timeout(450); return v
        # 1. standaard uit: geen verzoek, veld blijft leeg
        print('1. uit  : schakelaar',await pg.is_checked('#onlineSw'),'| van =',repr(await here_van()),'| PDOK-verzoeken',len(pdok))
        check(len(pdok)==0,'standaard uit: geen verzoek naar PDOK')
        # 2. aanzetten vraagt eerst; Annuleer laat hem uit
        await pg.click('.tabbar [data-tab=inst]'); el=await pg.query_selector('#onlineSw'); await el.scroll_into_view_if_needed()
        await pg.click('#onlineSw'); await pg.wait_for_timeout(300)
        print('2. waarschuwing:',(await pg.inner_text('.alert h3')),'| knoppen',await pg.eval_on_selector_all('.alert button','e=>e.map(x=>x.textContent)'))
        await pg.click('.alert button[data-i="0"]'); await pg.wait_for_timeout(300)
        print('   na Annuleer: schakelaar',await pg.is_checked('#onlineSw'),'| opgeslagen',(await pg.evaluate(KV,'meta')).get('adresOpzoeken'))
        check(not await pg.is_checked('#onlineSw') and not (await pg.evaluate(KV,'meta')).get('adresOpzoeken'),'Annuleer laat de schakelaar uit')
        await pg.click('#onlineSw'); await pg.wait_for_timeout(300); await pg.click('.alert button[data-i="1"]'); await pg.wait_for_timeout(300)
        print('   na Zet aan : schakelaar',await pg.is_checked('#onlineSw'),'| opgeslagen',(await pg.evaluate(KV,'meta')).get('adresOpzoeken'),'| privacykop:',await pg.inner_text('#privTitle'))
        check((await pg.evaluate(KV,'meta')).get('adresOpzoeken') is True,'Zet aan na waarschuwing')
        # 3. Huidige locatie bij een onbekende plek: adres van PDOK
        print('3. aan  : van =',repr(await here_van()),'| verzoek:',pdok[-1] if pdok else None)
        check(len(pdok)==1,'aan: precies een verzoek bij Huidige locatie')
        # 4. ritlog: lege adressen worden opgezocht bij het openen van het concept; kwaadaardig antwoord blijft tekst
        await pg.click('.tabbar [data-tab=ritten]')
        await pg.set_input_files('#logFile',str(OUT/'ritlog_online.txt')); await pg.wait_for_timeout(600)
        await pg.click('#drafts [data-draft]'); await pg.wait_for_timeout(1000)
        print('4. concept: van =',repr(await pg.input_value('#sf input[name=van]')),'| naar =',repr(await pg.input_value('#sf input[name=naar]')),'| img in pagina:',await pg.eval_on_selector_all('img','e=>e.length'))
        check(await pg.input_value('#sf input[name=van]')=='Klantlaan 40, 3456 EF Plaats' and await pg.eval_on_selector_all('img','e=>e.length')==0,'concept ingevuld, kwaadaardig antwoord blijft tekst')
        await pg.click('#sclose'); await pg.wait_for_timeout(450)
        # 5. back-up neemt de instelling niet mee
        # 6. weer uit: geen verzoeken meer
        n=len(pdok); await pg.click('.tabbar [data-tab=inst]'); await pg.click('#onlineSw'); await pg.wait_for_timeout(300)
        print('5. weer uit: dialoog',await pg.eval_on_selector_all('.alert','e=>e.length'),'| van =',repr(await here_van()),'| nieuwe verzoeken',len(pdok)-n)
        check(len(pdok)==n,'weer uit: geen verzoeken meer')
        print('alle verzoeken naar PDOK bevatten alleen:',sorted({k for u in pdok for k in dict(x.split('=',1) for x in u.split('?',1)[1].split('&'))}))
        check(sorted({k for u in pdok for k in dict(x.split('=',1) for x in u.split('?',1)[1].split('&'))})==['fl','lat','lon','rows','type'],'alleen lat/lon en vaste zoekinstellingen in het verzoek')
        print('hosts:',hosts,'| CSP:',csp,'| fouten:',errs)
        check(hosts=={'localhost:8765','api.pdok.nl'} and not csp and not errs,'alleen localhost en PDOK, geen CSP-meldingen, geen fouten')
        await b.close()
asyncio.run(main())
finish()
