// Lädt immer frisch, ohne Netz aus dem Speicher. Zeigt Erinnerungen an.
const C='planner-5';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','app.css','app.js','config.js','img/glas-leer.webp','img/glas-voll.webp','icon-192.png','manifest.webmanifest'].map(f=>new Request(f,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('planner-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);
  // Fotos ändern sich nie: einmal laden, dann immer aus dem Speicher
  if(e.request.method==='GET'&&u.host==='images.unsplash.com')return e.respondWith(caches.open(C).then(async x=>(await x.match(u.href))||fetch(u.href,{mode:'cors',credentials:'omit'}).then(r=>{if(r.ok)x.put(u.href,r.clone());return r}).catch(()=>Response.error())));
  if(e.request.method!=='GET'||(u.origin!==location.origin&&!['cdn.jsdelivr.net','fonts.googleapis.com','fonts.gstatic.com'].includes(u.host)))return;
  // Seite selbst: immer am Zwischenspeicher vorbei, sonst bleibt nach einem Update die alte Fassung stehen
  if(e.request.mode==='navigate'){const alt=()=>caches.open(C).then(x=>x.match('./'));
    return e.respondWith(Promise.race([fetch('./?'+Date.now(),{cache:'no-store'}).then(async r=>{if(!r.ok)throw 0;const x=await caches.open(C);await x.put('./',r.clone());return r}),new Promise((_,n)=>setTimeout(n,5000))]).catch(async()=>(await alt())||fetch(e.request)))}
  e.respondWith(fetch(e.request).then(r=>{if(r.ok&&!/^\?\d+$/.test(u.search)){const c=r.clone();caches.open(C).then(x=>x.put(e.request,c))}return r}).catch(()=>caches.open(C).then(async x=>(await x.match(e.request,{ignoreSearch:true}))||(e.request.mode==='navigate'?x.match('./'):Response.error()))))});
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch{}e.waitUntil(self.registration.showNotification(d.title||'Mein Planner',{body:d.body||'',tag:d.tag,icon:'icon-192.png'}))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(w=>{const c=w.find(x=>x.url.startsWith(self.registration.scope));return c?c.focus():self.clients.openWindow('./#heute')}))});
