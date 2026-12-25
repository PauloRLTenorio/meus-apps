// Guarda o site no aparelho para abrir também sem internet.
const APP='hinario-app-9f004de0ff', DIG='hinario-partituras';
self.addEventListener('install',e=>e.waitUntil(caches.open(APP).then(c=>c.addAll(["./","3ba9035004/hinos.bin","3ba9035004/letras.bin","3ba9035004/partituras.bin","chaves.json","manifest.json","icone.png"].map(u=>new Request(u,{cache:'reload'})))).then(()=>skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k.startsWith('hinario-app-')&&k!==APP).map(k=>caches.delete(k)))).then(()=>clients.claim())));
// As chaves vêm sempre da internet quando há (para uma senha cancelada parar de valer); sem internet, usa as guardadas.
async function chaves(){
  const c=await caches.open(APP), g=await c.match('chaves.json'), corta=new AbortController(), rel=g&&setTimeout(()=>corta.abort(),4000);
  try{const r=await fetch('chaves.json',{cache:'no-store',signal:corta.signal}); if(!r.ok) throw 0; const b=await r.clone().json(); if(!b.versao) throw 0; await c.put('chaves.json',r.clone()); return r}
  catch(e){if(g) return g; throw e} finally{clearTimeout(rel)}
}
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url); if(e.request.method!=='GET'||u.origin!==location.origin) return;
  if(u.pathname.endsWith('/chaves.json')) return e.respondWith(chaves());
  e.respondWith((async()=>{
    const dig=u.pathname.includes('/partituras/'), c=await caches.open(dig?DIG:APP), g=await c.match(e.request,{ignoreSearch:!dig});
    if(g) return g;
    const r=await fetch(e.request); if(r.ok&&(dig||u.pathname.endsWith('.bin'))) c.put(e.request,r.clone()); return r;
  })());
});
