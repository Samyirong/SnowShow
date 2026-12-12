(()=>{
const {small,years,play}=SNOW_HOME,$=s=>document.querySelector(s),still=matchMedia('(prefers-reduced-motion:reduce)').matches,ride=$('.ride'),stage=$('.stage');
// 對面下山的吊椅，每一張坐著一年的同伴
const P=years;
$('.seats').innerHTML=P.map(y=>{const p=play('chair',y);return`<div class="seat"><svg viewBox="0 0 500 560" aria-hidden="true"><path d="M250 0V70M250 70L24 150V500H476V150Z" fill="none" stroke="#f0642a" stroke-width="14" stroke-linejoin="round"/><circle cx="250" cy="4" r="15" fill="#2f1a3d"/><path d="M10 486H490V552H10Z" fill="#2f1a3d"/></svg><a href="companions.html?year=${y}"><img src="${innerWidth<800?small(p.src):p.src}" onerror="this.onerror=null;this.src='${p.src}'" alt="${p.alt}" ${y>2010?'loading="lazy"':''}></a><b>${y}</b></div>`}).join('');
const seats=[...document.querySelectorAll('.seat')],cv=$('.snow'),c=cv.getContext('2d'),flakes=Array.from({length:240},()=>({x:Math.random(),y:Math.random(),r:1+Math.random()*3.4,v:.05+Math.random()*.12}));
// 手機停止捲動後，讓吊椅滑到最近的一張，照片不會停在切一半的位置
let rest=0,moved=0;let W,H,w,p=0,q=null,sp=0,raf=0,seen=true,t0=0;const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=v=>v*v*(3-2*v);
// 手機一次只放得下一張吊椅：在中間停久一點，兩張之間走快一點
// A 是第一張吊椅離中間多遠：手機設 .9，剛好停在右邊畫面外，一滑就進來
const A=()=>W<800?.9:1.15,dwell=t=>{if(W>=800)return t;const k=Math.round(t),f=t-k;return k+.2*f+3.2*f*f*f};
const line=x=>H*(W<800?.2:.17)+(W*.5-x)*(W<800?.16:.2);
function size(){W=stage.clientWidth;H=stage.clientHeight;w=Math.min(W*(W<800?.84:.36),H*.57);stage.style.setProperty('--w',w+'px');stage.style.setProperty('--t',w*.318+'px');const D=Math.min(1.5,devicePixelRatio||1);cv.width=W*D;cv.height=H*D;c.setTransform(D,0,0,D,0,0);$('.cable path').setAttribute('d',`M-50 ${line(-50)}L${W+50} ${line(W+50)}`);read();q=p;frame()}
function read(){const b=ride.getBoundingClientRect();p=cl(-b.top/(b.height-H))}
function frame(){const N=P.length,u=cl(q/.9),raw=u*(N+A())-A(),d=dwell(raw),near=q<(W<800?.012:.045)||q>.88?d:cl(Math.round(raw),0,N-1),t=d+(near-d)*ease(rest),gap=W<800?W*1.02:W*.56;seats.forEach((s,i)=>{const x=W*.5+(i-t)*gap+(W<800?0:W*.06),on=x>-w&&x<W+w;s.style.visibility=on?'visible':'hidden';if(on)s.style.transform=`translate(${x-w/2}px,${line(x)}px) rotate(${still?0:cl(sp*-90,W<800?-3.5:-7,W<800?3.5:7)+Math.sin(performance.now()/900+i)*.8}deg)`});
 const hi=ease(cl((q-.86)/.08));$('.peaks').style.transform=`translateY(${q*H*.45}px)`;$('.wood').style.transform=`translateY(${q*H*1.6}px)`;$('.white').style.opacity=ease(cl((q-.3)/.5));$('.top').style.opacity=hi;$('.cable').style.opacity=cl((q-(W<800?.006:.02))/(W<800?.012:.03))*(1-hi);$('.seats').style.opacity=1-hi;$('.seats').style.visibility=hi>.98?'hidden':'visible';
 const say=$('.say'),a=1-(W<800?cl((q-.002)/.011):cl((q-.012)/.035));say.style.opacity=a;say.style.visibility=a?'visible':'hidden';const e=$('.end'),z=cl((q-.92)/.05);e.style.opacity=z;e.style.visibility=z?'visible':'hidden';const up=$('.up');up.style.visibility=q>.93||(W<800&&q*(ride.offsetHeight-H)<90)?'hidden':'visible';const bd=$('.board');bd.style.transform=`translateY(${cl((q-.9)/.06)*260}px) rotate(${still?0:cl(sp*60,-6,6)+Math.sin(performance.now()/1300)*1.6}deg)`;
 c.clearRect(0,0,W,H);if(still)return;const n=Math.round(flakes.length*(W<800?.4:1)*cl((q-.05)/.7)*(1-hi*.75));c.fillStyle='#fff';c.strokeStyle='rgba(120,110,170,.35)';c.beginPath();for(let i=0;i<n;i++){const f=flakes[i];c.moveTo(f.x*W+f.r,f.y*H);c.arc(f.x*W,f.y*H,f.r,0,7)}c.fill();c.lineWidth=.8;c.stroke()}
function loop(t){raf=0;const dt=Math.min(.05,(t-t0)/1000||.016);t0=t;read();rest=cl(rest+(W<800&&!still&&t-moved>160?dt*2.2:-dt*5));const o=q;q+=(p-q)*(still?1:Math.min(1,dt*9));sp+=((q-o)/dt-sp)*Math.min(1,dt*6);for(const f of flakes){f.y+=f.v*dt*(1+q*2);f.x-=dt*.03*(1+q*3);if(f.y>1.02){f.y=-.02;f.x=Math.random()*1.2}if(f.x<-.02)f.x=1.02}frame();if(seen&&!still)raf=requestAnimationFrame(loop)}
// 手機切到別的分頁或 App 再回來，動畫可能停住：太久沒動就重新開始
const kick=()=>{if(raf&&performance.now()-t0>400){cancelAnimationFrame(raf);raf=0}if(!raf&&seen)raf=requestAnimationFrame(loop)};addEventListener('scroll',()=>{moved=performance.now();kick()},{passive:true});addEventListener('pageshow',e=>{if(e.persisted)size();kick()});document.addEventListener('visibilitychange',()=>{if(!document.hidden)kick()});let w0=0;addEventListener('resize',()=>{if(innerWidth!==w0||innerWidth>800){w0=innerWidth;size()}});
// 用 Tab 走到某張吊椅時，把它帶到畫面中間
seats.forEach((s,i)=>s.querySelector('a').addEventListener('focus',e=>{if(e.target.matches(':focus-visible'))to(i)}));const to=i=>scrollTo({top:ride.offsetTop+(i+A())/(P.length+A())*.9*(ride.offsetHeight-H),behavior:'instant'});
new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;kick()}).observe(ride);w0=innerWidth;size();kick();
// 樣式晚到或畫面高度改變時重新量，吊椅才不會跑到畫面外
new ResizeObserver(()=>{if(stage.clientHeight!==H||stage.clientWidth!==W)size()}).observe(stage);
})();
