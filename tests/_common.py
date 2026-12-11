# Gedeelde hulpjes voor de tests. Draai de tests vanuit de hoofdmap: python tests/test_privacy.py
import asyncio, os, re, sys, time, threading, functools, http.server
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent   # de app zelf
TESTS=Path(__file__).resolve().parent
PHOTOS=TESTS/'photos'                         # nagemaakte dashboardfoto's met verzonnen tijd en GPS
OUT=TESTS/'out'; OUT.mkdir(exist_ok=True)     # tijdelijke bestanden, staat in .gitignore
LOG=OUT/'server.log'
PORT=int(os.environ.get('PORT','8765'))
URL=f'http://localhost:{PORT}/'

class _H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, fmt, *a):
        with open(LOG,'a') as f: f.write(f"{self.command} {self.path} {a[1] if len(a)>1 else ''}\n")
    def end_headers(self):
        self.send_header('Cache-Control','max-age=600'); super().end_headers()
def serve(directory=ROOT, port=PORT):
    """Start een lokale webserver die elk verzoek in tests/out/server.log zet."""
    LOG.write_text('')
    s=http.server.ThreadingHTTPServer(('127.0.0.1',port),functools.partial(_H,directory=str(directory)))
    threading.Thread(target=s.serve_forever,daemon=True).start(); return s
def log(): return [l.strip() for l in LOG.read_text().splitlines() if l.strip()]
async def launch(p):
    """Chromium van Playwright, of een eigen Chrome via de omgevingsvariabele CHROME."""
    kw={'args':['--no-sandbox']}
    if os.environ.get('CHROME'): kw['executable_path']=os.environ['CHROME']
    return await p.chromium.launch(**kw)
async def wait_text(pg,sel,pattern,timeout=120):
    # wait_for_function kan niet: de CSP van de app verbiedt eval.
    t=time.time()
    while time.time()-t<timeout:
        try:
            if re.search(pattern,await pg.inner_text(sel)): return
        except Exception: pass
        await asyncio.sleep(0.3)
    raise TimeoutError(sel+' '+pattern)

# Controles: elke test print wat hij ziet, en check() legt vast wat er moet uitkomen.
# finish() aan het eind geeft exitcode 1 als er een controle faalde, zodat run_all.py en GitHub Actions het zien.
FAILS=[]
def check(cond,label):
    print(('   ok    ' if cond else '   FOUT  ')+label)
    if not cond: FAILS.append(label)
    return cond
def finish(name=None):
    name=name or Path(sys.argv[0]).name
    if FAILS: print(f'\n{name}: {len(FAILS)} controle(s) mislukt:'); [print('  -',f) for f in FAILS]; sys.exit(1)
    print(f'\n{name}: alle controles geslaagd')
async def dismiss(pg,timeout=3000):
    """Sluit een vraag als 'Ook een back-up maken?' met de eerste knop, als hij binnen de tijd verschijnt."""
    try: await pg.wait_for_selector('.alert',timeout=timeout)
    except Exception: return False
    await pg.click('.alert button:not(.p)'); await pg.wait_for_timeout(200); return True

# Opslag van de app uitlezen (IndexedDB 'rittenregistratie'): kv(pg,'car') en rides(pg).
KV="k=>new Promise(r=>{const q=indexedDB.open('rittenregistratie');q.onsuccess=()=>{const t=q.result.transaction('kv').objectStore('kv').get(k);t.onsuccess=()=>r(t.result)}})"
RIDES="()=>new Promise(r=>{const q=indexedDB.open('rittenregistratie');q.onsuccess=()=>{const t=q.result.transaction('rides').objectStore('rides').getAll();t.onsuccess=()=>r(t.result)}})"
async def kv(pg,k): return await pg.evaluate(KV,k)
async def rides(pg): return await pg.evaluate(RIDES)
