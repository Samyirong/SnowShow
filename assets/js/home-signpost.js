(() => {
const {R,short}=SNOW_HOME,$=s=>document.querySelector(s),rad=Math.PI/180,home=[25.033,121.565];
const km=r=>{const a=Math.sin((r.lat-home[0])*rad/2)**2+Math.cos(home[0]*rad)*Math.cos(r.lat*rad)*Math.sin((r.lng-home[1])*rad/2)**2;return Math.round(12742*Math.asin(Math.sqrt(a)))};
const list=R.map(r=>({...r,km:km(r)})).sort((a,b)=>a.km-b.km),fmt=n=>n.toLocaleString('en')+' 公里';
$('#post').innerHTML=[[36,'r'],[4,'r'],[10,'l'],[34,'r'],[5,'l']].map(([id,d])=>{const r=list.find(x=>x.id===id);return`<li class="${d}"><a class="sign" href="resort.html?id=${id}"><b>${short(r)}</b><span>${fmt(r.km)}</span></a></li>`}).join('');
const cs=['全部',...new Set(R.map(r=>r.country))];let now='全部';
$('.tools').innerHTML=cs.map(c=>`<button type="button" data-c="${c}">${c} ${c==='全部'?R.length:R.filter(r=>r.country===c).length}</button>`).join('');
function show(){document.querySelectorAll('.tools button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===now));$('.rows').innerHTML=list.filter(r=>now==='全部'||r.country===now).map(r=>`<a href="resort.html?id=${r.id}"><b>${short(r)}</b><span>${fmt(r.km)}</span></a>`).join('')}
$('.tools').addEventListener('click',e=>{const b=e.target.closest('button');if(b){now=b.dataset.c;show()}});show();
})();
