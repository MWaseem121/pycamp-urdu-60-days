const APP="pycamp-1c54e3163a", LIB="pycamp-lib-1";
const FILES=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(APP).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith("pycamp-")&&n!==APP&&n!==LIB).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
  const r=e.request, u=new URL(r.url);
  if(r.method!=="GET" || u.pathname.endsWith(".mp4") || u.pathname.endsWith("config.js")) return;
  const lib=u.href.startsWith("https://cdn.jsdelivr.net/pyodide/");
  if(!lib && u.origin!==location.origin) return;
  const keep=(res,name)=>{ if(res.ok||(lib&&res.type==="opaque")){const copy=res.clone(); caches.open(name).then(c=>c.put(r,copy));} return res; };
  if(lib){ e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>keep(res,LIB)))); return; }
  // ایپ کی اپنی فائلیں: انٹرنیٹ سے تازہ، نہ ملے یا دیر لگے تو محفوظ نقل
  const net=fetch(r,{cache:"no-cache"}).then(res=>keep(res,APP));
  const saved=()=>caches.match(r,{ignoreSearch:true});
  e.respondWith(Promise.race([net,new Promise((_,no)=>setTimeout(no,4000))]).catch(()=>saved().then(hit=>hit||net)));
  e.waitUntil(net.catch(()=>{}));
});
