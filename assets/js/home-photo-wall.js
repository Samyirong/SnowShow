(()=>{
const C=window.SNOW_COMPANIONS,$=s=>document.querySelector(s),W='#fff',K='#111';
// 每年一張：照片檔名、收合時對準的位置、雪衣顏色、文字色
const pick={2008:['2008-eldora','64% 60%','#c9252d',W],2010:['2010-cimg3224','32% 60%','#d63a22',W],2011:['2011-r0027244','76% 50%','#b81f2c',W],2012:['2012-img_2868','50% 60%','#dc3a2c',W],2013:['2013-img_1350-2','63% 45%','#c8d42a',K],2014:['2014-img_1048','50% 65%','#a82a36',W],2015:['2015-img_1469','12% 50%','#1d55bd',W],2016:['2016-zao','18% 50%','#f0ab1f',K],2018:['2018-1517112451307','24% 60%','#f5921e',K],2019:['2019-20190127_092917','86% 55%','#f26a1b',K],2020:['2020-nagano','50% 45%','#1a4cae',W],2023:['2023-1674910258622_original','46% 82%','#31589c',W],2024:['2024-img_1199','52% 60%','#c08a52',K],2025:['2025-img_2661','42% 65%','#edc02c',K],2026:['2026-whistler-mountains','52% 58%','#ee7a1c',K]};
const list=C.years.filter(y=>pick[y.year]).map(y=>({...y,p:y.photos.find(p=>p.src.includes(pick[y.year][0])),s:pick[y.year]}));
// 手機版收合成橫條時，對準臉或雪鏡的高度
const my={2008:55,2010:42,2011:34,2012:36,2013:34,2014:46,2015:40,2016:40,2018:38,2019:52,2020:30,2023:78,2024:60,2025:46,2026:50};
// 手機先載小圖，點開的那一年再換成原圖
const phone=matchMedia('(max-width:800px)'),small=s=>phone.matches?window.snowSmall(s):s;
const wall=$('.wall');
wall.innerHTML=list.map((y,i)=>{const[fx,fy]=y.s[1].split(' ');return`<button type="button" data-i="${i}" style="--fx:${fx};--fy:${fy};--my:${my[y.year]}%"><img src="${i===list.length-1?y.p.src:small(y.p.src)}" alt="${y.p.alt}"><span><i>20</i>${String(y.year).slice(2)}</span></button>`}).join('');
const btn=[...wall.children];let now=list.length-1;
function size(){const h=wall.clientHeight-6,max=innerWidth*(innerWidth<1150?.48:.64);btn.forEach((b,i)=>b.style.setProperty('--w',Math.round(Math.min(max,Math.max(h*.8,h*list[i].p.width/list[i].p.height)))+'px'))}
const full=i=>{const m=btn[i].firstElementChild,s=list[i].p.src;if(m.getAttribute('src')!==s)m.src=s};
phone.addEventListener('change',()=>{if(!phone.matches)btn.forEach((_,i)=>full(i))});
function show(i){now=i;full(i);const y=list[i],r=document.documentElement.style;btn.forEach((b,k)=>b.setAttribute('aria-pressed',k===i));r.setProperty('--jacket',y.s[2]);r.setProperty('--on',y.s[3]);
 $('.say').innerHTML=`<strong>${y.title}</strong><span>${y.place.replace(' · ','，')}</span><a href="companions.html?year=${y.year}">看 ${y.year} 年的合照</a>`}
wall.addEventListener('click',e=>{const b=e.target.closest('button');if(b)show(+b.dataset.i)});
wall.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!d)return;e.preventDefault();const n=Math.max(0,Math.min(list.length-1,now+d));show(n);btn[n].focus({preventScroll:innerWidth>800})});
$('.trio').innerHTML=['moment-jump','moment-cheers','moment-lift'].map(id=>C.moments.find(m=>m.id===id)).map(m=>`<figure><img src="${small(m.src)}" alt="${m.alt}" loading="lazy"><figcaption>${m.caption}</figcaption></figure>`).join('');
addEventListener('resize',size);show(now);size();document.fonts?.ready.then(size);
})();
