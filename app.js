'use strict';
/* ---------- Helfer ---------- */
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const p2=n=>String(n).padStart(2,'0');
const iso=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
const D=s=>{const[a,b,c]=s.split('-');return new Date(+a,b-1,+c)};
const add=(s,n)=>{const d=D(s);d.setDate(d.getDate()+n);return iso(d)};
const wd=s=>(D(s).getDay()+6)%7, mon=s=>add(s,-wd(s));
const today=()=>iso(new Date()), nowMin=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()};
const diff=(a,b)=>Math.round((D(b)-D(a))/864e5);
const hm=m=>p2(Math.floor(m/60)%24)+':'+p2(m%60), un=t=>{const[a,b]=t.split(':');return a*60+ +b};
const DOW=['Mo','Di','Mi','Do','Fr','Sa','So'], DOWL=['Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag','Sonntag'];
const MON=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'], MS=['Jan','Feb','März','Apr','Mai','Juni','Juli','Aug','Sep','Okt','Nov','Dez'];
const nice=s=>DOW[wd(s)]+' '+D(s).getDate()+'. '+MS[D(s).getMonth()];
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const clone=o=>JSON.parse(JSON.stringify(o)), clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const CAT={arbeit:'Arbeit',sport:'Sport',kreativ:'Kreativ',uni:'Uni',privat:'Privat',frei:'Urlaub & frei'};
const DUR={arbeit:60,sport:75,kreativ:90,uni:120,privat:60,frei:60};
const I={sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>',week:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',goal:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/>',map:'<circle cx="12" cy="12" r="3"/><circle cx="4.500" cy="5" r="2"/><circle cx="19.500" cy="5" r="2"/><circle cx="19" cy="19" r="2"/><path d="M6 6.500l4 3.500M18 6.500L14 10M14 14l3.500 3.500"/>',note:'<path d="M6 3h9l4 4v14H6zM9 11h7M9 15h7"/>',me:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>',drop:'<path d="M12 3c4 5 6 8 6 11a6 6 0 01-12 0c0-3 2-6 6-11z"/>',moon:'<path d="M20 14A8 8 0 0110 4a8 8 0 1010 10z"/>',spark:'<path d="M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z"/>',ok:'<path d="M4 12l5 5L20 6"/>',fire:'<path d="M12 3c1 4 6 6 6 11a6 6 0 01-12 0c0-2 1-4 2-5 1 2 2 2 2 2 1-3 0-5 2-8z"/>',list:'<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',pen:'<path d="M4 20l1-5L16 4l4 4L9 19z"/>',pulse:'<path d="M3 12h4l3-7 4 14 3-7h4"/>',bolt:'<path d="M13 2L5 14h6l-1 8 9-13h-7z"/>',mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/>',plus:'<path d="M12 5v14M5 12h14"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',to:'<path d="M5 12h14M13 6l6 6-6 6"/>',le:'<path d="M15 5l-7 7 7 7"/>',ri:'<path d="M9 5l7 7-7 7"/>',brain:'<path d="M4 6h16M4 12h10M4 18h7M18 14v6M15 17h6"/>',flag:'<path d="M5 21V4h13l-3 4 3 4H5"/>',heat:'<path d="M4 4h4v4H4zM10 4h4v4h-4zM16 4h4v4h-4zM4 10h4v4H4zM10 10h4v4h-4zM4 16h4v4H4z"/>'};
const ic=n=>`<svg viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;

/* ---------- Speicher: ein Dokument pro Eintrag ---------- */
const S={ev:{},days:{},items:{},conf:{}}, COLS=Object.keys(S);
let db=null, ready=false, caps={};
const pend=new Map();
function sync(c,t){const e=$('#sync');e.className=c;e.title=t}
function put(col,id,data){ if(!ready)return; S[col][id]=data; queue(col,id); draw(true) }
function del(col,id){ if(!ready)return; delete S[col][id]; queue(col,id); draw(true) }
function queue(col,id){const k=col+'/'+id;let q=pend.get(k);if(!q)pend.set(k,q={run:false,n:0});q.dirty=true;clearTimeout(q.t);q.t=setTimeout(()=>flush(k),450);sync('w','Wird gespeichert …')}
async function flush(k){const q=pend.get(k);if(!q||q.run||!q.dirty)return;clearTimeout(q.t);q.run=true;q.dirty=false;const[c,id]=k.split('/');
  try{const d=S[c][id];d===undefined?await db.doc(k).delete():await db.doc(k).set(clone(d));q.n=0}
  catch(e){q.dirty=true;q.n++;if(q.n>4){sync('x','Nicht gespeichert');toast('Speichern klappt gerade nicht. Bitte prüf dein Internet und lass die Seite offen.');q.n=2}}
  q.run=false;if(q.dirty)q.t=setTimeout(()=>flush(k),q.n?1500*2**q.n:50);else pend.delete(k);
  if(!pend.size&&!SB)sync('','Alles gespeichert')}
addEventListener('visibilitychange',()=>{if(document.hidden)for(const k of pend.keys())flush(k)});
async function boot(){
  if(window.PLANNER){SB=supabase.createClient(PLANNER.url,PLANNER.key,{auth:{storageKey:'planner-auth'}});const{data}=await SB.auth.getSession();if(!data.session)return login();navigator.serviceWorker?.register('sw.js',{updateViaCache:'none'})}
  const use=n=>window.claude?.use?window.claude.use(n).catch(()=>null):Promise.resolve(null);
  if(!SB)use('downloads').then(v=>{caps.downloads=v;if(v)draw()});
  const wait=setTimeout(()=>{if(!ready)$('#load')?.replaceChildren('Ich erreiche deine Daten noch nicht. Lass die Seite kurz offen oder prüf dein Internet.')},10000);
  db=SB?sbDb((await SB.auth.getSession()).data.session.user.id):await use('db');
  if(!db){clearTimeout(wait);const l=$('#load');if(l)l.textContent='Der Planner braucht deine Anmeldung bei Claude, damit er deine Daten laden kann. Öffne den Link bitte in Claude und melde dich an.';return}
  const got={};document.body.classList.add('lock');
  for(const c of COLS)db.collection(c).limit(1000).onSnapshot(s=>{
    const n={};s.docs.forEach(d=>n[d.id]=clone(d.data()));
    for(const k of pend.keys()){const[a,id]=k.split('/');if(a===c){if(S[c][id]===undefined)delete n[id];else n[id]=S[c][id]}}
    S[c]=n;if(!s.metadata.fromCache)got[c]=1;
    if(!ready&&COLS.every(x=>got[x])){ready=true;clearTimeout(wait);document.body.classList.remove('lock')}
    if(ready||Object.keys(S.conf).length)draw();
  },()=>{sync('x','Verbindung verloren');toast('Verbindung verloren. Bitte lade die Seite neu.')});
}

/* ---------- Handy-App: eigene Datenbank mit Zwischenspeicher, läuft auch ohne Netz ---------- */
let SB=null;
const ruf=async b=>{try{const r=await fetch(PLANNER.url+'/functions/v1/planner-erinnerung',{method:'POST',headers:{'Content-Type':'application/json',apikey:PLANNER.key},body:JSON.stringify(b)}),data=await r.json();return r.ok?{data}:{error:data}}catch(error){return{error}}};
function sbDb(uid){const rd=k=>{try{return JSON.parse(localStorage[k])}catch{return null}},wr=(k,v)=>{try{localStorage[k]=JSON.stringify(v)}catch{}};
  const CK='plan-c-'+uid,OK='plan-o-'+uid,subs=[];let cache=rd(CK),out=rd(OK)||{},busy=false,again=false,pull=true;
  const snap=c=>({docs:Object.entries(cache?.[c]||{}).map(([id,d])=>({id,data:()=>d})),metadata:{fromCache:!cache}}),emit=()=>subs.forEach(([c,f])=>f(snap(c)));
  async function run(){if(busy){again=true;return}busy=true;try{
      for(const k of Object.keys(out)){const v=out[k],[col,id]=k.split('/'),T=SB.from('planner_docs');const{error}=v===null?await T.delete().match({user_id:uid,col,id}):await T.upsert({user_id:uid,col,id,data:v,updated_at:new Date().toISOString()});if(error)throw error;if(out[k]===v)delete out[k];wr(OK,out)}
      if(pull){const n=Object.fromEntries(COLS.map(c=>[c,{}]));for(let i=0;;i+=1000){const{data,error}=await SB.from('planner_docs').select('col,id,data').order('col').order('id').range(i,i+999);if(error)throw error;data.forEach(r=>(n[r.col]=n[r.col]||{})[r.id]=r.data);if(data.length<1000)break}
        for(const k in out){const[c,id]=k.split('/');if(out[k]===null)delete n[c][id];else n[c][id]=out[k]}cache=n;wr(CK,cache);pull=false;emit()}
      sync('','Alles gespeichert')}catch(e){sync('w','Kein Netz. Alles ist auf dem Handy gesichert.');if(!cache){cache=null;const l=$('#load');if(l)l.textContent='Ich erreiche deine Daten gerade nicht. Prüf dein Internet.'}}
    busy=false;if(again){again=false;run()}}
  const save=(k,v)=>{const[c,id]=k.split('/');cache=cache||Object.fromEntries(COLS.map(c=>[c,{}]));cache[c]=cache[c]||{};if(v===null)delete cache[c][id];else cache[c][id]=v;out[k]=v;wr(CK,cache);wr(OK,out);run()};
  addEventListener('online',run);addEventListener('visibilitychange',()=>{if(!document.hidden){pull=true;run()}});setInterval(()=>{if(Object.keys(out).length)run()},20000);
  return{doc:k=>({set:async d=>save(k,d),delete:async()=>save(k,null)}),collection:c=>({limit:()=>({onSnapshot(f){subs.push([c,f]);if(cache)setTimeout(()=>f(snap(c)));if(subs.length===COLS.length)run()}})}),clear(){try{delete localStorage[CK];delete localStorage[OK]}catch{}}}}
function login(msg=''){$('#nav').innerHTML='';$('#view').innerHTML=`<form class="login" id="lgF"><h1>Mein Planner</h1><p class="dim">Melde dich mit deinem Konto aus der Coaching-App an.</p><input id="lgE" type="email" autocomplete="username" placeholder="E-Mail" aria-label="E-Mail" required><input id="lgP" type="password" autocomplete="current-password" placeholder="Passwort" aria-label="Passwort" required><button class="btn go wide">Anmelden</button><p role="alert">${msg}</p></form>`;
  $('#lgF').onsubmit=async e=>{e.preventDefault();const{error}=await SB.auth.signInWithPassword({email:$('#lgE').value.trim(),password:$('#lgP').value});if(error)return login(/invalid/i.test(error.message)?'E-Mail oder Passwort stimmt nicht.':'Anmelden klappt gerade nicht. Prüf dein Internet.');location.reload()}}

/* ---------- Daten-Zugriff ---------- */
const DEF={name:'',sportN:5,sportLen:80,kreN:3,kreLen:90,buf:30,from:'07:00',to:'22:00',water:10,sleep:8,prot:150,split:['Training'],word:'',center:''};
const C=()=>({...DEF,...S.conf.main}), setC=o=>put('conf','main',{...C(),...o});
const YEAR=Math.max(2027,new Date().getFullYear());
const day=d=>S.days[d]||{}, setDay=(d,o)=>put('days',d,{...day(d),...o});
const its=t=>Object.entries(S.items).filter(([,v])=>v.type===t).map(([id,v])=>({id,...v})).sort((a,b)=>(a.o||0)-(b.o||0)||(a.id<b.id?-1:1));
const newIt=(type,o)=>{const id=uid();put('items',id,{type,o:Date.now(),...o});return id};
const upIt=(id,o)=>put('items',id,{...S.items[id],...o});
function occ(d){const w=wd(d),r=[];for(const id in S.ev){const e=S.ev[id];
  if((e.date===d||(e.rep?.length&&d>=e.date&&(!e.until||d<=e.until)&&e.rep.includes(w)))&&!e.ex?.includes(d))
    r.push({id,...e,d,ok:e.done?.[d]===true,no:e.done?.[d]==='no',bg:e.cat==='arbeit'&&!e.all&&e.dur>=300})}
  return r.sort((a,b)=>(b.all?1:0)-(a.all?1:0)||a.start-b.start)}
const hol={};
function holidays(y){if(hol[y])return hol[y];const a=y%19,b=Math.floor(y/100),c=y%100,dd=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-dd-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mo=Math.floor((h+l-7*m+114)/31),da=(h+l-7*m+114)%31+1,o=y+'-'+p2(mo)+'-'+p2(da);
  return hol[y]={[y+'-01-01']:'Neujahr',[y+'-01-06']:'Heilige Drei Könige',[add(o,-2)]:'Karfreitag',[o]:'Ostersonntag',[add(o,1)]:'Ostermontag',[y+'-05-01']:'Tag der Arbeit',[add(o,39)]:'Christi Himmelfahrt',[add(o,50)]:'Pfingstmontag',[add(o,60)]:'Fronleichnam',[y+'-08-15']:'Mariä Himmelfahrt',[y+'-10-03']:'Tag der Deutschen Einheit',[y+'-11-01']:'Allerheiligen',[y+'-12-25']:'1. Weihnachtstag',[y+'-12-26']:'2. Weihnachtstag'}}
const holi=d=>holidays(+d.slice(0,4))[d];
function score(d){const x=day(d),c=C(),h=habs().filter(y=>due(y,d)),pl=occ(d).filter(e=>!e.all),top=(x.top||[]).filter(t=>t?.t),r=[];
  if(!S.days[d]&&!pl.some(e=>e.ok))return 0;
  if(pl.length)r.push([3,pl.filter(e=>e.ok).length/pl.length]);if(top.length)r.push([2,top.filter(t=>t.d).length/top.length]);
  if(h.length)r.push([2,h.filter(y=>x.h?.[y.id]).length/h.length]);
  r.push([1,Math.min(1,(x.w||0)/c.water)],[1,Math.min(1,(x.p||0)/c.prot)],[1,Math.min(1,(x.s||0)/c.sleep)],[1,x.mood?1:0]);
  return Math.round(100*r.reduce((a,[w,v])=>a+w*v,0)/r.reduce((a,[w])=>a+w,0))}
const focusMin=(d,p)=>{const f=day(d).f||{};return p?f[p]||0:Object.values(f).reduce((a,b)=>a+b,0)};

/* ---------- Sätze verstehen: „Zahnarzt di 16 uhr“ ---------- */
const WX='montags?|dienstags?|mittwochs?|donnerstags?|freitags?|samstags?|sonntags?|mo|di|mi|do|fr|sa|so', WI=w=>['mo','di','mi','do','fr','sa','so'].indexOf(w.toLowerCase().slice(0,2));
const MX='januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember';
function guess(t){t=t.toLowerCase();
  for(const[k,w]of Object.entries(C().kw||{}))if(w.split(',').some(x=>t.includes(x)))return k;
  if(/urlaub|\bfrei\b|ferien/.test(t))return'frei';
  if(/dienst|schicht|probetraining|\bcall\b|kunde|\bems\b|meeting|einsatzplan/.test(t))return'arbeit';
  if(/\buni\b|klausur|lernen|studienbrief|hausarbeit|prüfung|präsenz|seminar/.test(t))return'uni';
  if(/kreativ|reel|dreh|schnitt|schneiden|content|video|ideen?|\bapp\b|brainstorm|foto|skript/.test(t))return'kreativ';
  if(/gym|train|lauf|jogg|box|beine|brust|rücken|schulter|kettlebell|sauna|mobility|schwimm|eisbad|fußball|yoga|sport|radfahr|wander/.test(t))return'sport';
  return'privat'}
function parse(src){
  let s=' '+src.trim().replace(/\s+/g,' ')+' ',rep=null,date=null,start=null,dur=null,m,bare=null,pm=false,am=false,part=null;const t=today();
  const cut=re=>{const x=s.match(re);if(x)s=s.replace(x[0],' ');return x};
  if(m=cut(/ (?:für |ca\.? )?(\d+(?:[.,]\d+)?) ?(minuten|min\.?|stunden|stunde|std\.?|h)(?= |,)/i))dur=Math.round(parseFloat(m[1].replace(',','.'))*(/^m/i.test(m[2])?1:60));
  if(cut(/ (jeden tag|täglich)(?= )/i))rep=[0,1,2,3,4,5,6];
  if(m=cut(/ jeden (morgen|abend)(?= )/i)){rep=[0,1,2,3,4,5,6];part=/m/i.test(m[1][0])?480:1200}
  if(cut(/ (werktags|unter der woche)(?= )/i))rep=[0,1,2,3,4];
  if(m=cut(new RegExp(' (?:jede[nrsm]?|immer) ((?:(?:'+WX+')(?: ?, ?| und | & | \\+ | )?)+)(?= |\\d|$)','i')))rep=[...new Set(m[1].match(new RegExp('\\b(?:'+WX+')\\b','gi')).map(WI))].sort();
  else if(m=cut(/ (montags|dienstags|mittwochs|donnerstags|freitags|samstags|sonntags)(?= )/i))rep=[WI(m[1])];
  const next=cut(/ nächste woche(?= )/i);
  if(m=cut(/ (?:am |den )?(\d{1,2})\.(\d{1,2})\.?(\d{4}|\d{2}(?= ))?(?= )(?! ?uhr)/i)){if(+m[2]<=12&&+m[1]<=31&&+m[2]>0){let y=m[3]?+m[3]+(m[3].length<3?2000:0):+t.slice(0,4);date=y+'-'+p2(m[2])+'-'+p2(m[1]);if(!m[3]&&date<t)date=(y+1)+date.slice(4)}else s=' '+src+' '}
  else if(m=cut(new RegExp(' (?:am )?(\\d{1,2})\\.? ('+MX+')(?: (\\d{4}))?(?= )','i'))){const y=m[3]||t.slice(0,4);date=y+'-'+p2(MX.split('|').indexOf(m[2].toLowerCase())+1)+'-'+p2(m[1]);if(!m[3]&&date<t)date=(+y+1)+date.slice(4)}
  else if(m=cut(/ in (\d{1,2}) (tagen|wochen)(?= )/i))date=add(t,m[1]*(/w/i.test(m[2])?7:1));
  else if(m=cut(/ (übermorgen|morgen|heute)(?= )/i))date=add(t,{heute:0,morgen:1,übermorgen:2}[m[1].toLowerCase()]);
  if(!date&&!rep&&(m=cut(new RegExp(' (?:am |nächste[nr]? |diesen |kommenden )?(montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)(früh|vormittag|mittag|nachmittag|abend)?(?= |,)','i'))||(m=cut(new RegExp(' (?:am )?(mo|di|mi|do|fr|sa|so)(?= (?:\\d|um |ab |von |früh|mittag|abend|nachmittag|gegen |halb )|\\s*$)()','i'))))){
    let n=(WI(m[1])-wd(t)+7)%7;date=next?add(mon(t),7+WI(m[1])):add(t,n);if(m[2])s+=m[2]+' '}
  else if(next&&!date)date=add(mon(t),7);
  if(m=cut(/ (früh|morgens|vormittags?|mittags?|nachmittags?|abends?|heute abend)(?= )/i)){const q=m[1].toLowerCase();if(/früh|morgens|vormit/.test(q)){am=true;part=480}else if(/^mittag/.test(q))part=750;else if(/nachm/.test(q)){pm=true;part=900}else{pm=true;part=1140}}
  const H=(h,mi)=>{h=+h;if(!am&&h>=1&&h<=(pm?11:5))h+=12;return h*60+ +(mi||0)};
  const ctx=date||rep||/uhr|von |\d:\d/i.test(s);
  if(ctx&&(m=cut(/ (?:von )?(\d{1,2})(?:[:.](\d{2}))? ?(?:uhr )?(?:-|–|bis) ?(\d{1,2})(?:[:.](\d{2}))? ?(?:uhr)?(?= |,)/i))&&m[1]<24&&m[3]<=24){start=H(m[1],m[2]);let e=+m[3]*60+ +(m[4]||0);if(e<=start)e+=720;if(e>start&&e<=1440)dur=e-start}
  else if(m=cut(/ (?:um |ab |gegen )?halb (\d{1,2})(?= )/i)){const h=+m[1];start=(h*60-30)+(!am&&h<=(pm?11:7)?720:0)}
  else if((m=cut(/ (?:um |ab |gegen )(\d{1,2})(?:[:.](\d{2}))?(?: ?uhr)?(?= |,)/i))||(m=cut(/ (\d{1,2})[:.](\d{2})(?: ?uhr)?(?= |,)/i))||(m=cut(/ (\d{1,2}) ?uhr(?: (\d{2}))?(?= |,)/i)))start=H(m[1],m[2]);
  else if((date||rep)&&(m=cut(/ (\d{1,2})(?= $)/)))start=H(m[1]);
  if(start===null&&part!==null)start=part;
  if(start!==null&&(start<0||start>=1440))start=null;
  let title=s.replace(/\s+/g,' ').replace(/^[\s,\-–:]+|[\s,\-–:]+$/g,'').replace(/ (am|um|ab|von|den)$/i,'').replace(/^(am|um|ab) /i,'').trim();
  if(!title)title=start!==null||date?'Termin':src.trim();title=title[0].toUpperCase()+title.slice(1);
  const cat=guess(title);
  if(!date&&!rep&&start===null)return{list:true,title,cat};
  if(date===t&&start!==null&&start<nowMin()&&/ (?:mo|di|mi|do|fr|sa|so|\w+tag)(?= |$)/i.test(' '+src))date=add(t,7);
  if(!date){date=t;if(!rep&&start<nowMin())date=add(t,1);if(rep)while(!rep.includes(wd(date)))date=add(date,1)}
  return{title,cat,date,all:start===null,start:start??0,dur:Math.min(dur||DUR[cat],1440-(start||0)),...(rep?{rep}:{})}}
const say=p=>p.list?`„${p.title}“ → Merkliste`:`${p.title} · ${p.rep?'jeden '+p.rep.map(i=>DOW[i]).join(', '):nice(p.date)}${p.all?' · ganztägig':' · '+hm(p.start)+'–'+hm(p.start+p.dur)} · ${CAT[p.cat]}`;
function take(p){if(p.list)return['items',newIt('list',{t:p.title})];const id=uid();put('ev',id,p);return['ev',id]}

/* ---------- Woche füllen: Sport und Kreativ-Zeit in echte Lücken ---------- */
function busy(d,c){const r=[];for(const e of occ(d)){if(e.all){if(e.cat==='uni'||e.cat==='arbeit')r.push([600-c.buf-60,1080+c.buf,1])}else{const w=e.cat==='arbeit'||e.cat==='uni',p=w?c.buf:10;r.push([e.start-p,e.start+e.dur+p,w])}}return r.sort((a,b)=>a[0]-b[0])}
function slot(d,len,ideal,c){let a=un(c.from),z=un(c.to);if(d===today())a=Math.max(a,Math.ceil((nowMin()+20)/15)*15);
  const y=occ(add(d,-1)).filter(e=>!e.all).reduce((m,e)=>Math.max(m,e.start+e.dur),0);if(y>=1290)a=Math.max(a,510);
  const b=busy(d,c);let best=null;for(let s=Math.ceil(a/15)*15;s+len<=z;s+=15)if(!b.some(x=>s<x[1]&&s+len>x[0])&&(best===null||Math.abs(s-ideal)<Math.abs(best-ideal)))best=s;return best}
function fill(m){const c=C(),t=today(),old={},neu=[];
  for(const id in S.ev){const e=S.ev[id];if(e.auto&&e.date>=t&&e.date>=m&&e.date<=add(m,6)&&!e.done?.[e.date]){old[id]=e;delete S.ev[id];queue('ev',id)}}
  const ds=[0,1,2,3,4,5,6].map(i=>add(m,i)).filter(d=>d>=t);
  const info=d=>{const o=occ(d),w=busy(d,c).filter(x=>x[2]);return{off:o.some(e=>e.all&&e.cat==='frei'),first:w.length?Math.min(...w.map(x=>x[0])):null,last:w.length?Math.max(...w.map(x=>x[1])):null}};
  const mk=(cat,d,s,l,title,x)=>{const id=uid();S.ev[id]={title,cat,date:d,start:s,dur:l,all:false,auto:true,...x};queue('ev',id);neu.push(id)};
  let have=0,hk=0;for(let i=0;i<7;i++)for(const e of occ(add(m,i))){if(e.cat==='sport'&&!e.all)have++;if(e.cat==='kreativ'&&!e.all)hk++}
  const sp=[];for(const d of ds){if(occ(d).some(e=>e.cat==='sport'))continue;const n=info(d);let id,sc;
    if(n.off)continue;if(n.first===null){id=600;sc=wd(d)===6?15:90}else if(n.first>=660){id=n.first-30-c.sportLen;sc=85}else if(n.last<=1170){id=n.last+15;sc=wd(d)===4?50:70;if(wd(d)===5&&id>1080)continue}else continue;
    const s=slot(d,c.sportLen,id,c);if(s===null||Math.abs(s-id)>150)continue;sp.push({d,s,sc})}
  sp.sort((a,b)=>b.sc-a.sc).splice(Math.max(0,c.sportN-have));sp.sort((a,b)=>a.d<b.d?-1:1).forEach((x,i)=>mk('sport',x.d,x.s,c.sportLen,c.split[(have+i)%c.split.length]||'Training'));
  const kr=[];for(const d of ds){if(occ(d).some(e=>e.cat==='kreativ'))continue;const n=info(d),tr=occ(d).some(e=>e.cat==='sport');let id,sc;
    if(n.off)continue;if(n.first===null){id=wd(d)===6?660:840;sc=wd(d)===6?60:100}else if(n.first>=660&&!tr){id=n.first-30-c.kreLen;sc=80}else if(n.last<=1170&&!tr){id=n.last+30;sc=45;if(wd(d)>3&&id+c.kreLen>1140)continue}else continue;
    const s=slot(d,c.kreLen,id,c);if(s===null||Math.abs(s-id)>150)continue;kr.push({d,s,sc})}
  const pr=its('project');kr.sort((a,b)=>b.sc-a.sc).splice(Math.max(0,c.kreN-hk));kr.sort((a,b)=>a.d<b.d?-1:1).forEach((x,i)=>{const p=pr.length?pr[(Math.floor(diff('2026-01-05',m)/7)*c.kreN+hk+i)%pr.length]:null;mk('kreativ',x.d,x.s,c.kreLen,'Kreativ-Zeit',p?{proj:p.id}:{})});
  draw(true);return{ns:sp.length,nk:kr.length,undo(){neu.forEach(id=>{delete S.ev[id];queue('ev',id)});for(const id in old){S.ev[id]=old[id];queue('ev',id)}draw(true)}}}
const etitle=e=>e.proj&&S.items[e.proj]?e.title+': '+S.items[e.proj].t:e.title;

/* ---------- Bestätigen: true = erledigt, false/'no' = nicht gemacht, nichts = offen ---------- */
const evSet=(id,d,v)=>{const e=clone(S.ev[id]);e.done=e.done||{};if(v===null)delete e.done[d];else{e.done[d]=v?true:'no';e.auto=false}if(!v&&e.log)delete e.log[d];put('ev',id,e)};
const evDone=(id,d)=>evSet(id,d,S.ev[id].done?.[d]===true?null:true);
const habs=()=>[...its('habit'),...its('streak')], due=(x,d)=>!x.dows?.length||x.dows.includes(wd(d));
const hv=(x,d)=>day(d).h?.[x.id];
const since=()=>{const k=Object.keys(S.days).sort()[0],t=today();return k&&k<t?k:t};
function run(x){let d=today(),n=0;const s=since();if(hv(x,d)===undefined)d=add(d,-1);for(;d>=s;d=add(d,-1)){if(!due(x,d))continue;if(hv(x,d)!==true)break;n++}return n}
function best(x){let n=0,b=0;const t=today();for(let d=since();d<=t;d=add(d,1)){if(!due(x,d))continue;hv(x,d)===true?b=Math.max(b,++n):n=0}return b}
const past=e=>e.d<today()||(e.d===today()&&e.start+e.dur<=nowMin());
const openN=d=>occ(d).filter(e=>!e.all&&!e.ok&&!e.no&&past(e)).length+habs().filter(x=>due(x,d)&&hv(x,d)===undefined).length;

/* ---------- Training ---------- */
const MUS=['Brust','Rücken','Beine','Schultern','Arme','Bauch','Ganzkörper','Kettlebell','Laufen','Boxen','Mobility','Sauna'];
const MR=[/brust/,/rücken|klimmz/,/bein|squat|kniebeug/,/schulter/,/\barme?\b|bizeps|trizeps/,/bauch|rumpf|core/,/ganzk/,/kettle/,/lauf|jogg/,/box/,/mobil|yoga|dehn/,/sauna|eisbad/];
const musOf=t=>MUS.filter((_,i)=>MR[i].test(t.toLowerCase()));
let TR=null;
function train(o){TR=o;trDlg();const d=$('#dlg');if(!d.open)d.showModal()}
function trDlg(){$('#dlg').innerHTML=`<form method="dialog"><h2>${TR.neu?'Training eintragen':'Stark. Was war dran?'}</h2><div class="cats">${MUS.map(m=>`<button type="button" class="chip ${TR.m.includes(m)?'on':''}" data-a="trM" data-k="${m}">${m}</button>`).join('')}</div>
  <div class="f"><span>Dauer</span><span class="step"><button type="button" data-a="trL" data-n="-5" aria-label="Kürzer">–</button><b>${TR.dur} Min</b><button type="button" data-a="trL" data-n="5" aria-label="Länger">+</button></span></div>
  <div><p class="dim" style="margin-bottom:8px">Wie hart war es?</p><div class="five">${['locker','leicht','gut','hart','alles'].map((l,i)=>`<button type="button" class="${TR.r===i+1?'on':''}" data-a="trR" data-n="${i+1}">${l}</button>`).join('')}</div></div>
  <input id="tr-n" value="${esc(TR.n)}" placeholder="Notiz, z. B. Bankdrücken 80 kg × 8" aria-label="Notiz"><button type="button" class="btn go wide" data-a="trS">Speichern</button></form>`}

/* ---------- Ansichten ---------- */
const NAV=[['heute','Heute','sun'],['woche','Woche','week'],['bilanz','Bilanz','bars'],['jahr',String(YEAR),'goal'],['mehr','Mehr','dots']];
I.bars='<path d="M5 20v-7M12 20V5M19 20v-10"/>';I.dots='<path d="M4 7h16M4 12h16M4 17h16"/>';I.bell='<path d="M6 17V11a6 6 0 0112 0v6l2 2H4zM10 21h4"/>';
const SUB={karten:'mehr',notizen:'mehr',merkliste:'mehr',einstellungen:'mehr',erinnerungen:'mehr'};
let view='heute',cur=today(),wk=mon(today()),rng=30,mapId=null,sel=null,noteId=null,shell='',q='',more=false;
const inp=(id,ph,a)=>`<input id="${id}" data-enter="${a}" placeholder="${ph}" aria-label="${ph}" autocomplete="off" enterkeyhint="done">`;
const h2=(t,r='')=>`<h2>${t}<small>${r}</small></h2>`;
const pair=(a,v,attr)=>v===undefined?`<span class="pr"><button data-a="${a}" data-v="0" ${attr} aria-label="Nicht gemacht">${ic('x')}</button><button data-a="${a}" data-v="1" ${attr} aria-label="Erledigt">${ic('ok')}</button></span>`:`<button class="st ${v?'yes':'no'}" data-a="${a}" data-v="" ${attr} aria-label="${v?'Erledigt':'Nicht gemacht'}, antippen zum Ändern">${ic(v?'ok':'x')}</button>`;
const span=e=>e.all?'ganztägig':hm(e.start)+'–'+hm(e.start+e.dur);
const evRow=(e,chk)=>`<li class="${e.cat} ${e.ok?'ok':e.no?'nope':''}"><i class="dot"></i><button class="tx" data-a="edit" data-id="${e.id}" data-d="${e.d}"><b>${esc(etitle(e))}</b><small>${span(e)}${e.auto?' · Vorschlag':''}${e.log?.[e.d]?.m?.length&&e.cat==='sport'?' · '+esc(e.log[e.d].m.join(', ')):''}</small></button>${chk&&!e.all?pair('evV',e.ok?true:e.no?false:undefined,`data-id="${e.id}" data-d="${e.d}"`):''}</li>`;
const segs=(v,g)=>`<div class="segs" aria-hidden="true">${Array.from({length:g},(_,i)=>`<i class="${i<v?'on':''}"></i>`).join('')}</div>`;
const inMin=n=>n<60?`in ${n} Min`:n<1440?`in ${Math.floor(n/60)} Std${n%60?' '+n%60+' Min':''}`:'morgen';
function nextUp(){const t=today(),n=nowMin(),o=occ(t).filter(e=>!e.all&&!e.ok&&!e.no&&e.start+e.dur>n),up=o.find(e=>e.start>n),nowE=o.filter(e=>e.start<=n).pop();
  if(up&&(!nowE||up.start-n<=60))return[inMin(up.start-n),up];if(nowE)return['läuft bis '+hm(nowE.start+nowE.dur),nowE];
  for(let i=1;i<8;i++){const e=occ(add(t,i)).find(e=>!e.all);if(e)return[i===1?'morgen':DOWL[wd(e.d)],e]}return null}
const V={
bilanz(){const t=today(),s=since(),R=rng,a0=add(t,1-R),a=a0>s?a0:s,ds=[];for(let d=a;d<=t;d=add(d,1))ds.push(d);const N=ds.length,o=ds.flatMap(d=>occ(d)).filter(e=>!e.all&&(past(e)||e.ok||e.no)),tr=o.filter(e=>e.cat==='sport'),ok=tr.filter(e=>e.ok),no=tr.filter(e=>e.no),c=C(),op=tr.length-ok.length-no.length;
  const mc={};ok.forEach(e=>(e.log?.[e.d]?.m?.length?e.log[e.d].m:musOf(e.title)).forEach(m=>mc[m]=(mc[m]||0)+1));const ml=Object.entries(mc).sort((x,y)=>y[1]-x[1]),mx=ml[0]?.[1]||1;
  const mins=ok.reduce((x,e)=>x+(e.log?.[e.d]?.dur||e.dur),0),av=k=>{const v=ds.map(d=>day(d)[k]).filter(Boolean);return v.length?v.reduce((x,y)=>x+y,0)/v.length:0},hit=(k,g)=>ds.filter(d=>(day(d)[k]||0)>=g).length;
  let cols=[];if(R===7)cols=[6,5,4,3,2,1,0].map(i=>{const d=add(t,-i);return[DOW[wd(d)],e=>e.d===d]});else if(R===365)cols=MS.map((m,i)=>[m[0],e=>e.d.slice(0,7)===t.slice(0,4)+'-'+p2(i+1)]);else{const k=R===30?5:13;for(let i=k-1;i>=0;i--){const m=add(mon(t),-7*i);cols.push([i%(k>5?3:1)?'':D(m).getDate()+'.'+(D(m).getMonth()+1)+'.',e=>e.d>=m&&e.d<=add(m,6)])}}
  const cv=cols.map(([l,f])=>[l,ok.filter(f).length]),cm=Math.max(1,...cv.map(x=>x[1]));
  const kr={};ds.forEach(d=>Object.entries(day(d).f||{}).forEach(([k,v])=>kr[k]=(kr[k]||0)+v));const kt=Object.values(kr).reduce((x,y)=>x+y,0),days=n=>n+(n>1?' Tagen':' Tag');
  return`<div class="pg bil"><h1>Bilanz<small>${N<R?`Seit ${days(N)} dabei`:`Letzte ${R} Tage`}</small></h1><div class="seg4">${[[7,'Woche'],[30,'Monat'],[90,'3 Monate'],[365,'Jahr']].map(([n,l])=>`<button class="${n===R?'on':''}" data-a="rng" data-n="${n}">${l}</button>`).join('')}</div><div class="grid">
  <section class="tile s6 hero">${head('fire','Trainings',tr.length?`${no.length} nicht gemacht${op?`, ${op} offen`:''}`:'')}<p class="big">${ok.length}<small>gemacht${mins?`, ${f1(mins/60)} Stunden`:''}</small></p><div class="cols" role="img" aria-label="Trainings im Verlauf">${cv.map(([l,n])=>`<div><b>${n||''}</b><i style="height:${n/cm*100}%"></i><small>${l}</small></div>`).join('')}</div></section>
  <section class="tile s6">${head('pulse','Was du trainierst')}${ml.length?ml.map(([m,n])=>`<div class="hb"><span>${m}</span><i><em style="width:${n/mx*100}%"></em></i><b>${n}×</b></div>`).join(''):'<p class="dim">Hak ein Training ab, dann siehst du hier, wie oft Beine, Rücken und Co. dran waren.</p>'}</section>
  <section class="tile s12">${head('fire','Serien','Tage in Folge')}<div class="srs">${habs().map(x=>{const u=ds.filter(d=>due(x,d)&&hv(x,d)!==undefined),g=u.filter(d=>hv(x,d)).length;return`<div class="sr">${flame(run(x))}<span><b>${esc(x.t)}</b><small>${u.length?`${g} von ${u.length} geschafft, Rekord ${best(x)}`:'noch nichts bestätigt'}</small></span></div>`}).join('')}</div></section>
  <section class="tile s6">${head('drop','Körper','Schnitt pro Tag')}<div class="tri">${[['w',f1(av('w')*.3),' l',c.water],['p',Math.round(av('p')),' g',c.prot],['s',f1(av('s')),' h',c.sleep]].map(([k,v,u,g])=>`<div>${art(k,av(k)/g,'b'+k)}<div class="num">${av(k)?v:'–'}<small>${u}</small></div><p>Ziel an ${hit(k,g)} von ${days(N)}</p></div>`).join('')}</div></section>
  <section class="tile s6">${head('spark','Kreativ-Zeit',f1(kt/60)+' Stunden')}${kt?Object.entries(kr).sort((x,y)=>y[1]-x[1]).map(([k,v])=>`<div class="hb"><span>${esc(S.items[k]?.t||'Frei')}</span><i><em style="width:${v/Math.max(...Object.values(kr))*100}%"></em></i><b>${f1(v/60)}</b></div>`).join(''):'<p class="dim">Starte auf Heute den Kreativ-Timer, dann sammelt sich hier deine Zeit pro Projekt.</p>'}</section>
  <section class="tile s12">${head('heat','Dein Jahr','je kräftiger, desto mehr geschafft')}${heat()}</section></div></div>`},
mehr(){const r=(h,i,t,s)=>`<a class="lk" href="#${h}">${ic(i)}<span><b>${t}</b><small>${s}</small></span>${ic('ri')}</a>`,l=its('list').filter(x=>!x.d).length;
  return`<h1>Mehr</h1><section class="card lks">${r('merkliste','list','Merkliste',l?`${l} offen`:'leer')}${r('karten','map','Karten','Deine Mindmaps')}${r('notizen','note','Notizen','Alles, was du dir merken willst')}</section><section class="card lks">${r('erinnerungen','bell','Erinnerungen',pushInfo())}${r('einstellungen','me','Einstellungen','Ziele, Gewohnheiten, Projekte')}</section>${SB?'<button class="fold" data-a="out">Abmelden</button>':''}<p class="dim" style="text-align:center">Fotos von Unsplash${VER?' · Fassung '+VER:''}</p>`},
merkliste(){const l=its('list').sort((a,b)=>!!a.d-!!b.d);return back()+`<h1>Merkliste</h1><section class="card"><ul class="rows">${l.map(x=>`<li class="${x.d?'ok':''}"><button class="tx" data-a="liP" data-id="${x.id}"><b>${esc(x.t)}</b><small>${x.d?'erledigt':'Antippen gibt dem Punkt einen Termin'}</small></button><button class="x" data-a="liX" data-id="${x.id}" aria-label="Löschen">${ic('x')}</button><button class="st ${x.d?'yes':'open'}" data-a="liD" data-id="${x.id}" aria-label="Erledigt">${ic('ok')}</button></li>`).join('')||'<li><span class="tx dim">Alles erledigt.</span></li>'}</ul>${inp('lA','Neuer Punkt','listAdd')}</section>`},
einstellungen(){const c=C(),r=(k,l,t='number')=>`<div class="f"><label for="c-${k}">${l}</label><input id="c-${k}" type="${t}" ${t==='number'?'inputmode="numeric"':''} data-ch="conf" data-k="${k}" value="${esc(c[k])}"></div>`,ed=(x,s)=>`<div class="ed"><input id="hb-${x.id}" data-ch="it" data-id="${x.id}" data-k="t" value="${esc(x.t)}" aria-label="Name">${s}<button class="x" data-a="itX" data-id="${x.id}" aria-label="Löschen">${ic('x')}</button></div>`;
  return back()+`<h1>Einstellungen</h1><section class="card fs">${h2('Tagesziele')}${r('water','Wasser (Gläser à 0,3 l)')}${r('prot','Eiweiß (g)')}${r('sleep','Schlaf (Stunden)')}</section>
  <section class="card">${h2('Gewohnheiten')}${habs().map(x=>ed(x,`<button class="chip" data-a="dow" data-id="${x.id}">${x.dows?.length?'Mo–Fr':'täglich'}</button>`)).join('')}${inp('hbA','Neue Gewohnheit','habAdd')}</section>
  <section class="card fs">${h2('Woche füllen')}${r('sportN','Trainings pro Woche')}${r('sportLen','Länge Training (Min)')}${r('kreN','Kreativ-Blöcke pro Woche')}${r('kreLen','Länge Kreativ-Block (Min)')}${r('buf','Weg zur Arbeit (Min)')}${r('from','Frühestens ab','time')}${r('to','Spätestens bis','time')}<label for="spl">Reihenfolge deiner Trainings, eins pro Zeile</label><textarea id="spl" data-ch="split" rows="5">${esc(c.split.join('\n'))}</textarea></section>
  <section class="card">${h2('Kreativ-Projekte')}${its('project').map(x=>ed(x,'')).join('')}${inp('prA','Neues Projekt','projAdd')}</section>
  <section class="card">${h2('Sichern')}<div class="wrap"><button class="btn" data-a="cpy">Stand für Claude kopieren</button><button class="btn" data-a="bak">Sicherung laden</button></div></section>`},
erinnerungen(){const p={...PD,...S.conf.push},r=(k,l)=>`<div class="f"><label for="p-${k}">${l}</label><select id="p-${k}" data-ch="push" data-k="${k}">${[[0,'aus'],[10,'10 Min vorher'],[15,'15 Min vorher'],[30,'30 Min vorher'],[45,'45 Min vorher'],[60,'1 Std vorher'],[90,'1:30 Std vorher']].map(([v,t])=>`<option value="${v}" ${+p[k]===v?'selected':''}>${t}</option>`).join('')}</select></div>`;
  return back()+`<h1>Erinnerungen</h1><section class="card fs">${pushCard()}</section><section class="card fs">${h2('Wann soll ich dich erinnern?')}${r('sport','Training')}${r('arbeit','Dienst und Arbeit')}${r('rest','Alles andere')}<div class="f"><span>Wasser, wenn du hinten liegst</span><button class="tg ${p.water?'on':''}" data-a="pT" data-k="water" aria-label="Wasser" aria-pressed="${!!p.water}"></button></div><div class="f"><span>Anstupsen, wenn du nicht reinschaust<small class="dim">Mittags und am frühen Abend</small></span><button class="tg ${p.nudge?'on':''}" data-a="pT" data-k="nudge" aria-label="Anstupsen" aria-pressed="${!!p.nudge}"></button></div><div class="f"><span>Abends: Tag bestätigen</span><button class="tg ${p.eve?'on':''}" data-a="pT" data-k="eve" aria-label="Abends" aria-pressed="${!!p.eve}"></button></div>${p.eve?`<div class="f"><label for="p-at">Uhrzeit</label><input id="p-at" type="time" data-ch="push" data-k="at" value="${p.at}"></div>`:''}</section>`}
};
const back=()=>`<a class="bk" href="#mehr">${ic('le')}Mehr</a>`;
function heat(){const y=today().slice(0,4),a=y+'-01-01',n=diff(a,(+y+1)+'-01-01'),t=today();let l='';for(let i=0;i<n;i++){const d=add(a,i),s=d<=t?score(d):0;l+=`<i class="${d===t?'t':''}" style="${i?'':'grid-row-start:'+(wd(a)+1)};${s?`background:color-mix(in srgb,var(--tint) ${25+s*.75}%,transparent)`:''}"></i>`}return`<div class="heat"><div>${l}</div></div>`}
/* ---------- Echte Fotos, die sich füllen ---------- */
const PH=(id,w)=>`https://images.unsplash.com/photo-${id}?w=${w}&q=72&auto=format`;
const FOTO={berg:PH('1718880474770-1952b4e5f37c',1200),mond:PH('1522030299830-16b8d3d049fe',900),keule:PH('1638439430466-b2bb7fdc1d67',800),kb:PH('1653647358769-c0465db60293',800)};
for(const k in FOTO)new Image().src=FOTO[k];
const GL=['leer','voll'].map(n=>{const i=new Image();i.src=`img/glas-${n}.webp`;i.onload=()=>kick();return i});
const pol=(r,a)=>[100+r*Math.cos(a),100+r*Math.sin(a)], A0=.75*Math.PI, A1=1.5*Math.PI, SMAX=12;
const arc=(r,a,b)=>`M${pol(r,a)}A${r} ${r} 0 ${b-a>Math.PI?1:0} 1 ${pol(r,b)}`;
function art(k,p,id=k){fx(id,k,clamp(p||0,0,1));
  if(k==='w')return`<canvas class="art gw" data-fx="${id}" width="360" height="565" aria-hidden="true"></canvas>`;
  if(k==='p')return`<svg class="art ch" data-fx="${id}" viewBox="105 205 360 360" aria-hidden="true"><defs><filter id="cm-${id}"><feGaussianBlur stdDeviation="3"/></filter><mask id="ck-${id}"><path filter="url(#cm-${id})" fill="#fff" stroke="#fff" stroke-width="4" d="M130 262L150 239 184 241 213 266 240 300 285 321 338 324 384 349 424 374 445 396 439 455 424 499 395 533 366 529 335 509 290 485 262 450 240 400 214 350 180 326 146 306z"/></mask><clipPath id="cc-${id}"><rect class="lv" x="105" y="205" width="360" height="360"/></clipPath></defs><g mask="url(#ck-${id})"><image class="off" href="${FOTO.keule}" width="600" height="750"/><image href="${FOTO.keule}" width="600" height="750" clip-path="url(#cc-${id})"/><path class="gl" d="M105 0H465"/></g></svg>`;
  return`<svg class="art mo" data-fx="${id}" viewBox="0 0 200 200" aria-hidden="true"><defs><clipPath id="mc-${id}"><circle cx="100" cy="100" r="58"/></clipPath><filter id="mb-${id}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2"/></filter></defs><circle class="halo" cx="100" cy="100" r="60"/><g clip-path="url(#mc-${id})" stroke="none"><image href="${FOTO.mond}" x="${100-290*.349}" y="${100-217*.349}" width="${600*.349}" height="${451*.349}"/><path class="sh" fill="#0b0608" fill-opacity=".93" filter="url(#mb-${id})"/></g></svg>`}
/* ---------- Bewegung: jeder Wert läuft weich auf sein Ziel zu ---------- */
const FX={},calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
function fx(id,k,to){const f=FX[id]||(FX[id]={k,v:0,to:0,sl:0,st:0,bu:[]});if(f.to!==to&&k==='w'&&!calm()){f.sl=1;if(to>f.to)f.st=1}f.to=to;if(calm()||document.hidden)f.v=to;kick()}
let fr=0,ft=0,snap=0;
function kick(){if(!fr){ft=0;fr=requestAnimationFrame(tick)}clearTimeout(snap);snap=setTimeout(()=>{if(ft)return;for(const i in FX)FX[i].v=FX[i].to;paintFx(0)},1500)}
function tick(t){const dt=Math.min(.05,ft?(t-ft)/1000:.016);ft=t;let go=false;for(const i in FX){const f=FX[i],d=f.to-f.v;if(Math.abs(d)>.0008){f.v+=d*(1-Math.exp(-dt*(f.k==='w'?3.6:4.6)));go=true}else f.v=f.to;if(f.sl>.01){f.sl*=Math.exp(-dt*1.5);go=true}else f.sl=0;if(f.st>0){f.st=Math.max(0,f.st-dt*1.5);go=true}}
  go=paintFx(t/1000)||go;fr=go&&!document.hidden?requestAnimationFrame(tick):0;if(!fr)ft=1}
function paintFx(t){let run=false;for(const e of $$('[data-fx]')){const f=FX[e.dataset.fx];if(!f)continue;const v=f.v;
  if(f.k==='w'){const r=e.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)continue;if(v>0&&!calm())run=true;glas(e,f,t)}
  else if(f.k==='p'){const y=545-v*315;$('.lv',e).setAttribute('y',v?y:900);const g=$('.gl',e);g.style.transform=`translateY(${y}px)`;g.style.opacity=Math.min(1,Math.abs(f.to-v)*14)}
  else if(f.k==='s'){const R=60,w=R*Math.abs(1-2*v);$('.sh',e).setAttribute('d',v>.985?'':`M100 ${100-R}A${R} ${R} 0 0 1 100 ${100+R}A${w} ${R} 0 0 ${v<.5?1:0} 100 ${100-R}`);$('.halo',e).style.opacity=v}
  else if(f.k==='n')e.textContent=Math.round(v*100);
  else if(f.k==='dial'){const a=A0+A1*v;$('.on',e).setAttribute('d',v>.004?arc(86,A0,a):'');const k=$('.kn',e),[x,y]=pol(86,a);k.setAttribute('cx',x);k.setAttribute('cy',y)}
  else if(f.k==='ring'){const o=$('.on',e);o.style.strokeDashoffset=100-v*100;o.style.opacity=v>.004?1:0}}
  return run}
function glas(c,f,t){if(!GL[0].naturalWidth||!GL[1].naturalWidth)return;const x=c.getContext('2d'),v=f.v,W=360,HW=y=>156-(y-75)/417*39.5,y=75+(1-v)*404,h=HW(y),ry=11,am=1.2+f.sl*9,til=f.sl*13*Math.sin(t*9),wv=X=>til*(X-181)/h+am*Math.sin(X*.045+t*3.2)+am*.5*Math.sin(X*.09-t*4.4);
  x.clearRect(0,0,W,565);x.drawImage(GL[0],0,0);if(v>.004){const L=181-h,R=181+h,ed=s=>{for(let i=0;i<=24;i++){const X=s>0?L+(R-L)*i/24:R-(R-L)*i/24,u=(X-181)/h;x.lineTo(X,y+wv(X)+s*ry*Math.sqrt(Math.max(0,1-u*u)))}};
    x.save();x.beginPath();ed(1);x.lineTo(W,500);x.lineTo(W,565);x.lineTo(0,565);x.lineTo(0,500);x.closePath();x.clip();x.drawImage(GL[1],0,0);
    if(f.st>0)for(let i=0;i<2;i++)f.bu.push([181+(Math.random()-.5)*60,y+30+Math.random()*130*Math.min(1,v*3),1+Math.random()*3.5]);f.bu=f.bu.filter(b=>{b[1]-=1.3+b[2]*.3;x.beginPath();x.arc(b[0]+Math.sin(b[1]*.1)*2,b[1],b[2],0,7);x.fillStyle='rgba(225,242,255,.5)';x.fill();return b[1]>y+8}).slice(-60);x.restore();
    if(f.st>.12){const g=x.createLinearGradient(170,0,192,0);g.addColorStop(0,'rgba(150,205,255,.35)');g.addColorStop(.5,'rgba(235,247,255,.85)');g.addColorStop(1,'rgba(120,185,250,.35)');x.fillStyle=g;x.beginPath();x.moveTo(173,0);x.lineTo(189,0);x.lineTo(186+Math.sin(t*30),y+4);x.lineTo(176+Math.sin(t*26),y+4);x.fill()}
    x.beginPath();ed(-1);ed(1);const g=x.createLinearGradient(L,0,R,0);g.addColorStop(0,'rgba(70,150,235,.85)');g.addColorStop(.45,'rgba(170,218,255,.9)');g.addColorStop(1,'rgba(60,135,225,.85)');
    x.beginPath();for(let i=0;i<=48;i++){const a=i/48*2*Math.PI,X=181+h*Math.cos(a);x.lineTo(X,y+wv(X)+ry*Math.sin(a))}x.fillStyle=g;x.fill();x.strokeStyle='rgba(235,248,255,.55)';x.lineWidth=1.5;x.stroke();x.globalAlpha=.35;x.drawImage(GL[0],0,0);x.globalAlpha=1}}
addEventListener('scroll',()=>kick(),{passive:true,capture:true});addEventListener('visibilitychange',()=>{if(!document.hidden)kick()});
/* Funken beim Abhaken */
let fc=null,sparks=[];
function burst(el,n=22){if(!el||calm())return;const r=el.getBoundingClientRect(),X=r.left+r.width/2,Y=r.top+r.height/2;if(!fc){fc=document.createElement('canvas');fc.id='fc';fc.setAttribute('aria-hidden','true')}(($('#dlg').open&&$('#dlg'))||document.body).append(fc);const q=Math.min(2,devicePixelRatio||1);fc.width=innerWidth*q;fc.height=innerHeight*q;
  for(let i=0;i<n;i++){const a=Math.random()*6.28,s=90+Math.random()*(n>50?520:260);sparks.push({x:X,y:Y,a:Math.cos(a)*s,b:Math.sin(a)*s-120,l:1,r:1.2+Math.random()*2.6,c:['#ff3b4e','#ff7a45','#ffc07a','#fff'][i%4]})}
  if(burst.on)return;burst.on=true;let p=0;const st=t=>{const d=Math.min(.04,p?(t-p)/1000:.016);p=t;const x=fc.getContext('2d');x.setTransform(q,0,0,q,0,0);x.clearRect(0,0,innerWidth,innerHeight);x.globalCompositeOperation='lighter';sparks=sparks.filter(s=>{s.l-=d*1.25;s.b+=520*d;s.a*=.985;s.x+=s.a*d;s.y+=s.b*d;if(s.l<=0)return false;x.globalAlpha=s.l;x.fillStyle=s.c;x.beginPath();x.arc(s.x,s.y,s.r*(.4+s.l*.6),0,7);x.fill();return true});if(sparks.length)requestAnimationFrame(st);else{burst.on=false;fc.remove()}};requestAnimationFrame(st)}
/* Was heute noch fehlt, und wie viele Tage der Woche oben sind */
const left=d=>{const x=day(d),c=C();return occ(d).filter(e=>!e.all&&!e.ok&&!e.no).length+habs().filter(h=>due(h,d)&&hv(h,d)===undefined).length+(x.top||[]).filter(t=>t?.t&&!t.d).length+((x.w||0)<c.water)+((x.p||0)<c.prot)+!x.s};
const OBEN=60, GRAT=[[130,272],[172,248],[207,225],[243,193],[268,160],[298,132],[325,104]];
const oben=d=>[0,1,2,3,4,5,6].map(i=>add(mon(d),i)).filter(a=>a<=today()&&score(a)>=OBEN).length;
const einsicht=()=>{const g=[],b=[];for(const d in S.days){const s=S.days[d].s;if(!s||d>=today())continue;(s>=7?g:b).push(score(d))}const m=l=>Math.round(l.reduce((a,x)=>a+x,0)/l.length);return g.length>2&&b.length>2&&m(g)>m(b)?`Schläfst du 7 Stunden oder mehr, schaffst du im Schnitt ${m(g)} %. Sonst ${m(b)} %.`:''};
const flame=n=>`<span class="flm ${n>=7?'f2':n?'f1':''}"><svg viewBox="0 0 46 52" aria-hidden="true"><path d="M24 1c3 10 17 16 17 31a18 18 0 01-36 0c0-7 4-11 7-16 1 5 3 7 5 8 2-7 1-14 7-23z"/></svg><b>${n}</b></span>`;
const head=(i,t,r='')=>`<h2>${t}<small>${r}</small></h2>`,cap=(t,r)=>head('',t,r);
const f1=x=>x.toFixed(1).replace('.0','').replace('.',',');
const ahead=(t,n)=>{const l=[];for(let i=1;i<21&&l.length<n;i++)for(const e of occ(add(t,i)))if(l.length<n&&!(e.cat==='arbeit'&&!e.bg&&!e.all&&!e.star))l.push(e);return l.length?`<div class="ah"><h3>Das kommt</h3>${l.map(e=>`<button class="pl ${e.cat}" data-a="edit" data-id="${e.id}" data-d="${e.d}"><time>${DOW[wd(e.d)]} ${D(e.d).getDate()}.</time><i class="dot"></i><span class="tx"><b>${esc(etitle(e))}</b><small>${span(e)}</small></span></button>`).join('')}</div>`:''};
const TILES={
heute:{
 hero:['s4 top',()=>{const t=today(),d=cur,x=score(d),n=C().name,nx=d===t?nextUp():null,l=left(d),h=new Date().getHours();fx('score','n',x/100);fx('ring','ring',x/100);
  const w=!l?'Alles geschafft.':x>=70?'Fast oben.':x>=35?'Läuft.':x?'Angefangen.':d===t?(h<11?'Guten Morgen':h<17?'Servus':'Guten Abend')+(n?', '+esc(n):'')+'.':'Nachtragen.';
  return`<p class="dl">${DOWL[wd(d)]}, ${D(d).getDate()}. ${MON[D(d).getMonth()]}</p><h1 class="say">${w}${l?`<br>Noch ${l} ${d===t?'heute':'offen'}.`:''}</h1>
  <div class="orb ${x>=100?'all':''}" role="img" aria-label="${x} von 100 Punkten"><svg viewBox="0 0 200 200"><defs><linearGradient id="og" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffb36b"/><stop offset=".5" stop-color="#ff4a4a"/><stop offset="1" stop-color="#d3122f"/></linearGradient></defs><circle class="tr" cx="100" cy="100" r="84"/><g data-fx="ring" transform="rotate(-90 100 100)"><circle class="on" cx="100" cy="100" r="84" pathLength="100"/></g><circle class="hi" cx="100" cy="100" r="91.500"/><circle class="hi in" cx="100" cy="100" r="76.500"/><path class="sp" d="${arc(88,3.5,4.6)}"/></svg><b data-fx="score">${x}</b></div>
  <p class="ins">${nx?`Als Nächstes ${nx[0]}: <b>${esc(etitle(nx[1]))}</b>, ${span(nx[1])}`:einsicht()||(d===t?'Heute steht nichts mehr an.':'Hier kannst du alles nachtragen.')}</p>
  <div class="strip">${[-6,-5,-4,-3,-2,-1,0].map(i=>{const a=add(t,i),s=score(a);return`<button class="${a===d?'on':''}" data-a="day" data-d="${a}" aria-label="${nice(a)}, ${s} Punkte"><span>${DOW[wd(a)]}</span><i style="--p:${s}"><b>${D(a).getDate()}</b></i></button>`}).join('')}</div>`}],
 warn:['s6',()=>{if(SB&&/iPhone|iPad/.test(navigator.userAgent)&&!solo())return`<a class="warn" href="#erinnerungen"><span><b>Als App aufs Handy holen</b><small>Ohne Browser-Leiste, mit Mitteilungen.</small></span>${ic('ri')}</a>`;const y=add(today(),-1),n=cur===today()&&since()<today()?openN(y):0;return n?`<button class="warn" data-a="day" data-d="${y}"><span><b>Gestern ${n>1?'sind':'ist'} noch ${n} offen</b><small>Kurz bestätigen, sonst zählt es nicht.</small></span>${ic('ri')}</button>`:''}],
 water:['s2 h fig',()=>{const g=C().water,w=day(cur).w||0;return cap('Wasser',`${w} von ${g}`)+art('w',w/g)+`<div class="duo"><button class="btn sq" data-a="w" data-n="-1" aria-label="Ein Glas weniger">–</button><button class="btn" data-a="w" data-n="1">+ 1 Glas</button></div>`}],
 prot:['s2 h fig',()=>{const g=C().prot,p=day(cur).p||0;return cap('Eiweiß',`${p} von ${g} g`)+art('p',p/g)+`<div class="duo tre"><button class="btn sq" data-a="p" data-n="-10" aria-label="10 Gramm weniger">–</button><button class="btn" data-a="p" data-n="10" aria-label="10 Gramm mehr">+10</button><button class="btn" data-a="p" data-n="30" aria-label="30 Gramm mehr">+30</button></div>`}],
 sleep:['s2 h fig',()=>{const g=C().sleep,s=day(cur).s||0,z=A0+A1*g/SMAX;fx('dial','dial',s/SMAX);return cap('Schlaf',`Ziel ${g}`)+`<div class="dial">${art('s',s/g)}<svg id="dial" data-fx="dial" viewBox="0 0 200 200" role="slider" tabindex="0" aria-label="Schlaf in Stunden" aria-valuemin="0" aria-valuemax="${SMAX}" aria-valuenow="${s}"><path class="tr" d="${arc(86,A0,A0+A1)}"/><path class="gz" d="M${pol(79,z)}L${pol(93,z)}"/><path class="on"/><circle class="kn" r="10"/></svg></div><p class="val"><b>${s?Math.floor(s)+':'+p2(s%1*60):'–'}</b><span>${!s?'Zieh am Punkt':s>=g?'Gute Nacht.':s>=g-1.5?'Fast genug.':'Kurze Nacht.'}</span></p>`}],
 train:['s2 h fig',()=>{const m=mon(cur),o=occ(cur).filter(e=>e.cat==='sport'&&!e.all),e=o.find(x=>!x.ok&&!x.no)||o.find(x=>x.ok),n=[0,1,2,3,4,5,6].flatMap(i=>occ(add(m,i))).filter(x=>x.cat==='sport'&&x.ok).length;
  return cap('Training',`${n} von ${C().sportN}`)+`<svg class="art kb ${e?.ok?'yes':''}" viewBox="175 250 360 460" aria-hidden="true"><defs><filter id="kf"><feGaussianBlur stdDeviation="4"/></filter><mask id="km"><g filter="url(#kf)" fill="#fff" stroke="none"><ellipse cx="354" cy="575" rx="150" ry="112"/><path d="M212 545L246 480 234 430 217 350Q218 286 262 285L340 290Q430 320 478 402 500 455 500 560z"/></g></mask></defs><image href="${FOTO.kb}" width="600" height="900" mask="url(#km)"/></svg><p class="nm">${e?esc(e.title):'Heute frei'}</p>${e?`<button class="slide ${e.ok?'yes':''}" data-a="evV" data-v="${e.ok?'':1}" data-id="${e.id}" data-d="${cur}" aria-label="${esc(e.title)} ${e.ok?'ist erledigt, zurücknehmen':'erledigt'}"><span>${e.ok?'Erledigt':'Erledigt?'}</span><i>${ic(e.ok?'ok':'ri')}</i></button>`:'<button class="btn" data-a="qT">Eintragen</button>'}`}],
 climb:['s8 berg',()=>{const n=oben(cur),nd=x=>x+(x>1?' Tage':' Tag');return`<svg viewBox="22 62 420 252" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><image href="${FOTO.berg}" width="600" height="400"/><path class="weg" d="M${GRAT.map(p=>p.join(' ')).join('L')}"/>${GRAT.map(([x,y],i)=>`<circle class="${i<n?'an':''} ${i===n-1?'ich':''}" cx="${x}" cy="${y}" r="${i<n?3.6:2.4}" style="--i:${i}"/>`).join('')}<g class="fl ${n>6?'an':''}"><path d="M325 103V80"/><path class="tu" d="M325 80q7-4 13 0t11 0v10q-6 4-11 0t-13 0z"/></g></svg><div><small>Gipfel der Woche</small><h2>${n>6?'Du bist oben.':`${n} von 7 Tagen`}</h2><p>${n>6?'Ganze Woche geschafft.':n?`Noch ${nd(7-n)} bis zur Fahne. Ein Tag Pause wirft dich nicht zurück.`:`Ab ${OBEN} Punkten am Tag geht es ein Licht höher.`}</p></div>`}],
 plan:['s6 r2',()=>{const o=occ(cur),n=o.filter(e=>!e.all),h=holi(cur);return head('week','Plan',n.length?`${n.filter(e=>e.ok).length} von ${n.length}`:'')+(h?`<p class="dim">Feiertag: ${h}</p>`:'')+`<div>${o.map(e=>`<div class="pl ${e.cat} ${e.ok?'done':e.no?'nope':''}"><time>${e.all?'Tag':hm(e.start)}</time><i class="dot"></i><button class="tx" data-a="edit" data-id="${e.id}" data-d="${cur}"><b>${esc(etitle(e))}</b><small>${e.all?'ganztägig':`bis ${hm(e.start+e.dur)}`}${e.auto?' · Vorschlag':''}${e.log?.[cur]?.m?.length?' · '+esc(e.log[cur].m.join(', ')):''}</small></button>${e.all?'':pair('evV',e.ok?true:e.no?false:undefined,`data-id="${e.id}" data-d="${cur}"`)}</div>`).join('')||'<p class="dim">Noch nichts geplant. Mit dem roten Plus trägst du etwas ein.</p>'}</div>${cur===today()&&o.length<4?ahead(cur,5-o.length):''}`}],
 habits:['s8',()=>{const h=habs().filter(y=>due(y,cur)),m=mon(cur);return head('fire','Gewohnheiten',`${h.filter(x=>hv(x,cur)===true).length} von ${h.length}`)+'<div>'+h.map(x=>{const v=hv(x,cur);return`<div class="hbt ${v===false?'nope':''}">${flame(run(x))}<div><b class="n">${esc(x.t)}</b><span class="dots" aria-hidden="true">${[0,1,2,3,4,5,6].filter(i=>due(x,add(m,i))).map(i=>{const z=hv(x,add(m,i));return`<i class="${z===true?'on':z===false?'off':''} ${add(m,i)===cur?'nowd':''}"></i>`}).join('')}</span></div>${pair('hab',v,`data-id="${x.id}"`)}</div>`}).join('')+'</div>'}],
 focus:['s4',()=>{const p=its('project'),tm=S.conf.timer,rn=tm?.start,cu=rn?tm.proj:(q||occ(cur).find(e=>e.cat==='kreativ'&&!e.ok)?.proj||p[0]?.id),L=2*Math.PI*40,el=rn?Math.floor((Date.now()-tm.start)/60000):0,it=S.items[cu],wm=[0,1,2,3,4,5,6].reduce((a,i)=>a+focusMin(add(mon(cur),i)),0);
  return head('spark','Kreativ-Zeit',`Woche ${Math.floor(wm/60)}:${p2(wm%60)} h`)+`<div class="row" style="gap:14px"><div class="ring"><svg viewBox="0 0 92 92"><circle cx="46" cy="46" r="40" stroke="var(--empty)"/><circle cx="46" cy="46" r="40" stroke="var(--kreativ)" ${rn&&el?'':'opacity="0"'} stroke-dasharray="${L*Math.min(1,rn?el/tm.len:0)} ${L}"/></svg><b>${rn?Math.max(0,tm.len-el):focusMin(cur)}<small>${rn?'übrig':'Min'}</small></b></div><div style="flex:1"><select id="fP" data-ch="proj" aria-label="Projekt" ${rn?'disabled':''}>${p.map(x=>`<option value="${x.id}" ${x.id===cu?'selected':''}>${esc(x.t)}</option>`).join('')}</select><p class="dim" style="margin-top:6px">${it?.next?esc(it.next):'Woran willst du arbeiten?'}</p></div></div><div class="row bot">${rn?'<button class="btn go" style="flex:1" data-a="tEnd">Fertig, Zeit sichern</button><button class="btn" data-a="tX">Verwerfen</button>':[25,45,90].map((n,i)=>`<button class="btn ${i===1?'go':''}" style="flex:1;padding:0" data-a="tGo" data-n="${n}" ${p.length?'':'disabled'}>${n} Min</button>`).join('')}</div>`}],
 top:['s4',()=>{const x=day(cur).top||[];return head('flag','Top 3','zuerst')+'<ul>'+['Das Wichtigste','Dann das','Und das'].map((ph,i)=>`<li class="it ${x[i]?.d?'done':''}"><button class="ck ${x[i]?.d?'on':''}" data-a="topD" data-i="${i}" aria-label="Erledigt"></button><input id="top${i}" data-ch="top" data-i="${i}" value="${esc(x[i]?.t)}" placeholder="${ph}" aria-label="${ph}" style="border:0;background:none;padding:8px 0"></li>`).join('')+'</ul>'}],
 check:['s4',()=>{const x=day(cur),s=score(cur),f=(k,l)=>`<div><p class="dim" style="margin-bottom:5px">${l}</p><div class="five">${[1,2,3,4,5].map(n=>`<button class="${x[k]===n?'on':''}" data-a="chk" data-k="${k}" data-n="${n}" aria-label="${l} ${n} von 5">${n}</button>`).join('')}</div></div>`,st=x.energy&&x.energy<=2?['Ruhig machen','Heute reicht das Wichtigste.']:s>=75?['Stark','Nimm den Schwung mit in morgen.']:s>=40?['Stabil','Ein Haken nach dem anderen.']:['Anlauf','Fang mit dem Kleinsten an.'];
  return head('pulse','Check-in')+f('mood','Stimmung')+f('energy','Energie')+`<div class="bot"><div class="state">${st[0]}</div><p class="dim">${st[1]}</p></div>`}],
 year:['s12 yr',()=>{const t=today(),a=YEAR+'-01-01',N=diff(a,(YEAR+1)+'-01-01'),v=t<a;let p='',f='';for(let i=0;i<N;i++){const d=add(a,i),s=d<=t?score(d):0;if(s)p+=`M${i+.5} 40V${40-6-s*.32}`;else f+=`M${i+.5} 40V${d<t?36:37.500}`}return`<div><b>${YEAR}</b><small>${v?`startet in ${diff(t,a)} ${diff(t,a)>1?'Tagen':'Tag'}`:`noch ${diff(t,YEAR+'-12-31')} Tage`}</small></div><div class="yb"><div>${MS.map(m=>`<span>${m[0]}</span>`).join('')}</div><svg viewBox="0 0 ${N} 40" preserveAspectRatio="none" role="img" aria-label="Dein Jahr, ein Strich pro Tag"><path class="f" d="${f}"/><path class="p" d="${p}"/></svg></div>`}],
 line:['s12',()=>head('pen','Ein Satz am Tag')+`<textarea id="lnT" data-ch="line" rows="2" style="min-height:64px" placeholder="Was von heute willst du behalten?">${esc(day(cur).line)}</textarea>`]
},
jahr:{
 word:['s6 hero',()=>head('spark',`Dein Wort für ${YEAR}`)+`<input class="word" id="wrd" data-ch="word" value="${esc(C().word)}" placeholder="Dein Wort" maxlength="24" aria-label="Dein Wort für ${YEAR}"><p>Das eine Wort, an dem du Entscheidungen misst.</p><div class="row wrap bot"><button class="btn" data-a="cpy">Stand für Claude kopieren</button><span style="font-size:14px;flex:1 1 180px">In einen Chat einfügen, dann hilft Claude dir beim Nachjustieren.</span></div>`],
 count:['s6',()=>{const t=today(),l=[];for(const id in S.ev){const e=S.ev[id];if(e.star&&e.date>=t)l.push({id,...e})}l.sort((a,b)=>a.date<b.date?-1:1);return head('flag','Darauf läuft es zu','Tage noch')+'<div>'+(l.slice(0,5).map(e=>`<button class="cd" data-a="edit" data-id="${e.id}" data-d="${e.date}"><span class="num">${diff(t,e.date)}</span><span><b>${esc(e.title)}</b><small>${nice(e.date)} ${e.date.slice(0,4)}</small></span></button>`).join('')||'<p class="dim">Markiere einen Termin als Meilenstein, dann zählt er hier runter.</p>')+'</div>'}],
 goals:['s7',()=>head('goal','Ziele','zählen mit')+'<div>'+its('goal').map(g=>{const v=gval(g);return`<div class="goal"><div class="row"><b>${esc(g.t)}</b><span>${v} / ${g.target} ${esc(g.unit)}</span>${g.auto?'':`<button class="btn sq" data-a="gN" data-id="${g.id}" data-n="-1" aria-label="Weniger">–</button><button class="btn sq" data-a="gN" data-id="${g.id}" data-n="1" aria-label="Mehr">+</button>`}<button class="x" data-a="gE" data-id="${g.id}" aria-label="Ziel bearbeiten">${ic('pen')}</button></div><div class="bar" style="margin-top:6px"><i style="width:${Math.min(100,v/g.target*100)}%"></i></div>${g.auto?`<p class="dim" style="margin-top:4px">Zählt automatisch, sobald du ${g.auto==='sport'?'ein Training abhakst':'Kreativ-Zeit stoppst'}.</p>`:''}</div>`}).join('')+'</div><div class="bot"><button class="btn" data-a="gE">Ziel dazu</button></div>'],
 wheel:['s5',()=>{const w=S.conf.wheel||{},A=AREAS,R=120,pt=(i,v)=>{const a=-Math.PI/2+i*2*Math.PI/A.length;return[200+Math.cos(a)*R*v/10,165+Math.sin(a)*R*v/10]},lo=A.map(([k,l])=>[w[k]||5,l]).sort((a,b)=>a[0]-b[0])[0];
  const F=['#ff3b4e','#ff6a3d','#ff9d4d','#ffd08a','#f6efec','#d9a5ab','#e0567f','#a3152f'],E=['💪','⚡','💼','🎨','💰','🤝','🎉','📚'],u=2*Math.PI/A.length,q=(r,a)=>[200+Math.cos(a)*r,165+Math.sin(a)*r],seg=(i,r)=>{const a=-Math.PI/2+(i-.5)*u+.03,b=a+u-.06;return`M${q(36,a)}L${q(r,a)}A${r} ${r} 0 0 1 ${q(r,b)}L${q(36,b)}A36 36 0 0 0 ${q(36,a)}`};
  return head('goal','Mein Leben','Antippen zum Bewerten')+`<svg id="wheel" viewBox="0 0 400 345" role="img" aria-label="Lebensrad"><circle cx="200" cy="165" r="127" class="ra"/>${A.map(([k,l],i)=>{const v=w[k]||5,[x,y]=q(148,-Math.PI/2+i*u);return`<path class="sg" d="${seg(i,120)}"/><path class="sf" d="${seg(i,36+84*v/10)}" fill="${F[i]}"/><text class="em" x="${x}" y="${y+4}">${E[i]}</text><text x="${x}" y="${y+20}">${l}</text>`}).join('')}<circle cx="200" cy="165" r="32" class="hub"/><text class="mid" x="200" y="173">${Math.round(A.reduce((s,[k])=>s+(w[k]||5),0)/A.length*10)}</text></svg><p class="dim">${S.conf.wheel?`Am niedrigsten gerade: <b>${lo[1]}</b>. Fang da an.`:'Alles steht noch auf 5. Zieh am Rad oder an den Balken, bis es zu dir passt.'}</p><div class="sld">${A.map(([k,l])=>`<label>${l}<b id="wv-${k}">${w[k]||5}</b><input type="range" id="w-${k}" min="1" max="10" value="${w[k]||5}" data-ch="wheel" data-k="${k}" style="--p:${((w[k]||5)-1)/9*100}%"></label>`).join('')}</div>`}],
 cal:['s12',()=>{const t=today();return head('week','Jahreskalender','Tag antippen öffnet die Woche')+`<div class="leg">${['frei','uni','arbeit'].map(k=>`<span class="${k}"><i class="dot"></i>${CAT[k]}</span>`).join('')}<span style="--c:var(--ink)"><i class="dot"></i>Feiertag</span></div><div class="mons">${MON.map((m,i)=>{const a=YEAR+'-'+p2(i+1)+'-01',n=new Date(YEAR,i+1,0).getDate();return`<div class="mon"><h3>${m}</h3><div>${Array.from({length:n},(_,j)=>{const d=add(a,j),o=occ(d),k=o.find(e=>e.cat==='frei')?'frei':o.find(e=>e.cat==='uni')?'uni':holi(d)?'h':o.find(e=>e.cat==='arbeit')?'arbeit':'';return`<button class="${k?'k '+k:''} ${d===t?'t':''}" style="${j?'':'grid-column-start:'+(wd(a)+1)};${k==='h'?'--c:var(--ink)':''}" data-a="goW" data-d="${d}" title="${esc([holi(d),...o.map(etitle)].filter(Boolean).join(', '))}" aria-label="${nice(d)}">${j+1}</button>`}).join('')}</div></div>`}).join('')}</div>`}]
}
};
/* ---------- Erinnerungen aufs Handy (nur in der App-Version) ---------- */
const PD={sport:30,arbeit:60,rest:30,water:true,eve:true,at:'21:30',nudge:true};
const solo=()=>matchMedia('(display-mode:standalone)').matches||navigator.standalone===true, canPush=()=>'serviceWorker'in navigator&&'PushManager'in window&&'Notification'in window;
let dev;try{dev=localStorage.planDev||(localStorage.planDev=uid())}catch{dev='x'}
const pushOn=()=>!!S.conf['sub-'+dev]&&typeof Notification!=='undefined'&&Notification.permission==='granted';
const pushInfo=()=>SB?(pushOn()?'an auf diesem Gerät':'aus'):'kommen mit der Handy-App';
function pushCard(){if(!SB)return h2('Noch nicht möglich')+`<p>In dieser Fassung darf der Planner keine Mitteilungen schicken. Das geht erst mit der Handy-App.</p>${caps.downloads?'<button class="btn go wide" data-a="ics">Termine in Apple Kalender laden</button><p class="dim">Der Kalender erinnert dich dann 30 Minuten vorher.</p>':''}`;
  if(pushOn())return h2('Auf diesem Gerät an')+'<button class="btn wide" data-a="pTest">Test schicken</button><button class="btn wide" data-a="pOff">Ausschalten</button>';
  if(!canPush()||(/iPhone|iPad/.test(navigator.userAgent)&&!solo()))return h2('Erst auf den Home-Bildschirm')+'<p>Öffne diese Seite in Safari. Tipp auf Teilen, dann auf „Zum Home-Bildschirm“. Starte den Planner danach über das neue Symbol und komm hierher zurück.</p>';
  return h2('Mitteilungen')+'<p>Tipp auf den Knopf und erlaube danach die Mitteilungen.</p><button class="btn go wide" data-a="pOn">Erinnerungen einschalten</button>'}
const b64=s=>Uint8Array.from(atob((s+'==='.slice((s.length+3)%4)).replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const AREAS=[['koerper','Körper'],['energie','Energie'],['arbeit','Arbeit'],['kreativ','Kreativität'],['geld','Geld'],['menschen','Menschen'],['spass','Spaß'],['studium','Studium']];
function gval(g){if(g.auto==='sport'){let n=0;for(const id in S.ev){const e=S.ev[id];if(e.cat==='sport')n+=Object.keys(e.done||{}).filter(d=>d.startsWith(YEAR)).length}return n}
  if(g.auto==='kreativ'){let n=0;for(const d in S.days)if(d.startsWith(YEAR))n+=focusMin(d);return Math.round(n/60)}return g.v||0}

/* Zeichnen: nur geänderte Kacheln; ein Feld, in dem gerade getippt wird, bleibt stehen */
const last={};
function paint(el,html,local){if(last[el.id]===html)return;const a=document.activeElement,inside=a&&a!==el&&el.contains(a)&&/INPUT|TEXTAREA|SELECT/.test(a.tagName);
  if(inside&&!local)return;const keep=inside?{id:a.id,v:a.value,s:a.type==='range'||a.tagName==='SELECT'||/time|date|number/.test(a.type)?null:[a.selectionStart,a.selectionEnd]}:null;
  const dr=$$('[data-draft],[data-enter]',el).map(e=>[e.id,e.value]);
  const sc=$$('.heat',el).map(e=>e.scrollLeft);el.innerHTML=html;last[el.id]=html;dr.forEach(([i,v])=>{const e=$('#'+i,el);if(e)e.value=v});$$('.heat',el).forEach((e,i)=>e.scrollLeft=sc[i]||0);
  if(keep?.id){const e=document.getElementById(keep.id);if(e){e.value=keep.v;e.focus({preventScroll:true});if(keep.s)try{e.setSelectionRange(...keep.s)}catch{}}}}
/* ---------- Verhalten wie eine echte App ---------- */
const hoch=w=>$('#view').scrollTo({top:0,behavior:w?'smooth':'instant'});
for(const n of['gesturestart','gesturechange','gestureend','dblclick'])document.addEventListener(n,e=>e.preventDefault(),{passive:false});
document.addEventListener('touchmove',e=>{if(e.touches.length>1)e.preventDefault()},{passive:false});
document.addEventListener('dragstart',e=>e.preventDefault());
/* Tastatur: Fenster rücken darüber, danach steht alles wieder genau wie vorher */
if(window.visualViewport){const kb=()=>{const v=visualViewport,h=Math.max(0,innerHeight-v.height-v.offsetTop);document.body.style.setProperty('--kb',(h>90?h:0)+'px');document.body.classList.toggle('tippt',innerHeight-v.height>90)};visualViewport.addEventListener('resize',kb);visualViewport.addEventListener('scroll',kb)}
document.addEventListener('focusout',()=>setTimeout(()=>{if(!/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||''))scrollTo(0,0)},60));
/* Aktiver Reiter nochmal angetippt: nach oben */
document.addEventListener('click',e=>{const a=e.target.closest('nav a');if(a?.classList.contains('on')&&a.hash===location.hash){e.preventDefault();hoch(true)}});
/* Zahl am App-Symbol: was heute noch offen ist */
let bz=-1;const badge=()=>{if(!SB||!ready||!navigator.setAppBadge||typeof Notification==='undefined'||Notification.permission!=='granted')return;const n=left(today());if(n!==bz){bz=n;(n?navigator.setAppBadge(n):navigator.clearAppBadge()).catch(()=>{})}};
/* Neue Fassung online: beim nächsten Öffnen von selbst laden, nie mitten im Tippen */
const VER=document.querySelector('script[src*="app.js?v="]')?.src.split('v=')[1];let vz=Date.now();
const neu=async()=>{if(document.hidden||!VER)return;vz=Date.now();try{const v=(await(await fetch('./?'+vz,{cache:'no-store'})).text()).match(/app\.js\?v=(\d+)/)?.[1];if(v&&v!==VER&&sessionStorage.getItem('neu')!==v&&!pend.size&&!$('#dlg').open&&!/INPUT|TEXTAREA/.test(document.activeElement?.tagName)){sessionStorage.setItem('neu',v);location.reload()}}catch{}};
setTimeout(neu,1500);addEventListener('visibilitychange',()=>{if(Date.now()-vz>2e4)neu()});
const tag=x=>document.body.style.setProperty('--tag',x/100);
let raf=0,loc=false;
function draw(local){loc=loc||!!local;if(raf)return;raf=requestAnimationFrame(()=>{raf=0;const l=loc;loc=false;render(l)})}
function render(local){if(!ready&&!Object.keys(S.conf).length)return;const el=$('#view'),alt=shell;render2(local,el);if(alt!==shell){el.classList.remove('rein');void el.offsetWidth;el.classList.add('rein')}kick();paintFx(performance.now()/1000);badge()}
function render2(local,el){
  $('#nav').innerHTML=NAV.map(([k,l,i])=>`<a href="#${k}" class="${k===(SUB[view]||view)?'on':''}" ${k===view?'aria-current="page"':''}>${ic(i)}${l}</a>`).join('');
  if(TILES[view]){if(shell!==view){shell=view;for(const k in last)delete last[k];el.innerHTML='<div class="grid">'+Object.entries(TILES[view]).map(([k,[c]])=>`<section class="tile ${c}" id="t-${k}"></section>`).join('')+'</div>'}
    for(const k in TILES[view]){const e=$('#t-'+k);paint(e,TILES[view][k][1](),local);if(k==='hero')tag(score(cur));if(k==='water'||k==='prot'||k==='sleep'){const d=day(cur),c=C();e.classList.toggle('full',k==='water'?(d.w||0)>=c.water:k==='prot'?(d.p||0)>=c.prot:(d.s||0)>=c.sleep);}}}
  else if(view==='woche')drawWeek();
  else if(V[view]){if(shell!==view){shell=view;delete last.view}const h=V[view]();paint(el,view==='bilanz'?h:'<div class="pg">'+h+'</div>',local)}else if(view==='karten')drawMaps(local);else drawNotes(local)}

/* ---------- Woche ---------- */
const H0=6,HH=()=>innerWidth<641?44:clamp(Math.floor((innerHeight-330)/15.5),34,56);
const EX=['Probetraining do 17 uhr','Boxen jeden di 20 uhr für 90 min','Essen mit Freunden sa 19:30','Urlaub 12.7.'];
function drawWeek(){const V=$('#view');if(shell!=='woche'){shell='woche';V.innerHTML=`<div class="wh"><h1 id="wT"></h1><button class="btn sq" data-a="wk" data-n="-7" aria-label="Woche zurück">${ic('le')}</button><button class="btn" data-a="wk" data-n="0">Heute</button><button class="btn sq" data-a="wk" data-n="7" aria-label="Woche vor">${ic('ri')}</button><button class="btn go" data-a="fill">${ic('spark')}Woche füllen</button><div class="nl"><input id="nI" data-enter="nlAdd" placeholder="Schreib, wie du redest: Zahnarzt di 16 uhr" aria-label="Neuer Termin" autocomplete="off"><button data-a="nlAdd" aria-label="Eintragen">${ic('plus')}</button></div></div><div class="pv" id="nP"></div><div class="bal" id="bal"></div><div class="cal" id="cal"></div><p class="dim" style="margin-top:10px">Ziehen verschiebt, unterer Rand ändert die Länge, Antippen öffnet. Am Handy zum Verschieben kurz gedrückt halten. Gestrichelt = Vorschlag.</p>`;shell='woche';wkScroll=true}
  const ds=[0,1,2,3,4,5,6].map(i=>add(wk,i)),t=today(),a=D(ds[0]),b=D(ds[6]),hh=HH(),c=C();
  $('#wT').textContent=a.getMonth()===b.getMonth()?`${a.getDate()}.–${b.getDate()}. ${MS[b.getMonth()]}`:`${a.getDate()}. ${MS[a.getMonth()]} – ${b.getDate()}. ${MS[b.getMonth()]}`;
  if(!$('#nI').value)$('#nP').innerHTML=EX.slice(0,innerWidth<641?1:4).map(x=>`<button class="chip" data-a="ex">${x}</button>`).join(' ');
  const all=ds.map(occ),sum=k=>all.flat().filter(e=>e.cat===k&&!(k==='arbeit'&&!e.bg&&all.flat().some(z=>z.bg&&z.d===e.d&&e.start>=z.start&&e.start<z.start+z.dur))).reduce((s,e)=>s+(e.all?480:e.dur),0)/60,cnt=k=>all.flat().filter(e=>e.cat===k&&!e.all),h1=x=>x.toFixed(1).replace('.0','').replace('.',',');
  const sp=cnt('sport'),kr=cnt('kreativ'),ab=ds.filter((d,i)=>!all[i].some(e=>!e.all&&e.start+e.dur>1110)).length;
  $('#bal').innerHTML=`<div class="arbeit"><b>${h1(sum('arbeit')+sum('uni'))} h</b><span>Arbeit und Uni</span><div class="bar"><i style="width:${Math.min(100,(sum('arbeit')+sum('uni'))/40*100)}%"></i></div></div><div class="sport"><b>${sp.filter(e=>e.ok).length} von ${sp.length}</b><span>Trainings, Ziel ${c.sportN}</span><div class="bar"><i style="width:${Math.min(100,sp.length/c.sportN*100)}%"></i></div></div><div class="kreativ"><b>${h1(sum('kreativ'))} h</b><span>Kreativ-Zeit, ${kr.length} von ${c.kreN} Blöcken</span><div class="bar"><i style="width:${Math.min(100,kr.length/c.kreN*100)}%"></i></div></div><div class="privat"><b>${ab}</b><span>freie Abende ab 18:30</span><div class="bar"><i style="width:${ab/7*100}%"></i></div></div>`;
  const cal=$('#cal'),sx=cal.scrollLeft,sy=cal.scrollTop;
  const lay=o=>{const n=o.filter(e=>!e.all),fg=n.filter(e=>!e.bg),cols=[];let grp=[],end=-1;const close=()=>{grp.forEach(e=>e.k=cols.length);cols.length=0;grp=[]};
    for(const e of fg){if(e.start>=end){close();end=-1}let i=cols.findIndex(x=>x<=e.start);if(i<0)i=cols.length;cols[i]=e.start+e.dur;e.c=i;grp.push(e);end=Math.max(end,e.start+e.dur)}close();
    return n.map(e=>{const inb=!e.bg&&n.some(b=>b.bg&&e.start<b.start+b.dur&&e.start+e.dur>b.start),L=e.bg?0:inb?24:0,W=e.bg?100:(100-L)/e.k,top=(e.start/60-H0)*hh,h=Math.max(20,e.dur/60*hh-2);return`<button class="ev ${e.cat} ${e.bg?'bg':''} ${e.auto?'auto':''} ${e.ok?'done':e.no?'nope':''}" data-id="${e.id}" data-d="${e.d}" style="top:${top}px;height:${h}px;left:calc(${L+(e.bg?0:e.c*W)}% + 2px);width:calc(${W}% - 4px)"><b>${esc(etitle(e))}</b>${h>36?`<span>${hm(e.start)}${h>54?'–'+hm(e.start+e.dur):''}</span>`:''}<u></u>${e.ok||e.no?ic(e.ok?'ok':'x').replace('<svg','<svg class="m"'):''}</button>`}).join('')};
  cal.innerHTML=`<div class="cg" style="--h:${hh}px"><div class="dh c0"></div>${ds.map(d=>`<div class="dh ${d===t?'t':''}">${DOW[wd(d)]}<b>${D(d).getDate()}</b></div>`).join('')}<div class="ax"></div>${ds.map((d,i)=>`<div class="ad">${holi(d)?`<button style="--c:var(--ink)" tabindex="-1">${holi(d)}</button>`:''}${all[i].filter(e=>e.all).map(e=>`<button class="${e.cat}" data-a="edit" data-id="${e.id}" data-d="${d}">${esc(e.title)}</button>`).join('')}</div>`).join('')}<div class="ax" style="height:${(24-H0)*hh}px">${Array.from({length:23-H0},(_,i)=>`<span style="top:${(i+1)*hh}px">${H0+i+1}</span>`).join('')}</div>${ds.map((d,i)=>`<div class="co ${d===t?'t':''}" data-d="${d}">${lay(all[i])}${d===t&&nowMin()>H0*60?`<i class="nowl" style="top:${(nowMin()/60-H0)*hh}px"></i>`:''}</div>`).join('')}</div>`;
  if(wkScroll){wkScroll=false;cal.scrollTop=hh*.75;const i=ds.indexOf(t);cal.scrollLeft=i>0?(i*$('.co',cal).offsetWidth):0}else{cal.scrollLeft=sx;cal.scrollTop=sy}}
let wkScroll=true,dg=null;
document.addEventListener('pointerdown',e=>{const el=e.target.closest?.('.co .ev');if(!el||e.button)return;const ev=S.ev[el.dataset.id];if(!ev)return;
  dg={el,ev,id:el.dataset.id,d:el.dataset.d,x:e.clientX,y:e.clientY,rs:e.target.tagName==='U',on:false,touch:e.pointerType!=='mouse',sc:$('#cal').scrollTop,pid:e.pointerId};
  if(dg.touch)dg.t=setTimeout(()=>{if(dg){dg.on=true;dg.el.classList.add('drag');navigator.vibrate?.(10)}},340)});
document.addEventListener('pointermove',e=>{if(!dg||e.pointerId!==dg.pid)return;const dx=e.clientX-dg.x,dy=e.clientY-dg.y+$('#cal').scrollTop-dg.sc;
  if(!dg.on){if(Math.hypot(dx,dy)<6)return;if(dg.touch){clearTimeout(dg.t);dg=null;return}dg.on=true;dg.el.classList.add('drag')}
  const hh=HH(),mi=Math.round(dy/hh*4)*15,w=$('.co').offsetWidth;let s=dg.ev.start,l=dg.ev.dur,n=0;
  if(dg.rs){l=clamp(l+mi,15,1440-s);dg.el.style.height=l/60*hh-2+'px'}else{s=clamp(s+mi,H0*60,1440-l);n=clamp(Math.round(dx/w),-diff(wk,dg.d),6-diff(wk,dg.d));dg.el.style.transform=`translate(${n*w}px,${(s-dg.ev.start)/60*hh}px)`}
  dg.r={s,l,n};const sp=$('span',dg.el);if(sp)sp.textContent=hm(s)+'–'+hm(s+l)});
document.addEventListener('touchmove',e=>{if(dg?.on)e.preventDefault()},{passive:false});
document.addEventListener('contextmenu',e=>{if(e.target.closest?.('.ev'))e.preventDefault()});
let noClick=0;
const drop=()=>{if(!dg)return;clearTimeout(dg.t);const g=dg;dg=null;if(!g.on)return;noClick=Date.now();g.el.classList.remove('drag');if(!g.r)return drawWeek();
  const nd=add(g.d,g.r.n),old=clone(S.ev[g.id]);if(nd===g.d&&g.r.s===old.start&&g.r.l===old.dur)return drawWeek();
  if(old.rep?.length&&!g.rs){const id=uid(),e=clone(old);delete e.rep;delete e.until;delete e.ex;delete e.done;put('ev',g.id,{...old,ex:[...(old.ex||[]),g.d]});put('ev',id,{...e,date:nd,start:g.r.s});toast('Nur dieser Tag verschoben.',()=>{put('ev',g.id,old);del('ev',id)})}
  else{const e={...old,start:g.r.s,dur:g.r.l,auto:false};if(!old.rep?.length){e.date=nd;if(e.done?.[g.d]&&nd!==g.d)e.done={[nd]:true}}put('ev',g.id,e);toast(`${etitle(e)}: ${nice(nd)}, ${hm(e.start)}`,()=>put('ev',g.id,old))}};
document.addEventListener('pointerup',drop);document.addEventListener('pointercancel',()=>{if(dg){clearTimeout(dg.t);const o=dg.on;dg=null;if(o)drawWeek()}});

/* ---------- Karten (Mindmaps) ---------- */
function drawMaps(local){const V=$('#view'),M=its('map');shell='karten';
  const a=document.activeElement;if(!local&&a&&V.contains(a)&&a.tagName==='INPUT')return;
  if(!mapId||!S.items[mapId]){mapId=null;const n=M.length,w=innerWidth<641,rx=w?33:32,ry=w?36:36;
    V.innerHTML=`${back()}<div class="hd"><h1>Karten</h1><button class="btn" data-a="mNew">Neue Karte</button></div><div class="maps"><svg>${M.map((m,i)=>{const g=-Math.PI/2+i*2*Math.PI/n;return`<line x1="50%" y1="50%" x2="${50+rx*Math.cos(g)}%" y2="${50+ry*Math.sin(g)}%" stroke="currentColor" stroke-dasharray="3 7"/>`}).join('')}</svg><button class="bub mid" style="left:50%;top:50%;--w:${w?112:158}px" data-a="mMid">${esc(C().center||'Mein '+YEAR)}</button>${M.map((m,i)=>{const g=-Math.PI/2+i*2*Math.PI/n,c=m.tree.c?.length||0;return`<button class="bub" style="left:${50+rx*Math.cos(g)}%;top:${50+ry*Math.sin(g)}%;--w:${w?96:126}px" data-a="mGo" data-id="${m.id}">${esc(m.tree.t)}<small>${c?c+(c>1?' Zweige':' Zweig'):'leer'}</small></button>`}).join('')}</div>`;return}
  const T=S.items[mapId].tree,one=innerWidth<760,cv=document.createElement('canvas').getContext('2d');cv.font='600 15px system-ui,sans-serif';const wid=t=>Math.min(170,Math.max(54,cv.measureText(t).width+30));
  const ht=n=>n.h=Math.max(52,(n.c||[]).reduce((a,x)=>a+ht(x),0)),kids=T.c||[];const Tn=clone(T);const K=Tn.c||[];K.forEach(ht);
  let R=[],L=[];if(one)R=K;else{let a=0,b=0;K.forEach(k=>{if(a<=b){R.push(k);a+=k.h}else{L.push(k);b+=k.h}})}
  const hs=x=>x.reduce((a,k)=>a+k.h,0),dep=(n)=>1+Math.max(0,...(n.c||[]).map(dep)),HT=Math.max(440,hs(R)+80,hs(L)+80),cx=one?70:Math.max(...L.map(dep),1)*200+110,W=cx+Math.max(1,...R.map(dep))*200+60;
  const vw=$('#view').clientWidth-4,vh=Math.max(440,innerHeight-240),Z=one?1:clamp(Math.min(vw/(W+20),vh/(Math.max(hs(R),hs(L))+90)),1,1.55);const N=[],P=[];const go=(n,x,y,dir,px,py)=>{const w=wid(n.t);N.push({...n,x,y,dir});P.push(`M${px} ${py}C${px+dir*34} ${py} ${x-dir*34} ${y} ${x} ${y}`);let yy=y-(n.c||[]).reduce((a,k)=>a+k.h,0)/2;(n.c||[]).forEach(k=>{go(k,x+dir*(w+36),yy+k.h/2,dir,x+dir*w,y);yy+=k.h})};
  [[R,1],[L,-1]].forEach(([x,d])=>{let y=HT/2-hs(x)/2;x.forEach(k=>{go(k,cx+d*(one?90:120),y+k.h/2,d,cx,HT/2);y+=k.h})});
  const s=sel&&find(T,sel),keep=$('.tree')?.dataset.m===mapId?[$('.tree').scrollLeft,$('.tree').scrollTop]:null;
  V.innerHTML=`<div class="tb"><button class="btn" data-a="mBack">${ic('le')}Alle Karten</button>${M.filter(m=>!one||m.id===mapId).map(m=>`<button class="chip ${m.id===mapId?'on':''}" data-a="mGo" data-id="${m.id}">${esc(m.tree.t)}</button>`).join('')}</div><div class="tb">${s?`<input id="mI" data-enter="mSib" data-ch="mRen" value="${esc(s.n.t)}" aria-label="Text"><button class="btn go" data-a="mKid">${ic('plus')}Zweig</button>${s.p?'<button class="btn" data-a="mList">Auf die Merkliste</button>':''}<button class="btn" data-a="mDel">Löschen</button>`:'<p class="dim">Tipp eine Blase an, um sie zu ändern oder Zweige anzuhängen.</p>'}</div><div class="tree" data-m="${mapId}"><div class="in" style="width:${W}px;height:${HT}px;zoom:${Z}"><svg viewBox="0 0 ${W} ${HT}" width="${W}" height="${HT}"><path d="${P.join('')}"/></svg><button class="nd root ${sel===T.id?'sel':''}" style="left:${cx}px;top:${HT/2}px;max-width:${one?120:190}px" data-a="mSel" data-id="${T.id}">${esc(T.t)}</button>${N.map(n=>`<button class="nd ${n.dir<0?'l':''} ${sel===n.id?'sel':''}" style="left:${n.x}px;top:${n.y}px" data-a="mSel" data-id="${n.id}">${esc(n.t)||'…'}</button>`).join('')}</div></div>`;
  const tr=$('.tree');if(keep){tr.scrollLeft=keep[0];tr.scrollTop=keep[1]}else{tr.scrollTop=(HT*Z-tr.clientHeight)/2;tr.scrollLeft=one?0:cx*Z-tr.clientWidth/2}
  if(mFocus){mFocus=false;const i=$('#mI');i?.focus({preventScroll:true});i?.select()}}
let mFocus=false;
function find(n,id,p=null){if(n.id===id)return{n,p};for(const c of n.c||[]){const r=find(c,id,n);if(r)return r}return null}
function mEdit(fn){const t=clone(S.items[mapId].tree),r=find(t,sel);if(!r)return;fn(r,t);upIt(mapId,{tree:t})}
const mSave=()=>{const i=$('#mI');if(!i||!sel)return;const r=find(S.items[mapId].tree,sel),v=i.value.trim();if(r&&v&&v!==r.n.t)mEdit(x=>x.n.t=v)};

/* ---------- Notizen ---------- */
function drawNotes(local){const V=$('#view');let N=its('note').sort((a,b)=>(b.pin?1:0)-(a.pin?1:0)||(b.at||0)-(a.at||0));
  if(shell!=='notizen'){shell='notizen';V.innerHTML=`${back()}<h1>Notizen</h1><div class="notes"><section class="card"><div class="row"><input id="nS" placeholder="Suchen" aria-label="Notizen durchsuchen"><button class="btn sq go" data-a="nNew" aria-label="Neue Notiz">${ic('plus')}</button></div><div class="nl2" id="nL"></div></section><section class="card" id="nE"></section></div>`;noteId=noteId&&S.items[noteId]?noteId:N[0]?.id;drawNotes.cur=null}
  const f=$('#nS').value.toLowerCase();if(f)N=N.filter(n=>(n.t+' '+n.b).toLowerCase().includes(f));
  $('#nL').innerHTML=N.map(n=>`<button class="n ${n.id===noteId?'on':''}" data-a="nGo" data-id="${n.id}"><b>${esc(n.t||'Ohne Titel')}</b><small>${esc((n.b||'').slice(0,70)||'leer')}</small></button>`).join('')||'<p class="dim">Keine Notiz gefunden.</p>';
  const n=S.items[noteId],inE=$('#nE').contains(document.activeElement);if(drawNotes.cur===noteId&&inE)return;drawNotes.cur=noteId;
  $('#nE').innerHTML=n?`<div class="row"><input id="nT" data-in="note" data-k="t" value="${esc(n.t)}" placeholder="Titel" aria-label="Titel"><button style="flex:none" class="chip ${n.pin?'on':''}" data-a="nPin">Anheften</button><button class="x" data-a="nX" aria-label="Notiz löschen">${ic('x')}</button></div><textarea id="nB" data-in="note" data-k="b" placeholder="Schreib los …" aria-label="Notiz">${esc(n.b)}</textarea>`:'<p class="dim">Leg mit + deine erste Notiz an.</p>'}

/* ---------- Dialog: Termin ---------- */
let E=null;
function edit(o){E=clone(o);if(!E.cat)E.cat='privat';dlg();$('#dlg').showModal()}
function grab(){for(const k of['title','date','note'])if($('#e-'+k))E[k]=$('#e-'+k).value;if($('#e-start')?.value)E.start=un($('#e-start').value);if($('#e-dur'))E.dur=Math.min(+$('#e-dur').value,1440-E.start);if($('#e-proj'))E.proj=$('#e-proj').value}
function dlg(){const l=[15,30,45,60,75,80,90,105,120,150,180,240,300,360,420,450,480,510,540,600];if(!l.includes(E.dur)){l.push(E.dur);l.sort((a,b)=>a-b)}
  const pr=its('project');
  $('#dlg').innerHTML=`<form method="dialog"><h2>${E.id?'Termin':'Neuer Termin'}</h2><input id="e-title" value="${esc(E.title)}" placeholder="Was steht an?" aria-label="Titel" ${E.id?'':'autofocus'}>
  <div class="cats">${Object.entries(CAT).map(([k,v])=>`<button type="button" class="chip ${k} ${E.cat===k?'on':''}" data-a="eC" data-k="${k}">${v}</button>`).join('')}</div>
  ${E.cat==='kreativ'&&pr.length?`<div class="f"><label for="e-proj">Projekt</label><select id="e-proj"><option value="">Offen lassen</option>${pr.map(p=>`<option value="${p.id}" ${E.proj===p.id?'selected':''}>${esc(p.t)}</option>`).join('')}</select></div>`:''}
  <div class="f"><label for="e-date">${E.rep?.length?'Ab':'Datum'}</label><input id="e-date" type="date" value="${E.date}"></div>
  <div class="f"><span>Ganztägig</span><button type="button" class="tg ${E.all?'on':''}" data-a="eT" data-k="all" aria-label="Ganztägig" aria-pressed="${!!E.all}"></button></div>
  ${E.all?'':`<div class="f"><label for="e-start">Beginn</label><input id="e-start" type="time" step="900" value="${hm(E.start)}"></div><div class="f"><label for="e-dur">Dauer</label><select id="e-dur">${l.map(n=>`<option value="${n}" ${n===E.dur?'selected':''}>${n<60?n+' Min':Math.floor(n/60)+(n%60?':'+p2(n%60):'')+' Std'}</option>`).join('')}</select></div>`}
  <div><p style="margin-bottom:6px">Wiederholt sich jeden</p><div class="dows">${DOW.map((d,i)=>`<button type="button" class="${E.rep?.includes(i)?'on':''}" data-a="eR" data-i="${i}">${d}</button>`).join('')}</div></div>
  <div class="f"><span>Meilenstein</span><button type="button" class="tg ${E.star?'on':''}" data-a="eT" data-k="star" aria-label="Meilenstein" aria-pressed="${!!E.star}"></button></div>
  <textarea id="e-note" placeholder="Notiz" aria-label="Notiz" style="min-height:60px">${esc(E.note)}</textarea>
  <div class="row wrap"><button type="button" class="btn go" data-a="eS">Speichern</button>${E.id&&!E.all?`<button type="button" class="btn" data-a="eD">${S.ev[E.id]?.done?.[E.d]===true?'Doch offen':'Erledigt'}</button>`:''}<button type="button" class="btn" data-a="eX">Schließen</button>${E.id?`<span class="push"></span>${S.ev[E.id]?.rep?.length?'<button type="button" class="btn" data-a="eDel1">Nur diesen Tag löschen</button>':''}<button type="button" class="btn" data-a="eDel">${S.ev[E.id]?.rep?.length?'Alle löschen':'Löschen'}</button>`:''}</div></form>`}
$('#dlg').addEventListener('click',e=>{if(e.target.id==='dlg')e.target.close()});
$('#dlg').addEventListener('submit',e=>{e.preventDefault();const s=$('#dlg [data-a=eS],#dlg [data-a=gS]');s?.click()});

/* ---------- Aktionen ---------- */
let tt;function toast(m,undo){const t=$('#toast');t.textContent=m;if(undo){const b=document.createElement('button');b.textContent='Rückgängig';b.onclick=()=>{t.classList.remove('on');undo()};t.append(b)}t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),undo?7000:4000)}
const rm=(c,id,m)=>{const o=clone(S[c][id]);del(c,id);toast(m,()=>put(c,id,o))};
const go=(ps)=>{const r=ps.map(take),n=r.filter(x=>x[0]==='ev').length,l=r.length-n;toast([n?`${n} ${n>1?'Termine':'Termin'} eingetragen`:'',l?`${l} auf der Merkliste`:''].filter(Boolean).join(', ')+'.',()=>r.forEach(([c,i])=>del(c,i)))};
const summary=()=>{const c=C(),t=today(),w=S.conf.wheel,o=[];for(let i=0;i<7;i++)for(const e of occ(add(t,i)))o.push(`- ${nice(e.d)} ${e.all?'ganztägig':hm(e.start)+'–'+hm(e.start+e.dur)} ${etitle(e)} (${CAT[e.cat]})`);
  return`Mein Planner, Stand ${nice(t)} ${t.slice(0,4)}\nWort für ${YEAR}: ${c.word||'offen'}\n\nZiele:\n${its('goal').map(g=>`- ${g.t}: ${gval(g)} / ${g.target} ${g.unit}`).join('\n')}\n\nLebensrad: ${w?AREAS.map(([k,l])=>l+' '+(w[k]||5)).join(', '):'noch nicht bewertet'}\n\nNächste 7 Tage:\n${o.join('\n')||'- leer'}\n\nMerkliste:\n${its('list').filter(x=>!x.d).map(x=>'- '+x.t).join('\n')||'- leer'}\n\nStell mir ein paar Fragen dazu und hilf mir dann, die nächsten zwei Wochen besser zu planen.`};
const A={
 listAdd(){const i=$('#lA'),v=i.value.trim();if(!v)return;i.value='';go([parse(v)])},
 liD(b){upIt(b.dataset.id,{d:!S.items[b.dataset.id].d})},liX(b){rm('items',b.dataset.id,'Gelöscht.')},itX(b){rm('items',b.dataset.id,'Gelöscht.')},
 liP(b){const t=S.items[b.dataset.id].t,d=nowMin()>1200?add(today(),1):today();edit({title:t,cat:guess(t),date:d,start:d===today()?Math.min(1320,Math.ceil((nowMin()+30)/30)*30):600,dur:60,from:b.dataset.id})},
 tGo(b){put('conf','timer',{start:Date.now(),len:+b.dataset.n,proj:$('#fP').value})},tX(){put('conf','timer',{start:0})},
 tEnd(){const m=S.conf.timer,n=clamp(Math.round((Date.now()-m.start)/60000),0,m.len*2),t=today();if(n){const f={...day(t).f};f[m.proj]=(f[m.proj]||0)+n;setDay(t,{f});const e=occ(t).find(x=>x.cat==='kreativ'&&!x.ok&&!x.all);if(e&&n>=m.len*.8)evDone(e.id,t)}put('conf','timer',{start:0});toast(n?`${n} Minuten Kreativ-Zeit gesichert.`:'Unter einer Minute, nichts gesichert.')},
 fill(){if(add(wk,6)<today())return toast('Diese Woche ist schon vorbei.');const work=[0,1,2,3,4,5,6].some(i=>occ(add(wk,i)).some(e=>e.cat==='arbeit'||e.cat==='uni'||e.cat==='frei')),r=fill(wk);toast((r.ns+r.nk?`${r.ns} Trainings und ${r.nk} Kreativ-Blöcke eingeplant.`:'Alles schon voll, nichts dazugekommen.')+(work?'':' Achtung: In dieser Woche steht noch kein Dienst.'),r.undo)},
 edit(b){const e=S.ev[b.dataset.id];if(e)edit({id:b.dataset.id,...e,d:b.dataset.d})},
 eC(b){grab();E.cat=b.dataset.k;dlg()},eT(b){grab();E[b.dataset.k]=!E[b.dataset.k];if(!E.all&&!E.start)E.start=600;dlg()},eR(b){grab();const i=+b.dataset.i,r=new Set(E.rep||[]);r.has(i)?r.delete(i):r.add(i);E.rep=[...r].sort();dlg()},eX(){$('#dlg').close()},
 eS(){grab();if(!E.title.trim())return $('#e-title').focus();if(!E.date)return $('#e-date').focus();const{id,d,from,ok,bg,...e}=E;e.title=e.title.trim();e.auto=false;if(!e.rep?.length)delete e.rep;else if(!e.rep.includes(wd(e.date)))while(!e.rep.includes(wd(e.date)))e.date=add(e.date,1);if(e.cat!=='kreativ'||!e.proj)delete e.proj;
  if(id&&e.done?.[S.ev[id]?.date]&&!e.rep&&S.ev[id].date!==e.date)e.done={[e.date]:true};put('ev',id||uid(),e);if(from)del('items',from);$('#dlg').close();toast('Gespeichert.')},
 eD(){evDone(E.id,E.d);$('#dlg').close()},eDel(){$('#dlg').close();rm('ev',E.id,'Termin gelöscht.')},eDel1(){const o=clone(S.ev[E.id]),id=E.id;put('ev',id,{...o,ex:[...(o.ex||[]),E.d]});$('#dlg').close();toast('Nur dieser Tag gelöscht.',()=>put('ev',id,o))},
 gN(b){const g=S.items[b.dataset.id];upIt(b.dataset.id,{v:clamp((g.v||0)+b.dataset.n*(g.step||1),0,g.target)})},
 gE(b){const g=S.items[b.dataset.id]||{t:'',target:10,unit:'Mal',step:1};E={gid:b.dataset.id};$('#dlg').innerHTML=`<form method="dialog"><h2>Ziel</h2><input id="g-t" value="${esc(g.t)}" placeholder="Was willst du schaffen?" aria-label="Ziel"><div class="f"><label for="g-n">Zielwert</label><input id="g-n" type="number" min="1" value="${g.target}"></div><div class="f"><label for="g-u">Einheit</label><input id="g-u" value="${esc(g.unit)}"></div>${g.auto?'':`<div class="f"><label for="g-s">Schritt pro Tipp</label><input id="g-s" type="number" min="1" value="${g.step||1}"></div>`}<div class="row wrap"><button type="button" class="btn go" data-a="gS">Speichern</button><button type="button" class="btn" data-a="eX">Schließen</button>${E.gid?'<button type="button" class="btn push" data-a="gX">Löschen</button>':''}</div></form>`;$('#dlg').showModal()},
 gS(){const t=$('#g-t').value.trim();if(!t)return $('#g-t').focus();const o={t,target:Math.max(1,+$('#g-n').value||1),unit:$('#g-u').value.trim()};if($('#g-s'))o.step=Math.max(1,+$('#g-s').value||1);E.gid?upIt(E.gid,o):newIt('goal',{v:0,...o});$('#dlg').close()},gX(){$('#dlg').close();rm('items',E.gid,'Ziel gelöscht.')},
 mGo(b){mSave();mapId=b.dataset.id;sel=null;draw(true)},mBack(){mSave();mapId=null;sel=null;draw(true)},mSel(b){mSave();sel=b.dataset.id;draw(true)},
 mNew(){const id=uid();mapId=newIt('map',{tree:{id,t:'Neue Karte',c:[]}});sel=id;mFocus=true;draw(true)},
 mMid(){E={};$('#dlg').innerHTML=`<form method="dialog"><h2>Mitte umbenennen</h2><input id="m-c" value="${esc(C().center)}" aria-label="Text in der Mitte"><div class="row"><button type="button" class="btn go" data-a="mMidS">Speichern</button></div></form>`;$('#dlg').showModal()},mMidS(){setC({center:$('#m-c').value.trim()});$('#dlg').close()},
 mKid(){mSave();const id=uid();mEdit(r=>(r.n.c=r.n.c||[]).push({id,t:'Neu',c:[]}));sel=id;mFocus=true},
 mSib(){mSave();const id=uid();mEdit(r=>{const p=r.p||r.n;p.c=p.c||[];const i=p.c.findIndex(x=>x.id===sel);p.c.splice(i<0?p.c.length:i+1,0,{id,t:'Neu',c:[]})});sel=id;mFocus=true},
 mList(){mSave();const r=find(S.items[mapId].tree,sel);newIt('list',{t:r.n.t});toast(`„${r.n.t}“ steht auf der Merkliste.`)},
 mDel(){const m=mapId,o=clone(S.items[m]),u=()=>put('items',m,o);if(sel===o.tree.id){mapId=sel=null;del('items',m);return toast('Karte gelöscht.',u)}const s=sel;mEdit(r=>r.p.c=r.p.c.filter(x=>x.id!==s));sel=null;toast('Zweig gelöscht.',u)},
 nNew(){noteId=newIt('note',{t:'',b:'',at:Date.now()});drawNotes.cur=null;draw(true);setTimeout(()=>$('#nT')?.focus(),60)},nGo(b){noteId=b.dataset.id;drawNotes.cur=null;draw(true);if(innerWidth<641)setTimeout(()=>$('#nE').scrollIntoView({behavior:'smooth'}),60)},nPin(){upIt(noteId,{pin:!S.items[noteId].pin});drawNotes.cur=null},nX(){const i=noteId;noteId=its('note').find(n=>n.id!==i)?.id||null;drawNotes.cur=null;rm('items',i,'Notiz gelöscht.')},
 projAdd(){const i=$('#prA');if(i.value.trim())newIt('project',{t:i.value.trim(),next:''});i.value=''},habAdd(){const i=$('#hbA');if(i.value.trim())newIt('habit',{t:i.value.trim()});i.value=''},strAdd(){const i=$('#stA');if(i.value.trim())newIt('streak',{t:i.value.trim(),since:today(),best:0});i.value=''},
 async cpy(){try{await navigator.clipboard.writeText(summary());toast('Kopiert. Füg es in einen Chat mit Claude ein.')}catch{E={};$('#dlg').innerHTML=`<form method="dialog"><h2>Zum Kopieren markieren</h2><textarea style="min-height:300px" aria-label="Stand">${esc(summary())}</textarea><button type="button" class="btn" data-a="eX">Schließen</button></form>`;$('#dlg').showModal()}},
 async ics(){const f=d=>d.replace(/-/g,''),tx=s=>String(s||'').replace(/([\\;,])/g,'\\$1').replace(/\n/g,'\\n'),st=new Date().toISOString().replace(/[-:]|\.\d+/g,''),L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Mein Planner//DE','CALSCALE:GREGORIAN'];
  for(let i=0;i<56;i++)for(const e of occ(add(today(),i))){L.push('BEGIN:VEVENT',`UID:${e.id}-${f(e.d)}@planner`,'DTSTAMP:'+st);if(e.all)L.push('DTSTART;VALUE=DATE:'+f(e.d),'DTEND;VALUE=DATE:'+f(add(e.d,1)));else{const z=e.start+e.dur;L.push(`DTSTART:${f(e.d)}T${hm(e.start).replace(':','')}00`,`DTEND:${f(z>=1440?add(e.d,1):e.d)}T${hm(z).replace(':','')}00`)}L.push('SUMMARY:'+tx(etitle(e)));if(e.note)L.push('DESCRIPTION:'+tx(e.note));if(!e.all)L.push('BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+tx(e.title),'TRIGGER:-PT30M','END:VALARM');L.push('END:VEVENT')}
  L.push('END:VCALENDAR');save('Mein Planner.ics',L.join('\r\n'))},
 bak(){save('Planner-Sicherung '+today()+'.json',JSON.stringify(S,null,1))}
};
async function save(filename,data){try{if(SB){const f=new File([data],filename,{type:'application/octet-stream'});if(navigator.canShare?.({files:[f]}))return void await navigator.share({files:[f]});const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=filename;a.click()}else await caps.downloads.save({filename,data})}catch{toast('Nicht gespeichert.')}}
Object.assign(A,{
 day(b){cur=b.dataset.d;hoch();draw(true)},more(){more=!more;draw(true)},rng(b){rng=+b.dataset.n;draw(true)},
 w(b){if(+b.dataset.n>0&&(day(cur).w||0)+1===C().water)burst($('#t-water .art'),60);setDay(cur,{w:clamp((day(cur).w||0)+ +b.dataset.n,0,30)})},p(b){const o=day(cur).p||0,g=C().prot;if(o<g&&o+ +b.dataset.n>=g)burst($('#t-prot .art'),60);setDay(cur,{p:clamp((day(cur).p||0)+ +b.dataset.n,0,500)})},
 s(b){const s=day(cur).s;setDay(cur,{s:s?clamp(s+ +b.dataset.n,0,14):7})},chk(b){setDay(cur,{[b.dataset.k]:+b.dataset.n})},
 topD(b){const t=clone(day(cur).top||[]),i=+b.dataset.i;if(!t[i]?.t)return $('#top'+i).focus();t[i].d=!t[i].d;if(t[i].d)burst(b);setDay(cur,{top:t})},
 hab(b){if(b.dataset.v==='1')burst(b);const h={...day(cur).h},v=b.dataset.v;if(v==='')delete h[b.dataset.id];else h[b.dataset.id]=v==='1';setDay(cur,{h});if(v==='1'){const x={id:b.dataset.id,...S.items[b.dataset.id]},n=run(x);if(n>=3&&n===best(x)&&cur===today())toast(`${n} Tage in Folge. Dein Rekord.`)}},
 evV(b){const{id,d,v}=b.dataset,e=S.ev[id];if(v==='1')burst(b,30);evSet(id,d,v===''?null:v==='1');if(v==='1'&&e.cat==='sport'){const m=musOf(e.title);train({id,d,m,dur:e.dur,r:3,n:''});A.trS(null,true)}},
 trM(b){const s=new Set(TR.m),k=b.dataset.k;s.has(k)?s.delete(k):s.add(k);TR.n=$('#tr-n').value;TR.m=MUS.filter(m=>s.has(m));trDlg()},
 trL(b){TR.n=$('#tr-n').value;TR.dur=clamp(TR.dur+ +b.dataset.n,5,300);trDlg()},trR(b){TR.n=$('#tr-n').value;TR.r=+b.dataset.n;trDlg()},
 trS(b,still){if(!still)TR.n=$('#tr-n').value.trim();const log={m:TR.m,dur:TR.dur,r:TR.r,n:TR.n};
  if(TR.neu){const st=Math.max(0,nowMin()-TR.dur);TR.id=uid();TR.neu=false;put('ev',TR.id,{title:TR.m.length?TR.m.slice(0,3).join(' und '):'Training',cat:'sport',date:TR.d,start:TR.d===today()?Math.round(st/5)*5:1080,dur:TR.dur,all:false,done:{[TR.d]:true},log:{[TR.d]:log}})}
  else{const e=clone(S.ev[TR.id]);e.log={...e.log,[TR.d]:log};put('ev',TR.id,e)}if(!still){$('#dlg').close();toast('Training gespeichert.')}},
 plus(){E={};$('#dlg').innerHTML=`<form method="dialog"><h2>Eintragen</h2><input id="qA" data-enter="qS" placeholder="Zahnarzt di 16 uhr" aria-label="Schreib, wie du redest" autocomplete="off" enterkeyhint="done"><p class="dim" id="qP">Schreib oder diktier es einfach. Mit Uhrzeit wird es ein Termin, ohne landet es auf der Merkliste.</p><button type="button" class="btn go wide" data-a="qS">Eintragen</button><div class="wrap"><button type="button" class="btn" data-a="qT">Training gemacht</button><button type="button" class="btn" data-a="qN">Termin genau anlegen</button></div></form>`;$('#dlg').showModal();$('#qA').focus()},
 qS(){const i=$('#qA'),v=i.value.trim();if(!v)return i.focus();$('#dlg').close();go(v.split('\n').map(x=>x.trim()).filter(Boolean).map(parse))},
 qT(){train({neu:true,d:view==='heute'?cur:today(),m:[],dur:C().sportLen,r:3,n:''})},
 qN(){edit({title:'',cat:'privat',date:view==='heute'&&cur>=today()?cur:today(),start:Math.min(1320,Math.ceil((nowMin()+30)/30)*30),dur:60})},
 newOn(b){edit({title:'',cat:'privat',date:b.dataset.d,start:600,dur:60})},
 wk(b){const n=+b.dataset.n;wk=n?add(wk,n):mon(today());wkScroll=true;draw()},goW(b){wk=mon(b.dataset.d);wkScroll=true;location.hash='woche'},
 nlAdd(){const i=$('#nI'),v=i.value.trim();if(!v)return i.focus();const p=parse(v);i.value='';if(!p.list){wk=mon(p.date);wkScroll=false}go([p])},ex(b){$('#nI').value=b.textContent;$('#nI').focus();pv()},
 dow(b){const x=clone(S.items[b.dataset.id]);if(x.dows?.length)delete x.dows;else x.dows=[0,1,2,3,4];put('items',b.dataset.id,x)},
 pT(b){const p={...PD,...S.conf.push};put('conf','push',{...p,[b.dataset.k]:!p[b.dataset.k]})},
 async pOn(b){b.disabled=true;try{if(await Notification.requestPermission()!=='granted')throw{m:'Mitteilungen sind nicht erlaubt. Ändern kannst du das in den iPhone-Einstellungen unter Mitteilungen.'};const{data,error}=await ruf({key:true});if(error)throw error;const r=await navigator.serviceWorker.ready,s=await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64(data.key)});put('conf','sub-'+dev,{sub:s.toJSON()});put('conf','push',{...PD,...S.conf.push,tz:Intl.DateTimeFormat().resolvedOptions().timeZone});toast('Erinnerungen sind an.')}catch(e){b.disabled=false;toast(e?.m||'Das hat nicht geklappt. Versuch es gleich noch mal.')}},
 async pOff(){try{(await(await navigator.serviceWorker.ready).pushManager.getSubscription())?.unsubscribe()}catch{}del('conf','sub-'+dev);toast('Erinnerungen sind aus.')},
 async pTest(b){b.disabled=true;const{error}=await ruf({test:true,token:(await SB.auth.getSession()).data.session?.access_token});b.disabled=false;toast(error?'Der Test ging nicht raus.':'Unterwegs. Gleich kommt eine Mitteilung.')},
 async out(){await SB.auth.signOut({scope:'local'});db.clear();location.hash='';location.reload()}
});
const pv=()=>{const v=$('#nI').value.trim();if(v)$('#nP').textContent=say(parse(v));else drawWeek()};
document.addEventListener('click',e=>{if(Date.now()-noClick<350||!ready)return;const b=e.target.closest('[data-a]');if(b)return A[b.dataset.a]?.(b,e);
  const v=e.target.closest('.co .ev');if(v)return A.edit(v);const c=e.target.closest('.co');if(c){const y=e.clientY-c.getBoundingClientRect().top;edit({title:'',cat:'privat',date:c.dataset.d,start:clamp(Math.floor((y/HH()+H0)*2)*30,H0*60,1410),dur:60})}});
document.addEventListener('keydown',e=>{const t=e.target;if(e.isComposing)return;if(e.key==='Enter'&&t.dataset?.enter){e.preventDefault();A[t.dataset.enter](t)}else if(e.key==='Tab'&&t.id==='mI'&&!e.shiftKey){e.preventDefault();A.mKid()}});
document.addEventListener('input',e=>{const t=e.target;if(t.id==='nS')drawNotes();else if(t.id==='nI')pv();else if(t.id==='qA'&&t.value.trim())$('#qP').textContent=say(parse(t.value))
  else if(t.dataset.in==='note'&&noteId&&ready){S.items[noteId]={...S.items[noteId],[t.dataset.k]:t.value,at:Date.now()};queue('items',noteId);drawNotes()}
  else if(t.dataset.ch==='line'&&ready){S.days[cur]={...day(cur),line:t.value};queue('days',cur)}});
document.addEventListener('change',e=>{const t=e.target,k=t.dataset.ch;if(!k||!ready)return;
  if(k==='push')put('conf','push',{...PD,...S.conf.push,[t.dataset.k]:t.type==='time'?t.value:+t.value});
  else if(k==='top'){const a=clone(day(cur).top||[]);for(let i=0;i<3;i++)a[i]=a[i]||{t:'',d:false};a[t.dataset.i]={...a[t.dataset.i],t:t.value.trim()};setDay(cur,{top:a})}
  else if(k==='word')setC({word:t.value.trim()});else if(k==='wheel')put('conf','wheel',{...S.conf.wheel,[t.dataset.k]:+t.value});
  else if(k==='split')setC({split:t.value.split('\n').map(x=>x.trim()).filter(Boolean)});else if(k==='it'){if(t.value.trim()||t.dataset.k==='next')upIt(t.dataset.id,{[t.dataset.k]:t.value.trim()})}
  else if(k==='proj'){q=t.value;draw(true)}else if(k==='mRen')mSave();
  else if(k==='conf'){let v=t.value;if(t.type==='number'){const R={sportN:[0,14],sportLen:[15,240],kreN:[0,14],kreLen:[15,300],buf:[0,120],water:[1,30],sleep:[4,12],prot:[20,400]}[t.dataset.k];v=clamp(+v||R[0],...R);t.value=v}if(v!=='')setC({[t.dataset.k]:v})}});
{let on=false;const mv=e=>{const s=$('#wheel');if(!s)return;const r=s.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*400-200,y=(e.clientY-r.top)/r.height*345-165,n=AREAS.length,i=(Math.round((Math.atan2(y,x)+Math.PI/2)/(2*Math.PI/n))+n)%n,v=clamp(Math.round((Math.hypot(x,y)-36)/8.4),1,10),k=AREAS[i][0];if((S.conf.wheel||{})[k]!==v)put('conf','wheel',{...S.conf.wheel,[k]:v})};
document.addEventListener('pointerdown',e=>{if(ready&&e.target.closest?.('#wheel')){on=true;mv(e)}});document.addEventListener('pointermove',e=>on&&mv(e));for(const n of['pointerup','pointercancel'])document.addEventListener(n,()=>on=false)}
{let on=false;const st=v=>{v=clamp(Math.round(v*2)/2,0,SMAX);if((day(cur).s||0)!==v)setDay(cur,{s:v})},mv=e=>{const s=$('#dial');if(!s)return;const r=s.getBoundingClientRect();let a=Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)-A0;while(a<0)a+=2*Math.PI;if(a>A1)a=a>A1+Math.PI/4?0:A1;const v=a/A1*SMAX;if(on!==1&&Math.abs(v-on)>5)return;on=v;st(v)};
document.addEventListener('pointerdown',e=>{if(ready&&e.target.closest?.('#dial')){on=1;mv(e)}});document.addEventListener('pointermove',e=>on!==false&&mv(e));for(const n of['pointerup','pointercancel'])document.addEventListener(n,()=>on=false);
document.addEventListener('keydown',e=>{if(e.target.id!=='dial')return;const n={ArrowUp:.5,ArrowRight:.5,ArrowDown:-.5,ArrowLeft:-.5}[e.key];if(n){e.preventDefault();st((day(cur).s||0)+n);setTimeout(()=>$('#dial')?.focus(),60)}})}
/* Schieber „Erledigt“: ziehen oder antippen */
{let s=null;document.addEventListener('pointerdown',e=>{const b=e.target.closest?.('.slide:not(.yes)');if(b)s={b,x:e.clientX,w:b.offsetWidth-$('i',b).offsetWidth-8}});document.addEventListener('pointermove',e=>{if(s)$('i',s.b).style.transform=`translateX(${clamp(e.clientX-s.x,0,s.w)}px)`});
document.addEventListener('pointerup',e=>{if(!s)return;const d=e.clientX-s.x,o=s;s=null;if(d>6){noClick=Date.now();if(d>o.w*.6)A.evV(o.b);else $('i',o.b).style.transform=''}});document.addEventListener('pointercancel',()=>{if(s)$('i',s.b).style.transform='';s=null})}
/* Letzter Besuch, damit der Dienst weiß, wann er anstupsen soll */
const seen=()=>{if(!ready||document.hidden||Date.now()-(S.conf.seen?.at||0)<9e5)return;S.conf.seen={at:Date.now()};queue('conf','seen')};setInterval(seen,5000);addEventListener('visibilitychange',seen);
function route(){const h=location.hash.slice(1);view=V[h]||TILES[h]||h==='woche'||h==='karten'||h==='notizen'?h:'heute';shell='';if(view==='heute')cur=today();if(view==='woche')wkScroll=true;hoch();draw(true)}
addEventListener('hashchange',()=>{route();if(raf){cancelAnimationFrame(raf);raf=0}loc=false;render(true)});let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{if(view==='woche'||view==='karten'&&!$('#view').contains(document.activeElement))draw(true)},200)});
let dd=today();setInterval(()=>{if(!ready||dg||$('#dlg').open)return;if(dd!==today()){if(cur===dd)cur=today();dd=today();wk=mon(dd)}if(view==='heute'||view==='woche'&&!$('#nI')?.value)draw()},20000);
route();boot();
