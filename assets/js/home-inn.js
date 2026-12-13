(()=>{
// 每個雪季一扇窗：年份、地方、一句話、照片說明
const ROOMS=[
[2010,'苗場、神樂','白色飯店的腳下，就是雪道。','雪道旁的白色高樓飯店'],
[2011,'長野','餐廳窗外掛著冰柱，雪一路鋪到樹林邊。','餐廳的大窗外掛著冰柱，雪地後面是樹林'],
[2012,'苗場、神樂','滑完回家那天，江戶小路的燈籠亮著。','屋簷下掛著兩排亮著的白色燈籠'],
[2013,'白馬','門口的雪鏟成兩堆，有人正要出門。','積雪中的米色小屋，門口站著一個穿雪衣的人'],
[2014,'安比高原','黃色的高樓，抬頭才看得到頂。','雪地裡的黃色高樓飯店和一棵大樹'],
[2015,'北海道','滑累了，整個人捲進棉被裡。','朋友裹著白色棉被睡著了'],
[2016,'藏王','斜屋頂下的房間，沙發夠大家一起坐。','斜屋頂下的飯店房間，有沙發和床'],
[2018,'白馬','圍著圓桌煮火鍋，先乾一杯。','五位朋友圍著圓桌吃火鍋、舉杯'],
[2019,'妙高','窗外是雪，屋裡爐火正旺。','燒著柴火爐的客廳，窗外積著厚雪'],
[2020,'長野','暖爐亮著，長桌等大家坐下。','老屋的飯廳，有煤油暖爐、長桌和紙拉門'],
[2023,'越後湯澤','榻榻米上，棉被排成一排。','寬敞的榻榻米房間，棉被沿著窗排成一排'],
[2024,'越後湯澤','柴火爐燒著，整間屋子都是暖的。','老屋客廳中央燒著柴火爐'],
[2025,'北海道','兩座高塔，站在星野的雪山前。','藍天下的兩座高塔，後面是有雪道的山'],
[2026,'惠斯勒','沙發留給滑累的人。','有大窗和沙發的客廳']
].map(([y,at,line,alt])=>({y,at,line,alt})).reverse();
// 房間裡的合照：年份、檔名編號、說明；地方和那年的房間不同時才另外寫。-s 是小圖
const TABLES=[[2010,44,'圍著吃的一鍋'],[2010,73,'餐廳裡的大桌'],[2010,74,'鍋子上桌，先合照'],[2011,75,'冰柱旁的一餐'],[2012,46,'滑完先碰杯'],
[2012,47,'面對雪道的早餐'],[2012,76,'大家靠過來'],[2013,52,'原木屋裡的晚餐'],[2013,77,'原木屋的餐廳'],[2013,78,'原木牆邊的一桌'],
[2013,79,'柴火爐邊'],[2014,55,'一整桌人的晚餐'],[2014,80,'和室裡的長桌'],[2014,81,'看到蟹腳的表情'],[2015,57,'長桌晚餐'],
[2015,58,'窗邊的一餐'],[2016,82,'堆滿蔬菜的鍋'],[2016,83,'窗外是雪的晚餐'],[2016,84,'圓桌上的零食','北海道'],[2016,85,'菜都擺好了'],
[2018,86,'火鍋還沒開'],[2018,87,'再拍一張'],[2019,63,'在屋裡煮的晚餐'],[2019,88,'食堂裡擠一張'],[2019,89,'窗邊的火鍋'],
[2019,90,'圍著木桌'],[2019,91,'有人玩，有人要工作'],[2020,66,'擺滿桌的燒肉'],[2020,67,'木屋裡的晚餐'],[2020,92,'圍爐邊的長桌'],
[2023,69,'窗外一整排雪山'],[2023,93,'老屋的客廳'],[2023,94,'腳抬高，休息'],[2024,70,'老屋裡的晚餐'],[2024,95,'燈下的宵夜'],
[2024,96,'廚房邊的一餐'],[2024,97,'打一圈麻將'],[2024,98,'有人在廚房忙'],[2025,99,'雪林窗邊的一餐'],[2025,100,'大口吃螃蟹'],
[2025,101,'比讚的一桌'],[2025,102,'滿滿一盤'],[2025,103,'窗外都是雪'],[2025,104,'一大盤蟹腳'],[2025,105,'大窗邊的餐廳'],
[2025,106,'自助餐檯'],[2025,107,'整面玻璃的餐廳'],[2025,108,'晚上的餐廳'],[2026,72,'圍一圈吃晚餐'],[2026,109,'圍一圈，再一張'],
[2026,110,'大家擠進鏡頭'],[2026,111,'烤雞和柳橙汁'],[2026,112,'柳橙汁乾杯'],[2026,113,'顧著一鍋湯'],[2026,114,'客廳裡邊吃邊聊'],
[2026,115,'看球賽的晚上'],[2026,116,'惠斯勒的客廳']
].map(([y,n,name,at])=>({y,name:at?`${name}，${at}`:name,src:`images/inn/table-${n}.webp`,small:`images/inn/table-${n}-s.webp`}));
// 迴轉台的食物：年份、檔名編號、菜名；地方和那年的房間不同時才另外寫
const DISHES=[[2010,1,'咖哩飯'],[2010,43,'每樣都想點的櫥窗'],[2011,3,'自助餐，什麼都拿一點'],[2011,117,'自助餐，再拿一輪'],[2011,118,'志賀的兩支玻璃瓶'],
[2013,6,'鮭魚卵海膽鮪魚丼'],[2013,7,'滿滿的海膽丼'],[2013,48,'雪山前的冰淇淋'],[2013,49,'海鮮丼'],[2013,50,'切好的牛肉'],
[2013,51,'滿滿一大鍋'],[2013,119,'淋著醬汁的一條魚'],[2013,120,'金色小杯，碰一下'],[2014,9,'一盤一盤的小菜'],[2014,10,'霜淇淋'],
[2014,53,'煎牛排'],[2014,121,'堆成山的蟹腳'],[2014,122,'罐裝濃縮咖啡'],[2015,11,'披薩','苗場、神樂'],[2015,12,'溏心蛋拉麵'],
[2015,13,'白湯拉麵'],[2015,14,'海膽軍艦'],[2015,15,'一疊吃完的壽司盤'],[2015,56,'現烤大蝦'],[2015,59,'木桶啤酒'],
[2015,123,'飛機上先喝一杯'],[2016,16,'壽喜燒'],[2016,17,'蔬菜拉麵'],[2016,18,'叉燒拉麵','北海道'],[2016,19,'淋滿醬汁的蛋包飯','北海道'],
[2016,60,'大家的啤酒'],[2016,61,'披薩','北海道'],[2016,62,'排得長長的晚餐'],[2016,124,'一桌的鍋和小菜'],[2016,125,'串起來的玉蒟蒻'],
[2018,20,'一鍋蛋粥'],[2018,21,'漢堡排'],[2018,22,'插著小旗子的咖哩'],[2018,23,'一人分一碗'],[2018,126,'圓鍋烤肉'],
[2018,127,'八方的肉片丼飯'],[2018,128,'紅罐子碰在一起'],[2018,129,'火鍋前先乾杯'],[2019,24,'大家的火鍋'],[2019,25,'滑完先乾杯'],
[2019,130,'橘色的一鍋，大家分'],[2020,27,'海苔叉燒拉麵'],[2020,28,'冒著煙的土鍋'],[2020,64,'漢堡排飯'],[2020,65,'粉紅色的霜淇淋'],
[2020,131,'撒滿海苔的丼飯'],[2020,132,'竹籃蕎麥麵'],[2020,133,'兩顆甜煮豆'],[2020,134,'玻璃瓶牛奶乾杯'],[2023,29,'炸豬排定食'],
[2023,30,'滑蛋丼飯'],[2023,31,'醬油拉麵'],[2023,68,'淋滿醬汁的蛋包飯'],[2023,135,'滑蛋丼配湯'],[2023,136,'半熟蛋肉片丼'],
[2024,32,'一大碗草莓'],[2024,33,'厚切炸豬排'],[2024,34,'看著雪山吃午餐'],[2024,35,'山頂的霜淇淋'],[2024,137,'雪山前的冰可樂'],
[2025,36,'握壽司'],[2025,37,'味噌拉麵'],[2025,38,'厚切豬排咖哩'],[2025,39,'三杯啤酒'],[2025,71,'一人一支霜淇淋'],
[2025,138,'炸排咖哩'],[2025,139,'擺滿托盤的早餐'],[2025,140,'加了蛋的拉麵'],[2025,141,'滑蛋炸雞丼'],[2025,142,'檸檬炸雞'],
[2025,143,'紅通通的蟹腳'],[2025,144,'拉花咖啡'],[2025,145,'炸雞，靠近一點'],[2025,146,'雪地裡的熱咖啡'],[2026,40,'起司漢堡'],
[2026,41,'一盤肉丸'],[2026,42,'牛排'],[2026,147,'可頌三明治'],[2026,148,'肉和生菜'],[2026,149,'滿桌的肉和青菜'],
[2026,150,'一大盤雞翅'],[2026,151,'肉排配青菜'],[2026,152,'起司薯條和三明治'],[2026,153,'紅鍋裡的肉']
].map(([y,n,name,at])=>({y,name,at:at||ROOMS.find(r=>r.y===y).at,src:`images/inn/dish-${String(n).padStart(2,'0')}.webp`}));
const $=s=>document.querySelector(s),still=matchMedia('(prefers-reduced-motion:reduce)').matches,wait=ms=>new Promise(r=>setTimeout(r,ms));

// 窗戶：最近兩年在閣樓，往下依序排到最早一年。第一次點開燈，再點一次走進去
const night=$('.night'),say=$('.say'),btn=$('.all');
ROOMS.forEach((r,i)=>{const b=r.b=document.createElement('button');b.type='button';b.className='win';b.innerHTML=`<span class="pane"><img src="images/inn/window-${r.y}.webp" alt=""><i></i><i></i></span><b>${r.y}</b>`;b.setAttribute('aria-label',`${r.y} 年，${r.at}，開燈`);b.onclick=()=>r.on?enter(i):light(r);(i<2?$('.attic'):$('.rooms')).append(b)});
let running=false;
function light(r){r.on=true;r.b.classList.add('on');r.b.setAttribute('aria-label',`${r.y} 年，${r.at}，走進房間`);night.classList.add('any');const left=ROOMS.filter(a=>!a.on).length;
 if(!left){night.classList.add('full');say.textContent='整間旅館都亮了。走進哪一晚都可以，肚子餓掀紅暖簾，想泡湯掀紫色的「ゆ」。';btn.hidden=true}
 else if(!running)say.textContent=`${r.y} 年，${r.at}。${r.line}再點一次，走進去看看。`}
btn.onclick=async()=>{if(running)return;running=true;for(const r of ROOMS.filter(a=>!a.on).sort(()=>Math.random()-.5)){if(r.on)continue;light(r);if(!still)await wait(170)}running=false};

// 房間
const room=$('.room');let at=0;
function fill(i){at=(i+ROOMS.length)%ROOMS.length;const r=ROOMS[at];if(!r.on)light(r);const im=room.querySelector('figure img');im.src=`images/inn/room-${r.y}.webp`;im.alt=r.alt;$('#rt').innerHTML=`${r.y}<span>${r.at}</span>`;room.querySelector('.line').textContent=r.line;
 room.querySelector('.ate').innerHTML=TABLES.map((t,k)=>t.y===r.y?`<button type="button" aria-pressed="false" data-table="${k}"><img src="${t.small}" alt="">${t.name}</button>`:'').join('');room.querySelector('.lk').href='companions.html?year='+r.y;
 room.querySelectorAll('[data-go]').forEach(b=>{const n=ROOMS[(at+ +b.dataset.go+ROOMS.length)%ROOMS.length];b.textContent=`${b.dataset.go<0?'上一間':'下一間'} ${n.y}`});room.scrollTop=0}
// 點合照，左邊換成那張；再點一次換回房間
function look(b){const r=ROOMS[at],t=TABLES[b.dataset.table],im=room.querySelector('figure img'),on=b.getAttribute('aria-pressed')==='false';room.querySelectorAll('[data-table]').forEach(o=>o.setAttribute('aria-pressed',on&&o===b));
 im.src=on?t.src:`images/inn/room-${r.y}.webp`;im.alt=on?t.name:r.alt;room.querySelector('.line').textContent=on?`${t.name}。`:r.line;if(innerWidth<=800)room.scrollTo({top:0,behavior:still?'instant':'smooth'})}
function enter(i){fill(i);room.showModal()}
room.addEventListener('click',e=>{const g=e.target.closest('[data-go]'),m=e.target.closest('[data-table]');if(g)fill(at+ +g.dataset.go);else if(m)look(m);else if(e.target===room||e.target.closest('.shut'))room.close()});
room.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')fill(at-1);if(e.key==='ArrowRight')fill(at+1)});
room.addEventListener('close',()=>ROOMS[at].b.focus({preventScroll:true}));

// 暖簾
const noren=$('.noren');noren.onclick=async()=>{noren.classList.add('open');if(!still)await wait(480);$('#diner').scrollIntoView({behavior:still?'instant':'smooth'});await wait(1300);noren.classList.remove('open')};

// 迴轉台：盤子離開左邊就從右邊回來，被拿走的轉出畫面後由後面的補上
const belt=$('.belt'),big=$('.big'),stack=$('.stack'),sum=$('.sum'),again=$('.again');let line=[],gap=200,seen=false,hold=0,drag=null,moved=0,taken=[];
const order=DISHES.map((d,i)=>({d,k:i*17%DISHES.length})).sort((a,b)=>a.k-b.k).map(a=>a.d);
order.forEach((d,i)=>{const b=d.b=document.createElement('button');d.c=['#1f5d8c','#e9a928','#2f7d5b','#7b4a9a','#1d2b4a'][i%5];b.type='button';b.className='plate';b.style.setProperty('--c',d.c);b.setAttribute('aria-label',`${d.name}，${d.y} 年，${d.at}`);b.innerHTML='<img alt="" draggable="false">';b.onclick=e=>{if(e.detail&&moved>8)return;take(d)};
 b.onfocus=()=>{if(!b.matches(':focus-visible'))return;hold=performance.now()+6e4;if(!line.includes(d))return;shift(d.x-belt.clientWidth/2+gap/2)};b.onblur=()=>hold=0;belt.append(b)});
function shift(n){const W=belt.clientWidth;line.forEach(d=>d.x-=n);line=line.filter(d=>!(taken.includes(d)&&(d.x<-gap||d.x>W)));if(!line.length)return;
 const by=f=>line.reduce((m,d)=>f(m.x,d.x)===m.x?m:d);
 for(let i=0;i<line.length;i++){const l=by(Math.min);if(l.x>=-gap)break;l.x=Math.max(by(Math.max).x+gap,W)}
 for(let i=0;i<line.length&&n<0;i++){const l=by(Math.min),r=by(Math.max);if(l.x<=0||r.x<=W)break;r.x=l.x-gap}
 line.forEach(d=>{d.b.style.transform=`translateX(${d.x.toFixed(1)}px)`;if(seen&&!d.in&&d.x<W+gap*2){d.in=1;d.b.firstChild.src=d.src}})}
function measure(){gap=(belt.firstChild.offsetWidth||180)*1.16;line=order.filter(d=>!taken.includes(d));line.forEach((d,i)=>d.x=i*gap+gap*.1);shift(0)}
function take(d){if(taken.includes(d))return;const back=document.activeElement===d.b&&d.b.matches(':focus-visible');taken.push(d);
 if(!still){const f=d.b.getBoundingClientRect(),t=big.getBoundingClientRect(),g=d.b.cloneNode(true);g.removeAttribute('aria-label');g.setAttribute('aria-hidden','true');g.tabIndex=-1;g.style.cssText+=`;position:fixed;left:${f.left}px;top:${f.top}px;width:${f.width}px;height:${f.height}px;margin:0;transform:none;z-index:40;pointer-events:none;transform-origin:0 0`;document.body.append(g);g.animate([{transform:'none'},{transform:`translate(${t.left-f.left}px,${t.top-f.top}px) scale(${t.width/f.width})`}],{duration:420,easing:'cubic-bezier(.3,.8,.3,1)'}).onfinish=()=>{g.remove();serve(d)}}else serve(d);
 d.b.classList.add('gone');if(back){const n=order.indexOf(d);for(let i=1;i<order.length;i++){const o=order[(n+i)%order.length];if(!taken.includes(o)){o.b.focus();break}}}count()}
function serve(d){big.classList.add('has');big.style.setProperty('--c',d.c);big.innerHTML=`<img src="${d.src}" alt="">`;$('.what').innerHTML=`<b>${d.name}</b><span>${d.y} 年，${d.at}</span>`}
function count(){const n=taken.length,y=new Set(taken.map(d=>d.y)).size;stack.innerHTML='';stack.classList.toggle('many',n>22);for(let i=0;i<n;i+=11){const s=document.createElement('span');s.innerHTML=taken.slice(i,i+11).map(d=>`<i style="--c:${d.c}"></i>`).join('');stack.append(s)}
 sum.textContent=n===order.length?`${n} 盤全部吃完，${y} 個冬天都在肚子裡了。`:n?`今晚吃了 ${n} 盤，走過 ${y} 個冬天。`:'桌上還是空的。';again.hidden=!n}
again.onclick=()=>{taken=[];order.forEach(d=>d.b.classList.remove('gone'));measure();big.className='big';big.innerHTML='';$('.what').innerHTML='<b>還沒拿</b><span>先拿一盤吧。</span>';count();belt.scrollIntoView({block:'center',behavior:still?'instant':'smooth'})};
belt.addEventListener('pointerdown',e=>{drag={x:e.clientX,l:e.clientX};moved=0});
addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x;moved=Math.max(moved,Math.abs(dx));if(moved>8){shift(drag.l-e.clientX);drag.l=e.clientX}});
['pointerup','pointercancel'].forEach(t=>addEventListener(t,()=>{drag=null}));
belt.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY)){e.preventDefault();shift(e.deltaX)}},{passive:false});
const touch=matchMedia('(hover:none)').matches;let bt=0,br=0;const roll=t=>{br=0;const dt=Math.min(.05,(t-bt)/1000);bt=t;if(!drag&&t>hold&&(touch||!belt.matches(':hover')))shift(dt*46);if(seen)br=requestAnimationFrame(roll)};
new IntersectionObserver(e=>{seen=e[0].isIntersecting;if(seen){shift(0);if(!still&&!br){bt=performance.now();br=requestAnimationFrame(roll)}}},{rootMargin:'200px'}).observe(belt);

// 下雪
const cv=$('.snow'),c=cv.getContext('2d');let W,H,D,F=[],vis=false,sr=0,st=0;
function size(){D=Math.min(2,devicePixelRatio||1);W=night.clientWidth;H=night.clientHeight;cv.width=W*D;cv.height=H*D;F=Array.from({length:Math.min(130,W/8)},()=>({x:Math.random()*W,y:Math.random()*H,r:1+Math.random()*2.4,k:Math.random()*6}));measure()}
const fall=t=>{sr=0;const dt=Math.min(.05,(t-st)/1000);st=t;c.setTransform(D,0,0,D,0,0);c.clearRect(0,0,W,H);c.fillStyle='#fffffff0';c.beginPath();for(const p of F){p.y+=dt*(16+p.r*13);p.x+=Math.sin(t/1400+p.k)*dt*12;if(p.y>H)p.y=-5;c.moveTo(p.x+p.r,p.y);c.arc(p.x,p.y,p.r,0,7)}c.fill();if(vis)sr=requestAnimationFrame(fall)};
if(!still)new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis&&!sr){st=performance.now();sr=requestAnimationFrame(fall)}}).observe(night);
new ResizeObserver(size).observe(night);size();count();
})();
