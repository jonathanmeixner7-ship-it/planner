// Lädt immer frisch, ohne Netz aus dem Speicher. Zeigt Erinnerungen an.
const C='planner-4';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','app.css','app.js','config.js','img/glas-leer.webp','img/glas-voll.webp','icon-192.png','manifest.webmanifest'])))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('planner-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);
  // Fotos ändern sich nie: einmal laden, dann immer aus dem Speicher
  if(e.request.method==='GET'&&u.host==='images.unsplash.com')return e.respondWith(caches.open(C).then(async x=>(await x.match(u.href))||fetch(u.href,{mode:'cors',credentials:'omit'}).then(r=>{if(r.ok)x.put(u.href,r.clone());return r}).catch(()=>Response.error())));
  if(e.request.method!=='GET'||(u.origin!==location.origin&&!['cdn.jsdelivr.net','fonts.googleapis.com','fonts.gstatic.com'].includes(u.host)))return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok&&!/^\?\d+$/.test(u.search)){const c=r.clone();caches.open(C).then(x=>x.put(e.request,c))}return r}).catch(()=>caches.open(C).then(async x=>(await x.match(e.request,{ignoreSearch:true}))||(e.request.mode==='navigate'?x.match('./'):Response.error()))))});
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch{}e.waitUntil(self.registration.showNotification(d.title||'Mein Planner',{body:d.body||'',tag:d.tag,icon:'icon-192.png'}))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(w=>{const c=w.find(x=>x.url.startsWith(self.registration.scope));return c?c.focus():self.clients.openWindow('./#heute')}))});
