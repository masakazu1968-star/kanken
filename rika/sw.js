// 理科室ドリル：最初に全ファイルを端末へ保存し、以後は保存した版だけで動かす（通信しない）。
// 中身を更新したら C の番号を上げること。漢検（kanken-）・数式ドリル（suushiki-）の保存分には触れない。
const C="rika-v1",F=["./","data.js","font.woff2","manifest.webmanifest","icon.png","icon-180.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("rika-")&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{const q=e.request;if(q.method!=="GET")return;
  e.respondWith(caches.open(C).then(c=>c.match(q.mode==="navigate"?"./":q,{ignoreSearch:true})).then(r=>r||fetch(q)))});
