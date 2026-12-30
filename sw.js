const CACHE='plaza-v10.1.9';
const PAG='plaza-paginas'; // las páginas escaneadas las guarda la propia app (Pg, core.js) y no se borran al actualizar
const FILES=['./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png'];
/* Desde la 1.1 manda la copia guardada: Plaza abre al momento, haya conexión o no. La versión nueva se baja aparte, entera, y sustituye
   a la guardada cuando está comprobada; la app lo dice con un punto en el icono de sincronizar, y si no se toca se abre sola la próxima vez. */
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(CACHE),r=await fetch('./index.html?v='+CACHE,{cache:'reload'});if(!r.ok)throw new Error('index.html '+r.status);
  // GitHub Pages puede tardar unos minutos en servir el archivo nuevo: si no es el de esta versión no se guarda y se prueba más tarde
  const x=await r.text();if(!x.includes("CVER='"+CACHE+"'"))throw new Error('index.html todavía es de otra versión');
  const h=()=>new Response(x,{headers:{'Content-Type':'text/html; charset=utf-8'}});
  await c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})));await c.put('./',h());await c.put('./index.html',h());await self.skipWaiting()})()));
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&k!==PAG).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('message',e=>{if(e.data==='version'&&e.ports[0])e.ports[0].postMessage(CACHE)});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin||u.pathname.includes('/paginas/'))return;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE),hit=await c.match(r,{ignoreSearch:true});if(hit)return hit;
    try{const q=await fetch(r);if(q.ok&&r.mode==='navigate')c.put('./index.html',q.clone()).catch(()=>{});return q}
    catch(err){const i=r.mode==='navigate'&&await c.match('./index.html');if(i)return i;throw err}
  })());
});
