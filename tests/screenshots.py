# README-screenshots met verzonnen gegevens. Viewport 393x852 @3x, verkleind naar 590 breed.
import asyncio, re, time
import sys,os;sys.path.insert(0,os.path.dirname(__file__))
from _common import *
serve()
from PIL import Image
from playwright.async_api import async_playwright
H=(52.15610,5.38780); K=(51.9848,5.8988)
T='Voorbeeldstraat 12, 1234 AB Dorp'; O='Werkweg 5, 2345 CD Stad'; C='Klantlaan 40, 3456 EF Plaats'
favs=[{'id':'f1','label':'Thuis','adres':T,'karakter':'','straal':200,'lat':H[0],'lon':H[1]},
      {'id':'f2','label':'Kantoor','adres':O,'karakter':'zakelijk','straal':200,'lat':K[0],'lon':K[1]}]
def r(i,d,b,e,v,n,s,t,k='zakelijk',bron=''):
    return {'id':'r%d'%i,'datum':d,'begin':b,'eind':e,'van':v,'naar':n,'karakter':k,'start':d+'T'+s+':00+01:00','eindtijd':d+'T'+t+':00+01:00','route':'','omrij':0,'bijz':'','bron':bron}
rides=[r(1,'2026-12-03',18480,18502,T,O,'08:10','08:41'),r(2,'2026-12-03',18502,18524,O,T,'17:05','17:38'),
       r(3,'2026-12-04',18524,18611,T,C,'07:50','09:02',bron='foto'),r(4,'2026-12-04',18611,18652,C,O,'11:30','12:15',bron='foto'),r(5,'2026-12-04',18652,18674,O,T,'17:10','17:41'),
       r(6,'2026-12-05',18674,18712,T,'','10:00','10:45','prive'),r(7,'2026-12-05',18712,18750,'',T,'15:00','15:40','prive'),
       r(8,'2026-12-07',18750,18772,T,O,'08:05','08:37',bron='ritlog'),r(9,'2026-12-07',18772,18794,O,T,'16:50','17:22',bron='ritlog')]
drafts=[{'id':'d1','log':'2026-12-08T07:02:00.000Z','start':'2026-12-08T07:02:00.000Z','eindtijd':'2026-12-08T07:33:00.000Z','van':T,'naar':O,'vlat':52.1563,'vlon':5.3879,'nlat':51.9852,'nlon':5.8992,'hemels':7.9},
        {'id':'d2','log':'2026-12-08T11:15:00.000Z','start':'2026-12-08T11:15:00.000Z','eindtijd':'2026-12-08T12:20:00.000Z','van':O,'naar':'','vlat':51.9852,'vlon':5.8992,'nlat':52.5168,'nlon':6.0830,'hemels':16.2},
        {'id':'d3','log':'2026-12-08T15:40:00.000Z','start':'2026-12-08T15:40:00.000Z','eindtijd':'2026-12-08T16:31:00.000Z','van':'','naar':T,'vlat':52.5168,'vlon':6.0830,'nlat':52.1562,'nlon':5.3878,'hemels':21.0}]
SEED="""(data)=>new Promise(res=>{const q=indexedDB.open('rittenregistratie',1);q.onupgradeneeded=()=>{const d=q.result;d.createObjectStore('rides',{keyPath:'id'});d.createObjectStore('kv')};q.onsuccess=()=>{const t=q.result.transaction(['rides','kv'],'readwrite');data.rides.forEach(x=>t.objectStore('rides').put(x));const kv=t.objectStore('kv');kv.put(data.favs,'favs');kv.put(data.drafts,'drafts');kv.put({naam:'Voorbeeld Gebruiker',merk:'Merk',type:'Model',kenteken:'XX-123-X',sinds:'2026-01-01'},'car');kv.put({lastBackup:new Date().toISOString(),changes:0,ritlogGelezen:new Date().toISOString()},'meta');t.oncomplete=()=>res(1)}})"""
def fin(src,dst):
    im=Image.open(src);im=im.resize((590,round(im.height*590/im.width)),Image.LANCZOS);im.save(dst,optimize=True)
async def main():
    async with async_playwright() as p:
        b=await launch(p)
        ctx=await b.new_context(viewport={'width':393,'height':852},device_scale_factor=3,color_scheme='light',is_mobile=True,has_touch=True,geolocation={'latitude':H[0],'longitude':H[1]},permissions=['geolocation'],timezone_id='Europe/Amsterdam',locale='nl-NL')
        await ctx.add_init_script("Object.defineProperty(navigator,'standalone',{get:()=>true})")
        pg=await ctx.new_page()
        await pg.goto('http://localhost:8765/index.html');await pg.evaluate(SEED,{'rides':rides,'favs':favs,'drafts':drafts});await pg.reload();await pg.wait_for_timeout(900)
        await pg.screenshot(path=str(OUT/'raw-ritten.png'))
        await pg.click('#drafts [data-draft="d2"]');await pg.wait_for_timeout(500)
        await pg.screenshot(path=str(OUT/'raw-rit-controleren.png'));await pg.click('#sclose');await pg.wait_for_timeout(500)
        await pg.click('.tabbar [data-tab=overzicht]');await pg.wait_for_timeout(400);await pg.screenshot(path=str(OUT/'raw-overzicht.png'))
        await pg.click('.tabbar [data-tab=ritten]');await pg.wait_for_timeout(300)
        await pg.set_input_files('#camIn',str(PHOTOS/'5-zonder-gps.jpg'))
        await wait_text(pg,'#readState','herkend|zeker');await pg.wait_for_timeout(1400)
        await pg.screenshot(path=str(OUT/'raw-foto.png'));print('foto:',await pg.input_value('#readIn'),await pg.inner_text('#locTitle'))
        await b.close()
    for a,d in [('ritten','ritten'),('rit-controleren','rit-controleren'),('overzicht','overzicht'),('foto','fotoherkenning')]:
        fin(str(OUT/f'raw-{a}.png'),str(ROOT/'docs'/f'{d}.png'))
asyncio.run(main())
