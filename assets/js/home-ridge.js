(() => {
const {years,byYear,short,small,play}=SNOW_HOME,$=s=>document.querySelector(s),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const climb=$('.climb'),hero=$('.hero'),cv=$('.peaks'),c=cv.getContext('2d'),pin=$('.pin'),range=$('.base input'),N=years.length,last=N-1;
const count=years.map(y=>byYear(y).length),cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t);
// t 是長到第幾座山：0 是 2008 年，last 是 2026 年。q 追著 p 跑，剛打開時從 -1 開始，第一座山會自己冒出來
let W=0,H=0,phone=false,p=0,q=still?0:-1,t0=0,raf=0,free=null,now=-1,fade=1,under=-1,scale=1;
// 山的碎稜：幾層折線疊起來，沒有懸崖似的斷口
const hash=n=>{const s=Math.sin(n*127.1+31.7)*43758.5453;return s-Math.floor(s)},noise=x=>{let v=0,a=.5,f=1/46;for(let i=0;i<5;i++){const u=x*f+i*17.3,k=Math.floor(u);v+=a*mix(hash(k),hash(k+1),u-k);a*=.55;f*=2.2}return v};
const WIDE=count.map(n=>(.056+.0135*n)*19.78),side=d=>d<1.61?Math.pow(1-d*.62,1.22):0;
// 去的雪場越多山越高；旁邊的山太高、會把自己蓋住的年份，多冒出一個小山頭
const base=count.map(n=>.2+.085*n),TALL=base.map((h,i)=>Math.max(h,...base.map((o,j)=>j===i?0:o*side(Math.abs(years[i]-years[j])/WIDE[j])+.045)));
// 鏡頭：一開始只看得到 2008 年附近，越往後拉得越遠，最後整片稜線都在畫面裡；山矮的時候放大一點
const view=i=>{const k=i/last,span=mix(phone?5.4:7.4,19.78,k),left=mix(2008-span*(phone?.56:.64),2007.11,Math.sqrt(k)),top=Math.max(...TALL.slice(0,i+1));return{span,left,zoom:cl(.76/top,1,1.9),top}};
function camera(t){const i=cl(Math.floor(t),0,last-1),f=ease(cl(t-i)),a=view(i),b=view(i+1),o={};for(const k in a)o[k]=mix(a[k],b[k],f);return o}
// 一座山長多高：捲到那一年時，前六成的路程從平地長到定位
const grown=(i,t)=>{const g=cl((t-i+1)/.62);return g<=0?0:still?1:1-Math.pow(1-g,3)};
const X=(v,y)=>(y-v.left)/v.span*W;
function height(v,t,y){let h=.1;for(let i=0;i<N;i++){const g=grown(i,t);if(!g)break;h=Math.max(h,TALL[i]*v.zoom*g*side(Math.abs(y-years[i])/WIDE[i]))}return h*scale*H}
function outline(v,t){const pts=[],near=[];for(let i=0;i<N;i++)if(t>i-1)near.push(X(v,years[i]));const xs=new Set(near.filter(x=>x>0&&x<W));for(let x=0;x<W+4;x+=4)xs.add(x);
 for(const x of [...xs].sort((a,b)=>a-b)){const y=v.left+x/W*v.span,d=near.length?Math.min(...near.map(n=>Math.abs(n-x))):99;pts.push([x,H-height(v,t,y)+(noise(y*64.7)-.12)*H*.085*v.zoom*scale*Math.min(1,d/(phone?26:60))])}return pts}
const trace=pts=>{c.beginPath();c.moveTo(0,H);for(const[x,y]of pts)c.lineTo(x,y);c.lineTo(W,H);c.closePath()};
// 照片：手機用裁好的小圖，沒有小圖就退回原圖；先載目前這年，再往後準備
const imgs=years.map(()=>null);
function load(i){if(i<0||i>last)return null;if(imgs[i])return imgs[i];const im=new Image(),src=play('ridge',years[i]).src,o=imgs[i]={im,ok:false};im.decoding='async';
 const ready=()=>(im.decode?im.decode():Promise.resolve()).then(()=>{o.ok=true;kick()});im.src=phone?small(src):src;ready().catch(()=>{im.src=src;ready().catch(()=>{})});return o}
function photo(i,a,box){const o=load(i);if(!o||!o.ok)return false;const{im}=o,s=Math.max(W/im.naturalWidth,box/im.naturalHeight),w=im.naturalWidth*s,h=im.naturalHeight*s;c.globalAlpha=a;c.drawImage(im,(W-w)/2,H-box-(h-box)*.15,w,h);c.globalAlpha=1;return true}
function paint(){const t=cl(q,-1,last),v=camera(t),pts=outline(v,t);c.clearRect(0,0,W,H);
 // 後面一層淡淡的遠山，走得比較慢
 c.fillStyle='#b9cdea';c.beginPath();c.moveTo(0,H);for(let x=0;x<=W+6;x+=6){const u=(x+v.left*46)/(phone?1:1.8);c.lineTo(x,H*(1-scale*.27)-noise(u*.22+90)*H*.3*scale+noise(u+300)*H*.05)}c.lineTo(W,H);c.fill();
 trace(pts);c.save();c.clip();c.fillStyle='#4f74ae';c.fillRect(0,0,W,H);const box=v.top*v.zoom*scale*H*1.02;if(fade<1&&under>=0)photo(under,1,box);photo(now,fade,box);c.restore();
 // 稜線上一道雪光
 c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle='#ffffffd9';c.lineWidth=phone?2:2.5;c.lineJoin='round';c.stroke();
 const i=free??cl(Math.round(t),0,last),x=X(v,years[i]),y=H-height(v,t,years[i]),show=t>-.4&&grown(i,t)>.55,l=phone?20:34;pin.style.opacity=show?1:0;pin.style.height=l+'px';pin.style.transform=`translate(${x}px,${y-l}px)`;pin.firstChild.style.marginLeft=Math.min(0,W-34-x)+'px'}
function year(i){if(i===now)return;under=now;now=i;fade=under<0||still?1:0;load(i);load(i+1);load(i+2);const y=years[i],rs=byYear(y);pin.firstChild.textContent=y;range.value=y;range.setAttribute('aria-valuetext',`${y} 年，${rs.map(short).join('、')}`);
 $('.when b').textContent=y;$('.when ul').innerHTML=rs.map(a=>`<li><a href="resort.html?id=${a.id}">${short(a)}</a></li>`).join('')}
function read(){const r=climb.getBoundingClientRect(),d=r.height-hero.offsetHeight,u=cl(-r.top/d);p=cl(u/.93)*last;if(free!==null&&p<last-.02)free=null;
 // 標題在第二座山冒出來前讓開，換成年份
 const a=cl(u*last*1.07/.4);hero.style.setProperty('--title',1-a);hero.classList.toggle('going',a>.5);hero.classList.toggle('whole',p>last-.02)}
function loop(ts){raf=0;const dt=Math.min(.05,(ts-t0)/1000||.016);t0=ts;read();
 // 追捲動的位置，但有最高速度：按「直接看整座山」時，十五座山會一口氣長完
 if(still)q=p;else{const s=(p-q)*Math.min(1,dt*7);q+=cl(s,-dt*9,dt*(q<0?1.1:7));if(q<0&&p-q>.0)q=Math.min(p,q+dt*.35);if(Math.abs(p-q)<.0015)q=p}
 year(free??cl(Math.round(q+.18),0,last));if(fade<1)fade=imgs[now]?.ok?cl(fade+dt/.32):0;paint();if(q!==p||fade<1)raf=requestAnimationFrame(loop);else t0=0}
function kick(){if(raf&&t0&&performance.now()-t0>400){cancelAnimationFrame(raf);raf=0}if(!raf)raf=requestAnimationFrame(loop)}
function size(){const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h||(w===W&&h===H))return;W=w;H=h;phone=innerWidth<800;scale=phone?.62:.96;const D=Math.min(phone?2:1.5,devicePixelRatio||1);cv.width=W*D;cv.height=H*D;c.setTransform(D,0,0,D,0,0);kick()}
// 整座山長完後，左右拉或用方向鍵回去看任何一年
const pick=i=>{free=cl(i,0,last);kick()},nearest=y=>years.reduce((a,b,i)=>Math.abs(b-y)<Math.abs(years[a]-y)?i:a,0);
const at=e=>{if(!hero.classList.contains('whole'))return;const v=view(last),i=nearest(v.left+e.clientX/W*v.span);if(i!==now)pick(i)};
$('.ridge').addEventListener('pointermove',at);$('.ridge').addEventListener('pointerdown',at);
range.addEventListener('input',e=>pick(nearest(+e.target.value)));
range.addEventListener('keydown',e=>{const s={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];if(s){e.preventDefault();pick(now+s)}});
$('.all').addEventListener('click',()=>{const r=climb.getBoundingClientRect();scrollTo({top:scrollY+r.top+(r.height-hero.offsetHeight)*.97,behavior:'instant'});years.forEach((_,i)=>load(i));kick()});
addEventListener('scroll',kick,{passive:true});addEventListener('pageshow',kick);document.addEventListener('visibilitychange',()=>{if(!document.hidden)kick()});
new ResizeObserver(size).observe(cv);size();
})();
