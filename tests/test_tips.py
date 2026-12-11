# Test: tips in Instellingen verbergen ("Dit heb ik al gedaan") en terugvinden onder "Uitleg en tips".
import asyncio
import sys,os;sys.path.insert(0,os.path.dirname(__file__))
from _common import *
serve()
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await launch(p)
        ctx=await b.new_context(viewport={'width':393,'height':852})
        hosts=set(); errs=[]
        ctx.on('request',lambda r: hosts.add(r.url.split('/')[2]) if r.url.startswith('http') else None)
        pg=await ctx.new_page(); pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(800); await pg.click('.tabbar [data-tab=inst]')
        vis=lambda: pg.eval_on_selector_all('[data-tip]','e=>e.filter(x=>x.offsetParent).map(x=>x.dataset.tip)')
        box=lambda: pg.inner_text('#tipBox')
        print('1. zichtbaar:',await vis(),'| tipBox:',repr(await box()))
        await pg.click('button[data-hidetip="auto-opdrachten"].cell'); await pg.wait_for_timeout(300)
        print('2. na "Dit heb ik al gedaan":',await vis(),'| melding:',await pg.inner_text('#tmsg'),'| tipBox:',repr(await box()))
        await pg.click('[data-hidetip="foto-camera"]'); await pg.wait_for_timeout(300)
        await pg.reload(); await pg.wait_for_timeout(700); await pg.click('.tabbar [data-tab=inst]')
        print('3. na herladen:',await vis(),'| tipBox:',repr(await box()))
        await pg.click('[data-showtip="auto-opdrachten"]'); await pg.wait_for_timeout(500)
        print('4. Toon Opdrachten: zichtbaar',await vis(),'| uitgeklapt',await pg.eval_on_selector('details[data-tip]','e=>e.open'),'| tipBox:',repr(await box()))
        await pg.click('[data-hidetip="auto-uitleg"]'); await pg.wait_for_timeout(200)
        await pg.click('[data-showtip=""]'); await pg.wait_for_timeout(300)
        print('5. Toon alle tips weer:',await vis(),'| tipBox:',repr(await box()))
        print('hosts:',hosts,'| fouten:',errs)
        await b.close()
asyncio.run(main())
