# Een nieuwe versie (CACHE ophogen in sw.js) komt bij het openen binnen; de open rit blijft staan.
import asyncio, re, shutil, tempfile
from pathlib import Path
import sys,os;sys.path.insert(0,os.path.dirname(__file__))
from _common import *
from playwright.async_api import async_playwright
tmp=Path(tempfile.mkdtemp())/'app'; shutil.copytree(ROOT,tmp,ignore=shutil.ignore_patterns('.git','tests'))
serve(tmp,PORT+1)
def bump():
    sw=tmp/'sw.js';s=sw.read_text();m=re.search(r"'bartje-v(\d+)'",s);sw.write_text(s.replace(m.group(0),f"'bartje-v{int(m.group(1))+1}'"))
async def main():
    async with async_playwright() as p:
        b=await launch(p);ctx=await b.new_context(viewport={'width':393,'height':852});pg=await ctx.new_page()
        await pg.goto(f'http://localhost:{PORT+1}/');await wait_text(pg,'#offlineVal','^Ja$')
        await pg.click('[data-act=start]');await asyncio.sleep(.4);await pg.fill('#sf input[name=begin]','12345');await pg.fill('#sf input[name=van]','Voorbeeldstraat 1, 1234 AB Dorp');await pg.click('#sf button[type=submit]');await asyncio.sleep(.6)
        c0=await pg.evaluate('caches.keys()');print('voor update, caches:',c0)
        bump();await pg.reload();await asyncio.sleep(1);await wait_text(pg,'#offlineVal','^Ja$');await asyncio.sleep(2);await pg.reload();await asyncio.sleep(1)
        c1=await pg.evaluate('caches.keys()');print('na openen met nieuwe versie, caches:',c1)
        hero=(await pg.inner_text('#hero')).split('\n')[0:2];print('open rit nog aanwezig:',hero)
        check(len(c0)==1 and len(c1)==1 and c0!=c1,'nieuwe cache vervangt de oude')
        check(hero[0].startswith('Onderweg') and '12.345' in ' '.join(hero),'open rit blijft staan na update')
        await b.close()
asyncio.run(main())
finish()
