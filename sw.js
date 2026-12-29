/* Offline support. Own files: network first, so updates arrive. Fonts and PDF libraries: cache first. */
const CACHE='flowcheck-1';
const CDN='https://cdnjs.cloudflare.com/ajax/libs/';
const FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png',
 CDN+'pdf.js/3.11.174/pdf.min.js',CDN+'pdf.js/3.11.174/pdf.worker.min.js',CDN+'jspdf/2.5.1/jspdf.umd.min.js'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>Promise.allSettled(FILES.map(f=>c.add(f)))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('flowcheck-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url),own=u.origin===location.origin,lib=/(cdnjs\.cloudflare|fonts\.googleapis|fonts\.gstatic)\.com$/.test(u.hostname);
 if(r.method!=='GET'||!(own||lib))return;
 const net=()=>fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const copy=res.clone();caches.open(CACHE).then(c=>c.put(r,copy))}return res});
 e.respondWith(own?net().catch(()=>caches.match(r,{ignoreSearch:true})):caches.match(r).then(hit=>hit||net()));
});
