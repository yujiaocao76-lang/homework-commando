/* 铁钻特攻队 离线缓存。修改游戏文件后，把 CACHE 的版本号加 1 */
/* 这里只缓存游戏文件。孩子的星星和记录存在浏览器的 localStorage 里，更新不会动到它们 */
const CACHE='tiezuan-v7';
const FILES=['./','./index.html','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('tiezuan-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET'||new URL(req.url).origin!==self.location.origin)return;
  // 先用缓存秒开，同时在后台联网更新缓存，下次打开就是新版本
  const net=fetch(req.url,{cache:'no-cache'}).then(async r=>{if(r&&r.ok){const copy=r.clone();const c=await caches.open(CACHE);await c.put(req.url,copy);}return r;}).catch(()=>null);
  e.waitUntil(net.then(()=>{}));
  e.respondWith(
    caches.match(req,{ignoreSearch:true})
      .then(hit=>hit||(req.mode==='navigate'?caches.match('./index.html'):undefined))
      .then(hit=>hit||net.then(r=>r||new Response('现在没有网络，这个文件还没缓存。',{status:503,headers:{'Content-Type':'text/plain;charset=utf-8'}})))
  );
});
