# Test: gat in de kilometerstand opvullen met een voorgestelde rit (issue #10).
import asyncio
import sys,os;sys.path.insert(0,os.path.dirname(__file__))
from _common import *
serve()
from playwright.async_api import async_playwright
A='Voorbeeldstraat 12, 1234 AB Dorp'; B='Werkweg 5, 2345 CD Stad'; C='Klantlaan 40, 3456 EF Plaats'
SEED=f"""new Promise(r=>{{const q=indexedDB.open('rittenregistratie');q.onsuccess=()=>{{const t=q.result.transaction('rides','readwrite');const R=t.objectStore('rides');
 R.put({{id:'r1',datum:'2026-12-01',karakter:'zakelijk',begin:100,eind:150,van:'{A}',naar:'{B}',route:'',omrij:0,bijz:''}});
 R.put({{id:'r2',datum:'2026-12-03',karakter:'zakelijk',begin:180,eind:200,van:'{C}',naar:'{A}',route:'',omrij:0,bijz:''}});
 t.oncomplete=()=>r(1)}}}})"""
async def main():
    async with async_playwright() as p:
        b=await launch(p)
        ctx=await b.new_context(viewport={'width':393,'height':852})
        hosts=set(); errs=[]
        ctx.on('request',lambda r: hosts.add(r.url.split('/')[2]) if r.url.startswith('http') else None)
        pg=await ctx.new_page(); pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(800); await pg.evaluate(SEED); await pg.reload(); await pg.wait_for_timeout(700)
        k=await pg.eval_on_selector_all('#list [data-gap]','e=>e.map(x=>x.dataset.gap)');print('1. melding:',await pg.inner_text('.gapcell'),'| knoppen',k)
        check(k==['r2'],'knop Gat opvullen bij de rit na het gat')
        await pg.click('#list [data-gap]'); await pg.wait_for_timeout(400)
        f=lambda n: pg.input_value(f'#sf input[name={n}]')
        v=[await f(n) for n in ('datum','begin','eind','van','naar','karakter')];print('2. voorstel:',v,'| km',await pg.inner_text('#kmLive'))
        check(v==['2026-12-01','150','180',B,C,''],'voorstel met standen, datum en adressen, soort nog niet gekozen')
        await pg.click('#sdone'); await pg.wait_for_timeout(300)
        e=await pg.inner_text('#serr');print('3. zonder soort:',e)
        check('Kies zakelijk of privé' in e,'soort is verplicht')
        await pg.click('.seg[data-seg=karakter] [data-v=zakelijk]'); await pg.click('#sdone'); await pg.wait_for_timeout(600)
        g=await pg.eval_on_selector_all('.gapcell','e=>e.length');print('4. na bewaren: gaten',g)
        await pg.click('.tabbar [data-tab=overzicht]'); await pg.wait_for_timeout(300)
        ov=await pg.inner_text('#ov');print('   controle:',[l for l in ov.split('\n') if 'aan' in l][:1])
        check(g==0 and 'Kilometerstanden sluiten op elkaar aan' in ov,'na opvullen sluit alles aan')
        print('hosts:',hosts,'| fouten:',errs)
        check(hosts=={'localhost:8765'} and not errs,'geen andere hosts en geen paginafouten')
        await b.close()
asyncio.run(main())
finish()
