import asyncio,re
import sys,os;sys.path.insert(0,os.path.dirname(__file__))
from _common import *
serve()
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await launch(p)
        ctx=await b.new_context(viewport={'width':393,'height':852},accept_downloads=True)
        errs=[];hosts=set();ctx.on('request',lambda r: hosts.add(r.url.split('/')[2]) if r.url.startswith('http') else None)
        pg=await ctx.new_page();pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://localhost:8765/');await pg.wait_for_timeout(800)
        await pg.evaluate("""new Promise(r=>{const q=indexedDB.open('rittenregistratie');q.onsuccess=()=>{const t=q.result.transaction('rides','readwrite');t.objectStore('rides').put({id:'p1',datum:'2026-11-02',karakter:'prive',begin:100,eind:250,van:'',naar:''});t.oncomplete=()=>r(1)}})""")
        await pg.reload();await pg.wait_for_timeout(600)
        async def setcar(n,v):
            await pg.fill(f'#carForm input[name={n}]',v);await pg.dispatch_event(f'#carForm input[name={n}]','change');await pg.wait_for_timeout(150)
        async def ov():
            await pg.click('.tabbar [data-tab=overzicht]');await pg.wait_for_timeout(200)
            t=await pg.inner_text('#ov .hero');await pg.click('.tabbar [data-tab=inst]');return ' | '.join(t.split('\n')[1:4])
        await pg.click('.tabbar [data-tab=inst]')
        await setcar('sinds','2026-10-01')
        print('uit, sinds 1 okt :',await ov())
        await pg.click('#carForm input[name=naarRato]');await pg.wait_for_timeout(200)
        print('aan, sinds 1 okt :',await ov())
        await setcar('sinds','2026-03-15');print('aan, sinds 15 mrt:',await ov())
        await setcar('sinds','2025-05-01');await setcar('tot','2026-06-01');print('aan, tot 1 jun  :',await ov())
        await setcar('tot','2026-05-31');print('aan, tot 31 mei :',await ov())
        await setcar('tot','2026-01-01');print('aan, tot 1 jan  :',await ov())
        await setcar('tot','');print('aan, heel jaar  :',await ov())
        await setcar('sinds','2026-11-10');print('nieuwe werkgever 10 nov (privérit 2 nov telt niet):',await ov())
        await setcar('sinds','2026-10-01')
        await pg.reload();await pg.wait_for_timeout(500);await pg.click('.tabbar [data-tab=inst]')
        print('schakelaar na herladen:',await pg.is_checked('#carForm input[name=naarRato]'),'| kaart Ritten:',re.findall(r'\d+ van [\d.]+ km',await pg.inner_text('#hero')))
        await pg.click('.tabbar [data-tab=overzicht]')
        async with pg.expect_download() as dl: await pg.click('#ov [data-act=export]')
        d=await dl.value;print('export:',[l for l in open(await d.path(),encoding='utf-8-sig').read().splitlines() if 'toegestane' in l.lower() or 'privékilometers' in l.lower()])
        await pg.click('.alert button');await pg.wait_for_timeout(300);await pg.click('.tabbar [data-tab=inst]');el=await pg.query_selector('#carForm');await el.scroll_into_view_if_needed();await pg.screenshot(path=str(OUT/'s10.png'))
        print('hosts',hosts,'fouten',errs);await b.close()
asyncio.run(main())
