// 一年一串：合照用夾子夾在繩子上，最近的一年在最上面
(() => {
const {$,still,small,make,picture,chips,rows,viewer}=SnowRoom,data=window.SNOW_COMPANIONS;if(!data)return;
const LABEL={12:'燒額山',34:'Eldora',6:'舞子',7:'岩原',10:'苗場',11:'神樂',16:'菅平高原',17:'杉之原',18:'斑尾高原',23:'八方尾根',30:'藏王',32:'二世谷',33:'安比高原',35:'KIRORO',36:'惠斯勒'};
const tidy=t=>t.replace(/ · /g,'，').replace(/／/g,'、'),years=[...data.years].sort((a,b)=>b.year-a.year).map(y=>({...y,photos:[...y.photos]}));
years.find(y=>y.year===2018)?.photos.push({...data.hero,caption:'白馬，飄雪裡的五個人'});
const shots=years.flatMap(y=>y.photos.map(p=>({...p,words:`${y.year}，${tidy(p.caption)}`}))),moments=data.moments.map(p=>({...p,words:`${p.year}，${p.caption}`}));
let from;const open=viewer(()=>from?.focus({preventScroll:true}));
const shot=(p,size,set,eager)=>{const b=make('button'),i=set.findIndex(s=>s.id===p.id);b.type='button';b.setAttribute('aria-label',`放大：${set[i].words}`);b.append(picture(p,size,!eager));b.onclick=()=>{from=b;open(set,i)};return b};
years.forEach((y,n)=>{
 const s=make('section','year'),head=make('div','head'),words=make('div'),line=make('div','line'),links=make('p','to');s.id='y'+y.year;
 words.append(make('h3','',y.title),make('p','',tidy(y.place).replace('，',' ')));y.resorts.forEach(id=>{const a=make('a','',(LABEL[id]||'雪場')+'相簿');a.href='resort.html?id='+id;links.append(a)});head.append(make('h2','',`${y.year}`),words,links);
 line.innerHTML='<svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 3Q50 63 100 3" fill="none" stroke="#f7ead2" stroke-width="4" vector-effect="non-scaling-stroke"/></svg>';
 const total=y.photos.reduce((t,p)=>t+p.width/p.height,0);let x=0;
 y.photos.forEach((p,k)=>{const r=p.width/p.height,f=make('figure');
  // 繩子中間低，兩邊高；夾子跟著繩子的高度。桌機上照片大約佔畫面中間的 --span
  const span=Math.min(.92,total*.34),u=.5-span/2+span*(x+r/2)/total;x+=r;
  f.style.cssText=`--r:${r.toFixed(3)};--drop:${(120*u*(1-u)).toFixed(1)}px;--t:${[-1.2,.9,-.6,1.3][(n+k)%4]}deg`;f.append(shot(p,small.matches?'88vw':`${Math.round(92*r/Math.max(total,2.7))}vw`,shots,!n),make('figcaption','',tidy(p.caption)));line.append(f)});
 s.append(head,line);$('#strings').append(s)});
const jump=(y,how)=>$('#y'+y).scrollIntoView({block:'start',behavior:how||(still?'instant':'smooth')}),mark=chips($('#years'),years.map(y=>[y.year,y.year]),years[0].year,y=>jump(y));
const draw=()=>rows($('#moments'),moments.map(p=>p.width/p.height),(k,size)=>{const f=make('figure');f.append(shot(moments[k],size,moments),make('figcaption','',moments[k].words));return f},{wide:4.2,lead:false});draw();small.addEventListener('change',draw);
// 從首頁的合照進來時，直接到那一年
const want=new URLSearchParams(location.search).get('year');if(years.some(y=>String(y.year)===want)){mark(want);const now=()=>jump(want,'instant');requestAnimationFrame(now);addEventListener('load',now,{once:true});document.fonts?.ready.then(now)}
})();
