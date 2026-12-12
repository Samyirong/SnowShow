// 放映室：一張拉下來的投影幕，下面一排一排的片子，點哪支放哪支
(() => {
const {$,still,small,make,picture,name,rows}=SnowRoom;
// 先放好看的，其他照資料順序；雪太白、看不清的排最後
const FIRST=['whistler','nozawa-onsen','niseko','hakuba-goryu-47','furano','joetsu-kokusai','hakuba-happo','madarao-kogen','maiko','kagura-2015','sugadaira-kogen','niseko-2015','iwappara','hoshino-tomamu','akakura-onsen','myoko-suginohara','togakushi','mt-buller','naeba-2015'],LAST=['naeba','asarigawa','okushiga-route'];
const key=c=>c.src.split('/').pop().replace('-10s.mp4',''),rank=c=>{const a=FIRST.indexOf(key(c)),b=LAST.indexOf(key(c));return a>=0?a:b>=0?900+b:500};
const films=[...(window.SNOW_RESORTS||[]),...(window.SNOW_SHARED_GALLERIES||[])].flatMap(r=>(r.videos||[]).map(v=>({...v,r}))).sort((a,b)=>rank(a)-rank(b));
if(!films.length)return;
const film=$('#film'),sheet=$('.sheet'),play=$('#play'),reel=$('#reel');let now=0,chosen=false,paused=still,seen=false;
const say=f=>f.kind==='route'?f.title.replace(/^20\d{2} | · .*/g,'')+'，軌跡動畫':f.title,poster=f=>(small.matches&&window.snowSmall||String)(f.poster);
const start=()=>{if(seen&&!paused)film.play().catch(()=>{if(film.paused)label()})},label=()=>play.textContent=film.paused&&paused?'播放':'暫停';
function load(i){now=(i+films.length)%films.length;const f=films[now];sheet.style.setProperty('--r',f.shape);$('#oops').hidden=true;film.poster=poster(f);film.src=f.src;film.setAttribute('aria-label',`${name(f.r)}，${say(f)}`);
 $('#name').textContent=name(f.r);$('#what').textContent=`${f.year}，${say(f)}`;$('#album').href=`resort.html?${f.r.memberIds?'group':'id'}=${encodeURIComponent(f.r.id)}`;
 reel.querySelectorAll('button').forEach((b,k)=>b.setAttribute('aria-pressed',k===now));start()}
const turn=i=>{chosen=true;paused=false;load(i);label()};
$('#prev').onclick=()=>turn(now-1);$('#next').onclick=()=>turn(now+1);
play.onclick=()=>{paused=!film.paused;paused?film.pause():(seen=true,start());label()};sheet.onclick=()=>play.click();
// 自己挑過之後，放完會接下一支；沒碰過就重放這一支，不多用流量
film.onended=()=>chosen?load(now+1):(film.currentTime=0,start());film.onerror=()=>{if(film.getAttribute('src'))$('#oops').hidden=false};
$('#count').textContent=`${films.length} 支短片，想看哪座山？`;
const draw=()=>{rows(reel,films.map(f=>f.tile),(k,size)=>{const f=films[k],fig=make('figure'),b=make('button'),cap=make('figcaption','',name(f.r));b.type='button';b.setAttribute('aria-label',`放映${name(f.r)}，${say(f)}`);b.setAttribute('aria-pressed',k===now);b.append(picture({src:f.poster},size));cap.append(make('span','',`${f.year}`));b.onclick=()=>{turn(k);$('.screen').scrollIntoView({block:'center',behavior:still?'instant':'smooth'})};fig.append(b,cap);return fig},{wide:5.4,narrow:2.1,lead:false})};
draw();small.addEventListener('change',draw);load(0);label();
new IntersectionObserver(e=>{seen=e[0].isIntersecting;seen?start():film.pause()},{threshold:.25}).observe($('.screen'));
const longs=[...document.querySelectorAll('.long video')];longs.forEach(v=>v.onplay=()=>{paused=true;film.pause();label();longs.forEach(o=>o!==v&&o.pause())});
})();
