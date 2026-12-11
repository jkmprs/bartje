# Test: hoe de fotoherkenning getallen uit de tekst van Tesseract kiest (RitOCR._candidates).
# Voorbeelden zoals ze op echte dashboardfoto's voorkomen; zie ocr_eval.py voor de meting op echte foto's.
import asyncio, json
import sys,os;sys.path.insert(0,os.path.dirname(__file__))
from _common import *
serve()
from playwright.async_api import async_playwright

def line(*words):
    """Een regel met woorden als (tekst, x0, hoogte); y en betrouwbaarheid zijn vast."""
    ws=[{'t':t,'c':90,'h':h,'b':{'x0':x,'x1':x+len(t)*h*0.6,'y0':100,'y1':100+h}} for t,x,h in words]
    return {'text':' '.join(w['t'] for w in ws),'words':ws}
TOP="([lines,exp])=>{const c=RitOCR._candidates(lines,exp);return c.length?c[0].value:null}"
ALL="([lines,exp])=>RitOCR._candidates(lines,exp).map(c=>c.value)"

async def main():
    async with async_playwright() as p:
        b=await launch(p); pg=await (await b.new_context()).new_page()
        await pg.goto(URL); await pg.wait_for_timeout(500)
        top=lambda lines,exp=None: pg.evaluate(TOP,[lines,exp])
        alle=lambda lines,exp=None: pg.evaluate(ALL,[lines,exp])

        v=await top([line(('014953km',100,50),('506.3',400,40))]); print('1. voorloopnul:',v)
        check(v==14953,'digitale teller met voorloopnul (014953) geeft 14953')
        v=await alle([line(('0120',100,50))]); print('   0120:',v)
        check(v==[],'kort getal met voorloopnul telt niet')

        v=await top([line(('984OM',100,60))]); print('2. O als nul:',v)
        check(v==9840,'O naast cijfers wordt 0 (984OM geeft 9840)')

        v=await top([line(('55',100,40),('055',160,40),('Km',250,40))]); print('3. 55 055 Km:',v)
        check(v==55055,'duizendtallen met spatie, dicht bij elkaar: één getal')
        v=await alle([line(('120',100,40),('140',400,40))]); print('   120 en 140 ver uit elkaar:',v)
        check(120140 not in v,'schaalgetallen ver uit elkaar worden niet samengevoegd')
        v=await top([line(('120.140',100,40),('34763',300,40))]); print('   120.140 naast 34763:',v)
        check(v==34763,'twee ronde schaalgetallen met een punt verliezen van een echte stand')

        v=await top([line(('717',100,50),('064966',200,50))],64846); print('4. verwachting 64846, losse stand:',v)
        check(v==64966,'stand naast het verbruik')
        v=await top([line(('770649669',100,50))],64846); print('   verwachting 64846, alles aan elkaar:',v)
        check(v==64966,'stand in een lange cijferreeks gevonden dankzij de verwachting')
        v=await top([line(('407555',100,50))],40635); print('   tiendewiel 407555, verwachting 40635:',v)
        check(v==40755,'tiendewiel van een mechanische teller valt weg')
        v=await alle([line(('770649669',100,50))]); print('   zonder verwachting:',v)
        check(64966 not in v,'zonder verwachting geen gok uit een lange reeks')

        v=await top([line(('TRIP',100,40),('1434',250,40)),line(('ODO',100,40),('33096',250,40))]); print('5. ODO boven TRIP:',v)
        check(v==33096,'ODO wint van TRIP')
        await b.close()
    finish()
asyncio.run(main())
