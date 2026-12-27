const CACHE='plaza-v10.0.1';
const PAG='plaza-paginas'; // las páginas escaneadas las guarda la propia app (Pg, core.js) y no se borran al actualizar
const FILES=['./','./index.html','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png'];
// cache:'reload' evita guardar una copia vieja que GitHub Pages deja 10 minutos en la caché del navegador
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&k!==PAG).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url); if(r.method!=='GET'||u.origin!==location.origin||u.pathname.includes('/paginas/')) return;
  // Red primero, para recibir versiones nuevas. Si la red falla o tarda más de 2,5 s, la copia guardada.
  e.respondWith((async()=>{
    const c=await caches.open(CACHE),hit=await c.match(r,{ignoreSearch:true});
    const net=fetch(r.url,{cache:'no-cache',credentials:'same-origin'}).then(res=>{if(res.ok){c.put(r,res.clone()).catch(()=>{});return res}return hit||res});
    e.waitUntil(net.catch(()=>{}));
    if(!hit)return net.catch(()=>c.match('./index.html'));
    return Promise.race([net.catch(()=>hit),new Promise(ok=>setTimeout(()=>ok(hit),2500))]);
  })());
});
