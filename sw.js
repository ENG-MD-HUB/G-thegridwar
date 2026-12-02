/* Grid Dominion — offline support. Pages: network first (updates show at once); assets: cache first. */
const V='gd-v18';
const CORE=['./','index.html','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request,u=r.url;if(r.method!=='GET'||u.includes('/ws'))return;
  const put=res=>{if(res.ok&&(u.startsWith(self.location.origin)||/jsdelivr|fonts\.(googleapis|gstatic)/.test(u))){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res};
  if(r.mode==='navigate'||u.endsWith('.html')){e.respondWith(fetch(r).then(put).catch(()=>caches.match(r).then(x=>x||caches.match('index.html'))));return}
  e.respondWith(caches.match(r).then(x=>x||fetch(r).then(put)))});
