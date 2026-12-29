const APP="pycamp-30bd781a35", LIB="pycamp-lib-1";
const FILES=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(APP).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith("pycamp-")&&n!==APP&&n!==LIB).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
  const r=e.request, u=new URL(r.url);
  if(r.method!=="GET" || u.pathname.endsWith(".mp4") || u.pathname.endsWith("config.js")) return;
  const lib=u.href.startsWith("https://cdn.jsdelivr.net/pyodide/");
  if(!lib && u.origin!==location.origin) return;
  e.respondWith(caches.match(r,{ignoreSearch:!lib}).then(hit=>hit||fetch(r).then(res=>{
    if(res.ok||(lib&&res.type==="opaque")){const copy=res.clone(); caches.open(lib?LIB:APP).then(c=>c.put(r,copy));}
    return res;})));
});
