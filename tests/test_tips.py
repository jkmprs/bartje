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
        v=await vis();print('1. zichtbaar:',v,'| tipBox:',repr(await box()))
        check(len(set(v))==6 and 'Alle tips' in await box(),'alle tips zichtbaar bij de start')
        await pg.click('button[data-hidetip="auto-opdrachten"].cell'); await pg.wait_for_timeout(300)
        v=await vis();print('2. na "Dit heb ik al gedaan":',v,'| melding:',await pg.inner_text('#tmsg'),'| tipBox:',repr(await box()))
        check('auto-opdrachten' not in v and 'Instellen in Opdrachten' in await box(),'Dit heb ik al gedaan verbergt de uitleg en zet hem onder Uitleg en tips')
        await pg.click('[data-hidetip="foto-camera"]'); await pg.wait_for_timeout(300)
        await pg.reload(); await pg.wait_for_timeout(700); await pg.click('.tabbar [data-tab=inst]')
        v=await vis();print('3. na herladen:',v,'| tipBox:',repr(await box()))
        check('auto-opdrachten' not in v and 'foto-camera' not in v and 'Toon alle tips weer' in await box(),'verborgen tips blijven verborgen na herladen')
        await pg.click('[data-showtip="auto-opdrachten"]'); await pg.wait_for_timeout(500)
        v=await vis();op=await pg.eval_on_selector('details[data-tip=auto-opdrachten]','e=>e.open');print('4. Toon Opdrachten: zichtbaar',v,'| uitgeklapt',op,'| tipBox:',repr(await box()))
        check('auto-opdrachten' in v and op and 'foto-camera' not in v,'Toon zet precies die tip terug, uitgeklapt')
        await pg.click('[data-hidetip="auto-uitleg"]'); await pg.wait_for_timeout(200)
        await pg.click('[data-showtip=""]'); await pg.wait_for_timeout(300)
        v=await vis();print('5. Toon alle tips weer:',v,'| tipBox:',repr(await box()))
        check(len(set(v))==len(set(await pg.eval_on_selector_all('[data-tip]','e=>e.map(x=>x.dataset.tip)'))),'Toon alle tips weer')
        print('hosts:',hosts,'| fouten:',errs)
        check(hosts=={'localhost:8765'} and not errs,'geen andere hosts en geen paginafouten')
        await b.close()
asyncio.run(main())
finish()
