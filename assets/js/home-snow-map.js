(()=>{
const {R,gallery,img}=SNOW_HOME,$=s=>document.querySelector(s),map=$('.map'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
// 海岸線為手繪簡化版，只供辨認方位
const coast=[
[130.9,33.95,130.9,34.35,131.4,34.42,132.1,34.85,132.65,35.45,133.1,35.6,133.9,35.53,134.9,35.67,135.3,35.75,135.75,35.5,136,35.65,136.05,35.98,136.6,36.6,136.75,36.95,136.7,37.3,137.3,37.52,137,37.1,137,36.8,137.35,36.76,137.9,37.05,138.25,37.18,138.55,37.38,138.85,37.83,139.4,38.15,139.8,38.6,139.85,39.1,140.05,39.5,139.7,39.93,140,40.2,139.9,40.6,140.3,40.8,140.35,41.2,140.65,41.17,140.75,40.85,141.2,40.9,141.1,41.2,140.85,41.2,140.9,41.53,141.45,41.4,141.4,40.95,141.5,40.55,141.8,40.2,142,39.6,141.9,39.1,141.5,38.75,141.5,38.35,141.1,38.35,140.93,38,141.03,37.5,140.98,36.95,140.65,36.4,140.85,35.75,140.4,35.4,140.3,35.1,139.85,34.92,139.8,35.3,140.05,35.6,139.77,35.6,139.7,35.25,139.2,35.25,139.1,34.8,138.8,34.62,138.8,35.05,138.5,35,138.2,34.62,137.1,34.6,137,34.85,136.9,35.05,136.6,34.75,136.9,34.3,136.3,34.1,135.95,33.6,135.75,33.45,135.15,33.9,135.15,34.3,135.45,34.65,134.9,34.7,134.2,34.65,133.4,34.45,132.5,34.33,132.1,33.95,131.5,34],
[132,33.35,132.7,33.85,133,34.1,133.6,34.2,134.1,34.37,134.6,34.22,134.75,33.82,134.2,33.25,133.7,33.5,133.2,33.35,132.95,32.75,132.5,32.95],
[130.9,33.93,131.05,33.6,131.65,33.65,131.75,33.25,132,33.1,131.9,32.7,131.45,31.9,131.4,31.35,131.1,31.25,130.75,31.05,130.8,31.6,130.55,31.2,130.2,31.25,130.2,31.9,130.55,32.5,130.2,33.1,129.8,32.6,129.65,33.1,129.9,33.45,130.4,33.65],
[140.1,41.45,140.4,41.5,141.15,41.8,140.7,42.1,140.35,42.25,140.6,42.55,141,42.3,141.6,42.6,142.5,42.25,143.25,41.95,143.35,42.4,143.95,42.9,144.4,42.97,145,43.02,145.75,43.35,145.3,43.6,145.3,44.3,144.3,43.95,143.3,44.3,142.5,44.85,141.95,45.5,141.65,45.4,141.75,44.6,141.65,43.9,141.35,43.35,141.2,43.17,140.8,43.2,140.35,43.33,140.5,42.98,139.85,42.6,139.95,42.2,140.1,41.9],
[138.25,37.85,138.5,38.3,138.55,38.05,138.5,37.9]];
// 海外三座沒有照實際距離畫，各給一座小島放在日本外圍
const far=innerWidth<800?{36:[146.1,41.1],34:[146.2,38.6],5:[144.6,36.1]}:{36:[147.4,41.3],34:[148.3,38.9],5:[146.2,36.4]};
Object.values(far).forEach(([x,y])=>coast.push(Array.from({length:13},(_,i)=>i).flatMap(i=>{const q=-i*Math.PI/6.5,r=.78+.13*Math.sin(i*2.1+x*3)+.1*Math.sin(i*4.3+y*5);return[x+Math.cos(q)*r*1.3,y+Math.sin(q)*r*.85]})));
const wx=l=>(l-138)*.788,wy=l=>38-l,land=new Path2D();
coast.forEach(c=>{const p=[];for(let i=0;i<c.length;i+=2)p.push([wx(c[i]),wy(c[i+1])]);const m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2],n=p.length;land.moveTo(...m(p[n-1],p[0]));p.forEach((q,i)=>land.quadraticCurveTo(...q,...m(q,p[(i+1)%n])));land.closePath()});
const area={'富良野':[3,4],'札幌':[1,2,35],'羊蹄山':[31,32],'東北':[30,33],'越後湯澤':[6,7,8,9,10,11],'妙高':[17,18,19,20,21,22],'志賀、野澤':[12,13,14],'長野':[15,16],'白馬':[23,24,25,26,27,28,29]};
const big={'北海道':['富良野','札幌','羊蹄山'],'新潟、長野':['越後湯澤','妙高','志賀、野澤','長野','白馬']};
const short=r=>({5:'布勒山',36:'惠斯勒',12:'燒額山',20:'樂天 ARAI'}[r.id]||r.name);
const P=R.map(r=>{const[x,y]=far[r.id]||[r.lng,r.lat];return{r,x:wx(x),y:wy(y),a:Object.keys(area).find(k=>area[k].includes(r.id))}});
const L=$('.land'),S=$('.snow'),c=L.getContext('2d'),s=S.getContext('2d'),pins=$('.pins'),MAX=3600,NEAR=1200;
let W,H,D,V={x:0,y:0,k:60},home,raf=0;
// 國旗用 SVG 畫（Windows 不顯示國旗表情符號），畫布 30×20，小尺寸下省略細節
const star=(x,y,r)=>`<path fill="#fff" d="M${Array.from({length:14},(_,i)=>{const a=i*Math.PI/7-Math.PI/2,q=i%2?r*.45:r;return(x+Math.cos(a)*q).toFixed(1)+' '+(y+Math.sin(a)*q).toFixed(1)}).join('L')}Z"/>`;
const flags={
'日本':'<path fill="#fff" d="M0 0h30v20H0z"/><circle cx="15" cy="10" r="6" fill="#bc002d"/>',
'加拿大':'<path fill="#fff" d="M0 0h30v20H0z"/><path fill="#d80621" d="M0 0h7.5v20H0zM22.5 0H30v20h-7.5zM15 3l1.5 2.8 1.6-.8-.7 4 2-2 .5 1.3 2-.3-.8 2.2.9.6-3.5 2.8.4 1.3-3.5-.5.1 3h-1l.1-3-3.5.5.4-1.3L8 10.800l.9-.6L8.100 8l2 .3.5-1.300 2 2-.7-4 1.600.8z"/>',
'美國':'<path fill="#fff" d="M0 0h30v20H0z"/><path stroke="#b22234" stroke-width="2.2" d="M0 1.100h30M0 5.500h30M0 10h30M0 14.500h30M0 18.900h30"/><path fill="#3c3b6e" d="M0 0h13v11H0z"/><path stroke="#fff" stroke-width="1.300" stroke-dasharray="1.300 1.900" d="M1.700 2.500h11M1.700 5.500h11M1.700 8.500h11"/>',
'澳洲':'<path fill="#012169" d="M0 0h30v20H0z"/><path stroke="#fff" stroke-width="2.4" d="M0 0l15 10M15 0L0 10"/><path stroke="#e4002b" stroke-width="1" d="M0 0l15 10M15 0L0 10"/><path stroke="#fff" stroke-width="4" d="M7.500 0v10M0 5h15"/><path stroke="#e4002b" stroke-width="2.200" d="M7.500 0v10M0 5h15"/>'+star(7.5,15,3)+star(22.5,3.5,1.7)+star(18.500,8.500,1.7)+star(26.500,7.500,1.7)+star(22.5,16,2)};
const flag=(n,at='')=>`<svg class="flag" ${at} viewBox="0 0 30 20" aria-hidden="true">${flags[n]}<path d="M.5.5h29v19H.5z" fill="none" stroke="#163a52"/></svg>`;
const peak=f=>`<svg viewBox="0 0 54 40" aria-hidden="true"><path d="M2 39 19 12l7 8L33 5l19 34Z" fill="#fff" stroke="#163a52" stroke-width="1.6" stroke-linejoin="round"/><path d="M33 5l19 34H36l-5-14 4-6Z M19 12l7 8 1 9-4 10H15l5-12Z" fill="#b5ccda"/><path d="M33 5V-13" stroke="#163a52" stroke-width="1.6"/>${flag(f,'x="33" y="-13" width="21" height="14"')}</svg>`;
const sx=x=>(x-V.x)*V.k+W/2,sy=y=>(y-V.y)*V.k+H/2,els=new Map();
function size(){const r=map.getBoundingClientRect();W=r.width;H=r.height;D=Math.min(2,devicePixelRatio||1);[L,S].forEach(e=>{e.width=W*D;e.height=H*D});const m=W<800;home=m?{x:3.4,y:-7.5+(H/2-200)/Math.min(W/9.4,(H-270)/11),k:Math.min(W/9.4,(H-270)/11)}:{x:2.4,y:-2.1,k:Math.min(H/10.6,W/13)}}
const hash=(i,j,q)=>{const v=Math.sin(i*127.1+j*311.7+q*74.7)*43758.5453;return v-Math.floor(v)};
function terrain(){c.setTransform(D,0,0,D,0,0);c.fillStyle='#aac4d4';c.fillRect(0,0,W,H);
 const T=()=>c.setTransform(V.k*D,0,0,V.k*D,(W/2-V.x*V.k)*D,(H/2-V.y*V.k)*D);T();c.lineJoin='round';
 [[26,'#b7cedc'],[13,'#c7dae5']].forEach(([w,f])=>{c.lineWidth=w/V.k;c.strokeStyle=f;c.stroke(land)});c.fillStyle='#f8fbfd';c.fill(land);c.lineWidth=1.4/V.k;c.strokeStyle='#5d859d';c.stroke(land);
 // 依目前遠近，在陸地上撒出小山稜；走得越近，山稜越細
 const lv=Math.floor(Math.log2(V.k/(V.k>300?95:46))),cell=1/2**lv,x0=Math.floor((V.x-W/2/V.k)/cell)-1,x1=Math.ceil((V.x+W/2/V.k)/cell)+1,y0=Math.floor((V.y-H/2/V.k)/cell)-1,y1=Math.ceil((V.y+H/2/V.k)/cell)+1,pts=[];
 for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){const x=(i+.15+.7*hash(i,j,lv))*cell,y=(j+.15+.7*hash(i,j,lv+9))*cell,z=hash(i,j,lv+5);if(z<.22)continue;const e=.2*cell;if([[0,0],[-e,0],[e,0],[0,-e]].every(([a,b])=>c.isPointInPath(land,(x+a-V.x)*V.k*D+W/2*D,(y+b-V.y)*V.k*D+H/2*D)))pts.push([sx(x),sy(y),(.1+.26*z*z)*cell*V.k,z])}
 c.setTransform(D,0,0,D,0,0);c.lineWidth=1.1;pts.sort((a,b)=>a[1]-b[1]).forEach(([x,y,w,z])=>{const h=w*(.75+z*.4),t=(z-.6)*w*.5;c.beginPath();c.moveTo(x-w,y);c.lineTo(x+t,y-h);c.lineTo(x+w,y);c.fillStyle='#fff';c.fill();c.beginPath();c.moveTo(x+t,y-h);c.lineTo(x+w,y);c.lineTo(x+w*.25,y);c.lineTo(x+t+w*.08,y-h*.45);c.closePath();c.fillStyle='#dbe7ee';c.fill();c.beginPath();c.moveTo(x-w,y);c.lineTo(x+t,y-h);c.lineTo(x+w,y);c.strokeStyle='#a9c1cf';c.stroke()})}
function layout(k=V.k){if(k<NEAR){const g=[],d=W<800?76:84;P.forEach(p=>{const q=g.find(q=>Math.hypot((q.x-p.x)*k,(q.y-p.y)*k)<d);if(q){q.m.push(p);q.x=q.m.reduce((s,m)=>s+m.x,0)/q.m.length;q.y=q.m.reduce((s,m)=>s+m.y,0)/q.m.length}else g.push({x:p.x,y:p.y,m:[p]})});
  for(let i=0;i<g.length;i++)for(let j=g.length-1;j>i;j--)if(Math.hypot((g[i].x-g[j].x)*k,(g[i].y-g[j].y)*k)<d){const m=g[i].m.concat(g[j].m);g[i]={m,x:m.reduce((s,q)=>s+q.x,0)/m.length,y:m.reduce((s,q)=>s+q.y,0)/m.length};g.splice(j,1);j=g.length}
  return g.map(q=>({...q,dx:0,dy:0}))}
 const n=P.map((p,i)=>({x:p.x,y:p.y,m:[p],dx:(i%2?1:-1)*(W<800?40:70),dy:0,photo:true}));for(let t=0;t<260;t++)for(let i=0;i<n.length;i++)for(let j=i+1;j<n.length;j++){const a=n[i],b=n[j],x=(b.x-a.x)*k+b.dx-a.dx,y=(b.y-a.y)*k+b.dy-a.dy,ox=(W<800?118:162)-Math.abs(x),oy=(W<800?118:146)-Math.abs(y);if(ox>0&&oy>0){if(ox<oy*1.6){const s=(x<0?-1:1)*ox/2;a.dx-=s;b.dx+=s}else{const s=(y<0?-1:1)*oy/2;a.dy-=s;b.dy+=s}}}return n}
function label(m){const a=[...new Set(m.map(p=>p.a))];if(a.length===1)return a[0];return Object.keys(big).find(k=>a.length===big[k].length&&a.every(q=>big[k].includes(q)))||a.slice(0,2).join('、')+(a.length>2?'一帶':'')}
let lastK,nodes;
function draw(){raf=0;terrain();if(V.k!==lastK){nodes=layout();lastK=V.k}const keep=new Set();
 nodes.forEach(n=>{const one=n.m.length===1,r=n.m[0].r,key=(n.photo?'p':'m')+n.m.map(p=>p.r.id).join();keep.add(key);let e=els.get(key);const x=sx(n.x)+n.dx,y=sy(n.y)+n.dy;
  if(!e){e=document.createElement(one?'a':'button');e.className='pin'+(one?'':' many')+(n.photo?' photo':'');if(one){e.href=r.id===34?'companions.html?year=2008':'resort.html?id='+r.id;const p=r.id===34?{src:'images/companions/2008-eldora.webp',alt:'Eldora 同行合照'}:gallery(r).photos?.[0];e.innerHTML=`<span>${n.photo&&p?img(p.src,''):peak(r.country)}<b>${n.photo&&p?flag(r.country):''}${short(r)}</b><small>${r.country==='日本'?'':r.country+'，'}${r.years.length>2?r.years.length+' 個雪季':r.years.join('、')}</small></span>`}else{e.type='button';e.innerHTML=`<span>${peak(r.country)}<b>${label(n.m)}</b><small>${n.m.length} 座雪場</small></span>`;e.onclick=()=>{fit(n.m);pad.focus({preventScroll:true})}}e.draggable=false;els.set(key,e);pins.append(e)}
  e.style.transform=`translate(${x}px,${y}px)`;e.style.visibility=x<-90||x>W+90||y<-90||y>H+90?'hidden':'';
  if(n.photo&&Math.hypot(n.dx,n.dy)>30){c.beginPath();c.moveTo(sx(n.x),sy(n.y));c.lineTo(x,y);c.strokeStyle='#d8322a';c.lineWidth=1.5;c.stroke();c.beginPath();c.arc(sx(n.x),sy(n.y),4,0,7);c.fillStyle='#d8322a';c.fill()}});
 els.forEach((e,k)=>{if(!keep.has(k)){e.remove();els.delete(k)}});const near=(V.k>home.k*1.25||Math.hypot(V.x-home.x,V.y-home.y)*V.k>W*.14);map.classList.toggle('near',near);document.body.classList.toggle('near',near)}
const ask=()=>raf||(raf=requestAnimationFrame(draw)),clamp=()=>{V.k=Math.max(home.k*.85,Math.min(MAX,V.k));V.x=Math.max(-6.5,Math.min(8.5,V.x));V.y=Math.max(-7.5,Math.min(6.5,V.y))};
let fly=0;function to(t){cancelAnimationFrame(fly);t.k=Math.max(home.k*.85,Math.min(MAX,t.k));if(still){V={...t};clamp();return ask()}const a={...V},t0=performance.now(),ms=1100;(function f(now){const q=Math.max(0,Math.min(1,(now-t0)/ms)),e=q<.5?4*q**3:1-(-2*q+2)**3/2,k=a.k*(t.k/a.k)**e,u=Math.abs(t.k-a.k)<1?e:(1/a.k-1/k)/(1/a.k-1/t.k);V={k,x:a.x+(t.x-a.x)*u,y:a.y+(t.y-a.y)*u};ask();if(q<1)fly=requestAnimationFrame(f)})(t0)}
// 找出能把整區照片都放進畫面的最近距離，並避開上方選單與下方按鈕
function fit(m){const ids=new Set(m),T=W<800?105:80,B=70,box=k=>{const n=layout(k).filter(q=>q.m.some(p=>ids.has(p))),X=n.map(q=>q.x*k+q.dx),Y=n.map(q=>q.y*k+q.dy);return[Math.min(...X)-(W<800?58:85),Math.max(...X)+(W<800?58:85),Math.min(...Y)-75,Math.max(...Y)+75]};
 const ok=b=>b[1]-b[0]<=W&&b[3]-b[2]<=H-T-B;let k=MAX;const one=new Set(m.map(p=>p.a)).size===1,min=one?NEAR:home.k;while(k>min&&!ok(box(k)))k/=1.12;k=Math.max(min,k);if(m.length>1&&k<V.k*1.3&&V.k<NEAR)k=Math.min(NEAR,V.k*2.2);const b=box(k);to({k,x:(b[0]+b[1])/2/k,y:((b[2]+b[3])/2+(B-T)/2)/k})}
const pad=$('.pad');pad.tabIndex=0;pad.setAttribute('role','group');pad.setAttribute('aria-label','地圖，用方向鍵移動，加減鍵走近或退遠');
const pt=new Map();let moved=false;
function zoomAt(px,py,f){const k=Math.max(home.k*.85,Math.min(MAX,V.k*f)),x=V.x+(px-W/2)/V.k,y=V.y+(py-H/2)/V.k;V={k,x:x-(px-W/2)/k,y:y-(py-H/2)/k};clamp();ask()}
[pad,pins].forEach(el=>el.addEventListener('pointerdown',e=>{if(e.button)return;cancelAnimationFrame(fly);if(!pt.size)moved=false;pt.set(e.pointerId,[e.clientX,e.clientY])}));
addEventListener('pointermove',e=>{const a=pt.get(e.pointerId);if(!a)return;const o=[...pt].find(([i])=>i!==e.pointerId)?.[1],b=[e.clientX,e.clientY];if(!moved&&Math.hypot(b[0]-a[0],b[1]-a[1])<5)return;moved=true;pad.classList.add('drag');if(o){const t=map.getBoundingClientRect();zoomAt((b[0]+o[0])/2-t.left,(b[1]+o[1])/2-t.top,Math.hypot(b[0]-o[0],b[1]-o[1])/(Math.hypot(a[0]-o[0],a[1]-o[1])||1))}const n=o?2:1;V.x-=(b[0]-a[0])/V.k/n;V.y-=(b[1]-a[1])/V.k/n;clamp();pt.set(e.pointerId,b);ask()});
['pointerup','pointercancel'].forEach(t=>addEventListener(t,e=>{pt.delete(e.pointerId);if(!pt.size)pad.classList.remove('drag')}));
pins.addEventListener('click',e=>{if(moved){e.preventDefault();e.stopPropagation()}},true);pins.addEventListener('dragstart',e=>e.preventDefault());
pad.addEventListener('dblclick',e=>{const t=map.getBoundingClientRect(),f=2.2,px=e.clientX-t.left-W/2,py=e.clientY-t.top-H/2;to({k:V.k*f,x:V.x+px/V.k*(1-1/f),y:V.y+py/V.k*(1-1/f)})});
map.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();cancelAnimationFrame(fly);const t=map.getBoundingClientRect();zoomAt(e.clientX-t.left,e.clientY-t.top,Math.exp(-e.deltaY*.008))},{passive:false});
pad.addEventListener('keydown',e=>{const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(d){e.preventDefault();V.x+=d[0]*90/V.k;V.y+=d[1]*90/V.k;clamp();ask()}else if('+=-'.includes(e.key)){e.preventDefault();to({...V,k:V.k*(e.key==='-'?.5:2)})}});
$('.places').innerHTML=['看全部','北海道','東北','越後湯澤','妙高','志賀、野澤','白馬','惠斯勒','Eldora','布勒山'].map(n=>`<button type="button">${n}</button>`).join('');
$('.go').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.z)return to({...V,k:V.k*(b.dataset.z>0?2.2:1/2.2)});const n=b.textContent;if(n==='看全部')return to({...home});const one={'惠斯勒':36,'Eldora':34,'布勒山':5}[n];if(one){const p=P.find(p=>p.r.id===one);return to({x:p.x,y:p.y,k:NEAR+100})}const m=P.filter(p=>p.a===n||(big[n]||[]).includes(p.a));fit(m)});
// 雪：離開畫面就停
const F=Array.from({length:innerWidth<800?70:150},(_,i)=>({x:hash(i,1,1),y:hash(i,2,2),r:1.2+2.6*hash(i,3,3),v:.35+.9*hash(i,4,4)}));let seen=true,tick=0;
function snow(t){tick=0;s.setTransform(D,0,0,D,0,0);s.clearRect(0,0,W,H);F.forEach((f,i)=>{if(!still){f.y+=f.v*f.r/H*.45;if(f.y>1.02)f.y=-.02}const x=((f.x*W+Math.sin(t/1600+i)*14-V.x*V.k*.02*f.r)%W+W)%W;s.beginPath();s.arc(x,f.y*H,f.r,0,7);s.fillStyle='#fff';s.fill();s.strokeStyle='#c3d6e1';s.lineWidth=.8;s.stroke()});if(seen&&!still)tick=requestAnimationFrame(snow)}
new IntersectionObserver(([e])=>{seen=e.isIntersecting;if(seen&&!tick)tick=requestAnimationFrame(snow)}).observe(map);
size();V={...home};draw();snow(0);addEventListener('resize',()=>{const at=V.k===home.k;size();if(at)V={...home};clamp();lastK=0;ask();if(still)snow(0)});
})();
