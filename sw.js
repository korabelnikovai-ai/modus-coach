const CACHE='modus-complete-2-0-0';
const ASSETS=['./','./index.html','./app.js','./stage2.js','./stage3.js','./stage4.js','./stage5.js','./stage6.js','./stage7.js','./stage8.js','./stage9.js','./manifest.json','./icon192.png','./icon512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS).then(()=>self.skipWaiting()))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('modus-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method==='GET'&&new URL(e.request.url).origin===self.location.origin){
    e.respondWith(fetch(e.request).then(r=>{const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));return r}).catch(()=>caches.match(e.request)));
  }
});
