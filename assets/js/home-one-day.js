(()=>{
// t 時段、l 一句話、c 天色（取自照片上緣）、k 文字色；天色與照片融在一起
const S=[
{"t": "清晨", "l": "往下捲，過完雪場的一天。", "id": 14, "n": "野沢溫泉", "y": 2020, "p": "nozawa-onsen/2020-03", "a": "野澤溫泉晨光下的雪道與山稜", "c": "#4c668d", "k": "#ffffff", "pos": "50% 50%"},
{"t": "上午", "l": "天很藍，先往最高的地方去。", "id": 36, "n": "惠斯勒", "y": 2026, "p": "whistler/high-ridge-panorama", "a": "湛藍天空下綿延的高山雪稜", "c": "#295894", "k": "#ffffff", "pos": "50% 60%"},
{"t": "正午", "l": "太陽在頭頂，樹都變成了雪怪。", "id": 35, "n": "KIRORO", "y": 2025, "p": "kiroro/snow-monsters", "a": "藍天下被厚雪覆蓋的樹冰", "c": "#314e7c", "k": "#ffffff", "pos": "50% 60%"},
{"t": "午後", "l": "腳開始痠了，還是想再一趟。", "id": 24, "n": "白馬五龍、白馬47", "y": 2018, "p": "reselected/goryu47-2018-2018-afternoon-snow-run", "a": "午後雪坡上的單板滑行", "c": "#566070", "k": "#ffffff", "pos": "30% 60%"},
{"t": "向晚", "l": "光線斜下來，山谷一層一層的。", "id": 36, "n": "惠斯勒", "y": 2026, "p": "whistler/late-afternoon-valley", "a": "午後逆光照亮山谷與遠方群峰", "c": "#8193af", "k": "#0f1d38", "pos": "50% 70%"},
{"t": "日落", "l": "最後的光，留給羊蹄山頂。", "id": 32, "n": "二世谷", "y": 2015, "p": "niseko/2015-02", "a": "夕陽染亮羊蹄山頂", "c": "#759dc7", "k": "#0f1d38", "pos": "50% 72%"},
{"t": "暮色", "l": "纜車停了，天空還沒。", "id": 18, "n": "斑尾高原", "y": 2019, "p": "madarao-kogen/2019-08", "a": "斑尾地標與日落時分的天空", "c": "#669dd5", "k": "#0f1d38", "pos": "50% 60%"},
{"t": "入夜", "l": "雪還在下，去街上找晚餐。", "id": 21, "n": "赤倉溫泉", "y": 2019, "p": "akakura-onsen/2019-03", "a": "赤倉溫泉街的雪夜", "c": "#363028", "k": "#ffffff", "pos": "50% 75%"},
{"t": "深夜", "l": "森林裡，有一盞燈。", "id": 4, "n": "富良野", "y": 2025, "p": "furano/warm-tent-night", "a": "雪林裡亮起暖光的帳篷", "c": "#070403", "k": "#ffffff", "pos": "50% 78%"}];
const $=s=>document.querySelector(s),stage=$('.stage'),pin=$('.pin'),root=document.documentElement,N=S.length;
pin.innerHTML=S.map((s,i)=>`<article class="scene" style="--c:${s.c};--t:${s.k};--pos:${s.pos||'50% 60%'}"><img src="images/resorts/${s.p}.webp" alt="${s.a}" ${i?'loading="lazy"':'fetchpriority="high"'}><div class="copy">${i?`<h2>${s.t}</h2>`:'<h1>從天亮，<br>滑到天黑。</h1>'}<p>${s.l}<br><a href="resort.html?id=${s.id}">${s.n}，${s.y}</a></p></div></article>`).join('')+`<div class="times" role="group" aria-label="跳到時段">${S.map((s,i)=>`<button type="button" data-i="${i}">${s.t}</button>`).join('')}</div>`;
const scenes=[...pin.querySelectorAll('.scene')],btn=[...pin.querySelectorAll('button')],rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const still=matchMedia('(prefers-reduced-motion:reduce)');let tick=0;
const top0=()=>stage.getBoundingClientRect().top+scrollY,step=()=>(stage.offsetHeight-innerHeight)/(N-1);
function paint(){tick=0;if(still.matches)return;
 const p=Math.max(0,Math.min(N-1,(scrollY-top0())/step())),i=Math.min(N-2,Math.floor(p)),f=Math.max(0,Math.min(1,(p-i-.3)/.4)),now=f<.5?i:i+1;
 scenes.forEach((s,k)=>{const img=s.firstChild,copy=s.lastChild,on=k===i||k===i+1;
  // 舊照片留在底下，新照片疊上去，中途不會變暗
  s.style.visibility=on&&(k===i?f<1:f>0)?'visible':'hidden';s.style.opacity=1;s.style.zIndex=k===i?1:2;
  img.style.opacity=k===i?1:f;if(k===i&&f>.5)img.style.opacity=2-2*f;
  copy.style.opacity=k===i?Math.max(0,1-f*2.6):Math.max(0,f*2.6-1.6);copy.style.pointerEvents=k===now?'':'none'});
 const a=rgb(S[i].c),b=rgb(S[i+1].c);root.style.setProperty('--sky',`rgb(${a.map((v,j)=>Math.round(v+(b[j]-v)*f))})`);root.style.setProperty('--ink',S[now].k);
 btn.forEach((b,k)=>k===now?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'));
 [now,now+1].forEach(k=>scenes[k]&&(scenes[k].firstChild.loading='eager'))}
const go=(i,smooth=true)=>scrollTo({top:top0()+i*step(),behavior:smooth?'smooth':'auto'});
function mode(){stage.classList.toggle('live',!still.matches);stage.style.setProperty('--n',N);if(still.matches){scenes.forEach(s=>{s.removeAttribute('style');});S.forEach((s,i)=>{scenes[i].style.cssText=`--c:${s.c};--t:${s.k};--pos:${s.pos||'50% 60%'}`;scenes[i].lastChild.style.cssText='';scenes[i].firstChild.style.cssText=''});root.style.setProperty('--ink',S[0].k)}paint()}
btn.forEach((b,i)=>b.addEventListener('click',()=>go(i)));
addEventListener('scroll',()=>{tick=tick||requestAnimationFrame(paint)},{passive:true});addEventListener('resize',paint);still.addEventListener('change',mode);mode();
})();
