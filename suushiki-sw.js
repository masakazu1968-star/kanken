// はなまる数式ドリル用：アプリ本体を端末に保存し、2回目からは通信なしで開けるようにする
// （漢検アプリの sw.js とは担当するページも保存場所も別）
const C="suushiki-v1",PAGE="suushiki.html";
const put=async(q,r)=>{if(r&&r.ok)await(await caches.open(C)).put(q,r.clone());return r};
self.addEventListener("install",e=>e.waitUntil(fetch(new Request(PAGE,{cache:"reload"})).then(r=>{if(!r.ok)throw 0;return put(PAGE,r)}).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("suushiki-")&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
const font=u=>/^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(u);
self.addEventListener("fetch",e=>{const q=e.request;if(q.method!=="GET")return;
  if(q.mode==="navigate"){ // 保存した版をすぐ開き、裏で新しい版を取っておく（次に開いたとき反映）
    const n=fetch(new Request(PAGE,{cache:"no-cache"})).then(r=>put(PAGE,r));e.waitUntil(n.catch(()=>{}));
    e.respondWith(caches.open(C).then(c=>c.match(PAGE)).then(r=>r||n))}
  else if(font(q.url))e.respondWith(caches.open(C).then(c=>c.match(q.url)).then(r=>r||fetch(q).then(r=>put(q.url,r))))});
// 初回に使った文字の形（フォント）も保存する
self.addEventListener("message",e=>{if(Array.isArray(e.data))e.waitUntil(Promise.all(e.data.filter(font).map(async u=>{const c=await caches.open(C);if(!await c.match(u))await put(u,await fetch(u))})).catch(()=>{}))});
