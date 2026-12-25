// Guarda o site no aparelho para abrir também sem internet.
const APP='hinario-app-ac3ffd2b8a', DIG='hinario-partituras';
self.addEventListener('install',e=>e.waitUntil(caches.open(APP).then(c=>c.addAll(['./','hinos.bin','letras.bin','partituras.bin','manifest.json','icone.png'].map(u=>new Request(u,{cache:'reload'})))).then(()=>skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k.startsWith('hinario-app-')&&k!==APP).map(k=>caches.delete(k)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url); if(e.request.method!=='GET'||u.origin!==location.origin) return;
  e.respondWith((async()=>{
    const dig=u.pathname.includes('/partituras/'), c=await caches.open(dig?DIG:APP), g=await c.match(e.request,{ignoreSearch:!dig});
    if(g) return g;
    const r=await fetch(e.request); if(r.ok&&dig) c.put(e.request,r.clone()); return r;
  })());
});
