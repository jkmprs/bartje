# Meet hoe goed de fotoherkenning echte dashboardfoto's leest.
# De foto's komen van Wikimedia Commons (vrije licenties, zie ocr_eval.json) en staan NIET in de repo:
# dit script haalt ze bij de eerste keer op naar tests/out/ocr_eval/. Daarom hoort het niet bij run_all.py en CI.
# Gebruik: python3 tests/ocr_eval.py            (alleen meten)
#          python3 tests/ocr_eval.py --min 10   (exitcode 1 als er minder dan 10 goed gaan)
import asyncio, hashlib, json, subprocess, sys, time
from _common import *
from playwright.async_api import async_playwright

LIST=json.loads((TESTS/'ocr_eval.json').read_text())
DIR=OUT/'ocr_eval'; DIR.mkdir(exist_ok=True)
def name(x): return hashlib.sha1(x['foto'].encode()).hexdigest()[:12]+'.jpg'
def fetch():
    for x in LIST:
        f=DIR/name(x)
        if f.exists(): continue
        for i in range(4):
            r=subprocess.run(['curl','-sfL','--max-time','60','-A','ocr-eval/1.0','-o',str(f),x['foto']])
            if r.returncode==0: break
            time.sleep(5+10*i)
        else: print('niet gelukt:',x['pagina'])

RUN="""async ([u,exp])=>{const b=await (await fetch(u)).blob();
 const r=await RitOCR.analyse(new File([b],'f.jpg',{type:'image/jpeg'}),exp);
 return r.cands.map(c=>[c.value,Math.round(c.score*100)/100])}"""

async def main():
    fetch(); serve()
    rows=[]
    async with async_playwright() as p:
        b=await launch(p); pg=await (await b.new_context()).new_page()
        await pg.goto(URL); await pg.wait_for_timeout(500)
        for x in LIST:
            f=DIR/name(x)
            if not f.exists(): continue
            u=URL+str(f.relative_to(ROOT))
            # zonder verwachting, en zoals in de app: verwacht net boven de vorige stand
            t0=time.time(); a=await pg.evaluate(RUN,[u,None]); t1=time.time(); e=await pg.evaluate(RUN,[u,x['stand']-120]); t2=time.time()
            ok=lambda c:bool(c) and c[0][0]==x['stand']
            rows.append((x['stand'],ok(a),ok(e),t1-t0,t2-t1))
            print(f"{x['stand']:>7} {t1-t0:4.1f}s {t2-t1:4.1f}s  zonder:{'goed' if ok(a) else 'fout'} {a[:3]}  met verwachting:{'goed' if ok(e) else 'fout'} {e[:3]}",flush=True)
        await b.close()
    n=len(rows); a=sum(r[1] for r in rows); e=sum(r[2] for r in rows)
    print(f"\nGoed bovenaan: zonder verwachting {a} van {n}, met verwachting {e} van {n}")
    print(f"Tijd per foto (deze computer): gemiddeld {sum(r[3]+r[4] for r in rows)/2/n:.1f}s, langzaamst {max(max(r[3],r[4]) for r in rows):.1f}s")
    if '--min' in sys.argv:
        m=int(sys.argv[sys.argv.index('--min')+1]); check(e>=m,f'minstens {m} van {n} goed met verwachting'); finish()
asyncio.run(main())
