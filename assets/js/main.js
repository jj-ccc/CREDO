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
 ['Slow drift','The reading gradually drifts away from its normal level. RPCA follows the drift, while CREDO brings the estimate closer to the clean signal.','RMSE covers the displayed segment. R0 interpolation fills missing observations in the plot.'],
 ['Genuine switch','The same SWaT channel changes state in ten steps. RPCA begins its descent early. CREDO keeps all 40 readings intact.','The observation, CREDO and reference curves coincide. Hide individual curves using the legend.'],
 ['Electrode motion','At 0 dB the interference can be as large as the heartbeat. CREDO recovers the main peaks while suppressing the large excursion between beats.','The 720 samples are from record 118e00. Each signal is centered using its own two-minute segment mean, as in Track C.']
];
const colors=['var(--series)','var(--gold)','var(--blue)','var(--ink)'];
function drawChart(container,active,shown,large){
 const r=TRACES[active],W=container.clientWidth,sm=W<465,H=large?Math.min(390,Math.max(238,W*.38)):220;
 if(!W)return;
 const clip='window-'+active+(large?'-detail':'');
 const left=active===1?42:30,bottom=30,right=6,top=8,w=W-left-right,h=H-top-bottom;
 const axisX=x=>left+w*(x-r.first)/(r.last-r.first),axisY=y=>top+h*(r.high-y)/(r.high-r.low);
 let a='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+cases[active][0]+' on '+r.dataset+', steps '+r.first+' through '+r.last+'"><defs><clipPath id="'+clip+'" ><rect width="'+w+'" height="'+h+'" x="'+left+'" y="'+top+'"/></clipPath></defs>';
 if(active===0)a+='<rect x="'+axisX(r.focus[0])+'" y="'+top+'" width="'+(axisX(r.focus[1])-axisX(r.focus[0]))+'" height="'+h+'" fill="var(--series)" opacity=".095"/>';
 const ticks=[[10,20,30,40,50,60],[114,114.4,114.8,115.2,115.6],[110,125,140,155,170],[-2,0,2,4,6,8]][active];
 for(const y of ticks){
  const at=axisY(y);
  a+='<path d="M'+left+' '+at+'h'+w+'" stroke="var(--line)" stroke-width=".8"/><text x="'+(left-10)+'" y="'+(at+4)+'" class="axis" text-anchor="end">'+y+'</text>';
 }
 const count=sm?3:(large&&W>670?8:5);
 for(let i=0;i<=count;i++){
  const step=Math.round(r.first+(r.last-r.first)*i/count),at=axisX(step);
  a+='<text x="'+at+'" y="'+(H-5)+'" text-anchor="'+(i===0?'start':i===count?'end':'middle')+'" class="axis">'+step+'</text>';
 }

 a+='<g clip-path="url(#'+clip+')"><g transform="translate('+left+' '+top+') scale('+w/1000+' '+h/300+')">';
 for(const j of [1,0,2,3])if(shown[j])a+=!r.lines.length ? '<image class="trace-line" data-n="'+j+'" x="0" y="0" width="1000" height="300" preserveAspectRatio="none" href="assets/figures/switch-'+active+'-'+j+'.png"/>' : '<path class="trace-line" data-n="'+j+'" stroke="'+colors[j]+'" d="'+r.lines[j]+'"/>';
 a+='</g></g></svg>';container.innerHTML=a;
}

function example(i, large=false,initial=[true,true,true,true]){
 const r=TRACES[i], shown=initial.slice();
 const card=document.createElement('article');
 card.className='window';
 const title=cases[i][0];
 const label=r.dataset+' &nbsp; / &nbsp; Ch. '+r.channel;
 const heading='<div class="window-title"><div><div class="eyebrow">'+String.fromCharCode(65+i)+' &nbsp; · &nbsp; '+label+'</div><h3>'+title+'</h3></div>'+
  '<button class="iconbtn" title="Expand example" aria-label="Expand '+title+'"><svg><use href="#open"/></svg></button></div>';
 card.innerHTML=(large?'':heading)+'<div class="wave"></div>'+
  '<div class="wave-read"><span>Segment RMSE ↓</span><span>Steps '+r.focus[0]+'–'+r.focus[1]+'</span></div>'+
  '<div class="keys" role="group" aria-label="Toggle curves for '+title+'"></div>'+
  '<p>'+cases[i][1]+'</p>'+(large?'<p>'+cases[i][2]+'</p>':'');
 const view=card.querySelector('.wave'), legend=card.querySelector('.keys');
 const draw=()=>drawChart(view,i,shown,large);
 const watcher=new ResizeObserver(draw);
 watcher.observe(view);
 if(large){
  dialog.addEventListener('close',()=>watcher.disconnect(),{once:true})
 }else{
  card.querySelector('button').onclick=()=>open(r.dataset+'  /  Channel '+r.channel+'  ·  '+title,example(i,true,shown));
 }
 ['Observed',r.model,'CREDO','Clean'].forEach((name,j)=>{
  const b=document.createElement('button');
  b.setAttribute('aria-pressed',String(shown[j]));
  b.title='Show or hide '+name;
  b.innerHTML='<i style="--k:'+colors[j]+'"></i>'+name+(j<3?'<span>'+r.errors[j].toFixed(3)+'</span>':'');
  b.onclick=()=>{
   shown[j]=!shown[j];b.setAttribute('aria-pressed',String(shown[j]));
   if(!shown.some(Boolean)){
    shown.fill(true);
    legend.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed','true'))
   }
   draw()
  };
  legend.appendChild(b)
 });
 return card
}
TRACES.forEach((_,i)=>$('#gallery').appendChild(example(i)));

// A setting is the unit of comparison. R0 is excluded from the 18 competitors.
const rm=x=>Number(x.toPrecision(4)).toString();
const methods=Object.keys(BENCHMARK[0]).slice(6,-2);
const ds=$('#dataset'),base=$('#baseline');
let track='All',sort=0;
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
 for(const {r,m,g}of all){
  const el=document.createElement('tr');el.dataset.track=r.track;
  el.innerHTML='<td><button aria-label="Compare all methods on '+r.dataset+' '+r.setting+'">'+r.dataset+'</button></td><td>'+r.setting+'</td><td>'+m+'</td><td>'+rm(r[m])+'</td><td>'+rm(r.CREDO)+'</td><td><div><i><b style="width:'+Math.max(0,g)+'%"></b></i><span>'+g.toFixed(1)+'%</span></div></td>';
  el.onclick=()=>detail(r);rows.appendChild(el)
 }
}
$$('#filters button').forEach(b=>b.onclick=()=>{track=b.dataset.track;ds.value='';pressed(b);updateSets();render()});
ds.onchange=render;base.onchange=render;
$('#sort').onclick=()=>{
 sort=sort===0?1:sort===1?-1:0;
 $('#sort span').textContent=sort===1?'↓':sort===-1?'↑':'↕';
 $('#sort').parentElement.setAttribute('aria-sort',sort===1?'descending':sort===-1?'ascending':'none');
 render()
};
render();

// A track average weights each setting equally. The curves below it show one dataset only.
const tracks=[
 ['A','Row errors','SWaT','Rows affected','%', ['CREDO','Hampel','SHoTClean-B'],[0,.5,1,1.5],6],
 ['B','Cell faults','PSM · Mixed','Cells affected','%', ['CREDO','RPCA','R0'],[0,.25,.5,.75,1],2],
 ['C','ECG noise','NSTDB','Input SNR',' dB',['CREDO','TranAD','R0'],[.2,.5,1,2,5,10,15],1]
];
function trend([id,name,dataset,quantity,unit,names,ticks,start]){
 const samples=EVIDENCE.levels.filter(r=>r.track===id);
 const group=BENCHMARK.filter(r=>r.track===id);
 const mean=group.reduce((a,b)=>a+b.reduction_pct,0)/group.length;
 const size=group.reduce((a,b)=>a+b.inputs,0);
 const node=document.createElement('article');
 node.className='trend';
 node.innerHTML='<div class="eyebrow">'+id+' &nbsp; / &nbsp; '+name+'</div>'+
  '<div class="avg">'+mean.toFixed(1)+'<em>%</em></div>'+
  '<div class="avg-note">Mean reduction · '+group.length+(group.length>1?' settings':' setting')+' · '+size+' inputs</div>'+
  '<div class="chart-name"><h3>'+dataset+'</h3><span>RMSE ↓'+(id==='C'?' · log':'')+'</span></div>'+
  '<div class="line-chart" role="slider" tabindex="0" aria-label="'+dataset+' · '+quantity+'" aria-valuemin="'+samples[0].x+'" aria-valuemax="'+samples.at(-1).x+'"></div>'+
  '<div class="level"><span>'+quantity+'</span><b></b></div><div class="readings"></div>';
 $('#trends').appendChild(node);
 const chart=node.querySelector('.line-chart');
 const key=node.querySelector('.readings');
 const palette=['var(--blue)','var(--series)','var(--grey)'];
 key.innerHTML=names.map((n,j)=>'<div><span><i style="--k:'+palette[j]+'"></i>'+n+'</span><b></b></div>').join('');
 const x=v=>36+266*(v-samples[0].x)/(samples.at(-1).x-samples[0].x);
 const scale=id==='C'?Math.log:(v=>v);
 const y=v=>168-154*(scale(v)-scale(ticks[0]))/(scale(ticks.at(-1))-scale(ticks[0]));
 let svg='<svg viewBox="0 0 322 200" aria-hidden="true">';
 ticks.forEach(v=>{
  svg+='<path d="M36 '+y(v)+'H302" stroke="var(--line)"/><text class="axis" x="28" y="'+(y(v)+4)+'" text-anchor="end">'+v+'</text>';
 });
 samples.forEach(({x:v},k)=>{
  if(id==='A'&&k%2&&k!==samples.length-1)return;
  svg+='<text class="axis" x="'+x(v)+'" y="190" text-anchor="middle">'+v+'</text>'
 });
 svg+='<line class="cursor" y1="7" y2="170" stroke="var(--grey)" stroke-dasharray="2 3"/>';
 for(const j of [2,1,0]){
  const points=samples.map(r=>x(r.x)+','+y(r[names[j]])).join(' ');
  svg+='<polyline fill="none" points="'+points+'" stroke="'+palette[j]+'" stroke-linejoin="round" stroke-width="'+(j?1.65:2.6)+'" '+(j===2?'stroke-dasharray="5 3"':'')+'/>';
  svg+=samples.map((r,k)=>'<circle data-k="'+k+'" cx="'+x(r.x)+'" cy="'+y(r[names[j]])+'" r="2.8" fill="var(--paper)" stroke="'+palette[j]+'" stroke-width="1.7"/>').join('');
 }
 chart.innerHTML=svg+'</svg>';
 const marker=chart.querySelector('line');
 let current;
 function select(k){
  current=Math.max(0,Math.min(samples.length-1,k));
  const row=samples[current];
  marker.setAttribute('x1',x(row.x));marker.setAttribute('x2',x(row.x));
  chart.querySelectorAll('circle').forEach(c=>c.setAttribute('r',Number(c.dataset.k)===current?4.7:2.5));
  node.querySelector('.level b').textContent=row.x+unit;
  key.querySelectorAll('b').forEach((b,j)=>b.textContent=row[names[j]].toFixed(3));
  chart.setAttribute('aria-valuenow',row.x);
  chart.setAttribute('aria-valuetext',row.x+unit+', '+names.map(n=>n+' '+row[n].toFixed(3)).join(', '))
 }
 function move(event){
  const rect=chart.getBoundingClientRect(),at=(event.clientX-rect.left)*322/rect.width;
  const distances=samples.map(r=>Math.abs(x(r.x)-at));
  select(distances.indexOf(Math.min(...distances)))
 }
 chart.onpointermove=move;
 chart.onpointerdown=move;
 chart.onkeydown=e=>{
  const pos={ArrowRight:current+1,ArrowUp:current+1,ArrowLeft:current-1,ArrowDown:current-1,Home:0,End:samples.length-1};
  if(e.key in pos){e.preventDefault();select(pos[e.key])}
 };
 select(start)
}
tracks.forEach(trend);

// The two Weather metrics are computed from the same repairs.
for(const [setting,metric,caption] of [['Mixed','MAD_RMSE','Mixed · MAD'],['Row','MAD_RMSE','Rows · MAD'],['Row','raw_RMSE','Rows · Raw']]){
 const scores=EVIDENCE.weather.filter(r=>r.setting===setting);
 const val=m=>scores.find(r=>r.method===m)[metric];
 const best=scores.filter(r=>!['R0','CREDO'].includes(r.method)).sort((a,b)=>a[metric]-b[metric])[0].method;
 const panel=document.createElement('article');
 const change=100*(1-val('CREDO')/val(best));
 const bars=['R0',best,'CREDO'].map(m=>'<div><span>'+m+'<b>'+val(m).toFixed(metric==='MAD_RMSE'?3:2)+'</b></span><i style="width:'+100*val(m)/val('R0')+'%"></i></div>').join('');
 panel.innerHTML='<h4>'+caption+'</h4><strong>−'+change.toFixed(1)+'%</strong>'+bars;
 $('#weather').appendChild(panel)
}

const forecasts=EVIDENCE.forecast;
const forecast=$('#forecast');
forecast.innerHTML='<div class="scores header"><div>Test MSE ↓</div><div>Clean</div><div>R0</div><div>CREDO</div><div>vs. R0</div></div>';
for(const d of ['ETTh1','PSM']){
 for(const f of ['DLinear','PatchTST']){
  const scores=forecasts.filter(r=>r.dataset===d&&r.forecaster===f);
  const error=m=>scores.find(r=>r.method===m).test_MSE;
  const row=document.createElement('div');
  row.className='scores';
  const change=100*(1-error('CREDO')/error('R0'));
  row.innerHTML='<div>'+d+' <span>'+f+'</span></div>'+['Clean','R0','CREDO'].map(m=>'<div>'+error(m).toFixed(4)+'</div>').join('')+'<div>−'+change.toFixed(1)+'%</div>';
  forecast.appendChild(row)
 }
}

})();
