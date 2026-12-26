'use strict';
(() => {
const TAU=2*Math.PI, {sin,cos,exp,abs,pow,floor,min,max}=Math;
function rng(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
function context(canvas){
 const {width:w,height:h}=canvas.getBoundingClientRect(),d=min(2.5,max(1.5,window.devicePixelRatio||1));
 if(w<1||h<1)return;
 canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
 const c=canvas.getContext('2d');
 c.setTransform(d,0,0,d,0,0);
 return {c,w,h}
}
function path(c,pts,col,l=1,fill){
 c.beginPath();for(let p of pts)c.lineTo(...p);
 if(fill){c.fillStyle=fill;c.fill()}
 if(l){c.strokeStyle=col;c.lineWidth=l;c.stroke()}
}
function dot(c,x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
function glow(c,x,y,r,rgb,a){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 for(let [stop,factor] of [[0,1],[.18,.55],[.52,.14],[1,0]])g.addColorStop(stop,'rgba('+rgb+','+(a*factor)+')');
 c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
}
const range=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
const point=(a,r)=>[r*cos(a),r*sin(a)];
const origin=document.querySelector('#event');
let eventNo=117,rotation=0,drag=null,queued=false;
// Illustrative transverse event display. Tracks follow arcs in a uniform field.
function collision(canvas=origin){
 const set=context(canvas);if(!set)return;
 const {c,w,h}=set,r=rng(eventNo),R=min(w*.423,h*.438);
 c.save();c.translate(w*.50,h*.47);c.scale(R/260,R/260);
 c.globalCompositeOperation='lighter';
 glow(c,0,0,273,'37,52,152',.33);
 const stroke=(ps,tone,line)=>path(c,ps,tone,line);
 const ring=(rad,n,angle,col,thick)=>stroke(range(n+1,i=>point(angle+i*TAU/n,rad)),col,thick)
 for(let i=0;i<1550;i++){
  let x=(r()-.5)*840,y=(r()-.5)*550;
  dot(c,x,y,.1+.7*r(),'rgba(151,167,250,'+r()*.45+')')
 }
 c.rotate(rotation);
 for(let n=0;n<24;n++)stroke([point(n*TAU/24,40),point(n*TAU/24,315)],'#616eaf39',.55)
 for(const rad of [20,31,38,54,81,89,106,122,139,147,154,191,198,205,216,224,250,264,280]){
  ring(rad,192,0,rad>230?'#6c85f027':'#747bc05e',rad===198?1.3:.64)
 }
 for(let layer=0;layer<3;layer++){
  const n=[36,24,12][layer],rad=[158,207,235][layer],size=[31,18,17][layer],phase=TAU/n*.5;
  for(let j=0;j<n;j++){
   let a=TAU*j/n+phase,b=a+TAU/n-.011;
   const box=(u,v,start,end,fill,edge,l)=>path(c,[point(start,u),point(end,u),point(end,v),point(start,v),point(start,u)],edge,l,fill)
   box(rad,rad+size,a,b,'#708af00b','#939be48c',.72);
   for(let k=0;k<(layer===2?13:7);k++){
    let u=a+(b-a)*k/(layer===2?13:7),v=u+(b-a)*.065;
    box(rad+1.5,rad+size-1.8,u,v,r()>.8?'#657ff52b':'#637ef112','#7481d34a',.35)
   }
   stroke([point(a,rad+size+4),point(b,rad+size+4)],'#94abf285',.8)
  }
 }
 for(let n=0;n<360;n++){
  const a=n/360*TAU,t=n%10===0?6:2;
  stroke([point(a,267),point(a,267+t)],'#9ba7fe7e',.65)
 }
 for(let i=0;i<680;i++){
  let band=[40,55,80,90,106,123,139,147,193,203,225][floor(r()*11)];
  const [x,y]=point(r()*TAU,band+r()*4-2);
  c.fillStyle=r()>.71?'#a7b7ffad':'#5c6cf16b';c.fillRect(x,y,1+1.6*r(),1.8)
 }
 const axis=-.53+(r()-.5)*.22;
 for(let i=0;i<236;i++){
  const jet=i<125,side=i%2===0,energy=i%19===0;
  const a=jet?axis+(side?0:Math.PI)+(r()+r()+r()-1.5)*.22:r()*TAU;
  const curvature=(r()>.5?1:-1)*(jet?(.006+r()**3*.35):(.05+pow(r(),1.9)*1.48));
  const len=jet?145+r()*95:32+220*r();
  const points=range(46,j=>{let s=j*len/45,b=curvature*s/240;return point(a+b,s*(b===0?1:sin(b)/b))});
  const col=jet?(side?'120,173,255':'155,139,255'):i%7===0?'251,151,81':i%3===0?'49,161,238':'105,118,255';
  stroke(points,'rgba('+col+','+(jet?.19+r()*.37:.14+r()*.58)+')',energy?1.5:.22+r()*.66);
  if(i%3===0||jet){
   for(let k=0;k<3;k++){
    const [x,y]=points[10+floor(r()*36)];
    dot(c,x,y,.55+r()*.83,'rgba('+col+',.86)')
   }
  }
  if(jet||energy){
   let [x,y]=points[45],phi=Math.atan2(y,x),d=Math.hypot(x,y);
   let base=d>190?199:158,bar=jet?7+pow(r(),3)*98:10+70*r();
   stroke([point(phi,base),point(phi,base+bar)],'rgba('+col+',.7)',1+r()*3);
   stroke([point(phi,base),point(phi,base+bar)],'rgba('+col+',.11)',8);
   if(bar>48){let [bx,by]=point(phi,base+bar);dot(c,bx,by,1.3,'#d8e2ff')}
  }
 }
 for(let i=0;i<14;i++){
  let a=r()*TAU,d=16+38*r();c.beginPath();c.arc(...point(a,d),d,a+Math.PI,a+Math.PI+2+r()*4);
  c.lineWidth=.68;c.strokeStyle=i%4?'#8bc8fa9c':'#ffad799f';c.stroke()
 }
 glow(c,0,0,38,'100,128,255',.9);glow(c,0,0,14,'230,242,255',1);
 c.restore()
}
function request(){if(!queued){queued=true;requestAnimationFrame(()=>{collision();queued=false})}}
if(origin){
 origin.addEventListener('pointerdown',e=>{if(e.button===0){origin.setPointerCapture(e.pointerId);drag=[e.clientX,rotation]}});
 origin.addEventListener('pointermove',e=>{if(drag){rotation=drag[1]+(e.clientX-drag[0])*.009;request()}});
 origin.addEventListener('lostpointercapture',()=>drag=null);
 origin.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','Home'].includes(e.key)){e.preventDefault();rotation=e.key==='Home'?0:rotation+(e.key==='ArrowLeft'?-.12:.12);request()}});
 const btn=document.querySelector('#rerun');
 if(btn)btn.onclick=()=>{eventNo+=4273;rotation=(rotation+.72)%TAU;request()};
 new ResizeObserver(request).observe(origin);request()
}
function diagram(canvas){
 const set=context(canvas);if(!set)return;
 let {c,w,h}=set;const type=Number(canvas.dataset.art),rand=rng(387+type);
 c.scale(w/400,h/170);
 const tone=['128,156,255','86,217,217','180,141,255','91,199,242','160,151,255','255,172,110'][type];
 const color=a=>'rgba('+tone+','+a+')',line=(pts,a=1,l=1)=>path(c,pts,color(a),l);
 c.fillStyle='#0a0e19';c.fillRect(0,0,400,170);glow(c,207,86,248,tone,.135);
 for(let y=5;y<170;y+=12)for(let x=8;x<400;x+=12)dot(c,x,y,.65,color(.19));
 c.globalCompositeOperation='lighter';
 if(type===0){
  for(let i=0;i<620;i++){
   const a=rand()*TAU,f=pow(rand(),.65),e=rand()<.5?27:54;
   const x=86+f*225,y=123-f*58;
   const dx=f*e*cos(a),dy=f*(e*.94)*sin(a);
   const pt=[x+dx,y+dy];
   if(i%6===0)line([[86,123],pt],.2,.45);
   dot(c,...pt,.45+rand()*1.42,color(.8))
  }
  for(let i=1;i<8;i++){const t=i/7;line(range(120,j=>[86+t*(225+22*cos(j*.053)),123+t*(-58+55*sin(j*.053))]),.44,.75)}
  glow(c,86,123,21,tone,1)
 }else if(type===1){
  const pts=[3,5,7,7,5,3].map((n,i)=>range(n,j=>[68+i*51+(i/5)*9,85+(j-(n-1)/2)*19]));
  pts.forEach((set,k)=>set.forEach(p=>{dot(c,...p,2.5,color(.76));if(k)for(const q of pts[k-1])line([p,q],rand()*.37,.72)}));
  let trail=pts.map((p,i)=>p[[1,3,2,5,2,0][i]]);
  line(trail,.87,1.65);for(const p of trail){dot(c,...p,3.6,'#dcffff');glow(c,...p,13,tone,.83)}
 }else if(type===2){
  for(let i=0;i<33;i++){
   let y=145-i*2.8;let pts=range(141,j=>{let x=j/140,t=x+i*.009;return [30+2.06*j+i*1.7,y-55*exp(-100*(t-.58)**2)-27*exp(-160*(t-.97)**2)-7*sin(31*t)*sin(3*x)-rand()*2]});
   line(pts,.25+.5*i/32,i%7?.83:1.45)
  }
 }else if(type===3){
  path(c,[[201,139],[201,32],[219,32],[219,139]],color(.6),1,color(.14));
  for(let i=0;i<15;i++){
   line(range(331,j=>{let t=j+i*3;return [j+34,93-(t<178?55:30)*exp(-(((t-(t<178?104:253))/47)**2))*cos(.16*t+i*.23)]}),.17+i*.035,.95)
  }
 }else if(type===4){
  for(let k=0;k<3;k++)for(let j=0;j<9;j++)for(let i=0;i<9;i++){
   c.fillStyle=color((k===1&&i===5||k===0&&j===4||k===2&&i===5&&j===4)?.96:rand()*.34+.05);
   c.fillRect(43+k*113+i*10,42+j*10,7.5,7.5)
  }
  line([[139,81],[149,91]],.9,1.5);line([[149,81],[139,91]],.9,1.5);
  for(const y of [83,89])line([[252,y],[263,y]],.9,1.3)
 }else{
  for(let i=0;i<22;i++){
   const x=65+12.75*i,b=130-floor((.32+rand()*.68)*8)*11;
   for(let j=126;j>=40;j-=11){
    c.fillStyle=color(j>b?.38+(126-j)/132:.07);c.fillRect(x,j,8,8)
   }
  }
 }
}
const art=document.querySelectorAll('[data-art]');
const resize=new ResizeObserver(entries=>entries.forEach(e=>diagram(e.target)));
for(const item of art)resize.observe(item);
const buttons=[...document.querySelectorAll('[data-filter]')];
function filter(category){
 buttons.forEach(b=>b.setAttribute('aria-pressed',b.dataset.filter===category));
 let n=0;
 for(const a of document.querySelectorAll('[data-topic]')){a.hidden=category!=='all'&&a.dataset.topic!==category;if(!a.hidden)n++}
 document.querySelector('#count').textContent=n+' projects shown'
}
for(const b of buttons)b.onclick=()=>{filter(b.dataset.filter);if(location.hash.startsWith('#work-'))history.replaceState(null,'','#work')};
function route(){if(!buttons.length)return;const t=location.hash.split('#work-')[1];if(t&&buttons.some(b=>b.dataset.filter===t)){filter(t);document.querySelector('#work').scrollIntoView({behavior:'instant'})}else if(location.hash==='#work')filter('all')}
addEventListener('hashchange',route);route()
})();
