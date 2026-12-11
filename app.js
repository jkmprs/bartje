{
/* ---------- hulpjes ---------- */
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>ymd(new Date());
const nlDate=s=>{if(!s)return'';const[y,m,d]=s.split('-');return d+'-'+m+'-'+y};
const fmt=n=>n==null||n===''?'':Number(n).toLocaleString('nl-NL');
const toInt=v=>{const s=String(v??'').replace(/[^\d]/g,'');return s===''?null:parseInt(s,10)};
const MND=['januari','februari','maart','april','mei','juni','juli','augustus','september','oktober','november','december'];
const MK=['jan','feb','mrt','apr','mei','jun','jul','aug','sep','okt','nov','dec'];
const WD=['zo','ma','di','wo','do','vr','za'];
const dayOf=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const hhmm=iso=>{if(!iso)return'';const d=new Date(iso);return pad(d.getHours())+':'+pad(d.getMinutes())};
const longTime=d=>d?`${WD[d.getDay()]} ${d.getDate()} ${MK[d.getMonth()]} · ${pad(d.getHours())}:${pad(d.getMinutes())}`:'';
const newId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const norm=a=>String(a||'').trim().toLowerCase();
const same=(a,b)=>norm(a)===norm(b)&&norm(a)!=='';
const dist=(a,b,c,d)=>{const R=6371e3,r=x=>x*Math.PI/180;const x=r(d-b)*Math.cos(r((a+c)/2)),y=r(c-a);return Math.sqrt(x*x+y*y)*R};
const CHEV='<svg class="chev" viewBox="0 0 8 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 1l6 6-6 6"/></svg>';
const PIN='<svg width="14" height="16" viewBox="0 0 14 16" fill="currentColor"><path d="M7 0a6 6 0 0 0-6 6c0 4.2 6 10 6 10s6-5.8 6-10a6 6 0 0 0-6-6zm0 8.2A2.2 2.2 0 1 1 7 3.8a2.2 2.2 0 0 1 0 4.4z"/></svg>';
const HOUSE='<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M8 1.5 1 7.6l1 1.1 1-.9V14a1 1 0 0 0 1 1h3v-4h2v4h3a1 1 0 0 0 1-1V7.8l1 .9 1-1.1z"/></svg>';
const CAM='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 8.2A2.2 2.2 0 0 1 5.2 6h2.3l1.6-2.2h5.8L16.5 6h2.3A2.2 2.2 0 0 1 21 8.2v9.6a2.2 2.2 0 0 1-2.2 2.2H5.2A2.2 2.2 0 0 1 3 17.8z"/><circle cx="12" cy="12.6" r="3.7"/></svg>';
const PLUS='<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" style="position:relative;z-index:1"><path d="M10 4v12M4 10h12"/></svg>';
const SHARE='<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="position:relative;z-index:1"><path d="M10 2.5v10M6.5 6 10 2.5 13.5 6"/><path d="M6 9H5a1.5 1.5 0 0 0-1.5 1.5v6A1.5 1.5 0 0 0 5 18h10a1.5 1.5 0 0 0 1.5-1.5v-6A1.5 1.5 0 0 0 15 9h-1"/></svg>';

/* ---------- opslag (IndexedDB) ---------- */
const DB={
  db:null,
  open(){return new Promise((res,rej)=>{const r=indexedDB.open('rittenregistratie',1);r.onupgradeneeded=()=>{const d=r.result;d.createObjectStore('rides',{keyPath:'id'});d.createObjectStore('kv')};r.onsuccess=()=>{this.db=r.result;res()};r.onerror=()=>rej(r.error)})},
  run(store,mode,fn){return new Promise((res,rej)=>{const t=this.db.transaction(store,mode);const q=fn(t.objectStore(store));t.oncomplete=()=>res(q&&q.result);t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error)})},
  all(){return this.run('rides','readonly',s=>s.getAll())},
  putMany(list){return this.run('rides','readwrite',s=>{list.forEach(r=>s.put(r))})},
  del(id){return this.run('rides','readwrite',s=>s.delete(id))},
  replaceAll(list){return this.run('rides','readwrite',s=>{s.clear();list.forEach(r=>s.put(r))})},
  get(k){return this.run('kv','readonly',s=>s.get(k))},
  set(k,v){return this.run('kv','readwrite',s=>s.put(v,k))}
};
const S={rides:[],car:{},favs:[],meta:{},places:[],drafts:[]};
let tab='ritten',year=new Date().getFullYear(),limit=150,sheet=null;
const standalone=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;

async function persist(){try{if(navigator.storage&&navigator.storage.persist&&!(await navigator.storage.persisted()))await navigator.storage.persist()}catch(e){}}
async function saveRides(list){await DB.putMany(list);for(const r of list){const i=S.rides.findIndex(x=>x.id===r.id);i<0?S.rides.push(r):S.rides[i]=r}S.meta.changes=(S.meta.changes||0)+list.length;await DB.set('meta',S.meta);persist();render()}
const saveRide=r=>saveRides([r]);
async function removeRide(id){await DB.del(id);S.rides=S.rides.filter(x=>x.id!==id);S.meta.changes=(S.meta.changes||0)+1;await DB.set('meta',S.meta);render()}
async function setKV(k,v){S[k]=v;await DB.set(k,v)}

/* ---------- berekeningen ---------- */
const sorted=()=>S.rides.slice().sort((a,b)=>a.datum<b.datum?-1:a.datum>b.datum?1:(a.begin??0)-(b.begin??0));
/* ---------- auto's: de huidige en eerdere ---------- */
// S.car is de huidige auto, met de naam van de bestuurder en de instellingen. S.autos zijn eerdere auto's, elk met
// een periode. Een rit hoort bij de auto van zijn datum: bij de eerste eerdere auto waarvan "tot" (de inleverdatum)
// na de datum ligt, anders bij de huidige. Een rit op de wisseldag hoort dus al bij de nieuwe auto.
// Een kilometerteller loopt per auto: gaten, overlap en de laatste stand worden alleen binnen één auto bekeken.
const autosSorted=()=>(S.autos||[]).slice().sort((a,b)=>a.tot<b.tot?-1:a.tot>b.tot?1:0);
const autoIdFor=(datum,list=autosSorted())=>{const a=list.find(a=>datum<a.tot);return a?a.id:'cur'};
const autoOf=id=>id==='cur'?S.car:(S.autos||[]).find(a=>a.id===id)||S.car;
const autoLabel=a=>[[a.merk,a.type].filter(Boolean).join(' '),a.kenteken].filter(Boolean).join(' · ')||'auto';
function annotated(){let prev={};const per={};const al=autosSorted();return sorted().map(r=>{const auto=autoIdFor(r.datum,al);const nr=per[r.datum]=(per[r.datum]||0)+1;let gap=0;const p=prev[auto];if(p&&p.eind!=null&&r.begin!=null)gap=r.begin-p.eind;prev[auto]=r;const km=r.eind!=null&&r.begin!=null?r.eind-r.begin:null;return{...r,auto,nr,km,gap}})}
function stats(list){let zak=0,pri=0,tot=0;for(const r of list){if(r.km==null)continue;tot+=r.km;const om=Math.min(r.omrij||0,r.km);if(r.karakter==='prive')pri+=r.km;else{zak+=r.km-om;pri+=om}}return{zak,pri,tot}}
const openRide=()=>S.rides.find(r=>r.eind==null);
const lastDone=()=>{const al=autosSorted();const d=sorted().filter(r=>r.eind!=null&&autoIdFor(r.datum,al)==='cur');return d[d.length-1]};
const inYear=(list,y)=>list.filter(r=>r.datum&&+r.datum.slice(0,4)===y);
function suggestEnd(van,naar,begin){if(begin==null||!van||!naar)return null;const m=sorted().filter(r=>r.eind!=null&&same(r.van,van)&&same(r.naar,naar)).pop();return m?{eind:begin+(m.eind-m.begin),datum:m.datum}:null}
function addrSet(){const s=new Map();S.favs.forEach(f=>f.adres&&s.set(norm(f.adres),f.adres));sorted().reverse().forEach(r=>{[r.naar,r.van].forEach(a=>a&&!s.has(norm(a))&&s.set(norm(a),a))});return[...s.values()].slice(0,40)}
const favByAddr=a=>S.favs.find(f=>same(f.adres,a));
const isHome=f=>!!f&&/^thuis/i.test(f.label||'');
const placeName=a=>{const f=favByAddr(a);return f&&f.label?f.label:a||'adres onbekend'};

/* ---------- plekken herkennen, volledig op dit toestel ---------- */
// Standaard gaat er NOOIT een locatie of adres naar buiten. Een plek wordt herkend aan:
// 1. een vast adres (Instellingen) met een vastgelegde locatie, binnen de straal van dat adres (standaard 200 m).
//    Dan wordt altijd precies het vaste adres ingevuld, nooit een adres een paar huizen verderop;
// 2. een plek die de app eerder heeft geleerd: een locatie met het adres dat je er toen bij typte, binnen 150 m.
// Onbekende plek: je typt het adres zelf, en de app onthoudt het voor de volgende keer.
// Alleen als de gebruiker "Onbekend adres online opzoeken" aanzet (standaard uit), vraagt de app bij een
// onbekende plek het dichtstbijzijnde adres op bij de Locatieserver van PDOK. Dat is het enige verzoek naar buiten.
const STRALEN=[100,200,300,500];
const straalVan=f=>STRALEN.includes(f&&f.straal)?f.straal:200;
function here(){return new Promise((res,rej)=>{if(!navigator.geolocation)return rej(new Error('geen'));navigator.geolocation.getCurrentPosition(p=>res({lat:p.coords.latitude,lon:p.coords.longitude,acc:p.coords.accuracy}),rej,{enableHighAccuracy:true,timeout:12000,maximumAge:60000})})}
function placeFor(lat,lon){
  let best=null;
  for(const f of S.favs){if(f.lat==null)continue;const d=dist(lat,lon,f.lat,f.lon);if(d<=straalVan(f)&&(!best||d<best.d))best={adres:f.adres,fav:f,d}}
  if(best)return{adres:best.adres,fav:best.fav,d:Math.round(best.d)};
  for(const p of S.places){const d=dist(lat,lon,p.lat,p.lon);if(d<=150&&(!best||d<best.d))best={adres:p.adres,d}}
  if(best)return{adres:best.adres,fav:favByAddr(best.adres)||null,d:Math.round(best.d),learned:true};
  return{adres:'',fav:null};
}
// Onthoud dat dit adres op deze plek ligt. Bestaat de plek al (binnen 75 m, zelfde adres), dan wordt die bijgewerkt.
async function learnPlace(adres,lat,lon){
  adres=String(adres||'').trim();if(!adres||lat==null||lon==null)return;
  const i=S.places.findIndex(p=>same(p.adres,adres)&&dist(lat,lon,p.lat,p.lon)<=75);
  if(i>=0)S.places[i]={...S.places[i],n:(S.places[i].n||1)+1};else S.places.push({adres,lat:+lat.toFixed(5),lon:+lon.toFixed(5),n:1});
  if(S.places.length>500)S.places=S.places.sort((a,b)=>(b.n||1)-(a.n||1)).slice(0,500);
  const f=S.favs.find(f=>same(f.adres,adres)&&f.lat==null);if(f){f.lat=+lat.toFixed(5);f.lon=+lon.toFixed(5);await DB.set('favs',S.favs)}
  await DB.set('places',S.places);
}
// Online opzoeken (opt-in): alleen de afgeronde locatie gaat mee, geen adres, rit of ander gegeven.
const online=()=>S.meta.adresOpzoeken===true;
const PDOK='https://api.pdok.nl/bzk/locatieserver/search/v3_1/reverse';
async function lookupAddr(lat,lon){
  if(!online()||lat==null||lon==null||!navigator.onLine)return'';
  const ac=new AbortController();const tm=setTimeout(()=>ac.abort(),6000);
  try{
    const u=`${PDOK}?lat=${(+lat).toFixed(5)}&lon=${(+lon).toFixed(5)}&type=adres&rows=1&fl=straatnaam,huis_nlt,postcode,woonplaatsnaam,afstand`;
    const r=await fetch(u,{signal:ac.signal,credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'});if(!r.ok)return'';
    const x=((await r.json()).response||{}).docs?.[0];if(!x||!(+x.afstand<=100))return'';
    const st=txt(x.straatnaam,60),nr=txt(String(x.huis_nlt??''),12),pc=txt(x.postcode,7).replace(/\s/g,''),pl=txt(x.woonplaatsnaam,60);
    if(!st||!pl)return'';return`${st}${nr?' '+nr:''}, ${/^\d{4}[A-Z]{2}$/.test(pc)?pc.slice(0,4)+' '+pc.slice(4)+' ':''}${pl}`;
  }catch(e){return''}finally{clearTimeout(tm)}}
async function setOnline(on){
  if(on&&await ask('Adressen online opzoeken?','Bij een plek die Bartje nog niet kent, gaat je locatie dan naar de Locatieserver van PDOK (Kadaster). Daar is te zien vanaf welk IP-adres en wanneer je waar was. Je ritten en kilometerstanden gaan niet mee. Bekende plekken en vaste adressen blijven op deze iPhone.',[['Annuleer',''],['Zet aan','d']])!==1)on=false;
  S.meta.adresOpzoeken=on;await DB.set('meta',S.meta);renderInst();if(on)toast('Onbekende adressen worden online opgezocht')}
const placeFromLearned=adres=>S.places.filter(p=>same(p.adres,adres)).sort((a,b)=>(b.n||1)-(a.n||1))[0];

/* ---------- back-upherinnering ---------- */
// Alles staat alleen op deze iPhone; de back-up in iCloud Drive is het vangnet.
// Herinneren: nooit een back-up, een week oud met wijzigingen, of een nieuwe maand begonnen (maandafsluiting).
function backupState(){
  if(!S.rides.length)return null;
  const lb=S.meta.lastBackup?new Date(S.meta.lastBackup):null;
  if(!lb)return{title:'Nog geen back-up',text:'Je ritten staan alleen op deze iPhone. Bewaar een kopie in iCloud Drive, dan raak je niets kwijt.',btn:'Maak nu een back-up',act:'backup'};
  const now=new Date();const days=Math.floor((now-lb)/864e5);
  const prevMonth=new Date(now.getFullYear(),now.getMonth()-1,1);const pm=ymd(prevMonth).slice(0,7);
  const ridesPrev=S.rides.some(r=>r.datum&&r.datum.slice(0,7)===pm);
  if(ridesPrev&&lb<new Date(now.getFullYear(),now.getMonth(),1))return{title:`${MND[prevMonth.getMonth()][0].toUpperCase()+MND[prevMonth.getMonth()].slice(1)} afsluiten`,text:'Een nieuwe maand is begonnen. Deel de export met je werkgever als dat nodig is, en bewaar een back-up in iCloud Drive.',btn:'Back-up maken',act:'backup'};
  if(days>=7&&S.meta.changes)return{title:`Laatste back-up ${days} dagen geleden`,text:`Sindsdien ${S.meta.changes===1?'is er 1 wijziging':'zijn er '+S.meta.changes+' wijzigingen'}. Bewaar een nieuwe kopie in iCloud Drive.`,btn:'Maak nu een back-up',act:'backup'};
  return null;
}

/* ---------- weergave: Ritten ---------- */
function quickHTML(){const q=quickRoutes();return q.length?`<div class="quick"><span>Vaste routes</span>${q.map((x,i)=>`<button type="button" class="chip" data-quick="${i}">${esc(placeName(x.naar))} · ${fmt(x.km)} km</button>`).join('')}</div>`:''}
/* ---------- privégrens: 500 km per kalenderjaar, of naar rato ---------- */
// Heb je de auto maar een deel van het jaar, dan geldt (Belastingdienst) maanden/12 x 500 km.
// "Tot" is de inleverdatum: die dag telt niet mee. Ingeleverd op 1 juni geeft 5/12 x 500 = 208 km.
// Een gedeeltelijke maand telt naar het aantal dagen in die maand. Afgerond naar beneden, dan zit je nooit te ruim.
// Alleen privékilometers binnen de periode tellen mee: na een wisseling van werkgever niet die van de oude auto.
// Als optie: wie halverwege het jaar alleen van auto wisselt, laat naar rato uit en telt met 500 km over het hele jaar.
function period(y){
  const c=S.car;if(!c.naarRato)return null;
  let a=new Date(y,0,1),b=new Date(y,11,31);
  const s0=isDate(c.ratoSinds)?c.ratoSinds:c.sinds;  // na een nieuwe auto bij dezelfde werkgever: de oude startdatum
  if(isDate(s0)){const d=dayOf(s0);if(d>a)a=d}
  if(isDate(c.tot)){const d=dayOf(c.tot);d.setDate(d.getDate()-1);if(d<b)b=d}
  return{a,b}}
function rato(y){
  const p=period(y);if(!p)return null;
  let m=0;for(let i=0;i<12;i++){const dim=new Date(y,i+1,0).getDate();const s0=new Date(y,i,1),e0=new Date(y,i,dim);
    const s1=p.a>s0?p.a:s0,e1=p.b<e0?p.b:e0;if(e1>=s1)m+=(Math.round((e1-s1)/864e5)+1)/dim}
  return{maanden:m,km:Math.floor(500*m/12+1e-9)}}
// Privékilometers die tegen de grens van jaar y tellen.
function priFor(list,y){const p=period(y);return stats(p?list.filter(r=>{const d=dayOf(r.datum);return d>=p.a&&d<=p.b}):list).pri}
/* ---------- kilometerbudget (lease), optioneel ---------- */
// Het aantal kilometers per jaar uit je leasecontract. Bartje rekent alleen op dit toestel uit of je op dit tempo
// binnen blijft. Per kalenderjaar, binnen de periode dat de auto ter beschikking staat ("tot" telt niet mee).
const budgetKm=()=>{const n=toInt(S.car.budget);return n&&n>=1000&&n<=500000?n:null};
function budgetFor(y,tot,now=new Date()){
  const b=budgetKm();if(!b)return null;const c=S.car;
  let a=new Date(y,0,1),e=new Date(y,11,31);
  if(isDate(c.sinds)){const d=dayOf(c.sinds);if(d>a)a=d}
  if(isDate(c.tot)){const d=dayOf(c.tot);d.setDate(d.getDate()-1);if(d<e)e=d}
  const t=new Date(now.getFullYear(),now.getMonth(),now.getDate());
  if(e<a||t<a)return{b,tot,wait:true};
  if(t>e)return{b,tot,done:true};
  const gone=Math.round((t-a)/864e5)+1,all=Math.round((e-a)/864e5)+1;
  if(gone<14||!tot)return{b,tot,wait:true};
  const prog=Math.round(tot/gone*all),weeks=(all-gone)/7;
  return{b,tot,prog,perWeek:weeks>0&&b>tot?Math.round((b-tot)/weeks):null}}
function budgetHTML(y,tot){
  const r=budgetFor(y,tot);if(!r)return'';const{b}=r;const v=r.prog??tot;
  const txt=r.done?(tot<=b?`Binnen je budget: ${fmt(b-tot)} km over.`:`${fmt(tot-b)} km boven je budget.`)
    :r.wait?`Nog ${fmt(Math.max(0,b-tot))} km over. Na twee weken ritten volgt een prognose.`
    :tot>=b?`Je budget is al op: ${fmt(tot-b)} km erboven.`
    :r.prog<=b?`Op dit tempo kom je uit op ${fmt(r.prog)} km, ${fmt(b-r.prog)} km onder je budget. Nog ${fmt(b-tot)} km over${r.perWeek!=null?`, ongeveer ${fmt(r.perWeek)} km per week`:''}.`
    :`Op dit tempo kom je uit op ${fmt(r.prog)} km, ${fmt(r.prog-b)} km boven je budget. Om binnen te blijven: hooguit ${fmt(r.perWeek)} km per week.`;
  return`<div class="hero" id="budget" style="margin-top:14px"><div class="lbl">Kilometerbudget ${y}</div><div class="odo num">${fmt(tot)}<small>van ${fmt(b)} km</small></div>
  <div class="track" style="height:10px;border-radius:5px;margin-top:10px"><i class="${lvl(v,b)}" style="width:${pctOf(tot,b)}%"></i></div>
  <div class="from" style="margin:10px 0 0">${txt}</div></div>`}
const limitFor=y=>{const r=rato(y);return r?r.km:500};
const pctOf=(pri,lim)=>lim>0?Math.min(100,pri/lim*100):pri>0?100:0;
const lvl=(pri,lim)=>pri>lim?'over':pri>=lim*.8?'warn':'';
function meterHTML(pri){const lim=limitFor(new Date().getFullYear());return`<div class="mini"><span>Privé dit jaar</span><span>${fmt(pri)} van ${fmt(lim)} km</span></div><div class="track"><i class="${lvl(pri,lim)}" style="width:${pctOf(pri,lim)}%"></i></div>`}
function renderRitten(){
  const c=S.car;const car=[c.merk,c.type].filter(Boolean).join(' ');
  $('#carLine').textContent=car||c.kenteken?[car,c.kenteken].filter(Boolean).join(' · '):'Stel je auto in bij Instellingen.';
  let notes='';
  if(!standalone)notes+=`<div class="banner"><svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="var(--tint)" stroke-width="2" stroke-linecap="round"><path d="M11 2v12M6.5 6.5 11 2l4.5 4.5"/><path d="M5 10H4v10h14V10h-1"/></svg><div><b>Zet Bartje op je beginscherm</b>Tik in Safari op het deelsymbool en kies "Zet op beginscherm". Alleen zo blijven je ritten bewaard en opent de app schermvullend.</div></div>`;
  const bk=backupState();
  if(bk)notes+=`<div class="banner"><svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="var(--orange)" stroke-width="2" stroke-linecap="round"><path d="M6 17a4.5 4.5 0 0 1-.6-9A6 6 0 0 1 17 9a4 4 0 0 1 0 8"/><path d="M11 11v7M8 15l3 3 3-3"/></svg><div><b>${esc(bk.title)}</b>${esc(bk.text)}<br><button type="button" data-act="${bk.act}">${esc(bk.btn)}</button></div></div>`;
  $('#notes').innerHTML=notes;
  const o=openRide(),last=lastDone();const cy=new Date().getFullYear(),pri=priFor(inYear(annotated(),cy),cy);
  const ofav=o&&favByAddr(o.van);
  const lastPlace=last&&last.naar?(favByAddr(last.naar)?.label||last.naar.split(',').pop().trim().replace(/^\d{4}\s?[A-Z]{2}\s/,'')):'';
  $('#hero').innerHTML=o
    ?`<div class="live"><span class="dot"></span>Onderweg sinds ${esc(hhmm(o.start))||'vandaag'}</div><div class="odo num">${fmt(o.begin)}<small>km</small></div><div class="from">Beginstand · vanaf ${ofav&&ofav.label?esc(ofav.label)+', ':''}${esc(o.van||'onbekend adres')}</div><button class="btn-big" type="button" data-act="finish">Rit afronden</button><div class="btn-row"><button class="btn-big gray" type="button" data-act="cam">${CAM}Met foto</button><button class="btn-big gray" type="button" data-ride="${esc(o.id)}" data-edit="1">Wijzig vertrek</button></div>${meterHTML(pri)}`
    :`<div class="lbl">Kilometerstand</div><div class="odo num">${last?fmt(last.eind):'0'}<small>km</small></div><div class="from">${last?'Na je laatste rit op '+dayOf(last.datum).getDate()+' '+MK[+last.datum.slice(5,7)-1]+(lastPlace?', naar '+esc(lastPlace):''):'Nog geen ritten. Start je eerste rit, of maak een foto van het dashboard.'}</div><button class="btn-big" type="button" data-act="start">Rit starten</button><div class="btn-row"><button class="btn-big gray" type="button" data-act="cam">${CAM}Met foto</button><button class="btn-big gray" type="button" data-act="new">Achteraf invoeren</button></div>${quickHTML()}${meterHTML(pri)}`;
  const all=annotated().reverse();
  if(!all.length){$('#list').innerHTML='<p class="empty">Je ritten verschijnen hier, per maand.</p>';return}
  const shown=all.slice(0,limit);const groups=[];
  shown.forEach(r=>{const k=r.datum.slice(0,7);let g=groups[groups.length-1];if(!g||g.k!==k)groups.push(g={k,rs:[]});g.rs.push(r)});
  const nm=a=>{const f=favByAddr(a);return f&&f.label?`<b style="font-weight:600">${esc(f.label)}</b>`:esc(a)};
  $('#list').innerHTML=groups.map(g=>{const s=stats(g.rs);const mn=MND[+g.k.slice(5)-1];return`<div class="hdr">${mn[0].toUpperCase()+mn.slice(1)} ${g.k.slice(0,4)} <span style="color:var(--sec);font-weight:400">· ${fmt(s.tot)} km</span></div><div class="group">`+g.rs.map(r=>{const d=dayOf(r.datum);const pr=r.karakter==='prive';
    const route=pr&&!r.van&&!r.naar?'Privérit':`${r.van?nm(r.van):(pr?'Privérit':'Beginadres ontbreekt')}<div class="to">${r.naar?'naar '+nm(r.naar):r.km==null?'naar …':pr?'privérit, adres niet nodig':'eindadres ontbreekt'}</div>`;
    const meta=[r.auto!=='cur'?esc(autoOf(r.auto).kenteken||'eerdere auto'):'',`rit ${r.nr}`,r.start&&r.eindtijd?`${hhmm(r.start)}–${hhmm(r.eindtijd)}`:'',r.km==null?'':`${fmt(r.begin)} → ${fmt(r.eind)}`,r.route?'afwijkende route':'',r.omrij?`${r.omrij} km omrijden`:''].filter(Boolean).join(' · ');
    const tag=r.km==null?'<span class="tag o">Onderweg</span>':pr?'<span class="tag p">Privé</span>':r.bron==='foto'?'<span class="tag f">Foto</span>':'';
    return`<button class="cell ride" type="button" data-ride="${esc(r.id)}"><span class="day"><small>${WD[d.getDay()]}</small><b>${d.getDate()}</b></span><span class="route">${route}<div class="meta">${meta}</div></span><span class="km num">${r.km==null?'':fmt(r.km)+' km'}<br>${tag}</span>${CHEV}</button>`+
      (r.gap?`<div class="cell gapcell">${r.gap>0?fmt(r.gap)+' km tussen deze en de vorige rit is niet geregistreerd. <button type="button" class="chip" data-gap="'+esc(r.id)+'">Gat opvullen</button>':'Beginstand ligt '+fmt(-r.gap)+' km onder de vorige eindstand.'}</div>`:'')}).join('')+'</div>'}).join('')+
    (all.length>limit?`<div style="padding:16px"><button class="btn-big gray" type="button" data-act="more">Toon oudere ritten</button></div>`:'');
}

/* ---------- weergave: Overzicht ---------- */
const OK='<svg class="ok" viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="var(--green)"/><path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const BAD=c=>`<svg class="ok" viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="var(--${c})"/><path d="M12 6.5v7M12 16.8v.2" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg>`;
function renderOverzicht(){
  const ann=annotated();const ys=new Set([new Date().getFullYear(),year]);ann.forEach(r=>ys.add(+r.datum.slice(0,4)));
  $('#years').innerHTML=[...ys].sort((a,b)=>b-a).map(y=>`<button type="button" role="tab" aria-selected="${y===year}" class="${y===year?'on':''}" data-year="${y}">${y}</button>`).join('');
  const list=inYear(ann,year);const s=stats(list),pri=priFor(list,year);const gaps=list.filter(r=>r.gap).length;const open=list.filter(r=>r.km==null).length;
  const months=[];for(let m=0;m<12;m++){const rs=list.filter(r=>+r.datum.slice(5,7)===m+1);if(rs.length)months.push({m,...stats(rs)})}
  const max=Math.max(1,...months.map(x=>x.tot));
  const missing=['naam','merk','type','kenteken','sinds'].filter(k=>!S.car[k]);
  const ids=autosIn(year);const firstGap=list.find(r=>r.gap),noAddr=list.filter(r=>r.karakter!=='prive'&&r.eind!=null&&(!r.van||!r.naar));
  const nowD=new Date(),closing=list.length>0&&(year<nowD.getFullYear()||(year===nowD.getFullYear()&&nowD.getMonth()===11));
  const exported=(S.meta.export||{})[year],backedUp=!!S.meta.lastBackup&&!S.meta.changes;
  const rt=rato(year),lim=limitFor(year);const mnd=m=>(Math.round(m*10)/10).toLocaleString('nl-NL');
  $('#ov').innerHTML=`
  <div class="hero" style="margin-top:14px"><div class="lbl">Privékilometers ${year}</div><div class="odo num">${fmt(pri)}<small>van ${fmt(lim)} km</small></div>
  <div class="track" style="height:10px;border-radius:5px;margin-top:10px"><i class="${lvl(pri,lim)}" style="width:${pctOf(pri,lim)}%"></i></div>
  <div class="from" style="margin:10px 0 0">${pri>lim?`De grens van ${fmt(lim)} km is overschreden. Dan is bijtelling van toepassing: overleg met je werkgever.`:`Nog ${fmt(lim-pri)} km over. ${rt?`Naar rato: de auto staat ${mnd(rt.maanden)} van de 12 maanden van ${year} ter beschikking, dus ${mnd(rt.maanden)}/12 × 500 km.`:'Onder de 500 km privé per jaar geldt geen bijtelling.'}`}</div></div>
  ${budgetHTML(year,stats(list.filter(r=>r.auto==='cur')).tot)}
  <div class="big3"><div><b class="num">${fmt(s.zak)}</b><span>km zakelijk</span></div><div><b class="num">${fmt(s.tot)}</b><span>km totaal</span></div><div><b class="num">${fmt(list.length)}</b><span>ritten</span></div></div>
  <div class="hdr">${closing?'Jaar afsluiten':'Controle'}</div><div class="group">
   <div class="cell">${gaps||open?BAD('red'):OK}<span class="grow">${gaps?`${gaps} ${gaps===1?'rit sluit':'ritten sluiten'} niet aan op de vorige kilometerstand`:open?'Er staat nog een rit open':'Kilometerstanden sluiten op elkaar aan'}</span>${firstGap?(firstGap.gap>0?`<button type="button" class="chip" style="background:var(--fill);color:var(--tint)" data-gap="${esc(firstGap.id)}">Gat opvullen</button>`:`<button type="button" class="chip" style="background:var(--fill);color:var(--tint)" data-ride="${esc(firstGap.id)}">Bekijk</button>`):''}</div>
   <div class="cell">${noAddr.length?BAD('orange'):OK}<span class="grow">${noAddr.length?`${noAddr.length} ${noAddr.length===1?'zakelijke rit mist':'zakelijke ritten missen'} een begin- of eindadres`:'Zakelijke ritten hebben begin- en eindadres'}</span>${noAddr.length?`<button type="button" class="chip" style="background:var(--fill);color:var(--tint)" data-ride="${esc(noAddr[0].id)}">Aanvullen</button>`:''}</div>
   ${S.drafts.length?`<div class="cell">${BAD('orange')}<span class="grow">${S.drafts.length} ${S.drafts.length===1?'rit':'ritten'} uit de ritlog nog controleren</span><button type="button" class="chip" style="background:var(--fill);color:var(--tint)" data-tab="ritten">Bekijk</button></div>`:''}
   <div class="cell">${missing.length?BAD('orange'):OK}<span class="grow">${missing.length?'Gegevens van auto of bestuurder ontbreken':'Gegevens van auto en bestuurder compleet'}</span>${missing.length?`<button type="button" class="chip" style="background:var(--fill);color:var(--tint)" data-tab="inst">Aanvullen</button>`:''}</div>
   ${closing?`<div class="cell">${exported?OK:BAD('orange')}<span class="grow">${exported?`Export van ${year} gedeeld op ${new Date(exported).toLocaleDateString('nl-NL',{day:'numeric',month:'long',year:'numeric'})}`:`Nog geen export van ${year} bewaard`}</span>${exported?'':`<button type="button" class="chip" style="background:var(--fill);color:var(--tint)" data-act="pdf">PDF</button>`}</div>
   <div class="cell">${backedUp?OK:BAD('orange')}<span class="grow">${backedUp?'Back-up bevat alle wijzigingen':'Wijzigingen nog niet in een back-up'}</span>${backedUp?'':`<button type="button" class="chip" style="background:var(--fill);color:var(--tint)" data-act="backup">Back-up</button>`}</div>`:''}
  </div>
  ${months.length?`<div class="hdr">Per maand <span style="color:var(--sec);font-weight:400">· zakelijk en <span style="color:var(--orange)">privé</span></span></div><div class="group">${months.map(x=>`<div class="cell mrow"><span>${MND[x.m]}</span><span class="mbar" aria-hidden="true"><i style="width:${x.zak/max*100}%"></i><i class="p" style="width:${x.pri/max*100}%"></i></span><span class="num" style="white-space:nowrap">${fmt(x.tot)} km</span></div>`).join('')}</div>`:'<p class="empty">Geen ritten in '+year+'.</p>'}
  <div class="hdr">Export</div><div class="group">
   ${ids.map(id=>{const k=ids.length>1?` · ${esc(autoOf(id).kenteken||'auto')}`:'';return`<button class="cell tint" type="button" data-act="export" data-auto="${esc(id)}"><span class="grow">Deel ${year} als Excel-bestand${k}</span>${CHEV}</button>
   <button class="cell tint" type="button" data-act="pdf" data-auto="${esc(id)}"><span class="grow">Deel ${year} als PDF${k}</span>${CHEV}</button>
   <button class="cell tint" type="button" data-act="copy" data-auto="${esc(id)}"><span class="grow">Kopieer als tabel${k}</span></button>`}).join('')}
  </div>
  <p class="ftr">Volgens het model van de Belastingdienst. Bewaar elk jaar een export: de Belastingdienst kan tot zeven jaar terug gegevens opvragen.</p>`;
}

/* ---------- weergave: Instellingen ---------- */
/* ---------- tips verbergen en terugzetten ---------- */
// Een tip in Instellingen kun je verbergen; onderaan Instellingen staat hij dan onder "Uitleg en tips".
const hiddenTips=()=>Array.isArray(S.meta.verborgenTips)?S.meta.verborgenTips:[];
async function setTip(key,hide){
  const h=new Set(hiddenTips());if(key==null)h.clear();else if(hide)h.add(key);else h.delete(key);
  S.meta.verborgenTips=[...h];await DB.set('meta',S.meta);renderTips();
  if(hide)toast('Verborgen. Terug te vinden onder Uitleg en tips');
  else if(key){const el=document.querySelector(`[data-tip="${CSS.escape(key)}"]`);if(el){if(el.tagName==='DETAILS')el.open=true;el.scrollIntoView({block:'center',behavior:'smooth'})}}}
function renderTips(){
  const h=hiddenTips(),seen=new Map();
  for(const el of document.querySelectorAll('[data-tip]')){el.hidden=h.includes(el.dataset.tip);if(el.dataset.tipTitle)seen.set(el.dataset.tip,el.dataset.tipTitle)}
  const hid=[...seen].filter(([k])=>h.includes(k));const box=$('#tipBox');if(!box)return;
  box.innerHTML=hid.length?hid.map(([k,t])=>`<button class="cell" type="button" data-showtip="${esc(k)}"><span class="grow">${esc(t)}</span><span class="val">Toon</span></button>`).join('')+(hid.length>1?`<button class="cell tint" type="button" data-showtip="">Toon alle tips weer</button>`:'')
    :`<div class="cell"><span class="grow">Alle tips staan zichtbaar</span></div>`}
function renderInst(){
  const hasHome=S.favs.some(isHome);
  $('#favList').innerHTML=S.favs.map(f=>`<button class="cell" type="button" data-fav="${esc(f.id)}"><span style="width:30px;height:30px;border-radius:50%;display:grid;place-items:center;flex:none;color:#fff;background:${isHome(f)?'var(--indigo)':'var(--tint)'}">${isHome(f)?HOUSE:PIN}</span><span class="grow"><span style="display:block">${esc(f.label||f.adres)}</span><span style="font-size:13px;color:var(--sec)">${esc(f.adres)}${f.karakter?' · '+(f.karakter==='prive'?'privé':'zakelijk'):''}${f.lat==null?' · locatie onbekend':' · binnen '+straalVan(f)+' m'}</span></span>${CHEV}</button>`).join('')+
   (hasHome?'':`<button class="cell tint" type="button" data-act="addhome">Thuisadres instellen</button>`)+`<button class="cell tint" type="button" data-act="addfav">Adres toevoegen</button>`;
  const lb=S.meta.lastBackup;
  $('#backupBox').innerHTML=`<div class="cell"><span class="grow">Laatste back-up</span><span class="val">${lb?new Date(lb).toLocaleDateString('nl-NL',{day:'numeric',month:'long',year:'numeric'}):'Nog nooit'}</span></div>
   <button class="cell tint" type="button" data-act="backup">Maak nu een back-up</button>
   <button class="cell tint" type="button" data-act="restore">Zet een back-up terug</button>`;
  const ml=$('#menuLog');if(ml)ml.hidden=!S.meta.ritlogGelezen;
  const rl=$('#logVal');if(rl)rl.textContent=S.meta.ritlogGelezen?new Date(S.meta.ritlogGelezen).toLocaleDateString('nl-NL',{day:'numeric',month:'long'}):'Nog niet';
  const sw=$('#onlineSw');if(sw)sw.checked=online();const pt=$('#privTitle');if(pt)pt.textContent=online()?'Er gaat bijna niets naar buiten':'Er gaat niets naar buiten';
  renderTips();
  const ab=$('#autoBox');if(ab)ab.innerHTML=autosSorted().reverse().map(a=>`<button class="cell" type="button" data-autoedit="${esc(a.id)}"><span class="grow">${esc(autoLabel(a))}</span><span class="val">${a.sinds?nlDate(a.sinds)+' tot ':'tot '}${nlDate(a.tot)}</span>${CHEV}</button>`).join('')+`<button class="cell tint" type="button" data-act="newcar">Nieuwe auto</button>`;
  const lu=S.meta.lastUpdateCheck;const uv=$('#updVal');if(uv)uv.textContent=lu?new Date(lu).toLocaleDateString('nl-NL',{day:'numeric',month:'long'}):'Nog niet';
}
function fillCar(){for(const el of document.querySelectorAll('#carForm input,#budgetForm input')){if(el.type==='checkbox')el.checked=!!S.car[el.name];else el.value=el.name==='budget'&&S.car.budget?fmt(+S.car.budget):S.car[el.name]||''}}
function renderTop(){const t={ritten:'Ritten',overzicht:'Overzicht',inst:'Instellingen'}[tab];$('#tbTitle').textContent=t;
  $('#tbActions').innerHTML=tab==='ritten'&&!openRide()?`<button class="circ glass" type="button" data-act="new" aria-label="Rit achteraf invoeren">${PLUS}</button>`:tab==='overzicht'?`<button class="circ glass" type="button" data-act="export" aria-label="Deel export">${SHARE}</button>`:''}
function render(){renderDrafts();renderRitten();renderOverzicht();renderInst();renderTop()}

/* ---------- formulieren in het blad ---------- */
const seg=(name,val,opts)=>`<div class="seg" data-seg="${name}">${opts.map(([v,t])=>`<button type="button" data-v="${v}" class="${v===val?'on':''}">${t}</button>`).join('')}</div><input type="hidden" name="${name}" value="${esc(val)}">`;
function chipsFor(field){return`<div class="chips"><button type="button" class="chip loc" data-loc="${field}">${PIN}Huidige locatie</button>${S.favs.filter(f=>f.adres).map(f=>`<button type="button" class="chip" data-fill="${field}" data-val="${esc(f.adres)}" data-kar="${esc(f.karakter||'')}">${isHome(f)?HOUSE:''}${esc(f.label||f.adres)}</button>`).join('')}</div>`}
const addrCell=(name,label,val,ph)=>`<label class="cell stack"><span class="lbl">${label}</span><input name="${name}" value="${esc(val||'')}" list="adrlist" autocomplete="off" placeholder="${ph}"></label>`;
const numCell=(name,label,val,ph)=>`<label class="cell"><span>${label}</span><input class="num" name="${name}" value="${val==null?'':esc(fmt(val))}" inputmode="numeric" autocomplete="off" placeholder="${ph}"></label>`;
function extras(x){return`<details ${x.route||x.omrij||x.bijz?'open':''} style="margin-top:6px"><summary class="hdr" style="list-style:none;color:var(--tint);font-size:15px;font-weight:500;cursor:pointer">Afwijkende route en bijzonderheden</summary>
  <div class="group">${addrCell('route','Afwijkende route (alleen als je anders reed dan gebruikelijk)',x.route,'Bijv. via A2 wegens afsluiting')}
  <label class="cell" data-only="zakelijk"><span>Privé-omrijkilometers</span><input class="num" name="omrij" value="${x.omrij||''}" inputmode="numeric" placeholder="0"></label>
  <label class="cell stack"><span class="lbl">Bijzonderheden</span><input name="bijz" value="${esc(x.bijz||'')}" placeholder="Bijv. klantbezoek, beurs"></label></div></details>`}
const tail=cta=>`<div id="serr"></div>${cta?`<div class="sfoot"><button class="btn-big" type="submit">${cta}</button></div>`:''}<datalist id="adrlist">${addrSet().map(a=>`<option value="${esc(a)}"></option>`).join('')}</datalist>`;

function showSheet(title,html){
  $('#stitle').textContent=title;const f=$('#sf');f.innerHTML=html;f.scrollTop=0;
  const sc=$('#scrim'),sh=$('#sheet');sc.hidden=false;sh.hidden=false;requestAnimationFrame(()=>{sc.classList.add('show');sh.classList.add('show')});
  document.body.style.overflow='hidden';
}
function openSheet(mode,r){
  const o=openRide(),last=lastDone();
  sheet={mode,id:r&&r.id,coords:{}};
  let h='',title='',cta='Bewaar';
  if(mode==='start'){
    title='Rit starten';cta='Start rit';
    const home=S.favs.find(isHome);
    h=`${seg('karakter','zakelijk',[['zakelijk','Zakelijk'],['prive','Privé']])}
    <div class="hdr">Vertrek</div><div class="group">${numCell('begin','Kilometerstand',last?last.eind:null,'Stand nu')}${addrCell('van','Beginadres',last?last.naar:(home?home.adres:''),'Straat 1, 1234 AB Plaats')}</div>${chipsFor('van')}
    <div class="note" id="gapNote" hidden></div>`;
  }else if(mode==='finish'){
    title='Rit afronden';cta='Rit opslaan';
    h=`<p class="summary">Vanaf ${esc(o.van||'onbekend adres')} · beginstand ${fmt(o.begin)}</p>
    <div class="kmlive"><div class="odo num" id="kmLive">0</div><span>km gereden</span></div>
    <div class="group">${numCell('eind','Eindstand',null,'Stand nu')}</div><div class="chips" id="sugBox"></div>
    <div class="hdr">Bestemming</div><div class="group">${addrCell('naar','Eindadres','','Bezocht zakelijk adres')}</div>${chipsFor('naar')}
    ${extras(o)}`;
  }else if(mode==='new'||mode==='edit'){
    title=mode==='new'?'Rit invoeren':(r.eind==null?'Open rit':'Rit wijzigen');
    const x=mode==='new'?{datum:today(),karakter:'zakelijk',begin:last?last.eind:null,van:last?last.naar:'',...(r||{})}:r;
    h=`${seg('karakter',x.karakter??'zakelijk',[['zakelijk','Zakelijk'],['prive','Privé']])}
    <div class="kmlive"><div class="odo num" id="kmLive">0</div><span>km gereden</span></div>
    <div class="group"><label class="cell"><span>Datum</span><input type="date" name="datum" value="${esc(x.datum||today())}"></label>${numCell('begin','Beginstand',x.begin,'0')}${numCell('eind','Eindstand',x.eind,mode==='edit'&&x.eind==null?'Nog onderweg':'0')}</div><div class="chips" id="sugBox"></div>
    <div class="hdr">Adressen</div><div class="group">${addrCell('van','Beginadres',x.van,'Straat 1, 1234 AB Plaats')}${addrCell('naar','Eindadres',x.naar,'Bezocht zakelijk adres')}</div>${chipsFor('naar')}
    ${extras(x)}
    ${mode==='edit'?`<div class="hdr"></div><div class="group"><button class="cell red" type="button" data-act="delride" style="justify-content:center">Verwijder rit</button></div>`:''}`;
  }else if(mode==='draft'){
    const d={...r,...draftAddr(r)};title='Rit controleren';cta='Bevestig rit';const p=prevFor(d);const t=new Date(d.start);
    if(d.vlat!=null)sheet.coords.van={lat:d.vlat,lon:d.vlon};if(d.nlat!=null)sheet.coords.naar={lat:d.nlat,lon:d.nlon};
    const fav=favByAddr(d.naar)||favByAddr(d.van);
    h=`<p class="summary">Vastgelegd door je auto: ${esc(longTime(t))} tot ${esc(hhmm(d.eindtijd))}</p>
    ${seg('karakter',d.karakter||fav&&fav.karakter||'zakelijk',[['zakelijk','Zakelijk'],['prive','Privé']])}
    <div class="kmlive"><div class="odo num" id="kmLive">0</div><span>km gereden</span></div>
    <div class="group"><label class="cell"><span>Datum</span><input type="date" name="datum" value="${esc(ymd(t))}"></label>${numCell('begin','Beginstand',p?p.eind:null,'0')}${numCell('eind','Eindstand',null,'Stand bij aankomst')}</div>
    <div class="chips" id="sugBox"></div><div class="chips"><button type="button" class="chip" data-act="draftphoto">${CAM.replace('<svg ','<svg width="16" height="16" ')}Eindstand uit foto</button></div>
    <div class="hdr">Adressen</div><div class="group">${addrCell('van','Beginadres',d.van,d.vlat!=null?'Nieuwe plek: typ het adres':'Straat 1, 1234 AB Plaats')}${addrCell('naar','Eindadres',d.naar,d.nlat!=null?'Nieuwe plek: typ het adres':'Bezocht zakelijk adres')}</div>${chipsFor('naar')}
    ${extras({})}
    <div class="hdr"></div><div class="group"><button class="cell red" type="button" data-act="deldraft" style="justify-content:center">Niet mijn rit, verwijder</button></div>`;
  }else if(mode==='newcar'){
    title='Nieuwe auto';cta='Wissel van auto';const n=S.rides.length;
    h=`<p class="summary">Je huidige auto${S.car.kenteken?` (${esc(autoLabel(S.car))})`:''} wordt een eerdere auto, ter beschikking tot de datum hieronder. Ritten vanaf die datum horen bij de nieuwe auto. Je ritten blijven staan.</p>
    <div class="group"><label class="cell"><span>Kenteken</span><input name="kenteken" autocapitalize="characters" autocorrect="off" placeholder="AB-123-C"></label>
    <label class="cell"><span>Merk</span><input name="merk" placeholder="Bijv. Kia"></label><label class="cell"><span>Type</span><input name="type" placeholder="Bijv. EV3"></label>
    <label class="cell"><span>Ter beschikking sinds</span><input type="date" name="sinds" value="${esc(today())}"></label></div>
    ${S.car.naarRato?`<div class="hdr">Werkgever</div>${seg('werkgever','zelfde',[['zelfde','Zelfde werkgever'],['nieuw','Nieuwe werkgever']])}<p class="ftr">Bij dezelfde werkgever loopt de privégrens naar rato door vanaf je oude startdatum. Bij een nieuwe werkgever begint hij opnieuw.</p>`:''}
    <p class="ftr">De eerste rit met de nieuwe auto vul je in met zijn eigen kilometerstand. Export en PDF maak je daarna per auto.</p>`;
  }else if(mode==='auto'){
    const a=r||{};title='Eerdere auto';
    h=`<div class="group"><label class="cell"><span>Kenteken</span><input name="kenteken" value="${esc(a.kenteken||'')}" autocapitalize="characters" autocorrect="off"></label>
    <label class="cell"><span>Merk</span><input name="merk" value="${esc(a.merk||'')}"></label><label class="cell"><span>Type</span><input name="type" value="${esc(a.type||'')}"></label>
    <label class="cell"><span>Ter beschikking sinds</span><input type="date" name="sinds" value="${esc(a.sinds||'')}"></label>
    <label class="cell"><span>Ter beschikking tot</span><input type="date" name="tot" value="${esc(a.tot||'')}"></label></div>
    <p class="ftr">Ritten voor de datum "tot" horen bij deze auto. Die dag zelf hoort bij de volgende auto.</p>
    <div class="hdr"></div><div class="group"><button class="cell red" type="button" data-act="delauto" style="justify-content:center">Verwijder deze auto</button></div>`;
  }else if(mode==='fav'){
    const f=r||{};title=f.id?'Vast adres':'Adres toevoegen';
    if(f.lat!=null)sheet.coords.adres={lat:f.lat,lon:f.lon};
    h=`<div class="hdr">Adres</div><div class="group"><label class="cell"><span>Naam</span><input name="label" value="${esc(f.label||'')}" placeholder="Bijv. Thuis of Kantoor"></label>${addrCell('adres','Adres',f.adres,'Straat 1, 1234 AB Plaats')}</div>
    <div class="chips"><button type="button" class="chip loc" data-loc="adres">${PIN}Ik ben hier nu</button></div>
    <p class="ftr">Sta je op dit adres, tik dan op "Ik ben hier nu". Dan herkent de app foto's die je hier maakt het nauwkeurigst.</p>
    <div class="hdr">Herkennen binnen</div>${seg('straal',String(straalVan(f)),STRALEN.map(s=>[String(s),s+' m']))}
    <p class="ftr">Parkeer je binnen deze afstand, dan vult de app precies dit adres in. Kies meer bij een groot terrein of een parkeergarage verderop.</p>
    <div class="hdr">Standaardsoort voor ritten hiernaartoe</div>${seg('karakter',f.karakter||'',[['','Geen'],['zakelijk','Zakelijk'],['prive','Privé']])}
    ${f.id?`<div class="hdr"></div><div class="group"><button class="cell red" type="button" data-act="delfav" style="justify-content:center">Verwijder adres</button></div>`:''}`;
    cta='';
  }
  showSheet(title,h+tail(cta));
  updLive();
  if(mode==='draft'&&online())fillOnline(sheet);
}
async function fillOnline(sh){
  for(const k of['van','naar']){const c=sh.coords[k];const el=$('#sf')?.elements[k];if(!c||!el||el.value)continue;
    el.placeholder='Adres online opzoeken…';const a=await lookupAddr(c.lat,c.lon);if(sheet!==sh)return;
    el.placeholder='Nieuwe plek: typ het adres';if(a&&!el.value){el.value=a;el.dispatchEvent(new Event('input',{bubbles:true}))}}}
// Gat in de kilometerstand: stel de gemiste rit voor tussen de vorige rit en deze. Jij vult adressen en soort aan.
function fillGap(id){
  const all=annotated();const i=all.findIndex(r=>r.id===id);const r=all[i];const p=r&&all.slice(0,i).filter(x=>x.auto===r.auto).pop();
  if(!r||!p||p.eind==null||r.begin==null||r.begin<=p.eind)return;
  openSheet('new',{datum:p.datum,begin:p.eind,eind:r.begin,van:p.naar||'',naar:r.van||'',karakter:''});
  toast('Vul de adressen en de soort van de gemiste rit in')}
function closeSheet(){const sc=$('#scrim'),sh=$('#sheet');sc.classList.remove('show');sh.classList.remove('show');document.body.style.overflow='';sheet=null;setTimeout(()=>{if(!sheet){sc.hidden=true;sh.hidden=true}},380)}
function val(n){const el=$('#sf').elements[n];return el&&el.value!=null?el.value.trim():''}
function updLive(){
  if(!sheet)return;const f=$('#sf');const o=openRide();
  if(sheet.mode==='photo')return updPhoto();
  if(sheet.mode==='batch')return;
  const begin=sheet.mode==='finish'?o.begin:toInt(val('begin'));const eind=toInt(val('eind'));
  const kl=$('#kmLive');if(kl)kl.textContent=begin!=null&&eind!=null?(eind>=begin?fmt(eind-begin):'?'):'0';
  const kar=val('karakter');f.querySelectorAll('[data-only]').forEach(el=>el.hidden=el.dataset.only!==kar);
  const sb=$('#sugBox');if(sb){const van=sheet.mode==='finish'?o.van:val('van');let s=null;if(eind==null){if(sheet.mode==='draft'){const d=S.drafts.find(x=>x.id===sheet.id);s=d&&draftEstimate({...d,van,naar:val('naar')},begin)}else{const x=suggestEnd(van,val('naar'),begin);s=x&&{eind:x.eind,txt:'zelfde route als '+nlDate(x.datum).slice(0,5)}}}
    sb.innerHTML=s?`<button type="button" class="chip sug" data-sug="${s.eind}">Voorstel ${fmt(s.eind)} · ${esc(s.txt)}</button>`:''}
  const gn=$('#gapNote');if(gn){const l=lastDone();const b=toInt(val('begin'));const d=l&&b!=null?b-l.eind:0;gn.hidden=!(d>0);gn.textContent=d>0?`Let op: ${fmt(d)} km sinds je vorige rit is niet geregistreerd. Klopt de stand, voer dan eerst de gemiste rit achteraf in.`:''}
}
function fail(t){$('#serr').innerHTML=`<div class="err" role="alert">${esc(t)}</div>`;$('#serr').scrollIntoView({behavior:'smooth',block:'center'})}

async function learnFromSheet(){for(const[k,c]of Object.entries(sheet.coords||{})){const v=val(k);if(v&&c)await learnPlace(v,c.lat,c.lon)}}
// Gedeelde controle voor één rit; geeft een foutmelding of null.
function checkRide(r,{allowOpen}={}){
  if(!r.datum)return'Vul de datum in.';
  if(r.begin==null)return'Vul de beginstand in.';
  if(r.karakter!=='zakelijk'&&r.karakter!=='prive')return'Kies zakelijk of privé.';
  if(r.eind==null&&!allowOpen)return'Vul de eindstand in.';
  if(r.eind!=null&&r.eind<=r.begin)return'De eindstand moet hoger zijn dan de beginstand.';
  if(r.karakter==='zakelijk'&&!r.van)return'Vul het beginadres in. Dat is verplicht bij een zakelijke rit.';
  if(r.karakter==='zakelijk'&&r.eind!=null&&!r.naar)return'Vul het eindadres in: het zakelijke adres dat je bezocht.';
  if(r.eind!=null&&(r.omrij||0)>r.eind-r.begin)return'Er staan meer omrijkilometers dan de rit lang is.';
  return null;
}
const overlaps=(b,e,skip,datum)=>{const al=autosSorted(),a=datum?autoIdFor(datum,al):null;return S.rides.some(x=>!skip.includes(x.id)&&x.eind!=null&&e!=null&&b<x.eind&&e>x.begin&&(a==null||autoIdFor(x.datum,al)===a))};

async function submitSheet(){
  if(!sheet)return;
  const m=sheet.mode;const now=new Date().toISOString();
  if(m==='photo')return submitPhoto();
  if(m==='batch')return submitBatch();
  try{
  if(m==='fav'){const adres=val('adres');if(!adres)return fail('Vul een adres in.');const old=S.favs.find(f=>f.id===sheet.id);
    let c=sheet.coords.adres;if(old&&!same(old.adres,adres)&&c&&c.from!=='here')c=null;
    if(!c){const l=placeFromLearned(adres);if(l)c={lat:l.lat,lon:l.lon}}
    const f={id:old?old.id:newId(),label:val('label'),adres,karakter:val('karakter'),straal:straalVan({straal:+val('straal')}),lat:c?c.lat:null,lon:c?c.lon:null};
    await setKV('favs',old?S.favs.map(x=>x.id===f.id?f:x):[...S.favs,f]);if(c&&c.from==='here')await learnPlace(adres,c.lat,c.lon);closeSheet();render();return toast(c?'Adres bewaard':'Bewaard. Tik op "Ik ben hier nu" als je er bent, dan herkent de app deze plek.')}
  if(m==='newcar'){
    if(openRide())return fail('Rond eerst je open rit af.');
    const d=val('sinds');if(!isDate(d))return fail('Vul de datum in waarop je de nieuwe auto kreeg.');
    const lastTot=autosSorted().map(a=>a.tot).pop();
    if((isDate(S.car.sinds)&&d<=S.car.sinds)||(lastTot&&d<=lastTot))return fail('De datum moet na de start van je huidige auto liggen.');
    const later=S.rides.filter(r=>r.datum>=d).length;
    if(later&&await ask('Ritten verhuizen naar de nieuwe auto?',`${later} ${later===1?'rit':'ritten'} vanaf ${nlDate(d)} ${later===1?'hoort':'horen'} dan bij de nieuwe auto.`,[['Annuleer',''],['Doorgaan','p']])!==1)return;
    const old={id:newId(),merk:S.car.merk||'',type:S.car.type||'',kenteken:S.car.kenteken||'',sinds:isDate(S.car.sinds)?S.car.sinds:'',tot:d,budget:S.car.budget||''};
    const ratoSinds=S.car.naarRato&&val('werkgever')!=='nieuw'?(S.car.ratoSinds||S.car.sinds||''):'';
    await setKV('autos',[...(S.autos||[]),old]);
    await setKV('car',{...S.car,merk:val('merk'),type:val('type'),kenteken:val('kenteken').toUpperCase(),sinds:d,tot:'',budget:'',ratoSinds});
    S.meta.changes=(S.meta.changes||0)+1;await DB.set('meta',S.meta);closeSheet();fillCar();render();return toast(`Nieuwe auto vanaf ${nlDate(d)}`)}
  if(m==='auto'){
    const sinds=val('sinds'),tot=val('tot');if(!isDate(tot))return fail('Vul de datum in waarop je deze auto inleverde.');
    if(sinds&&(!isDate(sinds)||sinds>=tot))return fail('"Sinds" moet voor "tot" liggen.');
    if(isDate(S.car.sinds)&&tot>S.car.sinds)return fail(`"Tot" mag niet na de start van je huidige auto liggen (${nlDate(S.car.sinds)}).`);
    if((S.autos||[]).some(a=>a.id!==sheet.id&&a.tot===tot))return fail('Een andere eerdere auto heeft dezelfde datum "tot".');
    await setKV('autos',(S.autos||[]).map(a=>a.id===sheet.id?{...a,merk:val('merk'),type:val('type'),kenteken:val('kenteken').toUpperCase(),sinds,tot}:a));
    S.meta.changes=(S.meta.changes||0)+1;await DB.set('meta',S.meta);closeSheet();render();return toast('Auto bewaard')}
  const o=openRide(),last=lastDone();
  if(m==='start'){
    const begin=toInt(val('begin'));if(begin==null)return fail('Vul de kilometerstand bij vertrek in.');
    if(last&&begin<last.eind)return fail(`De stand is lager dan de eindstand van je vorige rit (${fmt(last.eind)}). Controleer de teller.`);
    const kar=val('karakter');if(kar==='zakelijk'&&!val('van'))return fail('Vul het beginadres in. Dat is verplicht bij een zakelijke rit.');
    await learnFromSheet();
    await saveRide({id:newId(),datum:today(),start:now,karakter:kar,begin,eind:null,van:val('van'),naar:'',route:'',omrij:0,bijz:'',gemaakt:now,gewijzigd:now});closeSheet();return toast('Goede rit')
  }
  const dr=m==='draft'?S.drafts.find(x=>x.id===sheet.id):null;if(m==='draft'&&!dr){closeSheet();return}
  const base=m==='finish'?o:m==='edit'?S.rides.find(x=>x.id===sheet.id):dr?{id:newId(),gemaakt:now,log:dr.log,start:dr.start,eindtijd:dr.eindtijd,bron:'ritlog'}:{id:newId(),gemaakt:now};
  const kar=m==='finish'?o.karakter:val('karakter');
  const r={...base,datum:m==='finish'?o.datum:val('datum'),karakter:kar,begin:m==='finish'?o.begin:toInt(val('begin')),eind:toInt(val('eind')),van:m==='finish'?o.van:val('van'),naar:val('naar'),route:val('route'),omrij:kar==='zakelijk'?(toInt(val('omrij'))||0):0,bijz:val('bijz'),gewijzigd:now};
  const e=checkRide(r,{allowOpen:m==='edit'&&base.eind==null});if(e)return fail(e);
  if((m==='new'||m==='draft')&&overlaps(r.begin,r.eind,[],r.datum))return fail('Deze kilometerstanden overlappen met een rit die er al staat.');
  if(m==='finish')r.eindtijd=now;
  await learnFromSheet();
  if(dr){S.drafts=S.drafts.filter(x=>x.id!==dr.id);await DB.set('drafts',S.drafts)}
  await saveRide(r);closeSheet();toast(r.eind!=null?`Rit opgeslagen · ${fmt(r.eind-r.begin)} km`:'Opgeslagen');
  }catch(e){fail('Opslaan lukte niet op deze iPhone. Probeer het opnieuw of maak een back-up.')}
}

/* ---------- dashboardfoto: één foto ---------- */
// Een verse camerafoto heeft in Safari geen GPS meer; dan gebruiken we de locatie van nu.
function expectedNow(){const o=openRide(),l=lastDone();return o?o.begin:l?l.eind:null}
async function startPhoto(file,fromCamera){
  const o=openRide();
  sheet={mode:'photo',coords:{},ph:{file,mode:o?'finish':'start',reading:null,cands:[],busy:true,sel:null,place:null,time:null}};
  const p=sheet.ph;
  const url=URL.createObjectURL(file);
  showSheet(o?'Aankomst vastleggen':'Vertrek vastleggen',`
   <div class="shot" id="shot"><img id="shotImg" src="${url}" alt="Dashboardfoto"><div class="scan" id="scan"></div><div class="hint glass" id="shotHint">Kilometerstand zoeken…</div></div>
   <div class="readout"><input class="num" id="readIn" name="reading" inputmode="numeric" autocomplete="off" placeholder="…" aria-label="Kilometerstand"><div class="state" id="readState">Foto lezen…</div></div>
   <div class="chips" id="candBox" style="justify-content:center"></div>
   <div class="hdr">${o?'Aankomst':'Vertrek'}</div>
   <div class="group"><div class="cell"><div class="locrow" style="width:100%"><span class="pin none" id="locPin">${PIN}</span><div class="txt"><b id="locTitle">Locatie bepalen…</b><input name="adres" id="locIn" list="adrlist" autocomplete="off" placeholder="Straat 1, 1234 AB Plaats"><small id="locNote"></small></div></div></div>
   <div class="cell"><span class="grow">Opname</span><span class="val" id="timeVal">…</span></div></div>
   ${chipsFor('adres')}
   ${o?`<p class="summary" style="margin-top:16px">Rit vanaf ${esc(placeName(o.van))} · beginstand ${fmt(o.begin)}</p><div class="kmlive"><div class="odo num" id="kmLive">0</div><span>km gereden</span></div>`:`<div class="hdr">Soort rit</div>${seg('karakter','zakelijk',[['zakelijk','Zakelijk'],['prive','Privé']])}`}
   <div class="note" id="phNote" hidden></div>`+tail(o?'Rond rit af':'Start rit'));
  $('#shotImg').onload=()=>URL.revokeObjectURL(url);
  setupSelect();
  const alive=()=>sheet&&sheet.ph===p;
  // Locatie en kilometerstand tegelijk bepalen.
  const locP=(async()=>{
    let meta={};try{meta=RitOCR.exif(await file.arrayBuffer())}catch(e){}
    p.time=meta.time||new Date(file.lastModified||Date.now());
    const fresh=fromCamera||Math.abs(Date.now()-p.time)<15*60e3;
    if(alive())$('#timeVal').textContent=longTime(p.time);
    let lat=meta.lat,lon=meta.lon,src='foto';
    if(lat==null&&fresh){try{const h=await here();lat=h.lat;lon=h.lon;src='nu'}catch(e){src='geen'}}
    else if(lat==null)src='geen';
    p.locSrc=src;
    if(lat!=null){p.coords={lat,lon};p.place=placeFor(lat,lon)}
    if(alive())showPlace();
  })();
  try{
    if(!window.RitOCR||!window.Tesseract)throw new Error('ocr');
    const res=await RitOCR.analyse(file,expectedNow(),m=>{if(m.status&&/load|init/.test(m.status)&&alive())$('#readState').textContent='Herkenning voorbereiden…'});
    if(!alive())return;
    p.bitmap=res.bitmap;p.cands=res.cands;applyCands();
  }catch(e){if(alive()){p.busy=false;$('#scan')?.remove();$('#readState').textContent='Lezen lukte niet. Tik de stand zelf in.';$('#readState').className='state bad';$('#shotHint').textContent='Trek een kader rond de teller om het opnieuw te proberen'}}
  await locP;
}
function applyCands(){
  const p=sheet.ph;p.busy=false;$('#scan')?.remove();
  const best=p.cands[0];const exp=expectedNow();
  const plaus=best&&(exp==null||(best.value>=exp&&best.value-exp<=3000));
  if(best){p.reading=best.value;$('#readIn').value=fmt(best.value)}
  const st=$('#readState');
  if(best&&plaus&&best.score>1.2){st.textContent='Kilometerstand herkend';st.className='state good'}
  else if(best){st.textContent='Niet helemaal zeker. Controleer het getal.';st.className='state bad'}
  else{st.textContent='Geen kilometerstand gevonden. Tik hem in of trek een kader.';st.className='state bad'}
  $('#candBox').innerHTML=p.cands.filter(c=>c.value!==p.reading).slice(0,3).map(c=>`<button type="button" class="chip" data-cand="${c.value}">${fmt(c.value)}</button>`).join('');
  $('#shotHint').textContent='Verkeerd getal? Trek een kader rond de kilometerteller.';
  updPhoto();
}
function setPin(fav){const pin=$('#locPin');pin.className='pin'+(isHome(fav)?' home':'');pin.innerHTML=isHome(fav)?HOUSE:PIN}
function showPlace(){
  const p=sheet.ph,pl=p.place;
  if(pl&&pl.adres){$('#locIn').value=pl.adres;setPin(pl.fav);
    $('#locTitle').textContent=pl.fav?pl.fav.label||'Vast adres':'Adres';
    if(pl.fav&&pl.fav.karakter&&p.mode==='start'){const b=document.querySelector(`.seg[data-seg="karakter"] button[data-v="${pl.fav.karakter}"]`);b&&b.click()}
    $('#locNote').textContent=(p.locSrc==='foto'?'Locatie uit de foto':'Locatie van nu')+(pl.fav?`, ${pl.d} m van ${pl.fav.label||'dit adres'}`:`, ${pl.d} m van een eerder bezochte plek`);
  }else{$('#locTitle').textContent='Waar was dit?';$('#locPin').className='pin none';
    $('#locNote').textContent=p.locSrc==='geen'?'De foto heeft geen locatie. Kies een adres of typ het in.':'Nieuwe plek. Typ het adres; de app herkent deze plek daarna zelf.';
    if(p.coords&&online()&&!$('#locIn').value){const c=p.coords;$('#locNote').textContent='Adres online opzoeken…';
      lookupAddr(c.lat,c.lon).then(a=>{if(!sheet||sheet.ph!==p||p.coords!==c)return;
        if(a&&!$('#locIn').value){$('#locIn').value=a;$('#locTitle').textContent='Adres';setPin(null);$('#locNote').textContent='Online opgezocht. Controleer het adres; de app herkent deze plek daarna zelf.';updPhoto()}
        else if(!$('#locIn').value)$('#locNote').textContent='Geen adres gevonden. Typ het adres; de app herkent deze plek daarna zelf.'})}}
  updPhoto();
}
function updPhoto(){
  const p=sheet.ph;const o=openRide();p.reading=toInt($('#readIn').value);
  const kl=$('#kmLive');if(kl&&o)kl.textContent=p.reading!=null&&p.reading>=o.begin?fmt(p.reading-o.begin):'0';
  const n=$('#phNote');const exp=expectedNow();
  if(p.reading!=null&&exp!=null&&p.reading<exp){n.hidden=false;n.textContent=`Deze stand is lager dan ${o?'de beginstand':'je laatste eindstand'} (${fmt(exp)}).`}
  else if(p.reading!=null&&exp!=null&&!o&&p.reading>exp){n.hidden=false;n.textContent=`Let op: ${fmt(p.reading-exp)} km sinds je vorige rit is niet geregistreerd. Kies dan via "Kies foto's" ook de foto van de vorige stop, of voer de rit achteraf in.`}
  else n.hidden=true;
}
async function submitPhoto(){
  const p=sheet.ph;const now=new Date().toISOString();const o=openRide();const reading=toInt($('#readIn').value);const adres=val('adres');
  if(p.busy)return fail('Even geduld, de foto wordt nog gelezen.');
  if(reading==null)return fail('Vul de kilometerstand in.');
  const t=p.time||new Date();
  let r;
  if(o){const fav=favByAddr(adres);r={...o,eind:reading,naar:adres,eindtijd:t.toISOString(),karakter:fav&&fav.karakter?fav.karakter:o.karakter,bron:'foto',gewijzigd:now};
    const e=checkRide(r);if(e)return fail(e)}
  else{const l=lastDone();if(l&&reading<l.eind)return fail(`De stand is lager dan de eindstand van je vorige rit (${fmt(l.eind)}).`);
    r={id:newId(),datum:ymd(t),start:t.toISOString(),karakter:val('karakter')||'zakelijk',begin:reading,eind:null,van:adres,naar:'',route:'',omrij:0,bijz:'',bron:'foto',gemaakt:now,gewijzigd:now};
    if(r.karakter==='zakelijk'&&!adres)return fail('Vul het beginadres in. Dat is verplicht bij een zakelijke rit.')}
  try{if(p.coords&&adres)await learnPlace(adres,p.coords.lat,p.coords.lon);await saveRide(r);closeSheet();toast(o?`Rit opgeslagen · ${fmt(r.eind-r.begin)} km`:'Rit gestart')}catch(e){fail('Opslaan lukte niet.')}
}
// Kader trekken op de foto om alleen dat stuk opnieuw te lezen.
function setupSelect(){
  const shot=$('#shot');let st=null,box=null;
  const rel=e=>{const r=$('#shotImg').getBoundingClientRect();return{x:Math.min(1,Math.max(0,(e.clientX-r.left)/r.width)),y:Math.min(1,Math.max(0,(e.clientY-r.top)/r.height))}};
  shot.addEventListener('pointerdown',e=>{const p=sheet&&sheet.ph;if(!p||p.busy||!p.bitmap)return;st=rel(e);shot.setPointerCapture(e.pointerId);box&&box.remove();box=document.createElement('div');box.className='sel';shot.append(box)});
  shot.addEventListener('pointermove',e=>{if(!st)return;const c=rel(e),r=$('#shotImg').getBoundingClientRect(),sr=shot.getBoundingClientRect();
    const x=Math.min(st.x,c.x),y=Math.min(st.y,c.y),w=Math.abs(c.x-st.x),h=Math.abs(c.y-st.y);
    Object.assign(box.style,{left:(r.left-sr.left+x*r.width)+'px',top:(r.top-sr.top+y*r.height)+'px',width:w*r.width+'px',height:h*r.height+'px'});sheet.ph.sel={x,y,w,h}});
  shot.addEventListener('pointerup',async()=>{if(!st)return;st=null;const p=sheet&&sheet.ph;if(!p||!p.sel||p.sel.w<.03||p.sel.h<.02){box&&box.remove();return}
    p.busy=true;$('#readState').textContent='Kader lezen…';$('#readState').className='state';
    try{const c=await RitOCR.readRegion(p.bitmap,p.sel,expectedNow());if(sheet&&sheet.ph===p){if(c.length)p.cands=c;applyCands();if(!c.length){$('#readState').textContent='Niets gevonden in het kader. Probeer het ruimer.';$('#readState').className='state bad'}}}
    catch(e){p.busy=false}});
}

/* ---------- dashboardfoto's: meerdere tegelijk, ritten opbouwen ---------- */
async function startBatch(files){
  const list=[...files].slice(0,40);
  sheet={mode:'batch',coords:{},b:{stops:[],kar:{},busy:true}};const b=sheet.b;const alive=()=>sheet&&sheet.b===b;
  showSheet("Ritten uit foto's",`<p class="summary" id="bStatus">Foto's lezen…</p><div class="prog"><i id="bProg" style="width:0"></i></div><div id="bBody"></div>`+tail('Ritten toevoegen'));
  // Eerst alle opnametijden, dan lezen in tijdsvolgorde: elke stand helpt de volgende controleren.
  const metas=[];for(const f of list){let m={};try{m=RitOCR.exif(await f.arrayBuffer())}catch(e){}metas.push({f,meta:m,time:m.time||new Date(f.lastModified||Date.now())})}
  metas.sort((a,c)=>a.time-c.time);
  const o=openRide(),l=lastDone();
  b.anchor=o?{kind:'open',reading:o.begin,adres:o.van,time:o.start?new Date(o.start):dayOf(o.datum),ride:o}:l?{kind:'last',reading:l.eind,adres:l.naar,time:l.eindtijd?new Date(l.eindtijd):dayOf(l.datum)}:null;
  let exp=b.anchor?b.anchor.reading:null;
  for(let i=0;i<metas.length;i++){
    if(!alive())return;
    $('#bStatus').textContent=`Foto ${i+1} van ${metas.length} lezen…`;$('#bProg').style.width=(i/metas.length*100)+'%';
    const {f,meta,time}=metas[i];let res=null;
    try{res=await RitOCR.analyse(f,exp)}catch(e){}
    const best=res&&res.cands[0];const reading=best?best.value:null;if(reading!=null)exp=reading;
    b.stops.push({id:'s'+i,time,reading,cands:res?res.cands:[],thumb:res?res.thumb:'',lat:meta.lat,lon:meta.lon,adres:'',fav:null,sure:!!best&&best.score>1.2});
  }
  if(!alive())return;
  $('#bProg').style.width='100%';
  for(const st of b.stops){if(st.lat!=null){const pl=placeFor(st.lat,st.lon);st.adres=pl.adres;st.fav=pl.fav}}
  if(!alive())return;
  b.busy=false;document.querySelector('.prog')?.remove();renderBatch();
}
function batchPoints(){const b=sheet.b;return[...(b.anchor?[{...b.anchor,id:'a',isAnchor:true}]:[]),...b.stops]}
function batchLegs(){const pts=batchPoints().filter(p=>p.reading!=null);const legs=[];
  for(let i=1;i<pts.length;i++){const a=pts[i-1],c=pts[i];if(c.reading===a.reading)continue;
    const key=a.id+'>'+c.id;const kar=sheet.b.kar[key]||(favByAddr(c.adres)?.karakter)||'zakelijk';
    legs.push({key,a,c,km:c.reading-a.reading,kar,bad:c.reading<a.reading})}
  return legs}
function renderBatch(){
  const b=sheet.b;
  $('#bStatus').textContent=`${b.stops.length} ${b.stops.length===1?'foto':"foto's"} gelezen. Controleer de standen en adressen.`;
  $('#bBody').innerHTML=`<div class="hdr">Stops</div><div class="group">${batchPoints().map(p=>p.isAnchor?
    `<div class="cell stop"><span style="width:56px;height:56px;border-radius:14px;background:var(--fill);display:grid;place-items:center;color:var(--sec)">${PIN}</span><div><div class="t">${p.kind==='open'?'Vertrek van open rit':'Einde van je vorige rit'} · ${esc(longTime(p.time))}</div><div class="r"><b class="num" style="font-size:17px">${fmt(p.reading)}</b><span class="t">km</span></div><div class="a" style="color:var(--sec)">${esc(placeName(p.adres))}</div></div></div>`:
    `<div class="cell stop"><img src="${esc(p.thumb)}" alt=""><div><div class="t">${esc(longTime(p.time))}${p.lat==null?' · geen locatie in foto':''}</div><div class="r"><input class="num" data-stop="${p.id}" data-f="reading" inputmode="numeric" value="${esc(fmt(p.reading))}" placeholder="stand" aria-label="Kilometerstand" style="${p.sure||p.reading==null?'':'background:color-mix(in srgb,var(--orange) 22%,transparent)'}"><span class="t">km${p.fav?' · '+esc(p.fav.label):''}</span></div><input class="a" data-stop="${p.id}" data-f="adres" list="adrlist" value="${esc(p.adres)}" placeholder="Adres invullen" aria-label="Adres"></div></div>`).join('')}</div>
   <p class="ftr">Oranje standen zijn niet zeker herkend. Tik erop om ze te verbeteren.</p>
   <div class="hdr">Ritten</div><div class="group" id="legs"></div>`;
  renderLegs();
}
function renderLegs(){const legs=batchLegs();
  $('#legs').innerHTML=legs.length?legs.map(g=>`<div class="cell leg"><div class="ln">${esc(placeName(g.a.adres))} → ${esc(placeName(g.c.adres))}<small>${esc(longTime(g.a.time))}–${pad(g.c.time.getHours())}:${pad(g.c.time.getMinutes())} · ${fmt(g.a.reading)} → ${fmt(g.c.reading)}${g.a.kind==='open'?' · rondt open rit af':''}</small></div><b class="num" style="white-space:nowrap;${g.bad?'color:var(--red)':''}">${g.bad?'stand daalt':fmt(g.km)+' km'}</b><div class="seg" data-leg="${esc(g.key)}"><button type="button" data-v="zakelijk" class="${g.kar==='zakelijk'?'on':''}">Zakelijk</button><button type="button" data-v="prive" class="${g.kar==='prive'?'on':''}">Privé</button></div></div>`).join(''):'<div class="cell" style="color:var(--sec)">Nog geen ritten: er zijn minstens twee standen nodig die oplopen.</div>';
  const btn=$('#sf button[type=submit]');if(btn)btn.textContent=legs.length?`Voeg ${legs.length} ${legs.length===1?'rit':'ritten'} toe`:'Ritten toevoegen';
}
async function submitBatch(){
  const b=sheet.b;if(b.busy)return fail("Even geduld, de foto's worden nog gelezen.");
  const legs=batchLegs();if(!legs.length)return fail('Er zijn geen ritten te maken uit deze standen.');
  if(legs.some(g=>g.bad))return fail('Een stand is lager dan de stand ervoor. Verbeter de standen in het rood.');
  const now=new Date().toISOString();const out=[];const touched=[];
  for(const g of legs){
    const base=g.a.kind==='open'?g.a.ride:{id:newId(),gemaakt:now};if(g.a.kind==='open')touched.push(base.id);
    const r={...base,datum:ymd(g.a.time),start:g.a.time.toISOString(),eindtijd:g.c.time.toISOString(),karakter:g.kar,begin:g.a.reading,eind:g.c.reading,van:g.a.adres||'',naar:g.c.adres||'',route:base.route||'',omrij:base.omrij||0,bijz:base.bijz||'',bron:'foto',gewijzigd:now};
    const e=checkRide(r);if(e)return fail(`Rit ${fmt(r.begin)} → ${fmt(r.eind)}: ${e}`);
    if(overlaps(r.begin,r.eind,touched,r.datum))return fail(`De rit ${fmt(r.begin)} → ${fmt(r.eind)} overlapt met een rit die er al staat.`);
    out.push(r)}
  try{for(const st of b.stops)if(st.lat!=null&&st.adres)await learnPlace(st.adres,st.lat,st.lon);await saveRides(out);closeSheet();toast(`${out.length} ${out.length===1?'rit':'ritten'} toegevoegd`)}catch(e){fail('Opslaan lukte niet.')}
}

/* ---------- ritlog uit Opdrachten (CarPlay / Bluetooth van de auto) ---------- */
// Twee automatiseringen in de app Opdrachten schrijven bij verbinden en loskoppelen van één bepaalde auto
// een regel in een tekstbestand in iCloud Drive:  start;2026-12-10T08:12:03+01:00;52,3702;4,8952
// Optioneel een vijfde veld, bijvoorbeeld uit een Siri-opdracht "Privérit":     start;…;52,37;4,89;prive
// Bartje leest dat bestand alleen als jij het kiest. Er gaat niets naar buiten. Uit de regels maakt de app
// conceptritten die je eerst controleert: een rit komt pas in de registratie als jij hem bevestigt.
const MERGE_GAP=5*60e3; // korter stilstaan dan dit (tanken, iemand afzetten) blijft één rit
function coord(v,max){const s=String(v??'').trim().replace(',','.');if(!/^-?\d{1,3}(\.\d+)?$/.test(s))return null;const n=parseFloat(s);return Math.abs(n)<=max?n:null}
// Maandnamen voor een datum die Opdrachten niet als ISO schrijft: '10 dec 2026 om 22:34', 'Dec 10, 2026 at 10:34 PM'.
const MONTHS=['januari','februari','maart','april','mei','juni','juli','augustus','september','oktober','november','december',
  'january','february','march','april','may','june','july','august','september','october','november','december'];
function monthNr(w){
  w=norm(w).replace(/\.$/,'');if(w==='mrt')return 3;if(w==='sept')return 9;
  const i=MONTHS.findIndex(x=>x===w||(w.length===3&&x.slice(0,3)===w));return i<0?0:i%12+1}
function parseWhen(v){
  const s=String(v??'').trim().replace(/\s+/g,' ');let m,d=null;
  const T='(\\d{1,2})[:.](\\d{2})(?:[:.](\\d{2}))?(?: ?([ap])\\.? ?m\\.?)?';  // tijd, eventueel met AM/PM
  const at=(y,mo,da,h,mi,se,ap)=>{h=+h;if(ap){if(h<1||h>12)return null;h=h%12+(/p/i.test(ap)?12:0)}
    if(!mo||da<1||da>31||h>23||mi>59||(se||0)>59)return null;const x=new Date(+y,mo-1,+da,h,+mi,+(se||0));return x.getDate()===+da?x:null};
  if(/^\d{4}-\d{2}-\d{2}[T ]\d{1,2}:\d{2}/.test(s))d=new Date(s.replace(' ','T'));
  else if((m=s.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})[ ,]+(\d{1,2})[:.](\d{2})(?:[:.](\d{2}))?/)))d=new Date(+m[3],m[2]-1,+m[1],+m[4],+m[5],+(m[6]||0));
  // eventueel een weekdag ervoor ('woensdag 10 december 2026', 'Wed, Dec 10, 2026'), en 'om', 'at' of een komma voor de tijd
  else if((m=s.match(new RegExp('^(?:[a-z]+\\.?,? )?(\\d{1,2}) ([a-z]+\\.?) (\\d{4}),? (?:om |at )?'+T+'$','i'))))d=at(m[3],monthNr(m[2]),m[1],m[4],m[5],m[6],m[7]);
  else if((m=s.match(new RegExp('^(?:[a-z]+\\.?,? )?([a-z]+\\.?) (\\d{1,2}),? (\\d{4}),? (?:om |at )?'+T+'$','i'))))d=at(m[3],monthNr(m[1]),m[2],m[4],m[5],m[6],m[7]);
  return d&&!isNaN(d)&&d.getFullYear()>=2000&&d.getFullYear()<=2100?d:null}
function parseLog(text){
  const ev=[];
  for(const raw of String(text).split(/\r?\n/)){
    const p=raw.trim().split(/\s*[;|\t]\s*/);if(p.length<2)continue;
    const k=norm(p[0]);const type=/^(start|vertrek|verbonden|connect)/.test(k)?'start':/^(stop|aankomst|losgekoppeld|verbroken|disconnect)/.test(k)?'stop':null;
    const t=type&&parseWhen(p[1]);if(!t)continue;
    const lat=coord(p[2],90),lon=coord(p[3],180);const ok=lat!=null&&lon!=null&&!(lat===0&&lon===0);
    const kv=norm(p[4]).normalize('NFD').replace(/[\u0300-\u036f]/g,'');const kar=/^priv/.test(kv)?'prive':/^zak/.test(kv)?'zakelijk':'';
    ev.push({type,t,lat:ok?lat:null,lon:ok?lon:null,kar})}
  return ev.sort((a,b)=>a.t-b.t)}
function tripsFrom(ev){
  const out=[];let cur=null;
  for(const e of ev){
    if(e.type==='start'){if(!cur||e.t-cur.a.t>30*60e3)cur={a:e}}  // dubbele start kort na elkaar: de eerste telt
    else if(cur){cur.b=e;out.push(cur);cur=null}}                     // stop zonder start: overslaan
  const merged=[];
  for(const x of out){const p=merged[merged.length-1];if(p&&x.a.t-p.b.t<MERGE_GAP){p.b=x.b;p.kar=p.kar||x.kar}else merged.push({...x,kar:x.a.kar||x.b.kar})}
  // Even de auto aanzetten op de oprit is geen rit.
  return merged.filter(x=>!(x.b.t-x.a.t<3*60e3&&(x.a.lat==null||x.b.lat==null||dist(x.a.lat,x.a.lon,x.b.lat,x.b.lon)<300)))}
async function importLog(file){
  let text;try{text=await file.text()}catch(e){return toast('Dit bestand kan niet worden gelezen')}
  if(text.length>3e6)text=text.slice(-3e6);
  const trips=tripsFrom(parseLog(text));
  if(!trips.length){toast('Geen ritten gevonden. Is dit het bestand van de ritlog?');return}
  const upto=S.meta.ritlogTot?Date.parse(S.meta.ritlogTot):0;
  const known=new Set([...S.rides.map(r=>r.log),...S.drafts.map(d=>d.log)].filter(Boolean));
  const fresh=trips.filter(x=>+x.b.t>upto&&!known.has(x.a.t.toISOString())).map(x=>{
    const va=x.a.lat!=null?placeFor(x.a.lat,x.a.lon):{adres:''},na=x.b.lat!=null?placeFor(x.b.lat,x.b.lon):{adres:''};
    const r5=v=>v==null?null:+v.toFixed(5);
    return{id:newId(),log:x.a.t.toISOString(),start:x.a.t.toISOString(),eindtijd:x.b.t.toISOString(),van:va.adres,naar:na.adres,
      vlat:r5(x.a.lat),vlon:r5(x.a.lon),nlat:r5(x.b.lat),nlon:r5(x.b.lon),
      hemels:x.a.lat!=null&&x.b.lat!=null?Math.round(dist(x.a.lat,x.a.lon,x.b.lat,x.b.lon)/100)/10:null,...(x.kar?{karakter:x.kar}:{})}});
  S.meta.ritlogTot=new Date(Math.max(upto,...trips.map(x=>+x.b.t))).toISOString();S.meta.ritlogGelezen=new Date().toISOString();await DB.set('meta',S.meta);
  if(fresh.length)await setKV('drafts',[...S.drafts,...fresh].sort((a,b)=>a.start<b.start?-1:1).slice(-300));
  render();showTab('ritten');
  toast(fresh.length?`${fresh.length} ${fresh.length===1?'rit':'ritten'} te controleren`:'Geen nieuwe ritten in de ritlog');
}
const draftsSorted=()=>S.drafts.slice().sort((a,b)=>a.start<b.start?-1:1);
// Leeg adres maar wel een locatie? Kijk opnieuw: misschien ken je die plek inmiddels.
const draftAddr=d=>({van:d.van||(d.vlat!=null?placeFor(d.vlat,d.vlon).adres:''),naar:d.naar||(d.nlat!=null?placeFor(d.nlat,d.nlon).adres:'')});
// De laatste afgeronde rit vóór dit concept: daar begint de kilometerstand.
function prevFor(d){const al=autosSorted(),a=autoIdFor(ymd(new Date(d.start)),al);const c=sorted().filter(r=>r.eind!=null&&autoIdFor(r.datum,al)===a&&(r.eindtijd?r.eindtijd<=d.start:r.datum<d.start.slice(0,10)));return c[c.length-1]||null}
function draftEstimate(d,begin){
  if(begin==null)return null;const s=suggestEnd(d.van,d.naar,begin);
  if(s)return{eind:s.eind,txt:`zelfde route als ${nlDate(s.datum).slice(0,5)}`};
  if(d.hemels!=null&&d.hemels>=.5)return{eind:begin+Math.max(1,Math.round(d.hemels*1.3)),txt:'schatting, controleer de teller'};
  return null}
function renderDrafts(){
  const el=$('#drafts');if(!el)return;const ds=draftsSorted();
  if(!ds.length){el.innerHTML='';return}
  el.innerHTML=`<div class="hdr">Te controleren <span style="color:var(--sec);font-weight:400">· ${ds.length} uit de ritlog</span></div><div class="group">`+ds.slice(0,30).map(d0=>{const t=new Date(d0.start);const d={...d0,...draftAddr(d0)};
    return`<button class="cell ride" type="button" data-draft="${esc(d.id)}"><span class="day"><small>${WD[t.getDay()]}</small><b>${t.getDate()}</b></span><span class="route">${esc(d.van?placeName(d.van):'Onbekende plek')}<div class="to">naar ${esc(d.naar?placeName(d.naar):'onbekende plek')}</div><div class="meta">${hhmm(d.start)}–${hhmm(d.eindtijd)}${d.karakter==='prive'?' · privé':''}</div></span><span class="km num">${(e=>e?'± '+fmt(e.eind)+' km':'')(draftEstimate(d,0))}<br><span class="tag o">Controleren</span></span>${CHEV}</button>`}).join('')+
    `</div><p class="ftr">Controleer op volgorde, van oud naar nieuw: de eindstand van de ene rit is de beginstand van de volgende.</p>`}
async function removeDraft(id){await setKV('drafts',S.drafts.filter(d=>d.id!==id));render()}
async function draftPhoto(file){
  if(!sheet||sheet.mode!=='draft')return;const s0=sheet;
  if(!window.RitOCR||!window.Tesseract)return toast('Fotoherkenning is niet beschikbaar');
  toast('Kilometerstand lezen…');
  try{const res=await RitOCR.analyse(file,toInt(val('begin')));if(sheet!==s0)return;const b=res.cands[0];
    if(!b)return toast('Geen kilometerstand gevonden. Tik hem zelf in.');
    const bg=toInt(val('begin'));const plaus=bg==null||(b.value>bg&&b.value-bg<=3000);
    $('#sf').elements.eind.value=fmt(b.value);updLive();toast(b.score>1.2&&plaus?'Eindstand ingevuld uit de foto':'Eindstand ingevuld, maar controleer het getal')}
  catch(e){toast('Lezen lukte niet. Tik de stand zelf in.')}}

/* ---------- vaste routes: één tik ---------- */
// Routes die je vanaf je huidige plek minstens twee keer reed, de meest gereden eerst.
function quickRoutes(){
  const l=lastDone();if(!l||!l.naar||openRide())return[];const m=new Map();
  for(const r of sorted().slice(-400))if(r.eind!=null&&same(r.van,l.naar)&&r.naar&&!same(r.naar,l.naar)){const k=norm(r.naar);const x=m.get(k)||{naar:r.naar,n:0};x.n++;x.km=r.eind-r.begin;x.kar=r.karakter;m.set(k,x)}
  return[...m.values()].filter(x=>x.n>=2).sort((a,b)=>b.n-a.n).slice(0,3)}

/* ---------- export en back-up ---------- */
const HEAD=['Datum','Rit-nr','Beginstand kilometerteller','Eindstand kilometerteller','Aantal kilometers','Beginadres rit','Eindadres rit','Afwijkende route','Karakter van de rit','Bijzonderheden'];
const rowsFor=list=>list.map(r=>[nlDate(r.datum),r.nr,r.begin??'',r.eind??'',r.km??'',r.van||'',r.naar||'',r.route||'',r.karakter==='prive'?'Privé':'Zakelijk',[r.omrij?`Privé-omrijkilometers: ${r.omrij}`:'',r.bijz||'',r.eind==null?'Rit nog niet afgerond':''].filter(Boolean).join('. ')]);
const autosIn=y=>{const ids=[...new Set(inYear(annotated(),y).map(r=>r.auto))];return ids.length?ids:['cur']};
// Een export hoort bij één auto: de kop met de gegevens van die auto, alleen zijn ritten. Naar rato alleen bij de huidige.
const carFor=id=>{const a=autoOf(id);return{...a,naam:S.car.naam,naarRato:id==='cur'?S.car.naarRato:''}};
function totalsFor(list,y,id='cur'){const s=stats(list);return[['Totaal zakelijke kilometers',s.zak],['Totaal privékilometers',s.pri],['Totaal kilometers',s.tot],...(id==='cur'&&rato(y)?[['Privékilometers in de periode ter beschikking',priFor(list,y)],['Toegestane privékilometers naar rato',limitFor(y)]]:[])]}
function table(y,id=autosIn(y)[0]){const list=inYear(annotated(),y).filter(r=>r.auto===id);const c=carFor(id);
  return[['Naam',c.naam||'','','Burgerservicenummer',''],['Merk auto',c.merk||'','Type auto',c.type||'','Kenteken',c.kenteken||'','Ter beschikking sinds',nlDate(c.sinds),'Ter beschikking tot',nlDate(c.tot)],[],HEAD,...rowsFor(list),[],...totalsFor(list,y,id)]}
// Kopjes zoals HEAD, maar kort genoeg voor de smalle kolommen van een A4.
const PDF_HEAD=['Datum','Rit','Beginstand km-teller','Eindstand km-teller','Aantal km','Beginadres rit','Eindadres rit','Afwijkende route','Karakter van de rit','Bijzonderheden'];
// Dezelfde gegevens als PDF, om te mailen of te printen. Het burgerservicenummer bewaart de app niet: dat vak blijft leeg.
async function exportPdf(id=autosIn(year)[0]){
  if(!window.RitPDF)return toast('PDF maken lukte niet');
  const list=inYear(annotated(),year).filter(r=>r.auto===id),c=carFor(id),k=(c.kenteken||'auto').replace(/[^\w-]/g,'');
  const W=[50,24,52,52,38,142,142,92,50,128],A=['left','right','right','right','right'];
  const rows=rowsFor(list).map(r=>r.map((v,i)=>i>=2&&i<=4&&typeof v==='number'?fmt(v):String(v)));
  const blob=RitPDF.report({title:`Rittenregistratie ${year}`,
    info:[['Naam',c.naam],['Burgerservicenummer',''],['Merk en type',[c.merk,c.type].filter(Boolean).join(' ')],['Kenteken',c.kenteken],['Ter beschikking sinds',nlDate(c.sinds)],['Ter beschikking tot',nlDate(c.tot)]],
    cols:PDF_HEAD.map((label,i)=>({label,w:W[i],align:A[i]})),rows,
    totals:totalsFor(list,year,id).map(([a,b])=>[a,fmt(b)+' km']),
    footer:`Rittenregistratie ${c.kenteken||''} ${year} · gemaakt met Bartje op ${nlDate(today())}`.replace('  ',' ')});
  const ok=await shareFile(new File([blob],`Rittenregistratie ${k} ${year}.pdf`,{type:'application/pdf'}));if(ok)await markExport(year);
  const lb=S.meta.lastBackup?new Date(S.meta.lastBackup):null;
  if(ok&&S.rides.length&&(!lb||S.meta.changes)){if(await ask('Ook een back-up maken?','Dan staat er meteen een actuele kopie van al je ritten in iCloud Drive.',[['Niet nu',''],['Back-up maken','p']])===1)backup()}}
// Cellen die met = + - @ beginnen kan Excel als formule uitvoeren; zet er een apostrof voor (getallen blijven getallen).
const safeCell=v=>typeof v==='number'?String(v):(s=>/^[=+\-@\t\r]/.test(s)?"'"+s:s)(String(v));
const q=v=>{v=safeCell(v);return/[;"\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
async function shareFile(file){
  if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],title:file.name});return true}catch(e){if(e&&e.name==='AbortError')return false}}
  const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=file.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);return true}
async function markExport(y){S.meta.export={...(S.meta.export||{}),[y]:new Date().toISOString()};await DB.set('meta',S.meta);renderOverzicht()}
async function exportYear(id=autosIn(year)[0]){const csv='﻿'+table(year,id).map(r=>r.map(q).join(';')).join('\r\n');const k=(carFor(id).kenteken||'auto').replace(/[^\w-]/g,'');
  const ok=await shareFile(new File([csv],`Rittenregistratie ${k} ${year}.csv`,{type:'text/csv'}));if(ok)await markExport(year);
  const lb=S.meta.lastBackup?new Date(S.meta.lastBackup):null;
  if(ok&&S.rides.length&&(!lb||S.meta.changes)){if(await ask('Ook een back-up maken?','Dan staat er meteen een actuele kopie van al je ritten in iCloud Drive.',[['Niet nu',''],['Back-up maken','p']])===1)backup()}}
async function copyTable(id=autosIn(year)[0]){const t=table(year,id).map(r=>r.map(v=>safeCell(v).replace(/[\t\n]/g,' ')).join('\t')).join('\n');try{await navigator.clipboard.writeText(t);toast('Tabel gekopieerd')}catch(e){toast('Kopiëren lukte niet')}}
async function backup(){const data={app:'bartje',versie:5,gemaakt:new Date().toISOString(),car:S.car,autos:S.autos||[],favs:S.favs,places:S.places,rides:S.rides,drafts:S.drafts,ritlogTot:S.meta.ritlogTot||null};
  const ok=await shareFile(new File([JSON.stringify(data,null,1)],`Bartje back-up ${(S.car.kenteken||'').replace(/[^\w-]/g,'')} ${today()}.json`.replace('  ',' '),{type:'application/json'}));
  if(ok){S.meta.lastBackup=new Date().toISOString();S.meta.changes=0;await DB.set('meta',S.meta);render();toast('Back-up gemaakt')}}
async function restore(file){
  let d;try{d=JSON.parse(await file.text())}catch(e){return toast('Dit is geen geldig back-upbestand')}
  if(!d||!['bartje','rittenregistratie'].includes(d.app)||!Array.isArray(d.rides))return toast('Dit is geen back-up van Bartje');
  const ok=await ask('Back-up terugzetten?',`Je ${S.rides.length} huidige ritten worden vervangen door ${d.rides.length} ritten uit de back-up van ${new Date(d.gemaakt).toLocaleDateString('nl-NL')}.`,[['Annuleer',''],['Vervang','d']]);
  if(ok!==1)return;
  const rides=d.rides.map(cleanRide).filter(Boolean);
  const car={};for(const k of['naam','merk','type','kenteken'])car[k]=txt(d.car&&d.car[k],80);for(const k of['sinds','tot'])car[k]=isDate(d.car&&d.car[k])?d.car[k]:'';car.naarRato=d.car&&d.car.naarRato?'1':'';car.budget=(n=>n&&n>=1000&&n<=500000?String(n):'')(toInt(d.car&&d.car.budget));car.ratoSinds=isDate(d.car&&d.car.ratoSinds)?d.car.ratoSinds:'';
  const seen=new Set();const autos=(Array.isArray(d.autos)?d.autos:[]).slice(0,30).map(a=>({id:txt(a&&a.id,40)||newId(),merk:txt(a&&a.merk,80),type:txt(a&&a.type,80),kenteken:txt(a&&a.kenteken,80),sinds:isDate(a&&a.sinds)?a.sinds:'',tot:isDate(a&&a.tot)?a.tot:'',budget:(n=>n&&n>=1000&&n<=500000?String(n):'')(toInt(a&&a.budget))}))
    .filter(a=>a.tot&&(!a.sinds||a.sinds<a.tot)&&!seen.has(a.tot)&&seen.add(a.tot));
  const favs=(Array.isArray(d.favs)?d.favs:[]).slice(0,100).map(f=>({id:txt(f&&f.id,40)||newId(),label:txt(f&&f.label,60),adres:txt(f&&f.adres,200),karakter:['zakelijk','prive'].includes(f&&f.karakter)?f.karakter:'',straal:straalVan(f),lat:num(f&&f.lat),lon:num(f&&f.lon)})).filter(f=>f.adres);
  const places=(Array.isArray(d.places)?d.places:[]).slice(0,500).map(p=>({adres:txt(p&&p.adres,200),lat:num(p&&p.lat),lon:num(p&&p.lon),n:toInt(p&&p.n)||1})).filter(p=>p.adres&&p.lat!=null&&p.lon!=null);
  const drafts=(Array.isArray(d.drafts)?d.drafts:[]).slice(-300).map(cleanDraft).filter(Boolean);
  await DB.replaceAll(rides);S.rides=rides;await setKV('car',car);await setKV('autos',autos);await setKV('favs',favs);await setKV('places',places);await setKV('drafts',drafts);if(isIso(d.ritlogTot))S.meta.ritlogTot=d.ritlogTot;S.meta.lastBackup=d.gemaakt;S.meta.changes=0;await DB.set('meta',S.meta);fillCar();render();toast(`${rides.length} ritten teruggezet`)}

// Strikte controle van alles wat uit een back-upbestand komt: alleen verwachte velden, typen en lengtes.
const txt=(v,n)=>typeof v==='string'?v.replace(/[\u0000-\u001f]/g,' ').trim().slice(0,n):'';
const isDate=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v);
const isIso=v=>typeof v==='string'&&!isNaN(Date.parse(v))&&v.length<40;
const num=v=>typeof v==='number'&&isFinite(v)?v:null;
function cleanRide(r){
  if(!r||!isDate(r.datum))return null;const begin=toInt(r.begin);if(begin==null)return null;
  const eind=r.eind==null?null:toInt(r.eind);
  return{id:txt(r.id,40)||newId(),datum:r.datum,karakter:r.karakter==='prive'?'prive':'zakelijk',begin,eind,van:txt(r.van,200),naar:txt(r.naar,200),route:txt(r.route,200),omrij:toInt(r.omrij)||0,bijz:txt(r.bijz,300),
    start:isIso(r.start)?r.start:undefined,eindtijd:isIso(r.eindtijd)?r.eindtijd:undefined,bron:['foto','ritlog'].includes(r.bron)?r.bron:undefined,log:isIso(r.log)?r.log:undefined,gemaakt:isIso(r.gemaakt)?r.gemaakt:undefined,gewijzigd:isIso(r.gewijzigd)?r.gewijzigd:undefined}}

function cleanDraft(d){
  if(!d||!isIso(d.start)||!isIso(d.eindtijd))return null;const c=(v,m)=>{const n=num(v);return n!=null&&Math.abs(n)<=m?n:null};
  return{id:txt(d.id,40)||newId(),log:isIso(d.log)?d.log:d.start,start:d.start,eindtijd:d.eindtijd,van:txt(d.van,200),naar:txt(d.naar,200),vlat:c(d.vlat,90),vlon:c(d.vlon,180),nlat:c(d.nlat,90),nlon:c(d.nlon,180),hemels:c(d.hemels,2000),...(['zakelijk','prive'].includes(d.karakter)?{karakter:d.karakter}:{})}}

/* ---------- melding en vraag ---------- */
let tt;function toast(t){$('#tmsg').textContent=t;const el=$('#toast');el.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>el.classList.remove('show'),2300)}
function ask(title,msg,btns){return new Promise(res=>{const w=document.createElement('div');w.className='alert';w.innerHTML=`<div class="glass" role="alertdialog" aria-labelledby="at"><h3 id="at">${esc(title)}</h3><p>${esc(msg)}</p><div class="ab">${btns.map(([t,c],i)=>`<button type="button" class="${c}" data-i="${i}">${esc(t)}</button>`).join('')}</div></div>`;document.body.append(w);w.querySelector('button.d,button.p')?.focus();w.onclick=e=>{const b=e.target.closest('button');if(!b)return;w.remove();res(+b.dataset.i)}})}

/* ---------- locatieknop in formulieren ---------- */
// Gebruikt de locatie van dit toestel en vergelijkt die met bekende plekken. Alleen met online opzoeken aan
// gaat bij een onbekende plek de locatie naar PDOK.
async function locate(field){
  toast('Locatie bepalen…');
  try{const h=await here();const el=$('#sf').elements[field];
    sheet.coords[field]={lat:h.lat,lon:h.lon,from:'here'};
    if(sheet.mode==='fav'){toast('Locatie vastgelegd voor dit adres');return}
    const pl=placeFor(h.lat,h.lon);
    if(sheet.mode==='photo'){sheet.ph.place=pl;sheet.ph.locSrc='nu';sheet.ph.coords={lat:h.lat,lon:h.lon};showPlace();$('#toast').classList.remove('show');return}
    if(pl.adres){if(el)el.value=pl.adres;$('#toast').classList.remove('show')}
    else{const a=await lookupAddr(h.lat,h.lon);
      if(a&&el){el.value=a;toast('Online opgezocht. Controleer het adres.')}
      else{if(el){el.value='';el.focus()}toast('Nieuwe plek. Typ het adres, dan herkent de app deze plek voortaan.')}}
    updLive();
  }catch(e){toast('Geen toegang tot locatie')}}

/* ---------- menu, tabs en gebeurtenissen ---------- */
const SAT=()=>$('#sat').offsetHeight||0;
function showMenu(on){$('#camMenu').hidden=!on;$('#menuScrim').hidden=!on;$('#fab').setAttribute('aria-expanded',on)}
function showTab(t){tab=t;for(const v of['ritten','overzicht','inst'])$('#v-'+v).hidden=v!==t;document.querySelectorAll('.tabbar [data-tab]').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===t));scrollTo(0,0);renderTop();onScroll()}
function onScroll(){const t=document.querySelector(`#v-${tab} [data-title]`);$('#topbar').classList.toggle('scrolled',!!t&&t.getBoundingClientRect().bottom<SAT()+48)}
addEventListener('scroll',onScroll,{passive:true});
$('#fab').onclick=()=>{showMenu($('#camMenu').hidden);if(window.RitOCR)RitOCR.warm()};
$('#menuScrim').onclick=()=>showMenu(false);
document.addEventListener('click',async e=>{
  const t=e.target.closest('[data-tab]');if(t){showTab(t.dataset.tab);return}
  const y=e.target.closest('[data-year]');if(y){year=+y.dataset.year;renderOverzicht();return}
  const rr=e.target.closest('[data-ride]');if(rr){const r=S.rides.find(x=>x.id===rr.dataset.ride);if(r)openSheet(r.eind==null&&!rr.dataset.edit?'finish':'edit',r);return}
  const dv=e.target.closest('[data-draft]');if(dv){const d=S.drafts.find(x=>x.id===dv.dataset.draft);if(d)openSheet('draft',d);return}
  const qk=e.target.closest('[data-quick]');if(qk){const x=quickRoutes()[+qk.dataset.quick];if(!x)return;openSheet('new');$('#sf').elements.naar.value=x.naar;const b=document.querySelector(`.seg[data-seg="karakter"] button[data-v="${x.kar}"]`);b&&b.click();updLive();return}
  const fv=e.target.closest('[data-fav]');if(fv){openSheet('fav',S.favs.find(f=>f.id===fv.dataset.fav));return}
  const lg=e.target.closest('[data-leg] button');if(lg){sheet.b.kar[lg.parentElement.dataset.leg]=lg.dataset.v;renderLegs();return}
  const sg=e.target.closest('.seg button');if(sg){const box=sg.parentElement;box.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===sg));const inp=$('#sf').elements[box.dataset.seg];if(inp)inp.value=sg.dataset.v;updLive();return}
  const fl=e.target.closest('[data-fill]');if(fl){const f=$('#sf').elements[fl.dataset.fill];if(f)f.value=fl.dataset.val;const k=fl.dataset.kar;const sgb=k&&document.querySelector(`.seg[data-seg="karakter"] button[data-v="${k}"]`);if(sgb&&sheet&&sheet.mode!=='finish')sgb.click();
    if(sheet&&sheet.mode==='photo'){const fav=favByAddr(fl.dataset.val);sheet.ph.place={adres:fl.dataset.val,fav,d:0};$('#locTitle').textContent=fav?fav.label||'Vast adres':'Adres';setPin(fav);$('#locNote').textContent='Zelf gekozen'}
    updLive();return}
  const ht=e.target.closest('[data-hidetip]');if(ht){e.preventDefault();setTip(ht.dataset.hidetip,true);return}
  const stp=e.target.closest('[data-showtip]');if(stp){setTip(stp.dataset.showtip||null,false);return}
  const ae=e.target.closest('[data-autoedit]');if(ae){const a=(S.autos||[]).find(x=>x.id===ae.dataset.autoedit);if(a)openSheet('auto',a);return}
  const gp=e.target.closest('[data-gap]');if(gp){fillGap(gp.dataset.gap);return}
  const lc=e.target.closest('[data-loc]');if(lc){locate(lc.dataset.loc);return}
  const su=e.target.closest('[data-sug]');if(su){$('#sf').elements.eind.value=fmt(+su.dataset.sug);updLive();return}
  const cd=e.target.closest('[data-cand]');if(cd){const old=toInt($('#readIn').value);$('#readIn').value=fmt(+cd.dataset.cand);if(old!=null){cd.dataset.cand=old;cd.textContent=fmt(old)}else cd.remove();updPhoto();return}
  const a=e.target.closest('[data-act]');if(!a)return;const act=a.dataset.act;showMenu(false);
  if(act==='start')openSheet('start');else if(act==='finish')openSheet('finish');else if(act==='new')openSheet('new');
  else if(act==='cam')$('#camIn').click();else if(act==='lib')$('#libIn').click();
  else if(act==='more'){limit+=300;renderRitten()}
  else if(act==='export')exportYear(a.dataset.auto||undefined);else if(act==='copy')copyTable(a.dataset.auto||undefined);else if(act==='pdf')exportPdf(a.dataset.auto||undefined);
  else if(act==='backup')backup();else if(act==='restore')$('#restoreFile').click();
  else if(act==='addfav')openSheet('fav');
  else if(act==='update')checkUpdate();
  else if(act==='log')$('#logFile').click();
  else if(act==='draftphoto')$('#draftIn').click();
  else if(act==='deldraft'){const id=sheet.id;if(await ask('Rit verwijderen?','Deze rit uit de ritlog komt niet in je registratie. Gebruik dit voor een rit in een andere auto of een foutje.',[['Annuleer',''],['Verwijder','d']])===1){closeSheet();await removeDraft(id);toast('Verwijderd')}}
  else if(act==='addhome'){openSheet('fav');$('#sf').elements.label.value='Thuis'}
  else if(act==='delride'){const id=sheet.id;if(await ask('Rit verwijderen?','Dit kan niet ongedaan worden gemaakt, behalve met een back-up.',[['Annuleer',''],['Verwijder','d']])===1){closeSheet();await removeRide(id);toast('Rit verwijderd')}}
  else if(act==='newcar')openSheet('newcar');
  else if(act==='delauto'){const id=sheet.id;if(await ask('Auto verwijderen?','Je ritten blijven staan. Ritten uit de periode van deze auto horen daarna bij de volgende auto.',[['Annuleer',''],['Verwijder','d']])!==1)return;await setKV('autos',(S.autos||[]).filter(a=>a.id!==id));S.meta.changes=(S.meta.changes||0)+1;await DB.set('meta',S.meta);closeSheet();render()}
  else if(act==='delfav'){const id=sheet.id;await setKV('favs',S.favs.filter(f=>f.id!==id));closeSheet();render()}
});
$('#sf').addEventListener('input',e=>{const el=e.target;
  if(el.inputMode==='numeric'){const n=toInt(el.value);el.value=n==null?'':fmt(n)}
  if(el.dataset.stop&&sheet&&sheet.b){const st=sheet.b.stops.find(s=>s.id===el.dataset.stop);if(st){if(el.dataset.f==='reading'){st.reading=toInt(el.value);st.sure=true;el.style.background=''}else{st.adres=el.value;st.fav=favByAddr(el.value)}renderLegs()}return}
  updLive()});
$('#sf').addEventListener('submit',e=>{e.preventDefault();submitSheet()});
$('#sdone').onclick=()=>submitSheet();
$('#sclose').onclick=closeSheet;$('#scrim').onclick=closeSheet;
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$('#camMenu').hidden)showMenu(false);else if(sheet)closeSheet()}});
const carChange=async e=>{const el=e.target;let v=el.type==='checkbox'?(el.checked?'1':''):el.value.trim();if(el.name==='kenteken'){v=v.toUpperCase();el.value=v}
  if(el.name==='budget'){const n=toInt(v);v=n&&n>=1000&&n<=500000?String(n):'';el.value=v?fmt(+v):'';if(n&&!v)toast('Vul een budget tussen 1.000 en 500.000 km in')}
  await setKV('car',{...S.car,[el.name]:v});renderRitten();renderOverzicht()};
$('#carForm').addEventListener('change',carChange);$('#budgetForm').addEventListener('change',carChange);
$('#onlineSw').addEventListener('change',e=>setOnline(e.target.checked));
$('#logFile').addEventListener('change',e=>{const f=e.target.files[0];e.target.value='';if(f)importLog(f)});
$('#draftIn').addEventListener('change',e=>{const f=e.target.files[0];e.target.value='';if(f)draftPhoto(f)});
$('#restoreFile').addEventListener('change',e=>{const f=e.target.files[0];e.target.value='';if(f)restore(f)});
$('#camIn').addEventListener('change',e=>{const f=e.target.files[0];e.target.value='';if(f)startPhoto(f,true)});
$('#libIn').addEventListener('change',e=>{const fs=[...e.target.files];e.target.value='';if(fs.length===1)startPhoto(fs[0],false);else if(fs.length>1)startBatch(fs)});

/* ---------- updates, alleen als jij erom vraagt ---------- */
// Bij normaal gebruik haalt de app niets op. Alleen deze knop vraagt bij de website of er een nieuwe versie is.
async function checkUpdate(){
  if(!('serviceWorker' in navigator)){toast('Updates zijn hier niet mogelijk');return}
  const reg=await navigator.serviceWorker.getRegistration();if(!reg){toast('Open de app eerst één keer met internet');return}
  toast('Zoeken naar een update…');
  try{await reg.update()}catch(e){toast('Geen verbinding. Probeer het later met wifi.');return}
  const nw=reg.installing||reg.waiting;
  S.meta.lastUpdateCheck=new Date().toISOString();await DB.set('meta',S.meta);renderInst();
  if(!nw){toast('Je hebt de nieuwste versie');return}
  toast('Nieuwe versie downloaden…');
  const done=()=>{toast('Bijgewerkt. De app start opnieuw.');setTimeout(()=>location.reload(),1200)};
  if(nw.state==='activated')return done();
  nw.addEventListener('statechange',()=>{if(nw.state==='activated')done();else if(nw.state==='redundant')toast('Bijwerken mislukt. Probeer het opnieuw met wifi.')});
}

/* ---------- offline-status ---------- */
// "Ja" betekent: alle bestanden van de app, ook de tekstherkenning, staan op deze iPhone.
// Pas dan kan de website offline worden gehaald zonder dat de app stopt.
const OFFLINE_FILES=['index.html','app.js','ocr.js','pdf.js','lib/tesseract.min.js','lib/worker.min.js','lib/core/tesseract-core-lstm.wasm.js','lib/core/tesseract-core-simd-lstm.wasm.js','lib/core/tesseract-core-relaxedsimd-lstm.wasm.js','lib/lang/eng.traineddata.gz'];
async function checkOffline(tries=0){
  const el=$('#offlineVal');
  if(!('serviceWorker' in navigator)||!window.caches){el.textContent='Niet mogelijk in deze browser';return}
  try{let n=0;for(const f of OFFLINE_FILES)if(await caches.match(f))n++;
    if(n===OFFLINE_FILES.length){el.textContent='Ja';el.style.color='var(--green)';return}
    el.textContent=`Bezig (${n} van ${OFFLINE_FILES.length})`;el.style.color='';
    if(tries<60)setTimeout(()=>checkOffline(tries+1),3000);else el.textContent='Nog niet. Open de app opnieuw met internet.';
  }catch(e){el.textContent='Onbekend'}}

/* ---------- start ---------- */
(async()=>{
  try{await DB.open();S.rides=(await DB.all())||[];S.car=(await DB.get('car'))||{};S.favs=(await DB.get('favs'))||[];S.meta=(await DB.get('meta'))||{};S.places=(await DB.get('places'))||[];S.drafts=(await DB.get('drafts'))||[];S.autos=(await DB.get('autos'))||[]}
  catch(e){$('#hero').innerHTML='<p class="from">De opslag op deze iPhone is niet beschikbaar. Open Bartje vanaf het beginscherm, niet in een privévenster.</p>';return}
  fillCar();render();onScroll();
  try{const p=navigator.storage&&navigator.storage.persisted?await navigator.storage.persisted():null;$('#persistVal').textContent=p?'Aan':standalone?'Wordt aangevraagd':'Alleen via beginscherm'}catch(e){$('#persistVal').textContent='Onbekend'}
  if(standalone)persist();
  if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'))navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(()=>{});
  checkOffline();
})();
}
