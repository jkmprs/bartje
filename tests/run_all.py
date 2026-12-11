# Draait alle tests na elkaar en eindigt met exitcode 1 als er een faalt.  python tests/run_all.py
import subprocess, sys, time
from pathlib import Path
T=Path(__file__).resolve().parent
tests=sorted(T.glob('test_*.py'))
bad=[]
for t in tests:
    s=time.time();r=subprocess.run([sys.executable,str(t)],capture_output=True,text=True)
    ok=r.returncode==0;print(f"{'ok  ' if ok else 'FOUT'} {t.name} ({time.time()-s:.0f} s)",flush=True)
    if not ok:
        bad.append(t.name);print('\n'.join((r.stdout+r.stderr).strip().splitlines()[-25:]),'\n',flush=True)
print(f"\n{len(tests)-len(bad)} van {len(tests)} tests geslaagd"+(f"; mislukt: {', '.join(bad)}" if bad else ''))
sys.exit(1 if bad else 0)
