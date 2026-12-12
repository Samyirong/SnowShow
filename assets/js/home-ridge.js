(() => {
const {years,byYear,short,img}=SNOW_HOME,$=s=>document.querySelector(s),r='images/resorts/',c='images/companions/';
const photo={2026:r+'whistler/mountain-panorama',2025:r+'furano/frosted-ridge',2024:r+'ishiuchi-maruyama/blue-sky-valley',2023:r+'ishiuchi-maruyama/extra-layered-snow-peaks',2020:r+'nozawa-onsen/2020-06',2019:r+'myoko-suginohara/2019-04',2018:r+'hakuba-happo/2018-02',2016:r+'niseko/2016-01',2015:r+'niseko/2015-02',2014:r+'appi-kogen/2014-01',2013:c+'2013-img_3221',2012:c+'2012-img_2814',2011:c+'2011-r0027244',2010:c+'2010-cimg3224',2008:c+'2008-eldora'};
const box=$('.peaks'),still=matchMedia('(prefers-reduced-motion:reduce)').matches,imgs={},count=Object.fromEntries(years.map(y=>[y,byYear(y).length]));let W,H,year=2026,shown=0,z=0;
const pad=()=>innerWidth<800?.06:.045,X=y=>W*(pad()+(1-2*pad())*(y-2008)/18);
const noise=x=>{let v=0,a=1,f=.011;for(let i=0;i<5;i++){v+=a*Math.abs(((Math.sin(x*f+i*9.1)*1.7+Math.sin(x*f*1.73+i*4))%1));a*=.52;f*=2.1}return v/2};
const top_=y=>{const n=count[y];return H*(1-(.2+.085*n)*(innerWidth<800?.66:1))};
function height(x){let h=H*.12;for(const y of years){const p=H-top_(y),w=W*(.062+.015*count[y]),d=Math.abs(x-X(y))/w;if(d<2)h=Math.max(h,p*Math.max(0,1-d*.62))}return h}
// 稜線只在尺寸改變時重算；換年份只切換照片，不重畫遮罩
function draw(){const w=box.clientWidth,h=box.clientHeight;if(w===W&&h===H)return;W=w;H=h;let d=`M0 ${H}`;const px=years.map(X),xs=new Set(px);for(let x=0;x<=W;x+=5)xs.add(x);
 for(const x of [...xs].sort((a,b)=>a-b)){const near=Math.min(...px.map(p=>Math.abs(p-x)));d+=`L${x.toFixed(1)} ${(H-height(x)+noise(x)*H*.055*Math.min(1,near/14)).toFixed(1)}`}
 box.style.clipPath=`path("${d}L${W} ${H}Z")`;const t=Math.min(...years.map(top_));box.style.setProperty('--h',H-t+'px');pin()}
function pin(){const t=H-height(X(year)),l=year===2026?84:34,p=$('.pin');p.style.height=l+'px';p.style.transform=`translate(${X(year)}px,${t-l}px)`;$('.pin b').textContent=year;$('.pin b').style.marginLeft=Math.min(0,W-34-X(year))+'px'}
// 先解碼再顯示，淡入時才不會停頓；手機用小圖，沒有小圖就退回原圖
function load(y){if(imgs[y])return imgs[y];const im=new Image(),src=photo[y]+'.webp',s=innerWidth<800?src.replace('images/','images/small/'):src;im.alt='';im.draggable=false;im.src=s;box.append(im);
 const ready=im.decode().catch(()=>{if(s===src)return;im.src=src;return im.decode().catch(()=>{})});return imgs[y]={im,ready}}
function show(y){load(y).ready.then(()=>{if(y!==year||y===shown)return;const {im}=imgs[y],first=!shown;shown=y;im.style.zIndex=++z;im.classList.add('on');
 const done=()=>{if(shown===y)box.querySelectorAll('.on').forEach(i=>i!==im&&i.classList.remove('on'))};if(still||first)return done();im.animate({opacity:[0,1]},{duration:350,easing:'ease-out'}).finished.then(done,()=>{})})}
// 滑鼠或手指碰到稜線後，從目前年份往外依序準備其他照片
let warm=false;async function prepare(){if(warm)return;warm=true;for(const y of [...years].sort((a,b)=>Math.abs(a-year)-Math.abs(b-year)))await load(y).ready}
function pick(y){y=years.reduce((a,b)=>Math.abs(b-y)<Math.abs(a-y)?b:a);$('.base input').value=y;if(y===year&&shown)return;if(y!==year)$('.pin').classList.add('move');year=y;show(y);pin();
 const rs=byYear(y);$('.now').innerHTML=`<strong>${y}，${rs.length} 座雪場</strong><ul>${rs.map(a=>`<li><a href="resort.html?id=${a.id}">${short(a)}</a></li>`).join('')}</ul>`}
const at=e=>{const y=Math.round(2008+(e.clientX/W-pad())/(1-2*pad())*18),n=years.reduce((a,c)=>Math.abs(c-y)<Math.abs(a-y)?c:a);if(n!==year)pick(n)};
['pointerenter','pointerdown','focusin'].forEach(t=>$('.hero').addEventListener(t,prepare,{once:true}));
$('.ridge').addEventListener('pointermove',at);$('.ridge').addEventListener('pointerdown',at);
// 略過沒有紀錄的年份，方向鍵才不會卡住
$('.base input').addEventListener('keydown',e=>{const s={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];if(s){e.preventDefault();pick(years[Math.max(0,Math.min(years.length-1,years.indexOf(year)+s))])}});
$('.base input').addEventListener('input',e=>pick(+e.target.value));addEventListener('resize',draw);draw();pick(2026);
$('#list').innerHTML=[...years].reverse().map(y=>`<div class="winter"><b>${y}</b><ul>${byYear(y).map(a=>`<li><a href="resort.html?id=${a.id}">${short(a)}</a></li>`).join('')}</ul>${img(photo[y]+'.webp','')}</div>`).join('');
})();
