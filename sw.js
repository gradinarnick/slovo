// Кэш ограничен путём приложения. Модули и книги хранятся отдельно в IndexedDB.
const base=new URL(self.registration.scope);
const bucket='slovo-beta2-'+base.pathname+'-5';
const assets=['./','index.html','app.js?v=2beta4','ss.js?v=6','config.js','vendor/sql-wasm.js','vendor/sql-wasm.wasm','vendor/jszip.min.js','vendor/pdf.min.mjs','vendor/pdf.worker.min.mjs'];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(bucket);
 await cache.addAll(assets.map(url=>new Request(new URL(url,base),{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const name of await caches.keys())if((name==='slovo-v1'||name.startsWith('slovo-beta2-'+base.pathname+'-'))&&name!==bucket)await caches.delete(name);
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const req=e.request,u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==base.origin||!u.pathname.startsWith(base.pathname)||u.pathname.includes('/modules/'))return;
 e.respondWith((async()=>{
  const cache=await caches.open(bucket);
  const fallback=async()=>await cache.match(req,{ignoreSearch:true})||(req.mode==='navigate'?await cache.match(new URL('./',base)):null);
  if(u.pathname.startsWith(base.pathname+'vendor/')){
   const hit=await cache.match(req);if(hit)return hit;
  }
  try{
   const r=await fetch(req,{cache:'no-cache'});
   if(!r.ok)return (await fallback())||r;
   if(assets.some(a=>new URL(a,base).pathname===u.pathname))await cache.put(req,r.clone()).catch(()=>{});
   return r;
  }catch{return (await fallback())||Response.error()}
 })());
});
