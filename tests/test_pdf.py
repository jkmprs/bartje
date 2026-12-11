# Test: export als PDF (issue #12). Controleert de opbouw van het bestand en de inhoud, zonder PDF-bibliotheek.
import asyncio, re
import sys,os;sys.path.insert(0,os.path.dirname(__file__))
from _common import *
serve()
from playwright.async_api import async_playwright
A='Voorbeeldstraat 12, 1234 AB Dorp'; B='Werkweg 5, 2345 CD Stad'
LANG='Héél Lange Industriële Weg van de Coöperatie 1234567890abcdefghij, 9999 ZZ Ëindhoven-Noord (ingang achter)'
SEED=f"""new Promise(r=>{{const q=indexedDB.open('rittenregistratie');q.onsuccess=()=>{{const t=q.result.transaction(['rides','kv'],'readwrite');const R=t.objectStore('rides'),K=t.objectStore('kv');
 let km=10000;for(let i=0;i<70;i++){{const d=new Date(2026,0,5+Math.floor(i/2));const ds=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  const pr=i%9===4;R.put({{id:'r'+i,datum:ds,karakter:pr?'prive':'zakelijk',begin:km,eind:km+40,van:i===3?'{LANG}':(i%2?'{B}':'{A}'),naar:i%2?'{A}':'{B}',route:i===5?'Omleiding (wegwerkzaamheden) \\\\ via N201':'',omrij:i===7?3:0,bijz:''}});km+=40}}
 K.put({{naam:'Test Gebruiker',merk:'Merk',type:'Model',kenteken:'XX-123-X',sinds:'2026-01-01',naarRato:''}},'car');
 t.oncomplete=()=>r(1)}}}})"""
def text_of(pdf):
    # Alle tekst uit de Tj-opdrachten, octale tekens terug naar cp1252.
    out=[]
    for m in re.finditer(rb'\(((?:\\.|[^\\)])*)\) Tj',pdf):
        s=re.sub(rb'\\([0-7]{3})',lambda x:bytes([int(x.group(1),8)]),m.group(1))
        s=re.sub(rb'\\(.)',rb'\1',s); out.append(s.decode('cp1252'))
    return out
async def main():
    async with async_playwright() as p:
        b=await launch(p)
        ctx=await b.new_context(viewport={'width':393,'height':852},accept_downloads=True)
        hosts=set(); errs=[]
        ctx.on('request',lambda r: hosts.add(r.url.split('/')[2]) if r.url.startswith('http') else None)
        pg=await ctx.new_page(); pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(800); await pg.evaluate(SEED); await pg.reload(); await pg.wait_for_timeout(700)
        await pg.click('.tabbar [data-tab=overzicht]'); await pg.wait_for_timeout(300)
        async with pg.expect_download() as dl: await pg.click('#ov [data-act=pdf]')
        d=await dl.value; pdf=open(await d.path(),'rb').read(); (OUT/'export.pdf').write_bytes(pdf)
        print('1. bestand:',d.suggested_filename,'|',len(pdf),'bytes')
        check(d.suggested_filename=='Rittenregistratie XX-123-X 2026.pdf','bestandsnaam met kenteken en jaar')
        check(pdf.startswith(b'%PDF-1.4') and pdf.rstrip().endswith(b'%%EOF') and max(pdf)<128,'geldige kop en slot, alleen ASCII')
        # xref: elke offset wijst naar het begin van het juiste object
        x=int(re.search(rb'startxref\n(\d+)',pdf).group(1)); xr=pdf[x:].split(b'\n')
        n=int(xr[1].split()[1]); offs=[int(l[:10]) for l in xr[3:3+n-1]]
        check(xr[0]==b'xref' and all(pdf[o:].startswith(f'{i+1} 0 obj'.encode()) for i,o in enumerate(offs)),f'xref klopt voor alle {n-1} objecten')
        lens=[(int(m.group(1)),m.end()) for m in re.finditer(rb'/Length (\d+) >>\nstream\n',pdf)]
        check(all(pdf[e+l:e+l+10]==b'\nendstream' for l,e in lens),'streamlengtes kloppen')
        pages=int(re.search(rb'/Count (\d+)',pdf).group(1)); t=text_of(pdf); alltext=' '.join(t)
        print('2. pagina\'s:',pages,'| eerste regels:',t[:4])
        check(pages>=3,'70 ritten lopen over meerdere pagina\'s')
        check(t.count('Datum')==pages,'kopregel van de tabel op elke pagina')
        check(f'Pagina {pages} van {pages}' in t,'paginanummers')
        check('Rittenregistratie 2026' in t and 'XX-123-X' in t and 'Test Gebruiker' in t and 'Burgerservicenummer' in t,'titel en gegevens van bestuurder en auto')
        check('Héél' in alltext and 'Coöperatie' in alltext and 'Ëindhoven-Noord' in alltext,'tekens met accenten')
        check('Omleiding (wegwerkzaamheden) \\ via N201' in alltext,'haakjes en backslash ontsnapt')
        check('Privé-omrijkilometers: 3' in alltext,'bijzonderheden met omrijkilometers')
        tot=[s for s in t if s.endswith(' km')]
        print('3. totalen:',[x for x in t if x.startswith('Totaal')],tot[-3:])
        check(tot[-3:]==['2.477 km','323 km','2.800 km'],'totalen zakelijk, privé en totaal')
        widths=re.findall(rb'BT [\d.]+ g /F\d [\d.]+ Tf ([\d.]+) ',pdf)
        check(max(float(w) for w in widths)<841.89-30,'geen tekst buiten de pagina')
        await pg.click('.alert button:not(.p)') if await pg.query_selector('.alert') else None
        print('hosts:',hosts,'| fouten:',errs)
        check(hosts=={'localhost:8765'} and not errs,'geen andere hosts en geen paginafouten')
        await b.close()
asyncio.run(main())
finish()
