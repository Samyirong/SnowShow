(() => {
const {R,G,play:own,short,img}=SNOW_HOME,$=s=>document.querySelector(s),v=$('video'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
// 首屏只輪播橫式實拍；照片剪輯與軌跡動畫留在影像頁
const order=[36,4,32,30,14,18,20,1,21,17,33,8,10,15,31],clips=order.map(id=>{const r=R.find(x=>x.id===id);return{r,...r.videos.find(x=>x.kind==='video'&&x.width>x.height)}});
let i=0,paused=still;
$('.strip').innerHTML=clips.map((c,n)=>`<button type="button" data-n="${n}">${short(c.r)}</button>`).join('');const bs=[...document.querySelectorAll('.strip button')];
function play(n){i=n;const c=clips[n];v.poster=c.poster;v.src=c.src;$('.big').textContent=short(c.r).replace(/[溫温]泉|滑雪場/,'');$('.meta p').textContent=`${c.year}，${c.title}`;$('#go').href='resort.html?id='+c.r.id;
 bs.forEach((b,k)=>{b.style.setProperty('--p',0);k===n?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current')});const s=$('.strip'),b=bs[n];s.scrollTo({left:b.offsetLeft-s.clientWidth/2+b.offsetWidth/2,behavior:still?'auto':'smooth'});if(!paused)v.play().catch(e=>{if(e.name==='NotAllowedError'){paused=true;label()}})}
const label=()=>$('#pp').textContent=paused?'播放':'暫停';
v.addEventListener('timeupdate',()=>v.duration&&bs[i].style.setProperty('--p',v.currentTime/v.duration));v.addEventListener('ended',()=>play((i+1)%clips.length));
$('.strip').addEventListener('click',e=>{const b=e.target.closest('button');if(b)play(+b.dataset.n)});
$('#pp').addEventListener('click',()=>{paused=!paused;paused?v.pause():v.play();label()});
new IntersectionObserver(([e])=>{if(!paused)e.isIntersecting?v.play().catch(()=>{}):v.pause()}).observe($('.hero'));
label();play(0);
$('.wall').innerHTML=[...R,...G].filter(a=>a.photos?.length).sort((a,b)=>b.photos[0].year-a.photos[0].year).map(a=>{const id=a.lat?a.id:R.find(r=>r.sharedGalleryId===a.id).id,p=own('wall',id)||a.photos[0];return`<a href="resort.html?id=${id}">${img(p.src,p.alt)}<span>${a.lat?short(a):a.name.replace('連通雪域','')}</span></a>`}).join('');
})();
