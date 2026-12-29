/* Orthographic projection of a smooth illustrative surface. No benchmark values enter this drawing. */
(()=>{
'use strict';
const canvas=document.getElementById('surface'), svg=document.getElementById('projection');
const ctx=canvas.getContext('2d'), slider=document.getElementById('ratio'),value=document.querySelector('output');
const TAU=2*Math.PI, {cos,sin,exp}=Math, dark=()=>document.documentElement.dataset.theme==='dark';
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
function sheet(u,v){
 const a=(u+.50+.27*v), b=u-.22-.24*v;
 const z=-160*exp(-7.3*a*a-1.06*(v+.12)**2)+106*exp(-6.2*b*b-1.12*(v-.13)**2)-121*exp(-6*(u-.98)**2-1.8*(v+.25)**2);
 return [329+246*u+65*v+10*cos(v*3.7+u*3.1),254+90*v+z+22*sin(2.2*v+3.2*u)+15*cos(3.4*u+v)];
}
const ns='http://www.w3.org/2000/svg';
function el(n,attrs,text){
 const t=document.createElementNS(ns,n);
 for(const [k,v]of Object.entries(attrs))t.setAttribute(k,v);
 if(text)t.textContent=text;
 svg.appendChild(t);return t;
}
function plot(){
 const scale=Math.min(3,Math.max(1.5,devicePixelRatio*canvas.clientWidth/660*1.45));
 canvas.width=Math.round(660*scale);canvas.height=Math.round(484*scale);
 ctx.setTransform(scale,0,0,scale,0,0);
 const deep=dark(),col=deep?'124,160,255':'28,73,221',rgb=(k)=>'rgba('+col+','+k+')';
 let state=90214;
 function rand(){state=(state*16807)%2147483647;return (state-1)/2147483646}
 function blob(x,y,r,clr){ctx.beginPath();ctx.fillStyle=clr;ctx.arc(x,y,r,0,TAU);ctx.fill()}
 function glow(x,y,w,h,a){
  ctx.save();ctx.translate(x,y);ctx.scale(w,h);
  const g=ctx.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,rgb(a));g.addColorStop(1,rgb(0));ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore()
 }
 glow(272,285,269,167,.068);glow(454,223,170,178,.042);
 // A sparse cloud of surrounding windows.
 for(let i=0;i<4900;i++){
  let u=(rand()*2-1)*1.04,v=rand()*2-1;
  const p=sheet(u,v),q=rand()**1.6;
  p[0]+=(rand()-.5)*84*q;p[1]+=(rand()+rand()+rand()-1.49)*121*q;
  if(p[0]<8||p[0]>651||p[1]<10||p[1]>477)continue;
  blob(...p,.36+rand()**4*1.16,rgb(.095+rand()**2*.53))
 }
 const A=137,B=196;
 const pts=Array.from({length:A+1},(_,i)=>Array.from({length:B+1},(_,j)=>sheet(2*j/B-1,2*i/A-1)));
 function path(coords){ctx.beginPath();coords.forEach(([x,y],i)=>{if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y)})}
 for(let i=0;i<A;i++){
  const v=2*i/A-1;
  path([...pts[i],...pts[i+1].slice().reverse()]);ctx.closePath();
  let g=ctx.createLinearGradient(60,30,564,408);
  const grad=deep?['#182449','#263e82','#273e85','#1d2c5d','#284699']:['#eef5ff','#c7dbff','#8db1f9','#d6e6ff','#9dbdff'];
  grad.forEach((s,n)=>g.addColorStop(n/4,s));
  ctx.fillStyle=g;ctx.globalAlpha=.76;ctx.fill();ctx.globalAlpha=1;
  path(pts[i]);ctx.lineWidth=i%8===0?1.04:.74;
  const tone=ctx.createLinearGradient(48,115,582,325);
  const k=.5+.35*cos(v*3.2);
  [0,.3,.5,.75,1].forEach((p,j)=>tone.addColorStop(p,rgb([.23,.70,.97,.43,.78][j]*k+(i%8===0?.16:.07))));
  ctx.strokeStyle=tone;ctx.stroke();
 }
 for(let j=0;j<=B;j+=2){
  path(pts.map(p=>p[j]));ctx.lineWidth=j%14===0?.9:.55;ctx.strokeStyle=rgb(j%14===0?.42:.27);ctx.stroke()
 }
 for(let i=0;i<1800;i++){
  const u=rand()*2-1,v=rand()*2-1,p=sheet(u,v);
  blob(p[0],p[1]+(rand()-.5)*7,.31+rand()**5*1.22,rand()>.35?rgb(.3+rand()*.58):'rgba(255,255,255,.85)')
 }
 for(let k=0;k<64;k++){
  const v=rand()*2-1,u=rand()*2-1;
  let [x,y]=sheet(u,v);x+=13*(rand()-.5);y+=48*(rand()-.5);
  blob(x,y,.95+rand()*1.55,rgb(.5+rand()*.45))
 }
 paint(+slider.value/100);
}
const round=x=>Number(x.toFixed(2));
const pair=p=>p.map(round).join(' ');
const lerp=(a,b,w)=>a.map((u,i)=>u*(1-w)+b[i]*w);
function curve(a){
 let d='M'+pair(a[0]);
 for(let i=1;i<a.length;i++){
  const p0=a[Math.max(0,i-2)],p1=a[i-1],p2=a[i],p3=a[Math.min(a.length-1,i+1)];
  d+='C'+pair(p1.map((x,n)=>x+(p2[n]-p0[n])/6))+' '+pair(p2.map((x,n)=>x-(p3[n]-p1[n])/6))+' '+pair(p2)
 }
 return d
}
function paint(w){
 svg.replaceChildren();const deep=dark(),blue=deep?'#adc5ff':'#1542d7',red=deep?'#ff9875':'#e25127',ink=deep?'#f3f6ff':'#112247';
 const light=deep?'#111727':'#fbfbf9',trace=deep?'#eef4ff':'#102765';
 const n=29,anchor=15,P=[],X=[];
 for(let i=0;i<n;i++){
  let a=i/(n-1),u=-.77+1.53*a,b=Math.sin(a*Math.PI);
  let p=sheet(u,.18-.38*Math.sin(a*Math.PI)+.035*Math.sin(i*1.46));
  let move=b*b*(198+27*sin(i*1.83)+19*cos(i*3.8)+15*sin(i*.93));
  move*=.27+.73/(1+exp(-.85*(i-11)));
  P.push(p);X.push([p[0]+.19*move,p[1]-move])
 }
 const Y=X.map((q,i)=>lerp(q,P[i],w));
 const line=(d,c,sw,extra={})=>el('path',{d,stroke:c,'stroke-width':sw,fill:'none',...extra});
 const dot=(p,r,c,stroke='none',sw=0)=>el('circle',{cx:p[0],cy:p[1],r,fill:c,stroke,'stroke-width':sw});
 for(let j=3;j<n-3;j+=2){
  line('M'+pair(X[j])+'L'+pair(P[j]),j===anchor?ink:blue,j===anchor?1.6:.94,{'stroke-dasharray':'3 4',opacity:j===anchor?.83:.45})
 }
 line(curve(P),light,5.6,{opacity:.83});line(curve(P),blue,2.4);
 line(curve(X),light,4.4,{opacity:.75});line(curve(X),red,2.15);
 line(curve(Y),light,5);line(curve(Y),trace,2.65);
 for(let j=1;j<n;j+=2){
  const r=j===anchor?5.4:2.8;
  if(j!==anchor)dot(X[j],r,red,light,1.25);
  if(j%4===3)dot(Y[j],r-.5,trace,light,1.2);
 }
 function label(p,pt,s,color,side='start'){
  const [x,y]=pt,l=side==='start'?1:-1;
  line('M'+pair(p)+' L'+pair([x-l*20,y-5])+' H'+(x-l*6),color,1.1);
  el('text',{x,y,'text-anchor':side,'font-family':'Geist, Arial, sans-serif','font-size':canvas.clientWidth<480?19:15.5,'font-weight':560,fill:color,stroke:light,'stroke-width':4,'paint-order':'stroke', 'stroke-linejoin':'round'},s);
 }
 const o=X[anchor],p=P[anchor],y=Y[anchor];
 label(o,[434,52],'Observed',red);
 label(p,[p[0]-48,Math.min(451,p[1]+87)],'Projection',blue,'end');
 label(y,[514,Math.min(368,Math.max(104,y[1]-48))],'CREDO',ink);
 dot(p,5.5,light,blue,2);dot(o,6.3,red,light,2.4);dot(y,6.3,trace,light,2.4);
 value.textContent=Math.round(w*100)+'%';slider.style.setProperty('--at',value.textContent)
}
let raf;
slider.addEventListener('input',()=>{cancelAnimationFrame(raf);paint(+slider.value/100)});
document.getElementById('replay').addEventListener('click',()=>{
 cancelAnimationFrame(raf);
 const start=performance.now(),to=+slider.value||76;
 function frame(now){
  const u=Math.min(1,(now-start)/1900);
  slider.value=Math.round(to*(.5-.5*cos(Math.PI*u)));paint(+slider.value/100);
  if(u<1)raf=requestAnimationFrame(frame)
 }
 if(reduced.matches){slider.value=+slider.value?0:76;paint(+slider.value/100)}
 else raf=requestAnimationFrame(frame)
});
new ResizeObserver(plot).observe(canvas);
new MutationObserver(plot).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
document.fonts.ready.then(plot);
})();
