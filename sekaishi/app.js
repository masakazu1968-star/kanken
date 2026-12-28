{
const KEYS=['uk','eu','is','in','cn','us'],$=id=>document.getElementById(id),app=$('app');
const rows=x=>x.trim().split('\n').map(l=>l.split('|'));
// ---- 教材の展開 ----
const Q={},EV=[];
function yr(s){const m=+s.match(/\d+/)[0],b=s[0]==='前';return /世紀/.test(s)?(b?-(m*100-50):m*100-50):b?-m:m}
for(const k of KEYS)ED[k].ch.forEach((c,i)=>{
  for(const f of 'ercp')c[f]=rows(c[f]);
  c.ids=rows(c.q).map((a,j)=>{const id=`${k}-${i+1}-${j+1}`;Q[id]={id,k,c:i+1,q:a[0],o:a.slice(1,5),x:a[5]};return id});
  c.e.forEach(a=>EV.push({k,y:yr(a[0]),s:a[0],t:a[1]}));
});
const short=k=>ED[k].name.replace('編','');
const RB=new RegExp(Object.keys(YOMI).sort((a,b)=>b.length-a.length).join('|'),'g');
const rb=s=>s.replace(RB,m=>`<ruby>${m}<rt>${YOMI[m]}</rt></ruby>`);
// ---- 記録 a[id]=[直近が正解か,時刻,回数,正解回数] ----
const LS='kanken-sekaishi-v1';let S={a:{},r:0,s:null,last:''};
try{S=Object.assign(S,JSON.parse(localStorage.getItem(LS)||'{}'))}catch(e){}
const keep=()=>{try{localStorage.setItem(LS,JSON.stringify(S))}catch(e){store=false}};
const good=ids=>ids.filter(i=>S.a[i]&&S.a[i][0]).length;
const edIds=k=>ED[k].ch.flatMap(c=>c.ids),all=KEYS.flatMap(edIds);
const wrong=()=>all.filter(i=>S.a[i]&&!S.a[i][0]);
// 保存先はこの端末だけ。1問答えるたびに書き込む。
let store=true,note='';
function mark(id,ok){const o=S.a[id]||[0,0,0,0];S.a[id]=[ok?1:0,Date.now(),o[2]+1,o[3]+(ok?1:0)];keep()}
// ---- ホーム画面への追加と、通信なしで使う準備 ----
const URL_='https://masakazu1968-star.github.io/kanken/sekaishi/',QR='<svg role="img" aria-label="アプリの住所のQRコード" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 39 39" class="qr"><path fill="#fff" d="M0 0h39v39h-39z"/><path class="qrline" stroke="#12383f" d="M3 3.5h7m9 0h1m2 0h3m1 0h1m2 0h7m-33 1h1m5 0h1m2 0h4m2 0h1m2 0h1m1 0h3m3 0h1m5 0h1m-33 1h1m1 0h3m1 0h1m1 0h1m2 0h1m2 0h3m1 0h1m1 0h5m1 0h1m1 0h3m1 0h1m-33 1h1m1 0h3m1 0h1m1 0h2m2 0h1m2 0h1m2 0h2m2 0h3m1 0h1m1 0h3m1 0h1m-33 1h1m1 0h3m1 0h1m1 0h2m1 0h1m1 0h4m1 0h1m2 0h1m1 0h1m2 0h1m1 0h3m1 0h1m-33 1h1m5 0h1m1 0h1m1 0h2m5 0h2m1 0h2m4 0h1m5 0h1m-33 1h7m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h7m-25 1h3m5 0h1m2 0h6m-25 1h1m1 0h5m4 0h4m1 0h2m1 0h1m2 0h1m1 0h1m1 0h5m-31 1h4m3 0h1m1 0h2m1 0h3m1 0h2m1 0h1m2 0h2m2 0h2m1 0h2m1 0h1m-33 1h2m2 0h3m2 0h1m3 0h5m7 0h2m1 0h1m1 0h2m-31 1h2m1 0h2m1 0h1m2 0h1m1 0h2m1 0h1m1 0h2m2 0h2m1 0h1m1 0h1m1 0h3m1 0h1m-33 1h1m5 0h1m1 0h5m1 0h1m1 0h1m2 0h1m2 0h1m2 0h1m1 0h3m1 0h2m-33 1h1m1 0h1m4 0h2m1 0h1m1 0h2m1 0h1m2 0h2m3 0h1m2 0h1m4 0h2m-32 1h13m1 0h2m3 0h1m4 0h2m2 0h3m-29 1h1m3 0h2m2 0h3m1 0h1m2 0h1m2 0h1m1 0h1m1 0h3m1 0h2m-31 1h1m4 0h2m3 0h1m1 0h1m1 0h2m1 0h1m1 0h2m1 0h4m1 0h2m3 0h1m-33 1h3m2 0h1m1 0h1m3 0h1m4 0h1m1 0h2m1 0h3m2 0h2m1 0h2m1 0h1m-33 1h1m1 0h3m1 0h6m1 0h4m1 0h1m2 0h1m4 0h3m1 0h1m-30 1h2m1 0h2m2 0h1m2 0h1m1 0h1m2 0h1m2 0h12m1 0h1m-30 1h1m2 0h1m4 0h1m1 0h3m2 0h1m3 0h1m1 0h2m1 0h3m-30 1h1m1 0h1m4 0h3m1 0h2m2 0h2m2 0h3m1 0h2m1 0h1m2 0h1m2 0h1m-33 1h1m1 0h2m1 0h2m1 0h2m2 0h3m3 0h1m2 0h2m1 0h3m1 0h2m1 0h1m-32 1h1m1 0h1m1 0h1m3 0h1m2 0h1m2 0h1m1 0h1m4 0h3m1 0h1m1 0h2m1 0h1m-31 1h1m1 0h1m1 0h3m1 0h1m2 0h1m2 0h1m2 0h1m1 0h2m2 0h6m2 0h1m-24 1h2m1 0h1m1 0h2m1 0h2m1 0h1m2 0h3m3 0h1m1 0h1m1 0h1m-33 1h7m3 0h1m1 0h1m2 0h1m1 0h1m2 0h2m1 0h2m1 0h1m1 0h1m1 0h2m-32 1h1m5 0h1m1 0h1m1 0h2m1 0h2m1 0h3m2 0h4m3 0h4m-32 1h1m1 0h3m1 0h1m1 0h2m1 0h1m1 0h1m2 0h1m2 0h1m2 0h1m1 0h6m1 0h1m-32 1h1m1 0h3m1 0h1m1 0h1m2 0h1m1 0h3m2 0h8m2 0h2m1 0h2m-33 1h1m1 0h3m1 0h1m1 0h2m3 0h1m1 0h4m1 0h2m2 0h1m1 0h2m1 0h1m-30 1h1m5 0h1m2 0h1m2 0h4m2 0h2m1 0h2m2 0h1m2 0h3m-31 1h7m1 0h2m1 0h1m2 0h2m1 0h2m1 0h1m2 0h3m1 0h1m3 0h1"/></svg>';
const solo=navigator.standalone===true||matchMedia('(display-mode:standalone)').matches;
let ready=0;
const offText=()=>ready>0?'準備は完了しています。機内モードでも使えます。':ready<0?'準備ができていません。通信できる場所で開き直してください。':'準備をしています。少しお待ちください。';
if('serviceWorker' in navigator&&location.protocol.startsWith('http')){
  const done=n=>{ready=n;const o=$('off');if(o)o.textContent=offText()};
  navigator.serviceWorker.register('sw.js').then(r=>{const w=r.active||r.waiting||r.installing;if(!w)return;const c=()=>{if(w.state==='activated')done(1);else if(w.state==='redundant')done(-1)};w.addEventListener('statechange',c);c()}).catch(()=>done(-1));
}else ready=-1;
if(solo&&navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
const setup=()=>solo?'':`<section class="set"><h2>はじめに：ホーム画面に追加</h2><ol><li>Safariの共有ボタン（□に↑）を押す</li><li>「ホーム画面に追加」を選ぶ</li><li>通信できる場所で、アイコンから一度開く</li></ol><p>記録はアイコン側に残ります。学習はアイコンから始めてください。</p></section>`;
// ---- 記録のひかえ：編ごとに 1=正解 0=間違い -=まだ ----
const pack=()=>'SEKAISHI1:'+KEYS.map(k=>edIds(k).map(i=>S.a[i]?S.a[i][0]:'-').join('')).join('.');
function unpack(t){const m=t.replace(/\s/g,'').match(/SEKAISHI1:([01.-]+)/);if(!m)return -1;const p=m[1].split('.');if(p.length!==KEYS.length)return -1;let n=0;
  KEYS.forEach((k,j)=>edIds(k).forEach((i,x)=>{const c=p[j][x];if((c==='0'||c==='1')&&(!S.a[i]||(c==='1'&&!S.a[i][0]))){const o=S.a[i]||[0,0,0,0];S.a[i]=[+c,Date.now(),o[2]+1,o[3]+ +c];n++}}));keep();return n}
// ---- 部品 ----
const bar=(n,t)=>`<div class="bar" role="img" aria-label="${t}問中${n}問正解"><i style="width:${n/t*100}%"></i></div>`;
let sheet=false;
const li=(k,b,d,hk,hb)=>`<div class="li"><div class="k${hk?' h':''}">${rb(k)}</div><div><b class="${hb?'h':''}">${rb(b)}</b><span>${rb(d)}</span></div></div>`;
const LIST={
 nen:['年表',c=>c.e.map(a=>li(a[0],a[1],a[2],1,0)).join('')],
 seiken:['政権',c=>c.r.map(a=>li(a[0],a[1],a[2],0,1)).join('')],
 bunka:['文化',c=>`<div class="two">${c.c.map(a=>`<div class="li"><div><b class="h">${rb(a[0])}</b><span>${rb(a[1])}</span></div></div>`).join('')}</div>`],
 jinbutsu:['人物',c=>`<div class="two">${c.p.map(a=>`<div class="li"><div><b class="h">${rb(a[0])}</b><span>${a[1]}　${rb(a[2])}</span><span style="color:inherit">${rb(a[3])}</span></div></div>`).join('')}</div>`]};
const HINT={nen:'年号',seiken:'政権名',bunka:'作品や用語',jinbutsu:'人物名'};
const shBtn=()=>`<button class="btn" data-a="sheet" aria-pressed="${sheet}">${sheet?'赤シートを外す':'赤シートで隠す'}</button>`;
// ---- 画面 ----
const PT=[[-1500,0],[-500,9],[0,18],[500,29],[1000,42],[1500,60],[1800,77],[1900,88],[2026,100]];
const px=y=>{for(let i=1;i<PT.length;i++)if(y<=PT[i][0]){const[a,b]=PT[i-1],[c,d]=PT[i];return b+(y-a)/(c-a)*(d-b)}return 100};
function next(){const o=ED[S.last]?[S.last,...KEYS.filter(k=>k!==S.last)]:KEYS;for(const k of o)for(let i=0;i<ED[k].ch.length;i++)if(good(ED[k].ch[i].ids)<10)return[k,i+1];return null}
function home(){const g=good(all),n=next(),left=KEYS.reduce((s,k)=>s+ED[k].ch.filter(c=>good(c.ids)<10).length,0);
return setup()+`<section class="hero"><div class="band" style="padding-bottom:0"><div class="in"><h1>世界史年表と380問</h1><p style="margin:12px 0 16px">古代から現代までを六つの編で学びます。帯を押すと、その時代の章が開きます。</p><div class="row">${S.s?'<a class="btn main" href="#quiz">途中の問題を続ける</a>':''}${n?`<a class="btn ${S.s?'':'main'}" href="#${n[0]}-${n[1]}">${g?'次は':'はじめる：'}${ED[n[0]].name} 第${n[1]}章</a>`:'<b>全章クリア。おみごとです。</b>'}</div></div></div>
<div class="strips scroll" tabindex="0" aria-label="六地域の対照年表"><div><div class="ax">${[-1000,-500,0,500,1000,1500,1600,1700,1800,1900,2000].map(y=>`<i style="left:calc(74px + (100% - 74px)*${px(y)/100})">${y<0?'前'+-y:y||'紀元'}</i>`).join('')}</div>${KEYS.map(k=>`<div class="st c-${k}"><b>${short(k)}</b>${STRIP[k].map(b=>`<a href="#${k}-${b[3]}" title="${b[2]}" style="left:${px(b[0])}%;width:${px(b[1])-px(b[0])}%">${b[2]}</a>`).join('')}</div>`).join('')}</div></div></section>
<section class="eds">${KEYS.map(k=>{const t=edIds(k),n=good(t);return`<a class="c-${k}" href="#${k}"><h2>${ED[k].name}</h2><p>${ED[k].lead}</p>${bar(n,t.length)}<span>${t.length}問中 ${n}問を正解</span></a>`}).join('')}</section>
<section class="band"><div class="in"><h2>力だめし</h2><p style="margin-top:6px">${left?`残り${left}章です。1日4章なら${Math.ceil(left/4)}日で一周できます。`:'一周しました。全編ミックスで仕上げましょう。'}</p><div class="row"><button class="btn main" data-a="quiz" data-m="mix" data-n="20">全編ミックス20問</button><button class="btn" data-a="order">年代の並べ替え10回</button><a class="btn" href="#sync">同じころの世界を見る</a></div></div></section>`}
function edition(k,sub){const E=ED[k],ids=edIds(k),n=good(ids);S.last=k;keep();
const tabs=[['','章で学ぶ'],['nen','年表'],['seiken','政権'],['bunka','文化'],['jinbutsu','人物'],['mondai','問題']];const ch=+sub;
let h=`<div class="c-${k}"><header class="ehead band"><div class="in"><h1>${E.name}</h1><p>${E.lead}</p>${bar(n,ids.length)}</div></header><nav class="tabs" aria-label="${E.name}の内容">${tabs.map(t=>`<a href="#${k}${t[0]?'-'+t[0]:''}" ${(ch?'':sub||'')===t[0]?'aria-current="page"':''}>${t[1]}</a>`).join('')}</nav><div class="band"><div class="in">`;
if(ch){const c=E.ch[ch-1];h+=`<h2>第${ch}章　${rb(c.t)}</h2><p style="color:var(--sub)">${c.y}</p>${c.s.split('\n').map(p=>`<p>${rb(p)}</p>`).join('')}<div class="now"><b>いまにつながる話</b>${rb(c.n)}</div><div class="row" style="margin-top:22px">${shBtn()}<span style="color:var(--sub);font-size:15px">隠した部分は、押すと見えます。</span></div><div class="${sheet?'sheet':''}">${Object.values(LIST).map(l=>`<section class="sec"><h3>${l[0]}</h3>${l[1](c)}</section>`).join('')}</div>
<div class="row" style="margin-top:34px"><button class="btn main" data-a="quiz" data-m="ch" data-k="${k}" data-c="${ch}">この章の10問を解く</button>${ch<E.ch.length?`<a class="btn" href="#${k}-${ch+1}">次の章：${E.ch[ch].t}</a>`:`<a class="btn" href="#${k}-mondai">${E.name}の総仕上げへ</a>`}</div>`}
else if(LIST[sub]){h+=`<div class="row"><h2>${E.name}の${LIST[sub][0]}</h2>${shBtn()}</div><p style="color:var(--sub);margin-top:8px">赤シートで${HINT[sub]}を隠せます。押すと1つずつ見えます。</p><div class="${sheet?'sheet':''}">${E.ch.map((c,i)=>`<p class="lab">第${i+1}章　${c.t}</p>${LIST[sub][1](c)}`).join('')}</div>`}
else if(sub==='mondai'){const w=wrong().filter(i=>Q[i].k===k).length;h+=`<h2>${E.name}の問題</h2><p style="margin-top:6px">四択${ids.length}問です。まだ正解していない問題から優先して出します。</p><div class="row"><button class="btn main" data-a="quiz" data-m="ed" data-k="${k}" data-n="10">10問</button><button class="btn" data-a="quiz" data-m="ed" data-k="${k}" data-n="20">20問</button><button class="btn" data-a="quiz" data-m="ed" data-k="${k}" data-n="999">全${ids.length}問</button>${w?`<button class="btn" data-a="quiz" data-m="wrong" data-k="${k}">間違えた${w}問</button>`:''}<button class="btn" data-a="order" data-k="${k}">年代の並べ替え10回</button></div><p class="lab">章ごとの10問</p>${chList(k,1)}`}
else h+=chList(k);
return h+'</div></div></div>'}
const chList=(k,q)=>`<ul class="chs">${ED[k].ch.map((c,i)=>{const n=good(c.ids);return`<li><a href="#${k}-${i+1}" ${q?`data-a="quiz" data-m="ch" data-k="${k}" data-c="${i+1}"`:''}><div><h3>第${i+1}章　${c.t}</h3><small>${c.y}</small></div><div class="n">${n===10?'<b>クリア</b>':`<b>${n}</b> / 10問`}</div></a></li>`}).join('')}</ul>`;
const sync=()=>`<div class="band"><div class="in"><h1>同じころの世界</h1><p style="margin-top:10px">横に読むと、離れた国の出来事がつながります。日本も並べました。</p><div class="scroll" tabindex="0"><table class="sy"><thead><tr><th class="name">時期</th><th>日本</th>${KEYS.map(k=>`<th class="c-${k}">${short(k)}</th>`).join('')}</tr></thead><tbody>${rows(SYNC).map(r=>`<tr>${r.map((x,i)=>`<td class="${i?'':'name'}">${rb(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div></div>`;
let ask=false;
function review(){const w=wrong(),tr=all.reduce((s,i)=>s+(S.a[i]?S.a[i][2]:0),0),g=good(all);
return `<div class="band"><div class="in"><h1>復習と記録</h1><p style="margin-top:10px">${tr?`これまでに${tr}回答え、380問中${g}問を正解しています。`:'まだ記録がありません。問題を解くと、ここに結果がたまります。'}</p><div class="row">${w.length?`<button class="btn main" data-a="quiz" data-m="wrong">間違えた${w.length}問を復習</button>`:tr?'<b>間違えたままの問題はありません。</b>':'<a class="btn main" href="#home">ホームへ</a>'}</div>
<section class="sec"><h2>編ごとの進み具合</h2>${KEYS.map(k=>{const t=edIds(k),n=good(t);return`<a href="#${k}" class="rec c-${k}" style="text-decoration:none"><b>${short(k)}</b>${bar(n,t.length)}<span>${n} / ${t.length}</span></a>`}).join('')}</section>
${w.length?`<section class="sec"><h2>見直したい問題</h2>${w.slice(0,40).map(i=>`<div class="li"><div class="k">${short(Q[i].k)} 第${Q[i].c}章</div><div>${rb(Q[i].q)}<b style="display:block">${rb(Q[i].o[0])}</b></div></div>`).join('')}${w.length>40?`<p style="margin-top:12px">ほかに${w.length-40}問あります。</p>`:''}</section>`:''}
<section class="sec"><h2>記録の保存</h2><p>${!store?'この開き方では記録を保存できません。Safariのプライベートブラウズを使っていないか確かめてください。':solo?'1問答えるたびに、このアイコンのアプリに保存しています。閉じても消えません。':'いまはブラウザに保存しています。ホーム画面のアイコンの記録とは別になります。'}<br>通信なしで使う準備：<span id="off">${offText()}</span></p>
<p>ホーム画面からアイコンを削除すると、記録も消えます。機種変更や万一のときのために、ひかえを取れます。</p><div class="row"><button class="btn" data-a="copy">記録のひかえをコピー</button></div><textarea id="back" aria-label="記録のひかえ" placeholder="ひかえをここに貼り付けて「読み込む」を押す"></textarea><div class="row"><button class="btn" data-a="load">読み込む</button><b role="status" id="note">${note}</b></div></section>
<section class="sec"><h2>家族に渡す</h2><p>iPhoneのカメラでこのQRコードを読むと、同じアプリが開きます。記録は使う人のiPhoneごとに別々です。</p>${QR}<p style="overflow-wrap:anywhere">${URL_}</p></section>
<section class="sec">${ask?'<div class="row"><b>すべての記録を消します。元に戻せません。</b><button class="btn main" data-a="wipe">消す</button><button class="btn" data-a="noask">やめる</button></div>':'<button class="btn" data-a="ask">記録を最初に戻す</button>'}</section></div></div>`}
// ---- 問題 ----
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=(ids,n)=>{const r=i=>!S.a[i]?1:S.a[i][0]?2:0;return shuf(shuf(ids).sort((a,b)=>r(a)-r(b)).slice(0,n))};
function start(d){let ids,t;const k=d.k;
 if(d.m==='ch'){ids=shuf(ED[k].ch[d.c-1].ids);t=`${ED[k].name} 第${d.c}章`}
 else if(d.m==='wrong'){ids=shuf(wrong().filter(i=>!k||Q[i].k===k)).slice(0,30);t='間違えた問題の復習'}
 else if(d.m==='again'){ids=shuf(S.s.bad);t='もう一度'}
 else{ids=pick(k?edIds(k):all,+d.n||20);t=k?ED[k].name:'全編ミックス'}
 if(!ids.length)return;
 S.s={t,k:k||'',c:d.c||'',i:0,ok:0,bad:[],it:ids.map(id=>({id,o:shuf([0,1,2,3])})),ans:null};go()}
function order(k){const pool=k?EV.filter(e=>e.k===k):EV,it=[];
 for(let n=0,g=0;n<10&&g<900;g++){const a=[];for(const e of shuf(pool)){if(a.every(x=>Math.abs(x.y-e.y)>=(k?12:30)&&x.t!==e.t))a.push(e);if(a.length===4)break}if(a.length===4){it.push({ev:shuf(a)});n++}}
 S.s={t:(k?ED[k].name+'の':'')+'年代の並べ替え',k:k||'',i:0,ok:0,bad:[],it,ans:null,tap:[]};go()}
function go(){keep();if(location.hash==='#quiz')draw();else location.hash='quiz'}
const PR=['そのとおり！','正解です！','お見事！','ばっちりです！','さすがです！'];
function quiz(){const s=S.s;if(!s)return '<div class="band"><div class="q"><h1>問題を選びましょう</h1><p style="margin-top:12px"><a class="btn main" href="#home">ホームへ</a></p></div></div>';
 const N=s.it.length;
 if(s.i>=N){const r=s.ok/N;const msg=r===1?'満点です。すばらしい！ この時代はもう自分のものです。':r>=.8?'合格です！ しっかり身についています。':r>=.5?'半分を超えました。間違えたところだけ見直せば、すぐ伸びます。':'ここからが伸びどころです。解説を読んでもう一度挑戦しましょう。';
  return `<div class="band c-${s.k||'mix'}"><div class="q"><p style="margin:0">${s.t}</p><h1>${N}問中</h1><div class="score">${s.ok}問正解</div><p>${msg}</p><div class="row">${s.bad.length?`<button class="btn main" data-a="quiz" data-m="again" data-k="${s.k}">間違えた${s.bad.length}問をもう一度</button>`:''}${s.c&&ED[s.k].ch[s.c]?`<a class="btn" href="#${s.k}-${+s.c+1}">次の章へ</a>`:''}<a class="btn" href="#${s.k||'home'}">${s.k?ED[s.k].name:'ホーム'}へ戻る</a></div>${s.bad.length?`<section class="sec"><h2 style="font-size:22px">見直し</h2>${s.bad.map(i=>`<div class="li"><div class="k">${short(Q[i].k)} 第${Q[i].c}章</div><div>${rb(Q[i].q)}<b style="display:block">${rb(Q[i].o[0])}</b><span>${rb(Q[i].x)}</span></div></div>`).join('')}</section>`:''}</div></div>`}
 const it=s.it[s.i],k=it.id?Q[it.id].k:s.k||'mix';
 const top=`<div class="top"><span>${s.t}　${s.i+1} / ${N}問目</span><button data-a="quit">やめる</button></div><div class="bar" style="color:var(--c)"><i style="width:${s.i/N*100}%"></i></div>`;
 let b;const nx=`<button class="btn main" data-a="next" id="nx">${s.i+1<N?'次の問題へ':'結果を見る'}</button>`;
 if(it.ev){const a=s.ans,srt=it.ev.map((e,i)=>i).sort((x,y)=>it.ev[x].y-it.ev[y].y);
  b=`<h2>古い順に押してください</h2><div class="op">${it.ev.map((e,i)=>{const p=s.tap.indexOf(i);return`<button data-a="tap" data-i="${i}" ${a?'disabled':''} class="${a?(srt[p]===i?'ok':'ng'):''}"><i>${p<0?'':p+1}</i><span>${rb(e.t)}${a?`<br><b>${e.s}${/世紀/.test(e.s)?'':'年'}</b>　正しくは${srt.indexOf(i)+1}番目`:''}${s.k?'':`　<small style="color:var(--sub)">${short(e.k)}</small>`}</span></button>`}).join('')}</div>${a?`<div class="fb" role="status"><b>${a.ok?PR[s.i%5]:'おしい！ 年代を確かめましょう'}</b><p></p>${nx}</div>`:s.tap.length?'<div style="margin-top:14px"><button class="btn" data-a="untap">選び直す</button></div>':''}`}
 else{const q=Q[it.id],a=s.ans;b=`<h2>${rb(q.q)}</h2><div class="op">${it.o.map((o,i)=>`<button data-a="ans" data-i="${i}" ${a?'disabled':''} class="${a?(o===0?'ok':a.i===i?'ng':''):''}"><i>${a&&o===0?'○':a&&a.i===i?'×':i+1}</i><span>${rb(q.o[o])}</span></button>`).join('')}</div>${a?`<div class="fb" role="status"><b>${a.ok?PR[(s.i+s.ok)%5]:a.i<0?'ここで覚えましょう':'おしい！'}</b><p>${a.ok?'':`正解は「${rb(q.o[0])}」です。`}${rb(q.x)}</p><div class="row">${nx}<a class="btn" href="#${q.k}-${q.c}">この章の解説</a></div></div>`:'<div style="margin-top:14px"><button class="btn" data-a="ans" data-i="-1">わからない</button></div>'}`}
 return `<div class="band c-${k}"><div class="q">${top}${b}</div></div>`}
// ---- 操作 ----
const act={
 sheet(){sheet=!sheet;draw(true)},quiz(d){start(d)},order(d){order(d.k)},
 ans(d){const s=S.s;if(s.ans)return;const it=s.it[s.i],i=+d.i,ok=i>=0&&it.o[i]===0;s.ans={i,ok};if(ok)s.ok++;else s.bad.push(it.id);mark(it.id,ok);draw(true);seeNext()},
 tap(d){const s=S.s,i=+d.i;if(s.ans||s.tap.includes(i))return;s.tap.push(i);if(s.tap.length===4){const e=s.it[s.i].ev,y=s.tap.map(x=>e[x].y),ok=y.every((v,j)=>!j||y[j-1]<v);s.ans={ok};if(ok)s.ok++}keep();draw(true);if(s.ans)seeNext()},
 untap(){S.s.tap=[];draw(true)},
 next(){const s=S.s;s.i++;s.ans=null;if(s.tap)s.tap=[];keep();draw()},
 quit(){const k=S.s.k;S.s=null;keep();location.hash=k||'home'},
 ask(){ask=true;draw(true)},noask(){ask=false;draw(true)},
 wipe(){ask=false;S.a={};S.r=Date.now();S.s=null;keep();draw()},
 copy(){const t=pack(),b=$('back');b.value=t;const no=()=>{b.select();$('note').textContent='上の文字を長押ししてコピーしてください。'};if(navigator.clipboard)navigator.clipboard.writeText(t).then(()=>{$('note').textContent='コピーしました。メモなどに貼り付けて残してください。'},no);else no()},
 load(){const n=unpack($('back').value);note=n<0?'ひかえの文字を確かめてください。':n?n+'問の記録を読み込みました。':'新しく読み込む記録はありませんでした。';draw(true);note=''}};
const seeNext=()=>{const n=$('nx');if(n){n.focus({preventScroll:true});n.scrollIntoView({block:'nearest'})}};
document.addEventListener('click',e=>{const h=e.target.closest('.sheet .h');if(h){h.classList.toggle('o');return}const b=e.target.closest('[data-a]');if(b){e.preventDefault();act[b.dataset.a](b.dataset)}});
document.addEventListener('keydown',e=>{if(location.hash!=='#quiz'||!S.s||S.s.ans||e.metaKey||e.ctrlKey||e.altKey)return;if(/^[1-4]$/.test(e.key)&&S.s.i<S.s.it.length)act[S.s.it[S.s.i].ev?'tap':'ans']({i:e.key-1})});
function draw(stay){const h=location.hash.slice(1)||'home',[a,b]=h.split('-');
 if(a==='quiz'&&S.s&&S.s.i<S.s.it.length&&S.s.it.some(x=>x.id&&!Q[x.id]))S.s=null;
 app.innerHTML=a==='quiz'?quiz():a==='sync'?sync():a==='review'?review():ED[a]&&(!+b||ED[a].ch[b-1])?edition(a,b):home();
 if(a==='quiz'&&S.s&&S.s.i>=S.s.it.length){const s=S.s;S.s=null;keep();S.s=s}
 const cur=ED[a]||a==='sync'||a==='review'?a:a==='quiz'?'':'home';
 document.querySelectorAll('#nav a').forEach(x=>{const on=x.hash==='#'+cur;on?x.setAttribute('aria-current','page'):x.removeAttribute('aria-current');if(on&&!stay){const n=$('nav');n.scrollLeft=x.offsetLeft-n.clientWidth/2+x.offsetWidth/2}});
 if(!stay)scrollTo(0,0)}
addEventListener('hashchange',()=>{ask=false;if(location.hash!=='#quiz'&&S.s&&S.s.i>=S.s.it.length)S.s=null;draw()});
draw();
}
