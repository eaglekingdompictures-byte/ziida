const C="ziida-30",F=["./","index.html","style.css","app.js","base.js","micro.js","studio.js","studio2.js","studio3.js","table.js","plus.js","spots.js","conditions.html","confidentialite.html","orbe.js","conversation.js","chat.js","rappel.js","sites.js","rubriques.js","manifest.json","icone-192.png","icone-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)));self.skipWaiting()});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET"||u.origin!==location.origin)return;
e.respondWith(fetch(e.request.url,{cache:"no-cache"}).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.match(e.request)))});
