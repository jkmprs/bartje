# Test: controle en jaarafsluiting in Overzicht. De klok staat op 5 januari 2027, zodat 2026 af te sluiten is.
import asyncio
import sys,os;sys.path.insert(0,os.path.dirname(__file__))
from _common import *
serve()
from playwright.async_api import async_playwright
A='Voorbeeldstraat 12, 1234 AB Dorp'; B='Werkweg 5, 2345 CD Stad'
SEED=f"""new Promise(r=>{{const q=indexedDB.open('rittenregistratie');q.onsuccess=()=>{{const t=q.result.transaction(['rides','kv'],'readwrite');const R=t.objectStore('rides');
 R.put({{id:'r1',datum:'2026-11-02',karakter:'zakelijk',begin:100,eind:150,van:'{A}',naar:'{B}',route:'',omrij:0,bijz:''}});
 R.put({{id:'r2',datum:'2026-11-03',karakter:'zakelijk',begin:150,eind:190,van:'{B}',naar:'',route:'',omrij:0,bijz:''}});
 R.put({{id:'r3',datum:'2026-11-05',karakter:'prive',begin:200,eind:230,van:'',naar:'',route:'',omrij:0,bijz:''}});
 t.objectStore('kv').put({{naam:'Test',merk:'Merk',type:'Model',kenteken:'XX-123-X',sinds:'2026-01-01'}},'car');t.oncomplete=()=>r(1)}}}})"""
async def main():
    async with async_playwright() as p:
        b=await launch(p)
        ctx=await b.new_context(viewport={'width':393,'height':852},accept_downloads=True)
        hosts=set(); errs=[]
        ctx.on('request',lambda r: hosts.add(r.url.split('/')[2]) if r.url.startswith('http') else None)
        pg=await ctx.new_page(); pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.clock.set_fixed_time('2027-01-05T10:00:00')
        await pg.goto(URL); await pg.wait_for_timeout(800); await pg.evaluate(SEED); await pg.reload(); await pg.wait_for_timeout(700)
        async def ov(y=2026):
            await pg.click('.tabbar [data-tab=overzicht]'); await pg.wait_for_timeout(200)
            await pg.click(f'#years [data-year="{y}"]'); await pg.wait_for_timeout(250); return await pg.inner_text('#ov')
        t=await ov(2027); print('1. 2027 zonder ritten:','Jaar afsluiten' in t)
        check('Jaar afsluiten' not in t,'leeg lopend jaar: gewone controle')
        t=await ov(); print('2. 2026:',[l for l in t.split('\n') if any(k in l for k in ('afsluiten','sluit','adres','export','Back-up','back-up'))])
        check('Jaar afsluiten' in t and '1 rit sluit niet aan' in t and '1 zakelijke rit mist een begin- of eindadres' in t,'afgelopen jaar: gat en ontbrekend adres gemeld')
        check('Nog geen export van 2026 bewaard' in t and 'Wijzigingen nog niet in een back-up' in t,'export en back-up nog niet gedaan')
        await pg.click('#ov [data-ride="r2"]'); await pg.wait_for_timeout(400)
        check(await pg.input_value('#sf input[name=van]')==B,'Aanvullen opent de rit zonder eindadres')
        await pg.fill('#sf input[name=naar]','Klantlaan 40, 3456 EF Plaats'); await pg.click('#sdone'); await pg.wait_for_timeout(500)
        await ov(); await pg.click('#ov [data-gap]'); await pg.wait_for_timeout(400)
        check(await pg.input_value('#sf input[name=begin]')=='190' and await pg.input_value('#sf input[name=eind]')=='200','Gat opvullen vanuit Overzicht')
        await pg.click('.seg[data-seg=karakter] [data-v=prive]'); await pg.click('#sdone'); await pg.wait_for_timeout(500)
        await ov()
        async with pg.expect_download(): await pg.click('#ov .chip[data-act=pdf]')
        await pg.wait_for_timeout(300)
        if await pg.query_selector('.alert'): await pg.click('.alert button:not(.p)'); await pg.wait_for_timeout(200)
        async with pg.expect_download(): await pg.click('#ov .chip[data-act=backup]')
        await pg.wait_for_timeout(500)
        t=await ov(); print('3. na afronden:',[l for l in t.split('\n') if any(k in l for k in ('aan','adres','xport','ack-up'))])
        check('Kilometerstanden sluiten op elkaar aan' in t and 'Zakelijke ritten hebben begin- en eindadres' in t,'alles sluit aan, adressen compleet')
        check('Export van 2026 gedeeld op 5 januari 2027' in t and 'Back-up bevat alle wijzigingen' in t,'export en back-up afgevinkt')
        check(await pg.eval_on_selector_all('#ov .chip','e=>e.length')==0,'geen knoppen meer nodig')
        print('hosts:',hosts,'| fouten:',errs)
        check(hosts=={'localhost:8765'} and not errs,'geen andere hosts en geen paginafouten')
        await b.close()
asyncio.run(main())
finish()
