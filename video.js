// 相簿裡那座山的短片。全部的短片在 video.html（assets/js/films.js）
(() => {
const {$,make,small}=SnowRoom,q=new URLSearchParams(location.search),box=$('#resort-film-players');
const album=q.get('group')!==null?(window.SNOW_SHARED_GALLERIES||[]).find(g=>g.id===q.get('group')):(window.SNOW_RESORTS||[]).find(r=>String(r.id)===q.get('id'));
if(!box||!album?.videos?.length)return;
const players=album.videos.map(clip=>{
 const f=make('figure'),v=make('video'),say=clip.kind==='route'?clip.title.replace(/^20\d{2} | · .*/g,'')+'，軌跡動畫':clip.title,err=make('p','','影片暫時打不開，'),a=make('a','','直接開啟影片');
 f.style.setProperty('--r',clip.shape);v.controls=v.playsInline=v.muted=true;v.preload='none';v.poster=(small.matches&&window.snowSmall||String)(clip.poster);v.src=clip.src;v.setAttribute('aria-label',say);
 err.hidden=true;a.href=clip.src;err.append(a,'。');v.onerror=()=>err.hidden=false;v.onplay=()=>players.forEach(o=>o!==v&&o.pause());
 f.append(v,make('figcaption','',`${clip.year}，${say}`),err);box.append(f);return v});
$('#resort-films-section').hidden=false;
})();
