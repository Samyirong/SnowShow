(()=>{
const {R,gallery,short,small}=SNOW_HOME,$=s=>document.querySelector(s),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const all=R.map(r=>({r,p:r.id===34?{src:'images/companions/2008-eldora.webp',alt:'Eldora 同行合照'}:gallery(r).photos?.[0],href:r.id===34?'companions.html?year=2008':'resort.html?id='+r.id})).filter(a=>a.p);
let bag=[],now=null;const draw1=()=>{if(!bag.length)bag=all.filter(a=>a!==now).sort(()=>Math.random()-.5);return bag.pop()};
const load=a=>a.q||(a.q=new Promise(ok=>{const i=new Image(),s=innerWidth<800?small(a.p.src):a.p.src;i.onload=()=>ok(i.src);i.onerror=()=>{if(i.dataset.f)return ok(i.src);i.dataset.f=1;i.src=a.p.src};i.src=s}));
const globe=$('.globe'),ball=$('.ball'),im=$('.ball img'),cv=$('.ball canvas'),c=cv.getContext('2d');let S,D,raf=0,t0=0,energy=0,white=0,next=null,ready=null,ox=0,oy=0,vx=0,vy=0,grab=null,ang=0;
// 雪花在半徑 1 的球裡，落到底部就積起來
const F=Array.from({length:still?90:300},()=>{const a=Math.random()*6.28,r=Math.sqrt(Math.random())*.95;return{x:Math.cos(a)*r,y:Math.sin(a)*r,vx:0,vy:0,r:.005+Math.random()*.011,k:.55+Math.random()*.6}});
function size(){S=ball.clientWidth;D=Math.min(2,devicePixelRatio||1);cv.width=cv.height=S*D;paint()}
function show(a,src){now=a;im.src=src;im.alt=a.p.alt||short(a.r);const p=$('.plate');p.href=a.href;p.innerHTML=`<b>${short(a.r)}</b><span>${a.r.years.join('、')}</span>`}
function shake(f){energy=Math.min(1,energy+f);for(const p of F){p.vx+=(Math.random()-.5)*f*5;p.vy-=Math.random()*f*4.5}if(energy>.6&&!next&&white<.2){next=draw1();ready=null;load(next).then(s=>ready=s)}if(!raf){t0=performance.now();raf=requestAnimationFrame(loop)}}
function paint(){const r=S/2;c.setTransform(D*r,0,0,D*r,D*r,D*r);c.clearRect(-1,-1,2,2);if(white>.01){c.fillStyle=`rgba(240,248,252,${white})`;c.fillRect(-1,-1,2,2)}c.fillStyle='#fff';c.beginPath();for(const p of F){c.moveTo(p.x+p.r,p.y);c.arc(p.x,p.y,p.r,0,7)}c.fill();if(white>.3){c.fillStyle='rgba(150,185,205,.5)';c.beginPath();for(let i=0;i<F.length;i+=3){const p=F[i];c.moveTo(p.x+p.r,p.y);c.arc(p.x,p.y,p.r,0,7)}c.fill()}}
function step(dt){energy=Math.max(0,energy-dt*.55);const goal=next?1:0;white+=(goal-white)*Math.min(1,dt*(goal?6:1.5));if(next&&white>.96&&ready&&energy<.45){show(next,ready);next=null;load(bag.at(-1)||all[0])}
 let moving=false;for(const p of F){p.vy+=dt*.75*p.k;p.vx+=dt*(Math.sin(p.y*5+p.k*9)*.5*Math.min(1,energy*2+.15));const d=Math.exp(-dt*1.7);p.vx*=d;p.vy*=d;p.x+=p.vx*dt;p.y+=p.vy*dt;const q=Math.hypot(p.x,p.y),lim=.97-p.k*.05;if(q>lim){const nx=p.x/q,ny=p.y/q,v=p.vx*nx+p.vy*ny;p.x=nx*lim;p.y=ny*lim;if(v>0){p.vx-=v*1.25*nx;p.vy-=v*1.25*ny}if(ny>.62){p.vx*=.8;p.vy*=.5}}if(Math.abs(p.vx)+Math.abs(p.vy)>.05)moving=true}
 if(!grab){vx+=(-ox*130-vx*9)*dt;vy+=(-oy*130-vy*9)*dt;ox+=vx*dt;oy+=vy*dt}ang+=(Math.max(-16,Math.min(16,ox*.12))-ang)*Math.min(1,dt*14);globe.style.transform=`translate(${ox.toFixed(1)}px,${oy.toFixed(1)}px) rotate(${ang.toFixed(2)}deg)`;
 return moving||energy>0||next||white>.01||grab||Math.abs(ox)+Math.abs(oy)+Math.abs(vx)+Math.abs(vy)>.5}
function loop(t){raf=0;const on=step(Math.min(.033,(t-t0)/1000||.016));t0=t;paint();if(on)raf=requestAnimationFrame(loop);else globe.style.transform=''}
async function swap(){const a=draw1();show(a,await load(a))}
$('.shake').onclick=()=>{if(still)return swap();let n=0;const go=()=>{vx+=(n%2?-1:1)*1500;shake(.35);if(++n<4)setTimeout(go,130)};go()};
let moved=0;globe.addEventListener('pointerdown',e=>{grab={x:e.clientX-ox,y:e.clientY-oy,px:e.clientX,py:e.clientY};moved=0;globe.setPointerCapture(e.pointerId)});
globe.addEventListener('pointermove',e=>{if(!grab)return;const dx=e.clientX-grab.px,dy=e.clientY-grab.py,m=Math.hypot(dx,dy);grab.px=e.clientX;grab.py=e.clientY;moved+=m;const L=S*.34;ox=Math.max(-L,Math.min(L,e.clientX-grab.x));oy=Math.max(-L,Math.min(L*.2,e.clientY-grab.y));vx=dx*20;vy=dy*20;for(const p of F){p.vx-=dx/S*1.1*p.k;p.vy-=dy/S*1.1*p.k}if(!still)shake(Math.min(.12,m/S*.55))});
['pointerup','pointercancel'].forEach(t=>globe.addEventListener(t,e=>{if(!grab)return;grab=null;if(still&&moved>60){ox=oy=0;globe.style.transform='';swap()}if(t==='pointerup'&&moved<6){const b=$('.plate').getBoundingClientRect();if(e.clientX>b.left&&e.clientX<b.right&&e.clientY>b.top&&e.clientY<b.bottom)location.href=$('.plate').href}}));
$('.plate').addEventListener('click',e=>{if(e.detail)e.preventDefault()});
// iPhone 要先按按鈕同意，才能讀取搖晃
const ph=$('.phone');if(window.DeviceMotionEvent&&matchMedia('(pointer:coarse)').matches){ph.hidden=false;ph.onclick=async()=>{try{if(DeviceMotionEvent.requestPermission&&await DeviceMotionEvent.requestPermission()!=='granted')throw 0;let l=null;addEventListener('devicemotion',e=>{const a=e.accelerationIncludingGravity;if(!a||a.x===null)return;if(l){const m=Math.abs(a.x-l.x)+Math.abs(a.y-l.y)+Math.abs(a.z-l.z);if(m>14)still?swap():shake(Math.min(.3,m/90))}l={x:a.x,y:a.y,z:a.z}});ph.textContent='好了，搖搖手機';ph.disabled=true}catch{ph.textContent='手機沒有開放，請用手指搖'}}}
now=all.find(a=>a.r.id===36)||all[0];load(now).then(s=>show(now,s));bag=all.filter(a=>a!==now).sort(()=>Math.random()-.5);load(bag.at(-1));
for(let i=0;i<700;i++)step(.033);globe.style.transform='';addEventListener('resize',size);size();
})();
