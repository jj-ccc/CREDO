(()=>{
'use strict';
const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s));
const app=document.documentElement;
function setTheme(dark){
 app.dataset.theme=dark?'dark':'light';
 $('#theme use').setAttribute('href',dark?'#sun':'#moon');
 $('#theme').setAttribute('aria-label','Switch to '+(dark?'light':'dark')+' theme');
}
setTheme(app.dataset.theme==='dark');
$('#theme').onclick=()=>{
 setTheme(app.dataset.theme!=='dark');
 try{localStorage.setItem('credo-theme',app.dataset.theme)}catch{}
};
function menu(open){
 $('#navigation').classList.toggle('shown',open);
 $('#nav-toggle').setAttribute('aria-expanded',open);
 $('#nav-toggle use').setAttribute('href',open?'#x':'#menu')
}
$('#nav-toggle').onclick=()=>menu(!$('#navigation').classList.contains('shown'));
document.addEventListener('click',e=>{if(!e.target.closest('#nav-toggle'))menu(false)});
window.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
const links=$$('#navigation a');
function current(){
 const sel=links.filter(a=>$(a.hash).getBoundingClientRect().top<Math.max(110,innerHeight*.27)).pop();
 links.forEach(a=>{if(a===sel)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})
}
window.addEventListener('scroll',current,{passive:true});current();
$('#try').addEventListener('click',()=>$('#ratio').focus({preventScroll:true}));
const dialog=$('#detail'),body=$('#detail-body');
dialog.setAttribute('aria-labelledby','detail-title');
function open(title,content,zoom=false){
 $('#detail-title').textContent=title;
 dialog.classList.toggle('zoom',zoom);
 body.replaceChildren(content);dialog.showModal();dialog.scrollTop=0;body.scrollTop=0;body.scrollLeft=0;
}
dialog.querySelector('.close').onclick=()=>dialog.close();
dialog.addEventListener('click',e=>{
 if(e.target!==dialog)return;
 const {x,y,right,bottom}=dialog.getBoundingClientRect();
 if(e.clientX<x||e.clientX>right||e.clientY<y||e.clientY>bottom)dialog.close()
});
$$('.plate').forEach(p=>p.onclick=()=>{
 const image=p.querySelector('img').cloneNode();image.loading='eager';image.removeAttribute('height');image.removeAttribute('width');
 image.onclick=()=>image.classList.toggle('big');
 open(p.dataset.caption,image,true)
});
function pressed(button){
 for(const b of button.parentElement.children)b.setAttribute('aria-pressed',String(b===button))
}
// Figure 8. Path coordinates are derived from the evaluation windows.
const cases=[
 ['Sustained bias','A sensor reads more than twice its usual level. CREDO brings the raised segment back toward the reference while following local fluctuations.','RMSE uses steps 8821–8874, shaded here. The neighboring readings provide context.'],
 ['Slow drift','The reading gradually drifts away from its normal level. RPCA follows the drift, while CREDO brings the estimate closer to the clean signal.','RMSE covers the displayed segment. Missing observations are shown with the original R0 interpolation.'],
 ['Genuine switch','The same SWaT channel changes state in ten steps. RPCA begins its descent early. CREDO keeps all 40 readings intact.','The observation, CREDO and reference curves coincide. Hide individual curves below the chart to compare them.'],
 ['Electrode motion','At 0 dB the interference can be as large as the heartbeat. CREDO recovers the main peaks while suppressing the large excursion between beats.','The 720 samples are from record 118e00. Each signal is centered using its own two-minute segment mean, as in Track C.']
];
let active=0,shown=[true,true,true,true];
function draw(){
 const r=TRACES[active],W=$('#trace').clientWidth,sm=W<580,H=sm?225:296;
 const left=sm?36:54,bottom=31,right=sm?10:22,top=9,w=W-left-right,h=H-top-bottom;
 const axisX=x=>left+w*(x-r.first)/(r.last-r.first),axisY=y=>top+h*(r.high-y)/(r.high-r.low);
 let a='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+cases[active][0]+' on '+r.dataset+', steps '+r.first+' through '+r.last+'"><defs><clipPath id="clip"><rect width="'+w+'" height="'+h+'" x="'+left+'" y="'+top+'"/></clipPath></defs>';
 if(active===0)a+='<rect x="'+axisX(r.focus[0])+'" y="'+top+'" width="'+(axisX(r.focus[1])-axisX(r.focus[0]))+'" height="'+h+'" fill="var(--series)" opacity=".095"/>';
 const ticks=[[10,20,30,40,50,60],[114,114.4,114.8,115.2,115.6],[110,125,140,155,170],[-2,0,2,4,6,8]][active];
 for(const y of ticks){
  const at=axisY(y);
  a+='<path d="M'+left+' '+at+'h'+w+'" stroke="var(--line)" stroke-width=".8"/><text x="'+(left-10)+'" y="'+(at+4)+'" class="axis" text-anchor="end">'+y+'</text>';
 }
 const count=sm?3:6;
 for(let i=0;i<=count;i++){
  const step=Math.round(r.first+(r.last-r.first)*i/count),at=axisX(step);
  a+='<text x="'+at+'" y="'+(H-5)+'" text-anchor="'+(i===0?'start':i===count?'end':'middle')+'" class="axis">'+step+'</text>';
 }
 const colors=['var(--series)','var(--gold)','var(--blue)','var(--ink)'];
 a+='<g clip-path="url(#clip)"><g transform="translate('+left+' '+top+') scale('+w/1000+' '+h/300+')">';
 for(const j of [1,0,2,3])if(shown[j])a+=!r.lines.length ? '<image class="trace-line" data-n="'+j+'" x="0" y="0" width="1000" height="300" preserveAspectRatio="none" href="assets/figures/switch-'+active+'-'+j+'.png"/>' : '<path class="trace-line" data-n="'+j+'" stroke="'+colors[j]+'" d="'+r.lines[j]+'"/>';
 a+='</g></g></svg>';$('#trace').innerHTML=a;
}
function choose(i){
 active=i;shown=[true,true,true,true];
 const r=TRACES[i],names=['Observed',r.model,'CREDO','Clean reference'],colors=['var(--series)','var(--gold)','var(--blue)','var(--ink)'];
 $('#trace-title').textContent=r.dataset+'  /  Channel '+r.channel;
 $('#trace-span').textContent='Steps '+r.first+'–'+r.last+'   ·   Segment RMSE';
 $('#trace-text').textContent=cases[i][1];$('#trace-note').textContent=cases[i][2];
 $('#legend').replaceChildren();
 names.forEach((name,j)=>{
  const b=document.createElement('button');b.type='button';b.setAttribute('aria-pressed','true');b.title='Show or hide '+name;
  b.innerHTML='<i style="--k:'+colors[j]+'"></i>'+name+(j<3?'<span>'+r.errors[j].toFixed(3)+'</span>':'');
  b.onclick=()=>{
   shown[j]=!shown[j];b.setAttribute('aria-pressed',String(shown[j]));
   if(!shown.some(Boolean)){shown=[true,true,true,true];$$('#legend button').forEach(x=>x.setAttribute('aria-pressed','true'))}
   draw()
  };
  $('#legend').appendChild(b)
 });
 draw()
}
$$('#example-tabs button').forEach((button,i)=>button.onclick=()=>{pressed(button);choose(i)});
choose(0);
new ResizeObserver(draw).observe($('#trace'));
// A setting is the unit of comparison. R0 is excluded from the 18 competitors.
const rm=x=>Number(x.toPrecision(4)).toString();
const methods=Object.keys(BENCHMARK[0]).slice(6,-2);
const ds=$('#dataset'),base=$('#baseline'),more=$('#expand');
let track='All',expanded=false,sort=0;
function updateSets(){
 const prior=ds.value;ds.length=1;
 const names=[...new Set(BENCHMARK.filter(r=>track==='All'||r.track===track).map(r=>r.dataset))];
 for(const name of names)ds.add(new Option(name,name));
 if(names.includes(prior))ds.value=prior
}
updateSets();
for(const name of methods.slice().sort((a,b)=>a.localeCompare(b)))base.add(new Option(name,name));
base.add(new Option('R0 · no repair','R0'));
function detail(r){
 const inner=document.createElement('div');
 const names=['CREDO',...methods,'R0'].sort((a,b)=>r[a]-r[b]);
 const rows=names.map(m=>'<tr class="'+(m==='CREDO'?'ours':'')+'"><td>'+m+(m==='R0'?' · reference':'')+'</td><td>'+r[m].toPrecision(6)+'</td></tr>').join('');
 inner.innerHTML='<p>Track '+r.track+'  ·  '+r.inputs+' inputs  ·  Lower RMSE is better</p><table><thead><tr><th>Method</th><th>Mean RMSE</th></tr></thead><tbody>'+rows+'</tbody></table>';
 open(r.dataset+' / '+r.setting,inner)
}
function render(){
 const all=BENCHMARK.filter(r=>(track==='All'||r.track===track)&&(!ds.value||r.dataset===ds.value)).map(r=>{
  const m=base.value||r.best_baseline;
  return {r,m,g:100*(1-r.CREDO/r[m])}
 });
 if(sort!==0)all.sort((a,b)=>sort*(b.g-a.g));
 const mean=all.reduce((s,v)=>s+v.g,0)/all.length;
 $('#agg').innerHTML=all.length+(all.length===1?' setting':' settings')+' &nbsp;·&nbsp; <b>'+mean.toFixed(1)+'%</b> mean reduction';
 const rows=$('#entries');rows.replaceChildren();
 for(const {r,m,g}of all.slice(0,expanded?all.length:8)){
  const el=document.createElement('tr');
  el.innerHTML='<td><button aria-label="Compare all methods on '+r.dataset+' '+r.setting+'">'+r.dataset+'</button></td><td>'+r.setting+'</td><td>'+m+'</td><td>'+rm(r[m])+'</td><td>'+rm(r.CREDO)+'</td><td><div><i><b style="width:'+Math.max(0,g)+'%"></b></i><span>'+g.toFixed(1)+'%</span></div></td>';
  el.onclick=()=>detail(r);rows.appendChild(el)
 }
 more.hidden=all.length<=8;more.textContent=expanded?'Show fewer settings ↑':'Show all '+all.length+' settings ↓';
 more.setAttribute('aria-expanded',String(expanded));
}
$$('#filters button').forEach(b=>b.onclick=()=>{track=b.dataset.track;ds.value='';pressed(b);updateSets();expanded=false;render()});
ds.onchange=()=>{expanded=true;render()};base.onchange=render;
$('#sort').onclick=()=>{
 sort=sort===0?1:sort===1?-1:0;
 $('#sort span').textContent=sort===1?'↓':sort===-1?'↑':'↕';
 $('#sort').parentElement.setAttribute('aria-sort',sort===1?'descending':sort===-1?'ascending':'none');
 render()
};
more.onclick=()=>{expanded=!expanded;render();if(!expanded)$('#results').scrollIntoView()};
render();
window.addEventListener('beforeprint',()=>{expanded=true;render()})
})();
