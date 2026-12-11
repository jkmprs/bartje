# Test: kilometerbudget (lease) met prognose (issue #11). De klok staat vast, zodat de uitkomst niet van vandaag afhangt.
import asyncio, json
import sys,os;sys.path.insert(0,os.path.dirname(__file__))
from _common import *
serve()
from playwright.async_api import async_playwright
SEED="""new Promise(r=>{const q=indexedDB.open('rittenregistratie');q.onsuccess=()=>{const t=q.result.transaction(['rides','kv'],'readwrite');
 t.objectStore('rides').put({id:'r1',datum:'2026-06-30',karakter:'zakelijk',begin:10000,eind:25000,van:'Voorbeeldstraat 12, 1234 AB Dorp',naar:'Werkweg 5, 2345 CD Stad',route:'',omrij:0,bijz:''});
 t.objectStore('kv').put({naam:'Test',kenteken:'XX-123-X',sinds:'2025-01-01'},'car');t.oncomplete=()=>r(1)}})"""
async def main():
    async with async_playwright() as p:
        b=await launch(p)
        ctx=await b.new_context(viewport={'width':393,'height':852})
        hosts=set(); errs=[]
        ctx.on('request',lambda r: hosts.add(r.url.split('/')[2]) if r.url.startswith('http') else None)
        pg=await ctx.new_page(); pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.clock.set_fixed_time('2026-07-02T10:00:00')
        await pg.goto(URL); await pg.wait_for_timeout(800); await pg.evaluate(SEED); await pg.reload(); await pg.wait_for_timeout(700)
        async def card():
            await pg.click('.tabbar [data-tab=overzicht]'); await pg.wait_for_timeout(250)
            el=await pg.query_selector('#budget'); t=await el.inner_text() if el else None
            await pg.click('.tabbar [data-tab=inst]'); return t
        async def setb(v):
            await pg.fill('#budgetForm input[name=budget]',v); await pg.dispatch_event('#budgetForm input[name=budget]','change'); await pg.wait_for_timeout(200)
        await pg.click('.tabbar [data-tab=inst]')
        t=await card(); print('1. zonder budget:',t); check(t is None,'zonder budget geen kaart')
        await setb('30000'); t=await card(); print('2. 30.000:',t)
        check(await pg.input_value('#budgetForm input[name=budget]')=='30.000','budget netjes weergegeven')
        check('15.000van 30.000 km' in t.replace('\n','') and 'uitkomen op 29.918 km' in t.replace('kom je uit op','uitkomen op') and '82 km onder' in t and '577 km per week' in t,'prognose onder het budget, met km per week')
        await setb('20.000'); t=await card(); print('3. 20.000:',t)
        check('9.918 km boven' in t and 'hooguit 192 km per week' in t,'prognose boven het budget')
        await setb('12000'); t=await card(); print('4. 12.000:',t)
        check('al op: 3.000 km erboven' in t,'budget al op')
        await setb('500'); t=await card(); print('5. 500:',t,'| melding',await pg.inner_text('#tmsg'))
        check(t is None and 'tussen 1.000' in await pg.inner_text('#tmsg'),'te klein budget geweigerd')
        await setb('30000')
        await pg.fill('#carForm input[name=sinds]','2026-06-25'); await pg.dispatch_event('#carForm input[name=sinds]','change'); await pg.wait_for_timeout(200)
        t=await card(); print('6. sinds 25 juni:',t); check('Na twee weken' in t,'te kort voor een prognose')
        await pg.clock.set_fixed_time('2027-01-05T10:00:00'); await pg.reload(); await pg.wait_for_timeout(600)
        await pg.click('.tabbar [data-tab=overzicht]'); await pg.click('#years [data-year="2026"]'); await pg.wait_for_timeout(250)
        t=await pg.inner_text('#budget'); print('7. jaar 2026 voorbij:',t); check('Binnen je budget: 15.000 km over' in t,'afgelopen jaar: eindstand tegen budget')
        await pg.click('.tabbar [data-tab=inst]'); await pg.fill('#carForm input[name=sinds]','2027-01-01'); await pg.dispatch_event('#carForm input[name=sinds]','change'); await pg.wait_for_timeout(200)
        await pg.click('.tabbar [data-tab=overzicht]'); await pg.click('#years [data-year="2026"]'); await pg.wait_for_timeout(250)
        check(await pg.query_selector('#budget') is None,'jaar voor de start van de auto: geen budgetkaart')
        # back-up: budget gaat mee, onzin niet
        for v,exp in [('25000','25000'),('abc',''),('9999999','')]:
            open(str(OUT/'bud.json'),'w').write(json.dumps({'app':'bartje','gemaakt':'2026-12-10T10:00:00Z','car':{'naam':'Test','budget':v},'rides':[]}))
            await pg.click('.tabbar [data-tab=inst]'); await pg.set_input_files('#restoreFile',str(OUT/'bud.json')); await pg.wait_for_timeout(400); await pg.click('.alert button.d'); await pg.wait_for_timeout(500)
            car=await kv(pg,'car')
            check(car.get('budget','')==exp,f'back-up met budget {v!r} geeft {exp!r}')
        print('hosts:',hosts,'| fouten:',errs)
        check(hosts=={'localhost:8765'} and not errs,'geen andere hosts en geen paginafouten')
        await b.close()
asyncio.run(main())
finish()
