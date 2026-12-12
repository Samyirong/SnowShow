// 稜線、路標、十秒三種首頁共用的雪場資料整理
window.SNOW_HOME=(()=>{
  const R=window.SNOW_RESORTS||[],G=window.SNOW_SHARED_GALLERIES||[];
  const gallery=r=>r.sharedGalleryId?G.find(g=>g.id===r.sharedGalleryId)||r:r;
  const years=[...new Set(R.flatMap(r=>r.years))].sort();
  const byYear=y=>R.filter(r=>r.years.includes(y));
  const small=s=>s.replace('images/resorts/','images/small/resorts/');
  const short=r=>({5:'布勒山',36:'惠斯勒',12:'燒額山',20:'樂天 ARAI'}[r.id]||r.name);
  // 小圖不一定存在，失敗時退回原圖
  const img=(src,alt,cls='')=>`<img class="${cls}" src="${small(src)}" alt="${alt}" loading="lazy" onerror="this.onerror=null;this.src='${src}'">`;
  return{R,G,gallery,years,byYear,small,short,img};
})();
