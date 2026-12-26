// 圏外対応。保存しておいた画面をすぐ出し、通信できるときは裏で最新版に入れ替える
const P="asobi-",C=P+"v1",F=["./", "daifugo.html", "gin-rummy.html", "icon.png", "illust-logic.html", "index.html", "koikoi.html", "page-one.html", "pyramid-uranai.html", "seven-bridge.html", "sudoku.html", "tarot.html"];
self.addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith(P)&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{const q=e.request;if(q.method!=="GET"||new URL(q.url).origin!==location.origin)return;
  e.respondWith(caches.open(C).then(async c=>{
    const hit=await c.match(q,{ignoreSearch:true});
    const net=fetch(q,{cache:"no-cache"}).then(r=>{if(r.ok)c.put(q,r.clone());return r});
    if(hit){e.waitUntil(net.catch(()=>{}));return hit}
    return net}))});
