// 掛在牆上的雪場地圖：拉遠時一個地方一根圖釘，拉近才一座一座分開
(() => {
const {$,still,small,make,picture,name,cover,when,places,chips}=SnowRoom;
const resorts=window.SNOW_RESORTS||[],shared=window.SNOW_SHARED_GALLERIES||[],q=new URLSearchParams(location.search);
// 以太平洋為中心，美洲才不會跑到另一邊
const at=r=>[r.lat,r.lng<0?r.lng+360:r.lng],album=r=>shared.find(g=>g.id===r.sharedGalleryId)||r;
const groups=places(resorts).filter(p=>p.list[0].country==='日本'),japan=resorts.filter(r=>r.country==='日本');
const order=[...groups.flatMap(g=>g.list),...resorts.filter(r=>r.country!=='日本')];
const views=[['日本',japan],...groups.map(g=>[g.place,g.list]),...['加拿大','美國','澳洲'].map(c=>[c,resorts.filter(r=>r.country===c)]),['整個世界',resorts]];
let map,layer,tall;const pins=new Map;

// 右邊的清單
const list=$('#list'),find=$('#find'),buttons=new Map;
[...groups.map(g=>[g.place,g.list]),['加拿大、美國、澳洲',resorts.filter(r=>r.country!=='日本')]].forEach(([p,rs])=>{const s=make('section'),ul=make('ul');
 rs.forEach(r=>{const li=make('li'),b=make('button');b.type='button';b.append(make('b','',name(r)),make('span','',when(r.years)));b.onclick=()=>{pick(r,true);if(small.matches)$('.frame').scrollIntoView({block:'center',behavior:still?'instant':'smooth'})};buttons.set(r.id,b);li.append(b);ul.append(li)});s.append(make('h2','',p),ul);list.append(s)});
find.oninput=()=>{const t=find.value.trim().toLocaleLowerCase();let n=0;resorts.forEach(r=>{const g=groups.find(g=>g.list.includes(r)),hit=[r.name,r.country,g?.place||'',...r.years].join(' ').toLocaleLowerCase().includes(t);buttons.get(r.id).parentNode.hidden=!hit;n+=hit});
 list.querySelectorAll('section').forEach(s=>s.hidden=!s.querySelector('li:not([hidden])'));list.dataset.empty=n?'':'沒有這座雪場，換個名字或年份找找看。';$('#found').textContent=t?`找到 ${n} 座雪場`:''};

// 選中的雪場：一張照片卡
const card=$('#card');
function close(){card.hidden=true;buttons.forEach(b=>b.removeAttribute('aria-current'));pins.forEach(m=>m.getElement()?.classList.remove('on'))}
function pick(r,move){
 close();const a=album(r),b=buttons.get(r.id);b.setAttribute('aria-current','true');
 if(!small.matches)list.scrollTo({top:b.offsetTop-list.clientHeight/2,behavior:still?'instant':'smooth'});
 const words=make('div'),go=make('a','',a.photos.length?'翻這本相簿':'看這座山的紀錄'),x=make('button','','關閉');x.type='button';x.onclick=close;go.href=`resort.html?${a.memberIds?'group':'id'}=${encodeURIComponent(a.id)}`;
 words.append(make('b','',name(r)),make('p','',r.years.join('、')),go,x);card.replaceChildren(...(a.photos.length?[picture(cover(a),'320px',false)]:[]),words);card.hidden=false;
 if(map){if(move)map.setView(at(r),Math.max(map.getZoom(),10),{animate:false});
  // 照片卡蓋到圖釘時，把地圖推開
  const p=map.latLngToContainerPoint(at(r)),f=$('#map').getBoundingClientRect(),k=card.getBoundingClientRect(),y=k.top-f.top-50;if(p.y>y&&p.x<k.right-f.left+20)map.panBy(small.matches?[0,p.y-y]:[p.x-(k.right-f.left)-50,0],{animate:false});
  draw();pins.get(r)?.getElement()?.classList.add('on')}}

// 地方圖釘的牌子拉一條線放到旁邊，擠在一起的長野和新潟才看得清
const PULL={'北海道':[46,-8],'東北':[46,0],'越後湯澤':[50,16],'志賀、野澤、長野':[-34,58],'妙高':[-46,-62],'白馬':[-72,-8]};
// 手機窄，北邊兩塊牌子改放左邊的海上
const PULL_SMALL={...PULL,'北海道':[-34,-6],'東北':[-34,0],'越後湯澤':[34,14],'志賀、野澤、長野':[14,50],'妙高':[-34,-56],'白馬':[-40,-6]};
const pin=(point,text,count,off)=>{const [x,y]=off,e=make('span','pin'+(count?' many':'')),t=make('b','',text);if(count)t.append(make('i','',`${count} 座`));e.style.setProperty('--x',`${x}px`);e.style.setProperty('--y',`${y}px`);if(x<0)e.classList.add('left');
 if(count){const l=make('s');l.style.cssText=`width:${Math.hypot(x,y)}px;rotate:${Math.atan2(y,x)}rad`;e.append(l)}e.append(make('i','dot'),t);
 return L.marker(point,{icon:L.divIcon({className:'spot',html:e,iconSize:[26,26],iconAnchor:[13,13]}),title:text,alt:count?`${text}，${count} 座雪場`:text,riseOnHover:true})};
const mid=rs=>[rs.reduce((s,r)=>s+at(r)[0],0)/rs.length,rs.reduce((s,r)=>s+at(r)[1],0)/rs.length];
function draw(){
 const z=map.getZoom(),far=z<4.5,near=z>=7.5,on=card.hidden?null:[...buttons].find(([,b])=>b.hasAttribute('aria-current'))?.[0];layer.clearLayers();pins.clear();
 if(far)layer.addLayer(pin([38,139],'日本',japan.length,[40,-30]).on('click',()=>go('日本')));
 else if(!near)groups.forEach(g=>layer.addLayer(pin(mid(g.list),g.place,g.list.length,(small.matches?PULL_SMALL:PULL)[g.place]||[46,0]).on('click',()=>go(g.place))));
 // 一座一座的牌子：右、左、上、下找一個不會疊到的位置，都沒有就只留圖釘
 const used=[[map.getSize().x-64,0,map.getSize().x,112]],hits=b=>used.some(u=>b[0]<u[2]&&b[2]>u[0]&&b[1]<u[3]&&b[3]>u[1]),set=order.filter(r=>r.country!=='日本'||near);
 set.forEach(r=>{const p=map.latLngToContainerPoint(at(r));used.push([p.x-11,p.y-11,p.x+11,p.y+11])});
 set.forEach(r=>{const p=map.latLngToContainerPoint(at(r)),t=name(r),w=[...t].reduce((s,c)=>s+(c>' '?17:10),0)+20,h=30;
  const spot=[[17,0,0],[-17,0,1],[-w/2-1,-28,0],[-w/2-1,28,0]].map(([x,y,l])=>({x,y,l,b:l?[p.x+x-w,p.y+y-h/2,p.x+x,p.y+y+h/2]:[p.x+x,p.y+y-h/2,p.x+x+w,p.y+y+h/2]})).find(s=>!hits(s.b)&&s.b[0]>2&&s.b[2]<map.getSize().x-2);
  if(spot)used.push(spot.b);const m=pin(at(r),t,0,spot?[spot.x,spot.y]:[17,0]);const el=m.options.icon.options.html;el.classList.toggle('left',!!spot?.l);el.classList.toggle('bare',!spot);m.on('click',()=>pick(r));pins.set(r,m);layer.addLayer(m);if(r.id===on)m.getElement().classList.add('on')})}
let mark;
function go(view,quiet){const rs=views.find(v=>v[0]===view)[1];if(!quiet)close();mark(view);if(!map)return;
 const s=small.matches,far=view==='日本',pad=far?(s?[[150,40],[60,74]]:[[190,60],[190,50]]):[[70,60],[110,50]];
 if(rs.length===1)map.setView(at(rs[0]),9,{animate:false});
 else if(view==='整個世界')map.fitBounds([[-42,128],[56,262]],{animate:false});
 else map.fitBounds(L.latLngBounds(rs.map(at)),{paddingTopLeft:pad[0],paddingBottomRight:pad[1],maxZoom:11,animate:false});
 draw();if(rs.length===1&&!quiet)pick(rs[0])}
mark=chips($('#views'),views.map(([v])=>[v,v]),'日本',go);

if(window.L){
 map=L.map('map',{dragging:!small.matches,scrollWheelZoom:false,zoomControl:false,zoomSnap:.5}).setView([38,139],6);L.control.zoom({position:'topright',zoomInTitle:'拉近',zoomOutTitle:'拉遠'}).addTo(map);layer=L.layerGroup().addTo(map);
 let bad=0;L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',maxZoom:18}).on('tileerror',()=>{if(++bad>=3)$('#map-error').hidden=false}).on('tileload',()=>{bad=0;$('#map-error').hidden=true}).addTo(map);
 map.on('zoomend',draw);map.on('click',close);
}else $('#map-error').hidden=false;
// 網址可以指定國家或雪場
const r=resorts.find(r=>String(r.id)===q.get('id')),c=q.get('country');
go(r?(groups.find(g=>g.list.includes(r))?.place||r.country):views.some(v=>v[0]===c)?c:'日本',true);if(r){pick(r);if(small.matches)requestAnimationFrame(()=>$('.frame').scrollIntoView({block:'center',behavior:'instant'}))}
})();
