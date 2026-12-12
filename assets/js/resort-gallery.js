(() => {
const {$,small,make,picture,name,cover,when,places,chips,rows,viewer}=SnowRoom;
const resorts=window.SNOW_RESORTS||[],all=[...resorts.filter(r=>!r.sharedGalleryId),...(window.SNOW_SHARED_GALLERIES||[])];
const list=places(all).flatMap(({place,color,list})=>list.map(a=>({...a,place,color,label:name(a),cover:cover(a)})));
const full=list.filter(a=>a.photos.length),bare=list.filter(a=>!a.photos.length);
const link=(a,text)=>{const e=make('a','',text);e.href=`resort.html?${a.memberIds?'group':'id'}=${encodeURIComponent(a.id)}`;return e};
const q=new URLSearchParams(location.search),id=q.get('id'),group=q.get('group');
if(id!==null||group!==null)album();else shelves();

// 相簿牆
function shelves(){
 let place='全部';const box=$('#shelves'),input=$('#find'),names=[...new Set(full.map(a=>a.place))];
 chips($('#places'),['全部',...names].map(n=>[n,n]),place,n=>{place=n;draw()});
 function card(a,n,of){
  const li=make('li'),e=link(a),book=make('span','book'),inside=make('span','inside'),cover=make('span','cover'),tag=make('span','tag'),info=make('i');
  // 電腦一排三本，湊不滿時最前面改成一排兩本；手機一排兩本，多出來的那本放大
  if(of%3===1&&of>1?n<4:of%3===2?n<2:of===1)li.classList.add('wide');
  if(!n||of%2===0&&n===of-1)li.classList.add('big');
  book.style.setProperty('--c',a.color);const next=a.photos.find(p=>p!==a.cover),size='(max-width:800px) 90vw, 44vw';
  // 封面底下那張要翻開才看得到，滑鼠移過來才載入
  if(next)e.addEventListener('pointerenter',ev=>{if(ev.pointerType==='mouse'&&!inside.firstChild)inside.append(picture({...next,alt:''},size,false))});
  cover.append(picture(a.cover,size));book.append(inside,cover);info.append(make('span','',when(a.years)+'，'),make('span','',`${a.photos.length} 張`));tag.append(make('b','',a.label),info);e.append(book,tag);li.append(e);return li}
 function draw(){
  const t=input.value.trim().toLocaleLowerCase(),hit=a=>(place==='全部'||a.place===place)&&[a.name,a.label,...(a.memberNames||[]),a.country,a.country==='日本'?a.place:'',...a.years].join(' ').toLocaleLowerCase().includes(t);
  box.replaceChildren();let total=0;
  for(const p of names){const set=full.filter(a=>a.place===p&&hit(a));if(!set.length)continue;total+=set.length;
   const s=make('section','shelf'),ul=make('ul','albums');ul.append(...set.map((a,i)=>card(a,i,set.length)));s.append(make('h2','',p),ul);box.append(s)}
  if(!total)box.append(make('p','none','架上沒有這一本，換個名字或年份找找看。'));
  if(place==='全部'&&!t&&bare.length){const p=make('p','bare','去過，但還沒放照片的：');bare.forEach((a,i)=>p.append(i?'、':'',link(a,a.label)));box.append(p)}
  $('#found').textContent=place==='全部'&&!t?'':`找到 ${total} 本相簿`}
 input.oninput=draw;draw()}

// 翻開的一本
function album(){
 const member=resorts.find(r=>String(r.id)===id);if(member?.sharedGalleryId){location.replace('resort.html?group='+encodeURIComponent(member.sharedGalleryId));return}
 $('#catalog').hidden=true;$('#album').hidden=false;document.body.classList.add('open');
 const a=list.find(a=>group!==null?a.memberIds&&a.id===group:!a.memberIds&&String(a.id)===id);
 if(!a){$('#name').textContent='架上沒有這本相簿。';$('#when').textContent='回到相簿牆，再挑一本吧。';$('#tomap').hidden=$('.paper').hidden=true;return}
 document.title=`${a.label}風景 — SnowShow`;$('#name').textContent=a.label;
 $('#when').textContent=`${a.country==='日本'?a.place:a.country}，${a.years.join('、')}${a.photos.length?`，${a.photos.length} 張照片`:''}`;
 $('#tomap').href='snowmap.html?id='+(a.memberIds?.[0]||a.id);
 const why=$('#why');if(a.memberIds)why.textContent='這兩座雪場連在一起滑，照片分不出是在哪一座拍的，所以放在同一本。';else if(!a.photos.length)why.textContent='這座山滑過了，照片還沒放上來。';why.hidden=!why.textContent;
 let shown=a.photos;const box=$('#photos'),years=[...new Set(a.photos.map(p=>p.year).filter(Boolean))].sort((x,y)=>y-x);
 const words=p=>(years.length>1&&p.year?`${p.year}，`:'')+p.alt.replace(/^20\d{2} 年/,'').replace(/，未逐張定位|（影片擷取）/g,'');
 const open=viewer(i=>{box.querySelectorAll('button')[i]?.focus({preventScroll:true});box.querySelectorAll('figure')[i]?.scrollIntoView({block:'nearest',behavior:'instant'})});
 const draw=()=>rows(box,shown.map(p=>p.ratio||1.5),(k,size)=>{const f=make('figure'),b=make('button'),w=words(shown[k]);b.type='button';b.setAttribute('aria-label',`放大：${w}`);b.append(picture(shown[k],size,k>1));b.onclick=()=>open(shown.map(p=>({...p,words:words(p)})),k);f.append(b,make('figcaption','',w));return f});
 if(years.length>1){$('#years').hidden=false;chips($('#years'),[['','全部年份'],...years.map(y=>[y,y])],'',y=>{shown=y?a.photos.filter(p=>p.year===y):a.photos;draw()})}
 draw();small.addEventListener('change',draw);
 // 上一本、下一本
 const k=full.indexOf(a);[[-1,'上一本'],[1,'下一本']].forEach(([d,t])=>{const b=full[((k<0&&d<0?0:k)+d+full.length)%full.length],e=link(b),s=make('span','',b.label);s.prepend(make('small','',t));e.append(picture({...b.cover,alt:''},'50vw'),s);$('#turn').append(e)});
}
})();
