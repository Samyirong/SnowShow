(() => {
const {years,byYear,short,img}=SNOW_HOME,$=s=>document.querySelector(s),r='images/resorts/',c='images/companions/';
const photo={2026:r+'whistler/mountain-panorama',2025:r+'furano/frosted-ridge',2024:r+'ishiuchi-maruyama/blue-sky-valley',2023:r+'ishiuchi-maruyama/extra-layered-snow-peaks',2020:r+'nozawa-onsen/2020-06',2019:r+'myoko-suginohara/2019-04',2018:r+'hakuba-happo/2018-02',2016:r+'niseko/2016-01',2015:r+'niseko/2015-02',2014:r+'appi-kogen/2014-01',2013:c+'2013-img_3221',2012:c+'2012-img_2814',2011:c+'2011-r0027244',2010:c+'2010-cimg3224',2008:c+'2008-eldora'};
const svg=$('.ridge svg'),g=svg.querySelector('g'),NS='http://www.w3.org/2000/svg';let W,H,year=2026;
const pad=()=>innerWidth<800?.06:.045,X=y=>W*(pad()+(1-2*pad())*(y-2008)/18);
const noise=x=>{let v=0,a=1,f=.011;for(let i=0;i<5;i++){v+=a*Math.abs(((Math.sin(x*f+i*9.1)*1.7+Math.sin(x*f*1.73+i*4))%1));a*=.52;f*=2.1}return v/2};
const top_=y=>{const n=byYear(y).length;return H*(1-(.2+.085*n)*(innerWidth<800?.66:1))};
function height(x){let h=H*.12;for(const y of years){const p=H-top_(y),w=W*(.062+.015*byYear(y).length),d=Math.abs(x-X(y))/w;if(d<2)h=Math.max(h,p*Math.max(0,1-d*.62))}return h}
function draw(){W=svg.clientWidth;H=svg.clientHeight;let d=`M0 ${H}`;const xs=new Set(years.map(X));for(let x=0;x<=W;x+=5)xs.add(x);
 for(const x of [...xs].sort((a,b)=>a-b)){const near=Math.min(...years.map(y=>Math.abs(X(y)-x)));d+=`L${x} ${H-height(x)+noise(x)*H*.055*Math.min(1,near/14)}`}
 $('#rc path').setAttribute('d',d+`L${W} ${H}Z`);const t=Math.min(...years.map(top_));g.querySelectorAll('image').forEach(i=>{i.setAttribute('y',t);i.setAttribute('width',W);i.setAttribute('height',H-t)});pin()}
function pin(){const t=H-height(X(year)),l=year===2026?84:34;Object.assign($('.pin').style,{left:X(year)+'px',top:t-l+'px',height:l+'px'});$('.pin b').textContent=year;$('.pin b').style.marginLeft=Math.min(0,W-34-X(year))+'px'}
function pick(y){y=years.reduce((a,b)=>Math.abs(b-y)<Math.abs(a-y)?b:a);year=y;$('.base input').value=y;
 let im=g.querySelector(`[data-y="${y}"]`);if(!im){im=document.createElementNS(NS,'image');im.dataset.y=y;im.setAttribute('href',photo[y]+'.webp');im.setAttribute('preserveAspectRatio','xMidYMid slice');g.append(im);draw();im.getBoundingClientRect()}
 g.append(im);g.querySelectorAll('image').forEach(i=>i.classList.toggle('on',i===im));pin();
 const rs=byYear(y);$('.now').innerHTML=`<strong>${y}，${rs.length} 座雪場</strong><ul>${rs.map(a=>`<li><a href="resort.html?id=${a.id}">${short(a)}</a></li>`).join('')}</ul>`}
const at=e=>{const b=svg.getBoundingClientRect(),y=Math.round(2008+((e.clientX-b.left)/W-pad())/(1-2*pad())*18),n=years.reduce((a,c)=>Math.abs(c-y)<Math.abs(a-y)?c:a);if(n!==year)pick(n)};
$('.ridge').addEventListener('pointermove',at);$('.ridge').addEventListener('pointerdown',at);
// 略過沒有紀錄的年份，方向鍵才不會卡住
$('.base input').addEventListener('keydown',e=>{const s={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];if(s){e.preventDefault();pick(years[Math.max(0,Math.min(years.length-1,years.indexOf(year)+s))])}});
$('.base input').addEventListener('input',e=>pick(+e.target.value));addEventListener('resize',draw);W=svg.clientWidth;H=svg.clientHeight;pick(2026);
$('#list').innerHTML=[...years].reverse().map(y=>`<div class="winter"><b>${y}</b><ul>${byYear(y).map(a=>`<li><a href="resort.html?id=${a.id}">${short(a)}</a></li>`).join('')}</ul>${img(photo[y]+'.webp','')}</div>`).join('');
})();
