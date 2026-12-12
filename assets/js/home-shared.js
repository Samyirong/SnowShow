// 各種首頁共用的雪場資料與國旗
window.SNOW_HOME=(()=>{
  const R=window.SNOW_RESORTS||[],G=window.SNOW_SHARED_GALLERIES||[];
  const gallery=r=>r.sharedGalleryId?G.find(g=>g.id===r.sharedGalleryId)||r:r;
  const years=[...new Set(R.flatMap(r=>r.years))].sort();
  const byYear=y=>R.filter(r=>r.years.includes(y));
  const small=s=>s.replace('images/resorts/','images/small/resorts/');
  const short=r=>({5:'布勒山',36:'惠斯勒',12:'燒額山',20:'樂天 ARAI'}[r.id]||r.name);
  // 小圖不一定存在，失敗時退回原圖
  const img=(src,alt,cls='')=>`<img class="${cls}" src="${small(src)}" alt="${alt}" loading="lazy" onerror="this.onerror=null;this.src='${src}'">`;
  // 國旗用 SVG 畫（Windows 不顯示國旗表情符號），畫布 30×20，小尺寸下省略細節
  const star=(x,y,r)=>`<path fill="#fff" d="M${Array.from({length:14},(_,i)=>{const a=i*Math.PI/7-Math.PI/2,q=i%2?r*.45:r;return(x+Math.cos(a)*q).toFixed(1)+' '+(y+Math.sin(a)*q).toFixed(1)}).join('L')}Z"/>`;
  const flags={
  '日本':'<path fill="#fff" d="M0 0h30v20H0z"/><circle cx="15" cy="10" r="6" fill="#bc002d"/>',
  '加拿大':'<path fill="#fff" d="M0 0h30v20H0z"/><path fill="#d80621" d="M0 0h7.5v20H0zM22.5 0H30v20h-7.5zM15 3l1.5 2.8 1.6-.8-.7 4 2-2 .5 1.3 2-.3-.8 2.2.9.6-3.5 2.8.4 1.3-3.5-.5.1 3h-1l.1-3-3.5.5.4-1.3L8 10.800l.9-.6L8.100 8l2 .3.5-1.300 2 2-.7-4 1.600.8z"/>',
  '美國':'<path fill="#fff" d="M0 0h30v20H0z"/><path stroke="#b22234" stroke-width="2.2" d="M0 1.100h30M0 5.500h30M0 10h30M0 14.500h30M0 18.900h30"/><path fill="#3c3b6e" d="M0 0h13v11H0z"/><path stroke="#fff" stroke-width="1.300" stroke-dasharray="1.300 1.900" d="M1.700 2.500h11M1.700 5.500h11M1.700 8.500h11"/>',
  '澳洲':'<path fill="#012169" d="M0 0h30v20H0z"/><path stroke="#fff" stroke-width="2.4" d="M0 0l15 10M15 0L0 10"/><path stroke="#e4002b" stroke-width="1" d="M0 0l15 10M15 0L0 10"/><path stroke="#fff" stroke-width="4" d="M7.500 0v10M0 5h15"/><path stroke="#e4002b" stroke-width="2.200" d="M7.500 0v10M0 5h15"/>'+star(7.5,15,3)+star(22.5,3.5,1.7)+star(18.500,8.500,1.7)+star(26.500,7.500,1.7)+star(22.5,16,2)};
  const flag=(n,at='')=>`<svg class="flag" ${at} viewBox="0 0 30 20" aria-hidden="true">${flags[n]}<path d="M.5.5h29v19H.5z" fill="none" stroke="#163a52"/></svg>`;
  // 每種玩法自己的照片，清單在 home-photos.js
  const play=(page,key)=>{const a=window.SNOW_PLAY?.[page]?.[key];return a&&{src:'images/'+a[0],alt:a[1]}};
  return{R,G,play,gallery,years,byYear,small,short,img,flag};
})();
