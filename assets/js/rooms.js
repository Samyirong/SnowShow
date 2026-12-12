// 雪場地圖、雪場風景、雪上影像、一起滑過的我們共用：地方分組、照片排版、放大檢視
window.SnowRoom=(()=>{
// 地方、雪場編號（共用相簿寫相簿編號）、顏色。新的雪場沒列在這裡時會排進「其他」
const PLACES=[['加拿大、澳洲',[36,5,34],'#d8432f'],['北海道',[35,4,3,1,2,31,32],'#2f7df0'],['東北',[33,30],'#ffcf3d'],['越後湯澤',[10,11,6,7,8,9],'#ff6b4a'],['志賀、野澤、長野',[14,12,15,16,13],'#23406b'],['妙高',[18,17,19,20,21,22],'#ff8fb0'],['白馬',[23,'goryu47-2018',24,25,'cortina-norikura-2018',26,29,27,28],'#7dc4ea']];
const NAMES={36:'惠斯勒',5:'布勒山','goryu47-2018':'白馬五龍、白馬47','cortina-norikura-2018':'白馬 Cortina、白馬乘鞍'};
// 封面不用第一張時寫在這裡，數字是第幾張照片（從 0 開始）
const COVER={3:1,9:3,17:1,18:2,19:2,20:1,21:1,32:1,33:2,35:1};
const $=s=>document.querySelector(s),still=matchMedia('(prefers-reduced-motion:reduce)').matches,small=matchMedia('(max-width:800px)');
const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
const picture=(p,sizes,lazy=true)=>{const i=new Image;if(lazy)i.loading='lazy';i.alt=p.alt||'';(window.snowImage||((i,s)=>i.src=s))(i,p.src);i.sizes=sizes;if(p.position)i.style.objectPosition=p.position;return i};
const name=r=>NAMES[r.id]||r.name,cover=r=>r.photos[COVER[r.id]||0];
const when=y=>{const a=Math.min(...y),b=Math.max(...y);return a===b?`${a}`:`${a} 到 ${b}`};
// 把一串東西排成好幾組：地方 → 裡面的雪場
const places=list=>{const known=new Set(PLACES.flatMap(p=>p[1])),rest=list.filter(a=>!known.has(a.id)).map(a=>a.id);
 return [...PLACES,['其他',rest,'#fff']].map(([place,ids,color])=>({place,color,list:ids.map(id=>list.find(a=>a.id===id)).filter(Boolean)})).filter(p=>p.list.length)};
// 一排選項；pick 收到選中的值
const chips=(box,items,now,pick)=>{const bs=items.map(([value,text])=>{const b=make('button','',text);b.type='button';b.value=value;b.onclick=()=>{mark(value);pick(value)};return b});
 const mark=v=>bs.forEach(b=>{const on=b.value===String(v);if(on&&b.getAttribute('aria-pressed')!=='true'&&box.scrollWidth>box.clientWidth)box.scrollTo({left:b.offsetLeft-box.clientWidth/2+b.offsetWidth/2,behavior:still?'instant':'smooth'});b.setAttribute('aria-pressed',on)});
 box.append(...bs);mark(now);return mark};
// 照片不裁切：照比例湊成一排一排，每排高度盡量接近；lead 讓第一張橫的自己一排放最大
function rows(box,r,figure,{wide=3,narrow=1.45,lead=true}={}){
 const goal=small.matches?narrow:wide,n=r.length,lone=lead&&r[0]>1.3&&n>1,best=[0],cut=[0];
 for(let i=1;i<=n;i++){best[i]=1/0;let sum=0;for(let j=i;j>0&&i-j<6;j--){sum+=r[j-1];if(lone&&j===1&&i>1)continue;const want=lone&&i===1?r[0]:goal,c=best[j-1]+Math.log(sum/want)**2;if(c<best[i]){best[i]=c;cut[i]=j-1}}}
 const out=[];for(let i=n;i>0;i=cut[i])out.unshift([cut[i],i]);
 box.replaceChildren(...out.map(([s,e])=>{const row=make('div','row'),sum=r.slice(s,e).reduce((x,y)=>x+y,0);row.style.setProperty('--sum',sum);
  for(let k=s;k<e;k++){const f=figure(k,`${Math.ceil(92*r[k]/sum)}vw`);f.style.setProperty('--r',r[k]);row.append(f)}return row}))}
// 放大檢視：按鈕、左右鍵、手指左右滑。list 是 {src,alt,words}
function viewer(closed){
 const d=make('dialog','viewer');d.setAttribute('aria-label','放大看照片');
 d.innerHTML='<figure><img alt="" draggable="false"></figure><div class="bar"><p aria-live="polite"></p><button type="button" data-go="-1">上一張</button><button type="button" data-go="1">下一張</button><button type="button">關閉</button></div>';document.body.append(d);
 const big=d.querySelector('img');let list=[],now=0,from=null;
 const show=i=>{now=(i+list.length)%list.length;const p=list[now];big.src=p.src;big.alt=p.alt;d.querySelector('p').textContent=p.words};
 d.onclick=e=>{const b=e.target.closest('button');if(b?.dataset.go)show(now+ +b.dataset.go);else if(b||e.target.tagName==='FIGURE')d.close()};
 d.onkeydown=e=>{if(e.key==='ArrowLeft')show(now-1);if(e.key==='ArrowRight')show(now+1)};
 d.onpointerdown=e=>{from=e.isPrimary&&e.target===big?e.clientX:null};
 d.onpointerup=e=>{if(from===null)return;const x=e.clientX-from;from=null;if(Math.abs(x)>45)show(now+(x<0?1:-1))};
 d.onclose=()=>closed?.(now);
 return (l,i)=>{list=l;show(i);d.showModal()}}
return {$,still,small,make,picture,name,cover,when,places,chips,rows,viewer}})();
