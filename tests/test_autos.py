# Test: meer dan één auto in een jaar (issue #15). Wisselen, ritten per auto, export per auto, back-up.
import asyncio, json
import sys,os;sys.path.insert(0,os.path.dirname(__file__))
from _common import *
serve()
from playwright.async_api import async_playwright
A='Voorbeeldstraat 12, 1234 AB Dorp'; B='Werkweg 5, 2345 CD Stad'
SEED=f"""new Promise(r=>{{const q=indexedDB.open('rittenregistratie');q.onsuccess=()=>{{const t=q.result.transaction(['rides','kv'],'readwrite');const R=t.objectStore('rides');
 R.put({{id:'o1',datum:'2026-03-02',karakter:'zakelijk',begin:1000,eind:1100,van:'{A}',naar:'{B}',route:'',omrij:0,bijz:''}});
 R.put({{id:'o2',datum:'2026-05-04',karakter:'prive',begin:1100,eind:1200,van:'',naar:'',route:'',omrij:0,bijz:''}});
 t.objectStore('kv').put({{naam:'Test Gebruiker',merk:'Merk',type:'Oud',kenteken:'XX-111-X',sinds:'2026-01-01',naarRato:'1'}},'car');
 t.objectStore('kv').put({{lastBackup:new Date().toISOString(),changes:0}},'meta');t.oncomplete=()=>r(1)}}}})"""
KV="k=>new Promise(r=>{const q=indexedDB.open('rittenregistratie');q.onsuccess=()=>{const t=q.result.transaction('kv').objectStore('kv').get(k);t.onsuccess=()=>r(t.result)}})"
async def main():
    async with async_playwright() as p:
        b=await launch(p)
        ctx=await b.new_context(viewport={'width':393,'height':852},accept_downloads=True)
        hosts=set(); errs=[]
        ctx.on('request',lambda r: hosts.add(r.url.split('/')[2]) if r.url.startswith('http') else None)
        pg=await ctx.new_page(); pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.clock.set_fixed_time('2026-07-01T10:00:00')
        await pg.goto(URL); await pg.wait_for_timeout(800); await pg.evaluate(SEED); await pg.reload(); await pg.wait_for_timeout(700)
        await pg.click('.tabbar [data-tab=inst]')
        check(await pg.inner_text('#autoBox')=='Nieuwe auto','zonder eerdere auto alleen de knop Nieuwe auto')
        # 1. wisselen op 1 juni, zelfde werkgever
        await pg.click('[data-act=newcar]'); await pg.wait_for_timeout(400)
        await pg.fill('#sf input[name=sinds]','2026-01-01'); await pg.fill('#sf input[name=kenteken]','yy-222-y'); await pg.click('#sdone'); await pg.wait_for_timeout(300)
        check('na de start' in await pg.inner_text('#serr'),'wisseldatum voor de start van de huidige auto geweigerd')
        await pg.fill('#sf input[name=sinds]','2026-06-01'); await pg.fill('#sf input[name=merk]','Merk'); await pg.fill('#sf input[name=type]','Nieuw')
        check(await pg.eval_on_selector('.seg[data-seg=werkgever] .on','e=>e.dataset.v')=='zelfde','naar rato aan: keuze werkgever, standaard zelfde')
        await pg.click('#sdone'); await pg.wait_for_timeout(500)
        car=await pg.evaluate(KV,'car'); autos=await pg.evaluate(KV,'autos')
        print('1. auto:',{k:car.get(k) for k in ('kenteken','type','sinds','tot','ratoSinds')},'| eerdere:',[(a['kenteken'],a['sinds'],a['tot']) for a in autos])
        check(car['kenteken']=='YY-222-Y' and car['sinds']=='2026-06-01' and car['ratoSinds']=='2026-01-01','huidige auto is de nieuwe, naar rato loopt door vanaf de oude start')
        check([(a['kenteken'],a['sinds'],a['tot']) for a in autos]==[('XX-111-X','2026-01-01','2026-06-01')],'oude auto in de lijst met periode')
        check('XX-111-X' in await pg.inner_text('#autoBox'),'oude auto zichtbaar in Instellingen')
        # 2. eerste rit met de nieuwe auto: eigen kilometerstand, geen gat
        await pg.click('.tabbar [data-tab=ritten]'); await pg.wait_for_timeout(300)
        check(await pg.inner_text('#carLine')=='Merk Nieuw · YY-222-Y','kop toont de nieuwe auto')
        await pg.click('[data-act=start]'); await pg.wait_for_timeout(400)
        check(await pg.input_value('#sf input[name=begin]')=='','beginstand van de nieuwe auto niet overgenomen van de oude')
        await pg.click('#sclose'); await pg.wait_for_timeout(450)
        await pg.click('[data-act=new]'); await pg.wait_for_timeout(400)
        await pg.fill('#sf input[name=datum]','2026-06-02'); await pg.fill('#sf input[name=begin]','50'); await pg.fill('#sf input[name=eind]','90')
        await pg.fill('#sf input[name=van]',A); await pg.fill('#sf input[name=naar]',B); await pg.click('#sdone'); await pg.wait_for_timeout(600)
        lst=await pg.inner_text('#list'); print('2. lijst:',[l for l in lst.split('\n') if 'rit' in l])
        check(await pg.eval_on_selector_all('.gapcell','e=>e.length')==0,'geen gat bij de wissel van auto')
        check(lst.count('XX-111-X')==2,'ritten van de oude auto tonen het kenteken')
        # 3. overlap alleen binnen dezelfde auto
        await pg.click('[data-act=new]'); await pg.wait_for_timeout(400)
        await pg.fill('#sf input[name=datum]','2026-06-03'); await pg.fill('#sf input[name=begin]','60'); await pg.fill('#sf input[name=eind]','70')
        await pg.fill('#sf input[name=van]',A); await pg.fill('#sf input[name=naar]',B); await pg.click('#sdone'); await pg.wait_for_timeout(300)
        check('overlappen' in await pg.inner_text('#serr'),'overlap binnen de nieuwe auto gemeld')
        await pg.fill('#sf input[name=datum]','2026-04-01'); await pg.fill('#sf input[name=begin]','60'); await pg.fill('#sf input[name=eind]','70'); await pg.click('#sdone'); await pg.wait_for_timeout(500)
        rides=await pg.evaluate("()=>new Promise(r=>{const q=indexedDB.open('rittenregistratie');q.onsuccess=()=>{const t=q.result.transaction('rides').objectStore('rides').getAll();t.onsuccess=()=>r(t.result)}})")
        check(any(r['datum']=='2026-04-01' and r['begin']==60 for r in rides),'zelfde standen bij de oude auto: geen overlap met de nieuwe, rit bewaard')
        # 4. Overzicht: privégrens over beide auto's, export per auto
        await pg.click('.tabbar [data-tab=overzicht]'); await pg.wait_for_timeout(300)
        ov=await pg.inner_text('#ov'); print('4. export:',[l for l in ov.split('\n') if l.startswith('Deel')])
        check(ov.startswith('Privékilometers 2026\n100van 500 km'),'privégrens over beide auto\'s, naar rato vanaf de oude start')
        check('Deel 2026 als PDF · XX-111-X' in ov and 'Deel 2026 als PDF · YY-222-Y' in ov,'export per auto')
        csv={}
        for k in ('XX-111-X','YY-222-Y'):
            async with pg.expect_download() as dl: await pg.click(f'#ov [data-act=export]:has-text("{k}")')
            d=await dl.value; csv[k]=open(await d.path(),encoding='utf-8-sig').read().splitlines(); await dismiss(pg,1500)
            check(d.suggested_filename==f'Rittenregistratie {k} 2026.csv',f'bestandsnaam {k}')
        print('   oud :',csv['XX-111-X'][1],'| ritten',len([l for l in csv['XX-111-X'] if l[:2].isdigit()]))
        print('   nieuw:',csv['YY-222-Y'][1],'| ritten',len([l for l in csv['YY-222-Y'] if l[:2].isdigit()]))
        check('XX-111-X' in csv['XX-111-X'][1] and '01-06-2026' in csv['XX-111-X'][1] and len([l for l in csv['XX-111-X'] if l[:2].isdigit()])==3,'export oude auto: eigen kop met periode en eigen ritten')
        check('YY-222-Y' in csv['YY-222-Y'][1] and len([l for l in csv['YY-222-Y'] if l[:2].isdigit()])==1 and any('naar rato' in l for l in csv['YY-222-Y']),'export nieuwe auto: eigen ritten en naar rato')
        check(not any('naar rato' in l for l in csv['XX-111-X']),'naar rato alleen bij de huidige auto')
        # 5. eerdere auto wijzigen: tot na de start van de huidige mag niet
        await pg.click('.tabbar [data-tab=inst]'); await pg.click('[data-autoedit]'); await pg.wait_for_timeout(400)
        await pg.fill('#sf input[name=tot]','2026-06-15'); await pg.click('#sdone'); await pg.wait_for_timeout(300)
        check('niet na de start' in await pg.inner_text('#serr'),'tot na de start van de huidige auto geweigerd')
        await pg.click('#sclose'); await pg.wait_for_timeout(450)
        # 6. back-up en terugzetten
        async with pg.expect_download() as dl: await pg.click('#backupBox [data-act=backup]')
        data=json.load(open(await (await dl.value).path()))
        check(data['versie']==5 and [a['kenteken'] for a in data['autos']]==['XX-111-X'] and data['car']['ratoSinds']=='2026-01-01','back-up bevat eerdere auto\'s')
        bad=dict(data); bad['autos']=data['autos']+[{'id':'x','kenteken':'<b>','tot':'nee'},{'id':'y','kenteken':'ZZ','sinds':'2026-05-01','tot':'2026-04-01'}]
        open(str(OUT/'autos.json'),'w').write(json.dumps(bad))
        await pg.set_input_files('#restoreFile',str(OUT/'autos.json')); await pg.wait_for_timeout(400); await pg.click('.alert button.d'); await pg.wait_for_timeout(600)
        check([a['kenteken'] for a in await pg.evaluate(KV,'autos')]==['XX-111-X'],'terugzetten: geldige auto terug, ongeldige weggelaten')
        old=dict(data); old.pop('autos'); old['versie']=4
        open(str(OUT/'autos_oud.json'),'w').write(json.dumps(old))
        await pg.set_input_files('#restoreFile',str(OUT/'autos_oud.json')); await pg.wait_for_timeout(400); await pg.click('.alert button.d'); await pg.wait_for_timeout(600)
        check(await pg.evaluate(KV,'autos')==[] and len(await pg.evaluate("()=>new Promise(r=>{const q=indexedDB.open('rittenregistratie');q.onsuccess=()=>{const t=q.result.transaction('rides').objectStore('rides').getAll();t.onsuccess=()=>r(t.result)}})"))==4,'oude back-up zonder auto\'s werkt')
        # 7. verwijderen: ritten blijven, horen bij de huidige auto (dan wel een gat)
        await pg.set_input_files('#restoreFile',str(OUT/'autos.json')); await pg.wait_for_timeout(400); await pg.click('.alert button.d'); await pg.wait_for_timeout(600)
        await pg.click('[data-autoedit]'); await pg.wait_for_timeout(400); await pg.click('[data-act=delauto]'); await pg.wait_for_timeout(300); await pg.click('.alert button.d'); await pg.wait_for_timeout(500)
        await pg.click('.tabbar [data-tab=ritten]'); await pg.wait_for_timeout(300)
        check(await pg.evaluate(KV,'autos')==[] and await pg.eval_on_selector_all('.gapcell','e=>e.length')>0,'auto verwijderd: ritten blijven, teller sluit dan niet meer aan')
        print('hosts:',hosts,'| fouten:',errs)
        check(hosts=={'localhost:8765'} and not errs,'geen andere hosts en geen paginafouten')
        await b.close()
asyncio.run(main())
finish()
