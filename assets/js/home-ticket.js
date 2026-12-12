(()=>{
const {R,play,gallery,img,flag}=SNOW_HOME,$=s=>document.querySelector(s),row=$('.row'),K=window.SNOW_KEEPSAKES||[],still=matchMedia('(prefers-reduced-motion:reduce)').matches;
// 票紙顏色代表地區
const area={'北海道':['#a9d8ee',[1,2,3,4,31,32,35]],'山形':['#ffd23f',[30]],'岩手':['#ffd23f',[33]],'新潟':['#ff9b78',[6,7,8,9,10,11,17,19,20,21,22]],'長野':['#f3eee6',[12,13,14,15,16,18,23,24,25,26,27,28,29]],'維多利亞':['#a8d99a',[5]],'科羅拉多':['#a8d99a',[34]],'卑詩省':['#a8d99a',[36]]};
const where=id=>Object.entries(area).find(([,v])=>v[1].includes(id));
const name=r=>({5:'布勒山',36:'惠斯勒',26:'白馬 Cortina',20:'樂天 ARAI'}[r.id]||r.name);
const list=[...R].sort((a,b)=>Math.max(...b.years)-Math.max(...a.years)||b.lat-a.lat);
row.innerHTML=list.map((r,i)=>{const[a,[c]]=where(r.id),g=gallery(r),n=name(r),y=Math.max(...r.years),p=play('ticket',r.id),kept=K.find(k=>k[3]===r.id),old=r.years.filter(v=>v!==y);
 const href=r.id===34?'companions.html?year=2008':'resort.html?id='+r.id;
 return`<li class="ticket" data-y="${y}" style="--c:${c};--fs:${n.length>7?36:n.length>5?46:n.length>4?54:70}px;--n:${n.length}"><div class="flip"><button type="button" class="side front" aria-label="${n}，${r.years.join('、')}，翻到背面"><i>${flag(r.country)}${r.country}<br>${a}</i><b>${n}</b><em><strong>${y}</strong>${old.length?'也在 '+old.join('、')+' 來過':'來過一個雪季'}</em></button><div class="side back" inert>${p?img(p.src,p.alt):`<p class="none">這座山沒有留下照片，只記得滑過。</p>`}<div><span>${flag(r.country)}${n}</span>${p||g.videos?.length?`<a href="${href}">${r.id===34?'看那年合照':p?'看雪場相簿':'看雪場短片'}</a>`:''}${kept?`<button type="button" data-kept="${r.id}">${kept[0][0]==='t'?'看真的票根':'看留下的地圖'}</button>`:''}<button type="button">翻回正面</button></div></div></div></li>`}).join('');
const T=[...row.children];
// 真的留著的票根和地圖，攤開來看
const src=k=>`images/keepsakes/${k[0]}.webp`,look=$('.look');let at=0,from=null;
[['.tix','t'],['.maps','m']].forEach(([s,c])=>{$(s).innerHTML=K.map((k,i)=>k[0][0]!==c?'':`<li style="--w:${(k[4]/k[5]).toFixed(3)};--t:${((i*47)%7-3)*.55}deg"><button type="button" data-i="${i}" aria-label="放大：${k[1]}${k[2]?'，'+k[2]:''}"><img src="${src(k)}" width="${k[4]}" height="${k[5]}" alt="" loading="lazy"></button></li>`).join('')});
function show(i,el){at=(i+K.length)%K.length;const k=K[at],im=look.querySelector('img'),a=look.querySelector('a');im.src=src(k);im.width=k[4];im.height=k[5];im.style.setProperty('--w',k[4]/k[5]);im.alt=(k[0][0]==='t'?'雪票：':'地圖或摺頁：')+k[1];look.querySelector('b').textContent=k[1];look.querySelector('span').textContent=k[2];a.hidden=!k[3];a.href='resort.html?id='+k[3];if(el)from=el;if(!look.open)look.showModal()}
$('.kept').addEventListener('click',e=>{const b=e.target.closest('button');if(b)show(+b.dataset.i,b)});
look.addEventListener('click',e=>{const g=e.target.dataset.go;if(e.target===look||g==='0')look.close();else if(g)show(at+ +g)});
look.addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();show(at+d)}});look.addEventListener('close',()=>from?.focus({preventScroll:true}));
row.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||moved)return;if(b.dataset.kept){show(K.findIndex(k=>k[3]===+b.dataset.kept),b);return}const t=b.closest('.ticket'),on=t.classList.toggle('on'),f=t.querySelector('.front'),k=t.querySelector('.back');f.inert=on;k.inert=!on;(on?k.querySelector('button'):f).focus({preventScroll:true})});
// 捲動時票會晃，停下來慢慢靜止
let a=0,v=0,last=0,run=false;T.forEach((t,i)=>t.k=.75+((i*37)%10)/18);
function swing(){const x=row.scrollLeft,d=x-last;last=x;v+=(Math.max(-9,Math.min(9,d*.35))-a)*.09;v*=.9;a+=v;T.forEach(t=>t.style.setProperty('--r',(a*t.k).toFixed(2)+'deg'));if(Math.abs(a)+Math.abs(v)+Math.abs(d)>.03)requestAnimationFrame(swing);else{run=false;T.forEach(t=>t.style.setProperty('--r','0deg'))}}
const ys=[...new Set(list.map(r=>Math.max(...r.years)))];$('.ctl').innerHTML='<span>找哪一年</span>'+ys.map(y=>`<button type="button" data-y="${y}">${y}</button>`).join('');
const Y=[...document.querySelectorAll('.ctl button')],pad=()=>parseFloat(getComputedStyle(row).paddingLeft);
function mark(y){Y.forEach(b=>b.dataset.y==y?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'))}
let lock=0;
row.addEventListener('scroll',()=>{if(!still&&!run){run=true;requestAnimationFrame(swing)}if(Date.now()>lock){const x=row.scrollLeft+pad();mark((T.find(t=>t.offsetLeft+t.offsetWidth/2>x)||T.at(-1)).dataset.y)}});
$('.ctl').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;lock=Date.now()+1200;mark(b.dataset.y);row.scrollTo({left:T.find(t=>t.dataset.y===b.dataset.y).offsetLeft-pad(),behavior:still?'auto':'smooth'})});
let moved=false,sx=null,sl;row.addEventListener('pointerdown',e=>{moved=false;if(e.pointerType==='mouse'&&e.button===0){sx=e.clientX;sl=row.scrollLeft}});
addEventListener('pointermove',e=>{if(sx===null)return;if(Math.abs(e.clientX-sx)>6){moved=true;row.classList.add('drag')}if(moved)row.scrollLeft=sl-(e.clientX-sx)});addEventListener('pointerup',()=>{sx=null;row.classList.remove('drag')});row.addEventListener('dragstart',e=>e.preventDefault());row.addEventListener('click',e=>{if(moved&&e.target.closest('a'))e.preventDefault()});
mark(ys[0]);
// 第一張先翻到背面，讓人知道票可以翻
T[0].classList.add('on');T[0].querySelector('.front').inert=true;T[0].querySelector('.back').inert=false;
})();
