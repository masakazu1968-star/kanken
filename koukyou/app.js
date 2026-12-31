{
const $=(s,r=document)=>r.querySelector(s),app=$('#app');
const KEY='otona-koukyou-v1',PASS=6;
const ALL=UNITS.flatMap(u=>u.qs.map((q,i)=>({id:u.id+'-'+i,u,q:q[0],a:q[1],w:q[2],ex:q[3],news:q[4]})));
const QM=new Map(ALL.map(q=>[q.id,q]));
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=a=>a[Math.random()*a.length|0];
const day=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');

// ---- 保存 ---- q[id]=[正解数,誤答数,最後の結果,時刻] u[id]=最高点 d[日付]=解いた数 r=リセット時刻
const blank=()=>({r:0,q:{},u:{},d:{},c:0});
let S=blank(),cur=null,store=true;
try{S={...S,...JSON.parse(localStorage.getItem(KEY)||'{}')};cur=JSON.parse(localStorage.getItem(KEY+'-cur')||'null')}catch(e){}
if(cur&&!(cur.ids?.length&&cur.ids.every(i=>QM.has(i))&&cur.i<cur.ids.length))cur=null;
const local=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));cur?localStorage.setItem(KEY+'-cur',JSON.stringify(cur)):localStorage.removeItem(KEY+'-cur')}catch(e){store=false}};
const save=local;

// ---- ホーム画面への追加と、通信なしで使う準備 ----
const URL_='https://masakazu1968-star.github.io/kanken/koukyou/';
const solo=navigator.standalone===true||matchMedia('(display-mode:standalone)').matches;
let ready=0;
const offText=()=>ready>0?'準備は完了しています。機内モードでも使えます。（第2版）':ready<0?'準備ができていません。通信できる場所で開き直してください。':'準備をしています。このまま少しお待ちください…';
const setup=()=>!solo?`<section class="set"><div class="in"><h2>はじめに：ホーム画面に追加</h2><ol><li>Safariの共有ボタン（□に↑）を押す</li><li>「ホーム画面に追加」を選ぶ</li><li>通信できる場所で、アイコンから一度開く</li></ol><p>あとは通信なしで使えます。記録はアイコン側と別になるので、学習はアイコンから始めてください。</p></div></section>`
  :ready>0?'':`<section class="set" id="prep"><div class="in"><p>通信なしで使う準備：<span id="off">${offText()}</span></p></div></section>`;
function setReady(n){ready=n;const o=$('#off');if(o)o.textContent=offText();
  if(n>0&&$('#prep')){try{if(!localStorage.getItem(KEY+'-ok')){localStorage.setItem(KEY+'-ok','1');setTimeout(()=>$('#prep')?.remove(),4000)}else $('#prep').remove()}catch(e){}}}
if('serviceWorker' in navigator&&location.protocol.startsWith('http')){
  navigator.serviceWorker.register('sw.js').catch(()=>{if(!ready)setReady(-1)});
  navigator.serviceWorker.ready.then(()=>setReady(1));
}else ready=-1;
if(solo&&navigator.storage?.persist)navigator.storage.persist().catch(()=>{});

// ---- 集計 ----
const okd=id=>S.q[id]?.[2]===1,mastered=()=>ALL.filter(q=>okd(q.id)).length;
// マスの進み：そのテーマで一度でも正解した問題の数（今日の5問・復習・ニュース問題の正解も数える）
const prog=u=>Math.max(S.u[u.id]||0,u.qs.filter((_,i)=>S.q[u.id+'-'+i]?.[0]>0).length);
const cleared=u=>prog(u)>=PASS;
const today=q=>!!S.q[q.id]&&day(new Date(S.q[q.id][3]))===day();
const wrongs=()=>ALL.filter(q=>S.q[q.id]&&!okd(q.id));
const rank=n=>RANKS.filter(r=>n>=r[0]).pop();
function streak(){let n=0;const d=new Date();if(!S.d[day(d)])d.setDate(d.getDate()-1);while(S.d[day(d)]){n++;d.setDate(d.getDate()-1)}return n}

// ---- 絵 ----
const B='#1b55c4',R='#d62f22',Y='#ffcf3a',K='#15203a';
const f=(d,c)=>`<path d="${d}" fill="${c}"/>`,svg=s=>`<svg viewBox="0 0 48 48" aria-hidden="true">${s}</svg>`;
const ICON={
 hiroba:svg(f('M22 26h4v18h-4z',K)+`<circle cx="24" cy="17" r="13" fill="${B}"/><circle cx="19" cy="13" r="4" fill="#6f9bee"/>`+f('M6 42h36v3H6z',R)),
 genri:svg(f('M22 8h4v32h-4zM12 40h24v4H12z',K)+f('M8 12h32v3H8z',R)+f('M3 27l8-13 8 13a8 6 0 01-16 0zM29 27l8-13 8 13a8 6 0 01-16 0z',Y)),
 kenpo:svg(f('M8 7h26a5 5 0 015 5v31H13a5 5 0 01-5-5z',R)+f('M13 36h26v5H13a2.5 2.5 0 010-5z','#fff')+f('M15 13h17v3H15zM15 20h12v3H15z',Y)),
 kokkai:svg(f('M3 26h42v15H3z','#8fb0ee')+f('M17 18h14v23H17z',B)+f('M19 11h10v7H19zM24 3l5 8H19z',R)+f('M7 30h3v8H7zM12 30h3v8h-3zM33 30h3v8h-3zM38 30h3v8h-3zM22 28h4v13h-4z','#fff')+f('M1 41h46v4H1z',K)),
 saiban:svg(`<g transform="rotate(-35 22 20)">`+f('M10 12h24v14H10z',R)+f('M7 10h5v18H7zM32 10h5v18h-5z',Y)+f('M20 26h4v20h-4z',K)+`</g>`+f('M6 40h22v5H6z',B)),
 senkyo:svg(f('M16 4h16v20H16z',Y)+f('M20 9h8v2h-8zM20 14h8v2h-8z',K)+f('M5 20h38v24H5z',B)+f('M12 24h24v4H12z',K)),
 ichiba:svg(f('M6 20h36v23H6z','#8fb0ee')+f('M4 8h40l2 12H2z',R)+f('M12 8h7l-1 12h-8zM27 8h7l3 12h-9z','#fff')+f('M11 27h11v16H11z',K)+f('M26 27h12v8H26z',Y)),
 keiki:svg(f('M6 30h8v13H6zM18 23h8v20h-8zM30 27h8v16h-8z','#8fb0ee')+`<path d="M5 24l14-11 10 7L42 6" fill="none" stroke="${R}" stroke-width="5" stroke-linejoin="round"/>`+f('M34 3h11v11z',R)),
 nichigin:svg(f('M24 4l21 13H3z',B)+f('M8 19h5v17H8zM18 19h4v17h-4zM26 19h4v17h-4zM35 19h5v17h-5z','#8fb0ee')+f('M3 37h42v6H3z',K)+`<circle cx="24" cy="12" r="4" fill="${Y}"/>`),
 zaisei:svg(f('M17 6h14l-4 8h-6z',R)+f('M21 14h6c10 7 14 14 14 21 0 7-6 9-17 9S7 42 7 35c0-7 4-14 14-21z',Y)+`<path d="M18 22l6 8 6-8M24 30v9M18 31h12M18 35h12" fill="none" stroke="${K}" stroke-width="2.6"/>`),
 roudou:svg(f('M16 9h16v8h-4v-4h-8v4h-4z',K)+f('M4 16h40v27H4z',B)+f('M4 26h40v4H4z','#8fb0ee')+f('M20 24h8v8h-8z',Y)),
 kokuren:svg(`<circle cx="24" cy="24" r="19" fill="#8fb0ee"/>`+f('M12 13c6-5 12-4 12 0s-6 4-5 9-6 7-9 2zM28 22c6-4 12-2 12 2s-4 12-9 13-7-11-3-15z',B)+`<circle cx="24" cy="24" r="19" fill="none" stroke="${R}" stroke-width="3"/>`),
 boueki:svg(f('M9 14h9v12H9zM19 14h9v12h-9z',R)+f('M29 8h9v18h-9z',Y)+f('M3 26h42l-6 13H9z',B)+`<path d="M2 43q5.500-5 11 0t11 0 11 0 11 0" fill="none" stroke="#6f9bee" stroke-width="3.500"/>`),
 news:svg(`<circle cx="24" cy="30" r="13" fill="${R}"/><path d="M24 4v8M7 12l5 6M41 12l-5 6M2 28h6M40 28h6" stroke="${Y}" stroke-width="4"/>`+f('M0 32h48v16H0z',B)+f('M8 37h32v3H8zM14 43h20v2H14z','#fff'))
};
// だるま：目標を立てると片目、全マス制覇でもう片目が入る
const daruma=(m='')=>{const goal=UNITS.every(cleared);return `<svg viewBox="0 0 72 80" class="${m}" aria-hidden="true"><path d="M36 3C58 3 69 22 69 45c0 20-12 32-33 32S3 65 3 45C3 22 14 3 36 3z" fill="#d62f22"/><path d="M55 10c14 12 18 44 2 60 8-3 12-13 12-25 0-15-5-28-14-35z" fill="#a81f16"/><path d="M14 33c0-13 10-16 22-11 12-5 22-2 22 11s-9 21-22 21-22-8-22-21z" fill="#fff1d8"/><path d="M17 27q8-9 16-1M55 27q-8-9-16-1" stroke="#15203a" stroke-width="4.500" fill="none" stroke-linecap="round"/><circle cx="26" cy="36" r="6.500" fill="#fff" stroke="#15203a" stroke-width="1.500"/><circle cx="46" cy="36" r="6.500" fill="#fff" stroke="#15203a" stroke-width="1.500"/><circle cx="26" cy="36" r="4" fill="#15203a"/>${goal?'<circle cx="46" cy="36" r="4" fill="#15203a"/>':''}<path d="${m==='sad'?'M31 48q5-3 10 0':'M29 45q7 7 14 0'}" stroke="#15203a" stroke-width="2.500" fill="none" stroke-linecap="round"/><path d="M24 62q12 8 24 0M36 59v14" stroke="#ffcf3a" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`};
const SKY=`<svg viewBox="0 0 400 118" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><circle cx="200" cy="50" r="38" fill="#ff5a48"/><path d="M40 118Q150 92 178 40q22-10 44 0 28 52 138 78z" fill="#0d2f78"/><path d="M178 40q22-10 44 0 9 17 21 31l-14-6-9 10-12-11-10 12-11-12-12 9-13-3q9-14 16-30z" fill="#fff"/><path d="M0 60h70a9 9 0 000-14H44a10 10 0 00-20-4H0zM400 78h-84a9 9 0 010-14h30a11 11 0 0122-3h32z" fill="#fff" opacity=".9"/></svg>`;

function confetti(n){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const c=document.createElement('div');c.className='confetti';
  c.innerHTML=Array.from({length:n},()=>`<i style="left:${Math.random()*100}%;background:${pick([R,Y,B,'#fff','#ff8fa3'])};animation-delay:${Math.random()*.7}s;--dx:${Math.random()*120-60}px"></i>`).join('');
  document.body.append(c);setTimeout(()=>c.remove(),3400)}

// ---- 画面 ----
let view='home';
function show(v,keep){view=v;const y=scrollY;
  for(const n of ['home','review','words','log'])$('#n-'+n).toggleAttribute('aria-current',false),n===v&&$('#n-'+n).setAttribute('aria-current','page');
  V[v]();if(keep)scrollTo(0,y);else{scrollTo(0,0);app.focus({preventScroll:true})}}
const pos=i=>{const r=i/4|0,c=r%2?3-i%4:i%4;return [3-r,c]}; // 下から上へ折り返す
const V={
home(){
  const n=mastered(),rk=rank(n),nx=RANKS.find(r=>r[0]>n),now=UNITS.findIndex(u=>!cleared(u)),all=now<0,u=UNITS[all?0:now],st=streak(),t=S.d[day()]||0;
  const pts=Array.from({length:15},(_,i)=>{const [r,c]=pos(i);return [c*100+50,r*98+35]});
  const road='M'+pts.map(p=>p.join(' ')).join('L');
  app.innerHTML=`${setup()}<section class="board" aria-label="すごろく盤"><div class="sky">${SKY}</div><div class="grid">
  <svg class="road" viewBox="0 0 400 392" preserveAspectRatio="none"><path d="${road}" fill="none" stroke="#5d8ae6" stroke-width="20" stroke-linejoin="round"/><path d="${road}" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="9 9" vector-effect="non-scaling-stroke"/></svg>
  <div class="sq" style="grid-row:4;grid-column:1"><i style="background:${Y};color:${K};font:400 14px 'Dela Gothic One',sans-serif">ふり<br>だし</i></div>
  ${UNITS.map((x,i)=>{const [r,c]=pos(i+1),b=S.q[x.id+'-0']||prog(x)||S.u[x.id]!=null||x.qs.some((_,i)=>S.q[x.id+'-'+i])?prog(x):null;return `<button class="sq ${cleared(x)?'done':''} ${i===now?'now':''}" data-u="${i}" style="grid-row:${r+1};grid-column:${c+1}" aria-label="${x.title}、${cleared(x)?'クリア済み':'未クリア'}、8問中${b||0}問正解"><i>${ICON[x.id]}${b==null?'':`<b>${b}/8</b>`}${i===now?`<span class="daruma-pin">${daruma()}</span>`:''}</i><u>${x.name}</u></button>`}).join('')}
  </div></section>
  <section class="in next stack">
  ${cur?`<button class="btn" id="go-cur">続きから（${cur.i+1}問目）</button>`:''}
  ${all?`<div class="say up">${daruma()}<div><p class="big">上がり！ 両目が入りました</p><p>14マス制覇、おめでとうございます。満点めぐりと今日の5問で、知識を長持ちさせましょう。</p></div></div>`
   :`<div><p class="small">次のマス</p><h2 style="font-size:27px">${u.title}</h2><p>あと<b>${PASS-prog(u)}問</b>正解すると、だるまが進みます。${ALL.some(q=>q.u===u&&!S.q[q.id])?'':'残りは前に間違えた問題です。上の「復習」か、このマスの8問で取り返すと、今日のうちに進めます。'}</p></div><button class="btn ${cur?'sub':''}" id="go-next">${u.name}のマスへ進む</button>`}
  <button class="btn sub" id="go-5">今日の5問で進む${t?`（本日${t}問）`:''}</button>
  <div><div class="stat"><strong>${rk[1]}</strong><span>覚えた問題 ${n} / ${ALL.length}</span></div>
  <div class="meter" role="img" aria-label="${ALL.length}問中${n}問"><span style="width:${n/ALL.length*100}%"></span></div>
  <p class="small" style="margin-top:6px">${nx?`あと${nx[0]-n}問で「${nx[1]}」に昇格`:'最高位に到達しました'}${st?`。${st}日連続で学習中です`:''}</p></div>
  <p class="small">各マスの8問のうち、${PASS}問に一度でも正解すればクリアです。「今日の5問」や復習の正解も数えます。マスはどこからでも選べます。</p></section>`;
  app.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>lesson(UNITS[b.dataset.u]));
  if(cur)$('#go-cur').onclick=quiz;
  if(!all)$('#go-next').onclick=()=>lesson(u);
  $('#go-5').onclick=daily},
review(){
  const w=wrongs();
  app.innerHTML=`<section class="head"><div class="in"><h2>復習</h2><p>${w.length?`まだ取り返していない問題が${w.length}問あります。正解すると、ここから消えます。`:'取り返す問題はありません。すっきりしています！'}</p></div></section>
  <section class="in page stack">${w.length?`<button class="btn" id="go-w">間違えた問題に挑戦（${Math.min(8,w.length)}問）</button>`:`<div class="say">${daruma()}<p>${Object.keys(S.q).length?'間違いゼロの今は、新しいマスに進むチャンスです。':'問題を解くと、間違えたものだけがここに集まります。'}</p></div>`}
  <button class="btn sub" id="go-n">2026年のニュース問題だけ8問</button>
  <ul class="wrongs">${w.map(q=>`<li><span class="small">${q.u.name}</span><b>${q.q}</b></li>`).join('')}</ul></section>`;
  if(w.length)$('#go-w').onclick=()=>start('w','間違い復習',shuffle(w).slice(0,8));
  $('#go-n').onclick=()=>start('n','ニュース問題',shuffle(ALL.filter(q=>q.news)).slice(0,8))},
words(){
  const T=UNITS.flatMap(u=>u.terms.map(t=>[t[0],t[1],u]));
  app.innerHTML=`<section class="head"><div class="in"><h2>用語さがし</h2><p>ニュースで「何だっけ？」と思ったら、ここで引けます。全${T.length}語。</p></div></section>
  <section class="in page"><label for="kw" class="small">言葉を入れてください（例：国債、円安、拒否権）</label><input type="search" id="kw" autocomplete="off" enterkeyhint="search"><p id="hit" class="small" role="status" style="margin-top:8px"></p><dl id="list"></dl></section>`;
  const draw=()=>{const k=$('#kw').value.trim().toLowerCase(),r=T.filter(t=>(t[0]+t[1]).toLowerCase().includes(k)).sort((a,b)=>k?b[0].toLowerCase().includes(k)-a[0].toLowerCase().includes(k):0);
    $('#hit').textContent=k?(r.length?r.length+'語見つかりました':'見つかりませんでした。短い言葉で試してみてください。'):'';
    $('#list').innerHTML=r.map(t=>`<dt>${t[0]} <small>${t[2].name}</small></dt><dd>${t[1]}</dd>`).join('')};
  $('#kw').oninput=draw;draw()},
log(){
  const n=mastered(),d=new Date(),y=d.getFullYear(),m=d.getMonth(),tot=Object.values(S.q).reduce((a,q)=>a+q[0]+q[1],0),ok=Object.values(S.q).reduce((a,q)=>a+q[0],0);
  const mon=(y,m)=>{const e=new Date(y,m+1,0).getDate(),s=new Date(y,m,1).getDay();return `<div><h3>${y}年${m+1}月</h3><div class="cal">${[...'日月火水木金土'].map(x=>`<span class="small">${x}</span>`).join('')}${'<div></div>'.repeat(s)}${Array.from({length:e},(_,i)=>{const k=day(new Date(y,m,i+1));return `<div class="d ${S.d[k]?'hit':''} ${k===day()?'today':''}" ${S.d[k]?`aria-label="${i+1}日、${S.d[k]}問"`:''}>${i+1}</div>`}).join('')}</div></div>`};
  const A=[...new Set(UNITS.map(u=>u.area))];
  app.innerHTML=`<section class="head"><div class="in"><h2>${rank(n)[1]}</h2><p>${tot?`これまでに${tot}回答え、${ok}回正解。正解率は${Math.round(ok/tot*100)}%です。最高の連続正解は${S.c||0}問。`:'1問解くと、最初のスタンプが押されます。'}</p></div></section>
  <section class="in page stack"><h3>スタンプ帳</h3><p class="small">問題を解いた日に赤い丸がつきます。</p>${mon(y,m)}${d.getDate()>20?mon(m===11?y+1:y,(m+1)%12):d.getDate()<8?mon(m?y:y-1,(m+11)%12):''}
  <h3>分野ごとの進み具合</h3><div class="areas">${A.map(a=>{const q=ALL.filter(q=>q.u.area===a),k=q.filter(q=>okd(q.id)).length;return `<div><div class="stat"><b>${a}</b><span>${k} / ${q.length}</span></div><div class="meter"><span style="width:${k/q.length*100}%"></span></div></div>`}).join('')}</div>
  <h3>集めた称号</h3><p>${UNITS.filter(cleared).map(u=>u.prize).join('、')||'マスをクリアすると、テーマごとの称号がもらえます。'}</p>
  <h3>ニュースの出典</h3><p class="small">ニュースに関する解説と問題は、2026年12月25日時点の情報です。出典のリンクを開くときだけ通信します。</p><ul class="src">${SOURCES.map(s=>`<li><a href="${s[2].replace(/&/g,'&amp;')}" target="_blank" rel="noopener">${s[0]}</a>（${s[1]}）</li>`).join('')}</ul>
  <h3>記録の保存</h3><p class="small">${store?'記録はこの端末の中だけに保存され、外には送られません。ホーム画面のアイコンを消すと、記録も消えることがあります。':'この画面では記録を保存できません。閉じると消えます。'}</p>
  <h3>通信について</h3><p class="small" id="off">${offText()}</p>
  <h3>家族や友だちに教える</h3><button class="btn sub" id="share">このアプリの住所を送る</button><p class="small" id="shmsg">${URL_}</p>
  <div id="rs"><button class="btn sub" id="reset">最初からやり直す</button></div></section>`;
  $('#share').onclick=async()=>{try{if(navigator.share)await navigator.share({title:'おとなの公共すごろく',text:'高校の公共・政治経済をすごろくで思い出すクイズです。Safariで開いて「ホーム画面に追加」してください。',url:URL_});else{await navigator.clipboard.writeText(URL_);$('#shmsg').textContent='住所をコピーしました。'}}catch(e){if(e.name!=='AbortError')$('#shmsg').textContent='送れませんでした。この住所を使ってください： '+URL_}};
  $('#reset').onclick=()=>{$('#rs').innerHTML=`<div class="ask stack"><p>すべての記録を消して、ふりだしに戻りますか？ 元には戻せません。</p><div class="row"><button class="btn" id="yes">記録を消す</button><button class="btn sub" id="no">やめる</button></div></div>`;
    $('#yes').onclick=()=>{S={...blank(),r:Date.now()};cur=null;save();show('home')};$('#no').onclick=()=>show('log',true)}}
};
for(const n of ['home','review','words','log'])$('#n-'+n).onclick=()=>show(n);

function top(){view='sub';for(const b of document.querySelectorAll('nav button'))b.removeAttribute('aria-current');scrollTo(0,0);app.focus({preventScroll:true})}
const PAR=['hiroba','kenpo','senkyo','news'];
function lesson(u){
  app.innerHTML=`<section class="head"><div class="in"><button class="back" id="bk">← すごろくへ</button><h2>${u.title}</h2><p>${u.lead}</p></div></section>
  <section class="in page stack"><button class="btn sub" id="q0">解説を飛ばして8問に挑戦</button>
  <ul class="flow ${PAR.includes(u.id)?'par':''}">${u.flow.map(x=>`<li>${x}</li>`).join('')}</ul>
  <div class="press"><h3>ニュースにつながる</h3><p>${u.news}</p></div>
  <div><h3>これだけ思い出せばOK</h3><dl>${u.terms.map(t=>`<dt>${t[0]}</dt><dd>${t[1]}</dd>`).join('')}</dl></div>
  <button class="btn" id="q1">8問に挑戦する</button></section>`;
  $('#bk').onclick=()=>show('home');$('#q0').onclick=$('#q1').onclick=()=>start(u.id,u.title,shuffle(ALL.filter(q=>q.u===u)));top()}
function daily(){ // 前の日までに間違えた問題（2問まで）→まだ出ていない問題（すごろくの順）→残り。今日解いた問題は、ほかに無いときだけ
  const un=q=>cleared(q.u)?1:0,w=shuffle(wrongs()).filter(q=>!today(q)).sort((a,b)=>un(a)-un(b));
  const nw=ALL.filter(q=>!S.q[q.id]).map((q,i)=>[q,i]).sort((a,b)=>un(a[0])-un(b[0])||a[1]-b[1]).map(x=>x[0]);
  const old=ALL.filter(q=>S.q[q.id]).sort((a,b)=>S.q[a.id][3]-S.q[b.id][3]);
  start('d','今日の5問',shuffle([...new Set([...w.slice(0,2),...nw,...w,...old])].slice(0,5)))}
function start(k,title,qs){cur={k,title,ids:qs.map(q=>q.id),i:0,res:[],run:0,was:UNITS.filter(cleared).map(u=>u.id)};local();quiz()}
function quiz(){
  const q=QM.get(cur.ids[cur.i]),N=cur.ids.length;
  const ops=shuffle([q.a,...q.w]);
  app.innerHTML=`<section class="in stack" style="padding-bottom:56px"><div class="qtop"><button class="back" id="bk" aria-label="中断してすごろくへ">← 中断</button><div class="dots" role="img" aria-label="${N}問中${cur.i+1}問目">${cur.ids.map((_,i)=>`<span class="${i<cur.res.length?(cur.res[i]?'o':'x'):i===cur.i?'c':''}"></span>`).join('')}</div><span class="small">${cur.i+1}/${N}</span></div>
  <div>${q.news?'<span class="tag">ニュース</span>':''}<p class="q" id="qq">${q.q}</p></div>
  <div class="ch" role="group" aria-labelledby="qq">${ops.map((o,i)=>`<button data-i="${i}">${o}</button>`).join('')}</div><div id="fb" class="stack"></div></section>`;
  $('#bk').onclick=()=>show('home');
  app.querySelectorAll('.ch button').forEach(b=>b.onclick=()=>answer(q,ops,+b.dataset.i));top()}
function answer(q,ops,i){
  const ok=ops[i]===q.a,s=S.q[q.id]||[0,0,0,0];
  S.q[q.id]=[s[0]+(ok?1:0),s[1]+(ok?0:1),ok?1:0,Date.now()];
  S.d[day()]=(S.d[day()]||0)+1;
  cur.res.push(ok?1:0);cur.run=ok?cur.run+1:0;
  S.run=ok?(S.run||0)+1:0;S.c=Math.max(S.c||0,S.run);
  const last=cur.i+1>=cur.ids.length,done=cur;cur.i++;if(last)cur=null;save();
  app.querySelectorAll('.ch button').forEach((b,j)=>{b.disabled=true;
    if(ops[j]===q.a){b.className='good';b.innerHTML+='<em>正解</em>'}else if(j===i){b.className='bad';b.innerHTML+='<em>あなたの答え</em>'}});
  $('.dots').children[done.i-1].className=ok?'o':'x';
  const back=ok&&s[1]&&!s[2],msg=ok?(COMBO[S.run]||(back?'前に間違えた問題を取り返しました！':pick(PRAISE))):pick(CHEER);
  $('#fb').innerHTML=`<div class="say ${ok?'up':'roll'}">${daruma(ok?'':'sad')}<p class="big">${msg}</p></div><p>${q.ex}</p><button class="btn" id="nx">${last?'結果を見る':'次の問題へ'}</button>`;
  $('#live').textContent=(ok?'正解。':'不正解。正解は「'+q.a+'」。')+msg;
  if(ok)confetti(COMBO[S.run]?50:14);
  $('#nx').onclick=()=>last?result(done):quiz();
  const bt=$('#nx').getBoundingClientRect().bottom;
  if(bt>innerHeight)scrollBy({top:Math.min(bt-innerHeight+20,$('#fb').getBoundingClientRect().top-70),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
function result(c){
  const n=c.res.reduce((a,b)=>a+b,0),N=c.ids.length,u=UNITS.find(u=>u.id===c.k),miss=c.ids.filter((_,i)=>!c.res[i]).map(i=>QM.get(i));
  if(u){S.u[u.id]=Math.max(S.u[u.id]||0,n);save()}
  const got=c.was?UNITS.filter(x=>cleared(x)&&!c.was.includes(x.id)):[],first=got.length>0,goal=first&&UNITS.every(cleared);
  const pass=n/N>=.75||!!u&&got.includes(u),nxt=UNITS.find(x=>!cleared(x));
  const h=goal?'上がり！ 全マス制覇！':n===N?'満点！ 完璧です！':first||u&&pass?'マスをクリア！':pass?'よくできました！':n?'ここからが伸びます！':'まずは一歩、進みました！';
  const p=goal?'14のテーマを全部めぐりました。だるまに、もう片方の目が入りました。ニュースを見る目も、もう去年とは違うはずです。'
    :first?`${got.map(x=>`「${x.name}」をクリアし、称号「${x.prize}」`).join('、')}を手に入れました。${nxt?`だるまは次の「${nxt.name}」へ進みます。`:''}`
    :pass?(n===N?'一問も落とさない集中力、おみごとです。':'しっかり身についています。この調子でいきましょう。')
    :`${n}問は確実に思い出せました。${u&&!cleared(u)?`あと${PASS-prog(u)}問正解でクリアです。`:''}すぐ下の答えを見てから再挑戦すると、ぐっと上がります。`;
  app.innerHTML=`<section class="in page stack"><div class="score">${daruma()}<p class="big">${h}</p><p style="font-size:21px;font-weight:700">${N}問中${n}問正解</p></div><p>${p}</p>
  <div class="row">${u&&!pass?`<button class="btn" id="re">もう一度挑戦する</button><button class="btn sub" id="ls">解説を読み直す</button>`:`<button class="btn" id="hm">${first&&!goal?'次のマスへ':'すごろくへ'}</button>${u?'<button class="btn sub" id="re">もう一度解く</button>':'<button class="btn sub" id="d5">もう5問</button>'}`}</div>
  ${!goal&&nxt?`<div><div class="stat"><b>今いるマス：${nxt.name}</b><span>クリアまであと${PASS-prog(nxt)}問</span></div><div class="meter"><span style="width:${prog(nxt)/PASS*100}%"></span></div></div>`:''}
  ${u&&!pass?'<button class="btn sub" id="hm">すごろくへ</button>':''}
  ${miss.length?`<div><h3>もう一度見ておきたい問題</h3><ul class="wrongs">${miss.map(q=>`<li><b>${q.q}</b>答え：${q.a}</li>`).join('')}</ul></div>`:''}</section>`;
  $('#hm').onclick=()=>show('home');
  if($('#re'))$('#re').onclick=()=>start(u.id,u.title,shuffle(ALL.filter(q=>q.u===u)));
  if($('#ls'))$('#ls').onclick=()=>lesson(u);if($('#d5'))$('#d5').onclick=daily;
  if(pass||first)confetti(goal?180:n===N?110:70);top()}
show('home');
}
