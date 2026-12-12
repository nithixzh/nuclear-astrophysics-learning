/* Week 7 page script. No external libraries. Each widget is set up only if its markup is present. */
const SVG_NS='http://www.w3.org/2000/svg';
const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Create an SVG element with attributes and optionally append it to a parent. */
function svgEl(tag,attrs,parent){
  const node=document.createElementNS(SVG_NS,tag);
  Object.entries(attrs||{}).forEach(([k,v])=>node.setAttribute(k,v));
  if(parent)parent.appendChild(node);
  return node;
}
function svgText(parent,x,y,text,attrs){
  const t=svgEl('text',Object.assign({x,y},attrs||{}),parent);
  t.textContent=text;
  return t;
}
const SUP={'-':'⁻','0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'};
/* Format a positive number for display: plain for moderate values, "a × 10ⁿ" otherwise. */
function fmt(x,digits){
  digits=digits||3;
  if(!isFinite(x))return '—';
  if(x===0)return '0';
  const ax=Math.abs(x);
  if(ax>=0.01&&ax<1e5){
    const s=Number(x.toPrecision(digits));
    return s.toLocaleString('en-US',{maximumFractionDigits:6});
  }
  const e=Math.floor(Math.log10(ax));
  let m=x/Math.pow(10,e);
  m=Number(m.toPrecision(digits>2?2:digits));
  if(Math.abs(m)>=10){m/=10;return m+' × 10'+String(e+1).split('').map(c=>SUP[c]).join('');}
  return m+' × 10'+String(e).split('').map(c=>SUP[c]).join('');
}
function powLabel(e){return '10'+String(e).split('').map(c=>SUP[c]).join('');}

/* ------------------------------------------------------------------ Topic switcher (same behaviour as Week 1). */
const topicButtons=[...document.querySelectorAll('[data-topic-target]')];
const topicPanels=[...document.querySelectorAll('[data-topic]')];
function showTopic(key){
  topicPanels.forEach(panel=>{panel.hidden=panel.dataset.topic!==key;});
  topicButtons.forEach(button=>{
    const selected=button.dataset.topicTarget===key;
    button.classList.toggle('active',selected);
    button.setAttribute('aria-current',selected?'page':'false');
  });
  const content=document.getElementById('topic-content');
  if(content)content.scrollTop=0;
  window.dispatchEvent(new Event('resize'));
  setTopicAddress(key);
}
topicButtons.forEach(button=>button.addEventListener('click',()=>showTopic(button.dataset.topicTarget)));

/* ------------------------------------------------------------------ Lesson addresses (Task 24). */
/* week-0N/#topic opens that lesson directly: the home-page lesson menus and the concept map link to it.
   The address follows the open lesson (without adding history entries), so a lesson can be bookmarked
   or shared. An address that is not a topic, such as #note-a1, is left alone and opens the overview. */
let topicAddressReady=false;
function topicFromAddress(){
  let key='';
  try{key=decodeURIComponent(location.hash.slice(1));}catch(e){key='';}
  return topicPanels.some(panel=>panel.dataset.topic===key)?key:'';
}
function setTopicAddress(key){
  if(!topicAddressReady||topicFromAddress()===key)return;
  if(key==='overview'&&!location.hash)return;
  try{history.replaceState(null,'',location.pathname+location.search+(key==='overview'?'':'#'+key));}catch(e){/* file:// or a sandboxed frame */}
}
/* On a narrow screen the lesson sits below the topic menu: bring it into view when an address opens it. */
function revealTopicFromAddress(key){
  const content=document.getElementById('topic-content');
  if(!content||!key||key==='overview'||getComputedStyle(content).overflowY!=='visible')return;
  try{content.scrollIntoView({block:'start',behavior:'instant'});}catch(e){content.scrollIntoView(true);}
}
window.addEventListener('hashchange',()=>{
  const key=topicFromAddress();
  if(key){showTopic(key);revealTopicFromAddress(key);}
});
showTopic(topicFromAddress()||'overview');
topicAddressReady=true;
revealTopicFromAddress(topicFromAddress());

/* ------------------------------------------------------------------ Lecture-slide lightbox (same behaviour as Week 1). */
(function setupSlideLightbox(){
  const slides=[...document.querySelectorAll('.lecture-figure img')];
  if(!slides.length)return;
  const overlay=document.createElement('div');
  overlay.className='slide-lightbox';
  overlay.setAttribute('role','dialog');
  overlay.setAttribute('aria-modal','true');
  overlay.setAttribute('aria-label','Enlarged lecture slide');
  overlay.innerHTML='<button class="slide-lightbox-close" type="button" aria-label="Close enlarged slide">×</button><img alt=""><div class="slide-lightbox-caption"></div>';
  document.body.appendChild(overlay);
  const largeImage=overlay.querySelector('img');
  const caption=overlay.querySelector('.slide-lightbox-caption');
  const closeButton=overlay.querySelector('.slide-lightbox-close');
  let previousFocus=null;
  function close(){
    overlay.classList.remove('is-open');
    document.body.classList.remove('lightbox-open');
    largeImage.removeAttribute('src');
    if(previousFocus)previousFocus.focus();
  }
  function open(image){
    previousFocus=image;
    largeImage.src=image.currentSrc||image.src;
    largeImage.alt=image.alt||'Enlarged lecture slide';
    caption.textContent=image.closest('figure')?.querySelector('figcaption')?.textContent||'';
    overlay.classList.add('is-open');
    document.body.classList.add('lightbox-open');
    closeButton.focus();
  }
  slides.forEach((image,index)=>{
    image.tabIndex=0;
    image.setAttribute('role','button');
    image.setAttribute('aria-label','Enlarge lecture slide '+(index+1)+': '+(image.alt||'lecture slide'));
    image.addEventListener('click',()=>open(image));
    image.addEventListener('keydown',event=>{
      if(event.key==='Enter'||event.key===' '){event.preventDefault();open(image);}
    });
  });
  closeButton.addEventListener('click',close);
  overlay.addEventListener('click',event=>{if(event.target===overlay)close();});
  document.addEventListener('keydown',event=>{
    if(!overlay.classList.contains('is-open'))return;
    if(event.key==='Escape'){close();return;}
    if(event.key==='Tab'){event.preventDefault();closeButton.focus();}
  });
})();

/* ------------------------------------------------------------------ Source flags and notes: number them and build the index. */
(function setupSourceNotes(){
  const notes=[...document.querySelectorAll('.source-note')].filter(n=>n.id!=='note-example');
  document.querySelectorAll('.src-flag').forEach(flag=>{
    const ref=flag.dataset.flagRef;
    const note=document.getElementById('note-'+ref);
    if(!note)return;
    const badge=note.querySelector('.source-note-badge');
    flag.dataset.flagNum=badge?badge.textContent.trim():'';
    flag.setAttribute('aria-describedby','note-'+ref);
    flag.title='See source note '+flag.dataset.flagNum;
  });
  const list=document.querySelector('[data-source-note-index]');
  if(!list)return;
  notes.forEach(note=>{
    const panel=note.closest('[data-topic]');
    const topicButton=topicButtons.find(b=>b.dataset.topicTarget===panel.dataset.topic);
    const num=note.querySelector('.source-note-badge').textContent.trim();
    const kind=note.querySelector('strong').textContent.trim();
    const firstPara=note.querySelector('p').textContent.trim();
    const firstSentence=(firstPara.match(/^.*?[.!?](\s|$)/)||[firstPara])[0].trim();
    const summary=firstSentence.length>170?firstSentence.slice(0,167).replace(/\s+\S*$/,'')+'…':firstSentence;
    const li=document.createElement('li');
    const btn=document.createElement('button');
    btn.type='button';
    btn.textContent='Note '+num+' · '+kind+' · '+(topicButton?topicButton.textContent:'');
    btn.addEventListener('click',()=>{
      showTopic(panel.dataset.topic);
      note.scrollIntoView({block:'center',behavior:reduceMotion?'auto':'smooth'});
      note.classList.add('is-targeted');
      setTimeout(()=>note.classList.remove('is-targeted'),2200);
    });
    li.appendChild(btn);
    li.appendChild(document.createTextNode(' — '+summary));
    list.appendChild(li);
  });
})();

/* ------------------------------------------------------------------ Shared chart frame: linear or log axes in an SVG. */
function makeChart(svg,opt){
  while(svg.lastChild&&svg.lastChild.tagName!=='title')svg.removeChild(svg.lastChild);
  const W=660,H=opt.height||300,L=opt.left||70,R=opt.right||20,T=opt.top||18,B=opt.bottom||48;
  const pw=W-L-R,ph=H-T-B;
  const xs=v=>L+(opt.xlog?(Math.log10(v)-opt.x0)/(opt.x1-opt.x0):(v-opt.x0)/(opt.x1-opt.x0))*pw;
  const ys=v=>T+ph-(opt.ylog?(Math.log10(v)-opt.y0)/(opt.y1-opt.y0):(v-opt.y0)/(opt.y1-opt.y0))*ph;
  const g=svgEl('g',{},svg);
  (opt.xticks||[]).forEach(t=>{const x=xs(t.v);svgEl('line',{x1:x,x2:x,y1:T,y2:T+ph,class:'grid'},g);svgText(g,x,T+ph+17,t.label,{'text-anchor':'middle'});});
  (opt.yticks||[]).forEach(t=>{const y=ys(t.v);svgEl('line',{x1:L,x2:L+pw,y1:y,y2:y,class:'grid'},g);svgText(g,L-8,y+4,t.label,{'text-anchor':'end'});});
  svgEl('path',{d:`M${L} ${T} V${T+ph} H${L+pw}`,class:'ax'},g);
  if(opt.xtitle)svgText(g,L+pw/2,H-8,opt.xtitle,{'text-anchor':'middle',class:'ax-title'});
  if(opt.ytitle){const t=svgText(g,16,T+ph/2,opt.ytitle,{'text-anchor':'middle',class:'ax-title',transform:`rotate(-90 16 ${T+ph/2})`});}
  return {xs,ys,L,R,T,B,pw,ph,W,H,g};
}
function pathFrom(points,xs,ys){
  return points.map((p,i)=>(i?'L':'M')+xs(p[0]).toFixed(1)+' '+ys(p[1]).toFixed(1)).join(' ');
}

/* ------------------------------------------------------------------ Shared helpers (from Week 4). */
const LOG10E=Math.LOG10E;
/* Format a number given by its base-10 logarithm, so values far below 1e-308 still display. */
function fmtLog(lg,digits){
  if(!isFinite(lg))return '0';
  if(lg>-300&&lg<300)return fmt(Math.pow(10,lg),digits||2);
  const e=Math.floor(lg),m=Math.pow(10,lg-e);
  return m.toFixed(1)+' × '+powLabel(e);
}
/* Energy given in keV, shown in eV, keV or MeV. */
function niceStep(span,n){
  const raw=span/n,p=Math.pow(10,Math.floor(Math.log10(raw))),f=raw/p;
  return (f<1.5?1:f<3.5?2:f<7.5?5:10)*p;
}
function linTicks(x0,x1,n,dec){
  const st=niceStep(x1-x0,n),out=[];
  for(let v=Math.ceil(x0/st-1e-9)*st;v<=x1+1e-9;v+=st)out.push({v,label:String(Number(v.toFixed(dec==null?6:dec)))});
  return out;
}
function presetGroup(box,attr,onPick){
  const buttons=[...box.querySelectorAll('['+attr+']')];
  buttons.forEach(b=>b.addEventListener('click',()=>{
    buttons.forEach(o=>o.classList.toggle('active',o===b));
    onPick(b.getAttribute(attr));
  }));
}
/* A simple play/pause loop driven by requestAnimationFrame. step(dtSeconds) returns false to stop. */
function makeLoop(step,onState){
  let raf=null,last=0;
  function frame(t){
    const dt=last?Math.min(0.05,(t-last)/1000):0;last=t;
    if(step(dt)===false){stop();return;}
    raf=requestAnimationFrame(frame);
  }
  function start(){if(raf)return;last=0;raf=requestAnimationFrame(frame);if(onState)onState(true);}
  function stop(){if(raf)cancelAnimationFrame(raf);raf=null;if(onState)onState(false);}
  return {start,stop,running:()=>!!raf};
}
function clipRect(svg,id,c){const cp=svgEl('clipPath',{id},svg);svgEl('rect',{x:c.L,y:c.T,width:c.pw,height:c.ph},cp);return svgEl('g',{'clip-path':'url(#'+id+')'},svg);}


/* ------------------------------------------------------------------ Shared animation helpers (from Week 5). */
/* Small seeded random generator, so the thermalisation animation is reproducible. */
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function clearSvg(svg){while(svg.lastChild&&svg.lastChild.tagName!=='title')svg.removeChild(svg.lastChild);}
function fmtE(eV){ // energy given in eV
  if(eV<1e3)return fmt(eV,3)+' eV';
  if(eV<1e6)return fmt(eV/1e3,3)+' keV';
  return fmt(eV/1e6,3)+' MeV';
}
function fmtYears(y){return fmt(y,3)+' years';}
/* A nucleus drawn as a labelled circle. */
function nucleus(parent,x,y,r,label,cls){
  const g=svgEl('g',{class:'nuc '+(cls||'')},parent);
  svgEl('circle',{cx:x,cy:y,r},g);
  const t=svgText(g,x,y+4,label,{'text-anchor':'middle'});
  return g;
}
const lerp=(a,b,k)=>a+(b-a)*k;
const ease=k=>k<0.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
const easeOutBack=t=>t<=0?0:1+2.70158*Math.pow(t-1,3)+1.70158*Math.pow(t-1,2);
/* Progress of k through the interval [a, b], clamped to 0..1. */
const seg=(k,a,b)=>Math.max(0,Math.min(1,(k-a)/(b-a)));
/* Step player: draw(svg, s, k) draws the picture while moving into state s, with k running from 0 to 1.
   The last frame of one step is identical to the first frame of the next, so nothing jumps. */
function stepAnimator(box,opts){
  const svg=box.querySelector(opts.svg),readout=opts.readout?box.querySelector(opts.readout):null;
  const play=box.querySelector(opts.play);
  let s=0,k=1,timer=0,auto=false;
  function render(){clearSvg(svg);opts.draw(svg,s,k);if(readout)readout.textContent=opts.text(s,k);}
  // One loop does both jobs: it moves through the current step and, while playing, starts the next after a pause.
  const loop=makeLoop(dt=>{
    if(k<1){k=Math.min(1,k+dt/(opts.tween||2));render();if(k<1||auto)return;return false;}
    if(!auto)return false;
    timer+=dt;if(timer>(opts.hold||1)){if(s>=opts.n-1){setAuto(false);return false;}go(s+1);}
  });
  function go(n){s=Math.max(0,Math.min(opts.n-1,n));k=reduceMotion?1:0;timer=0;render();if(k<1)loop.start();}
  function setAuto(on){auto=on;play.textContent=on?'Pause':'Play';}
  play.addEventListener('click',()=>{
    if(auto){setAuto(false);loop.stop();return;}            // pause where it is; Play resumes from the same frame
    if(reduceMotion){go(s>=opts.n-1?0:s+1);return;}          // without motion, Play shows one step at a time
    setAuto(true);
    if(s>=opts.n-1&&k>=1)go(0);else loop.start();
  });
  const nx=box.querySelector(opts.next),pv=box.querySelector(opts.prev),rs=box.querySelector(opts.reset);
  if(nx)nx.addEventListener('click',()=>{setAuto(false);go(s+1);});
  if(pv)pv.addEventListener('click',()=>{setAuto(false);go(s-1);});
  if(rs)rs.addEventListener('click',()=>{setAuto(false);loop.stop();s=0;k=1;timer=0;render();});
  render();
}
/* Reaction pictures. A state is a set of particles {id: [label, class, radius, x, y]}. Each step names the
   reactants that meet at a point, the product formed there, the products emitted from it, and particles that
   simply move on. The timeline of a step: reactants approach (0–0.42), flash (0.42–0.52), products leave (0.52–1). */
const PH_A=0.42,PH_F=0.52;
function reactionStates(start,steps){
  const states=[start];
  steps.forEach(st=>{
    const m=Object.assign({},states[states.length-1]);
    (st.in||[]).forEach(q=>{delete m[typeof q==='string'?q:q.id];});
    if(st.out)m[st.out.id]=[st.out.label,st.out.cls,st.out.r,st.at[0],st.at[1]];
    (st.emit||[]).forEach(e=>{if(!e.leave)m[e.id]=[e.label,e.cls,e.r,e.to[0],e.to[1]];});
    (st.go||[]).forEach(g=>{if(g.leave)delete m[g.id];else{const p=m[g.id];m[g.id]=[p[0],p[1],p[2],g.to[0],g.to[1]];}});
    states.push(m);
  });
  return states;
}
function litId(steps,s,first){let id=first||null;for(let i=0;i<s;i++)if(steps[i].out)id=steps[i].out.id;return id;}
function glowRing(svg,x,y,r,op){if(op>0.01)svgEl('circle',{cx:x,cy:y,r:r+7,class:'nuc-glow',opacity:op.toFixed(3)},svg);}
function drawParticle(svg,p,x,y,op,r){const g=nucleus(svg,x,y,r==null?p[2]:r,p[0],p[1]);if(op<0.999)g.setAttribute('opacity',Math.max(0,op).toFixed(3));return g;}
function drawReaction(svg,states,steps,s,k,first){
  const st=s>0?steps[s-1]:null;
  if(!st||k>=1){ // at rest
    const m=states[s],lit=litId(steps,s,first);
    Object.entries(m).forEach(([id,p])=>{if(id===lit)glowRing(svg,p[3],p[4],p[2],1);drawParticle(svg,p,p[3],p[4],1);});
    return;
  }
  const prev=states[s-1],ins=st.in||[],goes=st.go||[];
  const busy=new Set(ins.map(q=>typeof q==='string'?q:q.id).concat(goes.map(g=>g.id)));
  const oldLit=litId(steps,s-1,first),newLit=st.out?st.out.id:oldLit,react=ins.length>0;
  // Particles that take no part stay where they are; a highlight that is handed on fades out.
  Object.entries(prev).forEach(([id,p])=>{
    if(busy.has(id))return;
    if(id===oldLit)glowRing(svg,p[3],p[4],p[2],oldLit===newLit?1:1-seg(k,0,0.2));
    drawParticle(svg,p,p[3],p[4],1);
  });
  // Reactants glide to the meeting point and merge into the flash.
  const ka=ease(seg(k,0,PH_A)),kf=seg(k,PH_A,PH_F);
  ins.forEach(q=>{
    const p=typeof q==='string'?prev[q]:[q.label,q.cls,q.r,q.from[0],q.from[1]];
    const op=(typeof q==='string'?1:seg(k,0,0.15))*(1-kf);
    if(typeof q==='string'&&q===oldLit)glowRing(svg,lerp(p[3],st.at[0],ka),lerp(p[4],st.at[1],ka),p[2],1-kf); // the target stays circled until it reacts
    if(op>0.01)drawParticle(svg,p,lerp(p[3],st.at[0],ka),lerp(p[4],st.at[1],ka),op);
  });
  if(react){const t=seg(k,PH_A-0.03,PH_F+0.12);if(t>0&&t<1)svgEl('circle',{cx:st.at[0],cy:st.at[1],r:(8+44*t).toFixed(1),class:'nuc-flash',opacity:(1-t).toFixed(3)},svg);}
  // The product appears in the flash and is highlighted.
  if(st.out&&kf>0){const o=st.out;glowRing(svg,st.at[0],st.at[1],o.r,seg(k,PH_F,PH_F+0.2));drawParticle(svg,[o.label,o.cls,o.r],st.at[0],st.at[1],1,o.r*easeOutBack(kf));}
  // Emitted particles leave the meeting point; those that leave the picture fade as they go.
  const ke=ease(seg(k,PH_F,1));
  (st.emit||[]).forEach(e=>{if(k<PH_F-0.01)return;const x=lerp(st.at[0],e.to[0],ke),y=lerp(st.at[1],e.to[1],ke);
    if(e.trail)svgEl('line',{x1:st.at[0],y1:st.at[1],x2:x,y2:y,class:'nuc-trail',opacity:(1-seg(k,0.6,1)).toFixed(3)},svg);
    drawParticle(svg,[e.label,e.cls,e.r],x,y,(e.leave?1-seg(k,0.72,1):1)*seg(k,PH_F-0.01,PH_F+0.08));});
  // Particles that just move on (for example a neutrino escaping).
  const kg=ease(seg(k,react?PH_F:0,1));
  goes.forEach(g=>{const p=prev[g.id];drawParticle(svg,p,lerp(p[3],g.to[0],kg),lerp(p[4],g.to[1],kg),g.leave?1-seg(k,0.7,1):1);});
}

/* ------------------------------------------------------------------ Week 7 helpers. */
const E_CH=1.602177e-19;                 // elementary charge (C)
const sq=x=>x*x;
/* Standard normal deviate and Poisson deviate from a seeded generator. */
function gauss(r){let u=0,v=0;while(u===0)u=r();v=r();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);}
function poisson(r,mean){
  if(mean<=0)return 0;
  if(mean>30)return Math.max(0,Math.round(mean+Math.sqrt(mean)*gauss(r)));
  const L=Math.exp(-mean);let k=0,p=1;do{k++;p*=r();}while(p>L);return k-1;
}
function fmtTime7(s){ // seconds to ns / µs / ms
  if(s<1e-6)return fmt(s*1e9,3)+' ns';
  if(s<1e-3)return fmt(s*1e6,3)+' µs';
  return fmt(s*1e3,3)+' ms';
}
function pct(x,d){return (x*100).toFixed(d==null?1:d)+' %';}

/* ------------------------------------------------------------------ Lesson 3: how a cyclotron accelerates an ion. */
(function setupCyclotron(){
  const box=document.querySelector('[data-cyc]');
  if(!box)return;
  const svg=box.querySelector('[data-cyc-svg]'),play=box.querySelector('[data-cyc-play]'),readout=box.querySelector('[data-cyc-readout]');
  const bIn=box.querySelector('[data-cyc-b]'),vIn=box.querySelector('[data-cyc-v]');
  const U=1.660539e-27,IONS={p:{q:1,m:1.672622e-27,name:'proton'},a:{q:2,m:4.001506*U,name:'α particle'}};
  const R=0.5,CX=205,CY=170,RPX=132,GAP=5,DISP=40,DUR=10;
  let ion=IONS.p,prog=0;
  function par(){
    const B=+bIn.value,V=+vIn.value*1e3,q=ion.q*E_CH,m=ion.m;
    const f=q*B/(2*Math.PI*m),Emax=sq(q*B*R)/(2*m),dE=q*V,nHalf=Emax/dE;
    return {B,V,f,Emax,dE,nHalf,nd:Math.max(2,Math.min(DISP,Math.ceil(nHalf)))};
  }
  // Displayed half-turn j has radius RPX*sqrt((j+1)/nd): the energy after j+1 gap crossings is (j+1)/nd of E_max.
  const rad=(j,nd)=>RPX*Math.sqrt((j+1)/nd);
  function draw(){
    clearSvg(svg);
    const P=par(),nd=P.nd,Rd=RPX+14;
    svgEl('path',{d:`M${CX+GAP} ${CY-Rd} A${Rd} ${Rd} 0 0 1 ${CX+GAP} ${CY+Rd} Z`,class:'cyc-dee'},svg);
    svgEl('path',{d:`M${CX-GAP} ${CY-Rd} A${Rd} ${Rd} 0 0 0 ${CX-GAP} ${CY+Rd} Z`,class:'cyc-dee'},svg);
    svgText(svg,CX+Rd*0.55,CY-Rd+18,'dee',{'text-anchor':'middle',class:'cyc-label'});
    svgText(svg,CX-Rd*0.55,CY-Rd+18,'dee',{'text-anchor':'middle',class:'cyc-label'});
    svgText(svg,CX+8,CY-Rd-4,'gap: alternating voltage V',{class:'cyc-label'});
    svgText(svg,CX-Rd+4,CY+Rd-6,'B into the page ⊗',{class:'cyc-label'});
    // Path travelled so far: completed half-turns plus the current one.
    const pos=prog*nd,done=Math.min(nd,Math.floor(pos)),t=pos-done;
    let d='';
    for(let j=0;j<Math.min(done+1,nd);j++){
      const r=rad(j,nd),a0=-Math.PI/2+Math.PI*j,frac=j<done?1:t,a1=a0+Math.PI*frac;
      const x0=CX+r*Math.cos(a0),y0=CY+r*Math.sin(a0),x1=CX+r*Math.cos(a1),y1=CY+r*Math.sin(a1);
      d+=(j?'L':'M')+x0.toFixed(1)+' '+y0.toFixed(1)+' A'+r.toFixed(1)+' '+r.toFixed(1)+' 0 0 1 '+x1.toFixed(1)+' '+y1.toFixed(1)+' ';
    }
    if(prog>0)svgEl('path',{d,class:'cyc-path'},svg);
    let ix,iy;
    if(prog<=0){ix=CX;iy=CY;}
    else if(prog>=1){const r=rad(nd-1,nd),a=-Math.PI/2+Math.PI*nd;ix=CX+r*Math.cos(a);iy=CY+r*Math.sin(a);}
    else{const j=Math.min(nd-1,done),r=rad(j,nd),a=-Math.PI/2+Math.PI*(j+t);ix=CX+r*Math.cos(a);iy=CY+r*Math.sin(a);}
    if(prog>=1){ // extraction: the ion leaves along the tangent
      const dir=nd%2?-1:1;svgEl('line',{x1:ix,y1:iy,x2:ix+dir*120,y2:iy,class:'cyc-exit'},svg);
      svgText(svg,ix+dir*60,iy-8,'extracted',{'text-anchor':'middle',class:'cyc-label'});}
    svgEl('circle',{cx:ix,cy:iy,r:6,class:'cyc-ion'},svg);
    // Right-hand panel: energy and radius gauges.
    const E=prog*P.Emax,r=R*Math.sqrt(prog),X=420;
    svgText(svg,X,40,'Kinetic energy',{class:'cyc-label'});
    svgEl('rect',{x:X,y:48,width:210,height:14,class:'cyc-gauge'},svg);
    svgEl('rect',{x:X,y:48,width:(210*prog).toFixed(1),height:14,class:'cyc-fill'},svg);
    svgText(svg,X+210,78,fmt(E/E_CH/1e6,3)+' MeV of '+fmt(P.Emax/E_CH/1e6,3)+' MeV',{'text-anchor':'end'});
    svgText(svg,X,112,'Orbit radius',{class:'cyc-label'});
    svgEl('rect',{x:X,y:120,width:210,height:14,class:'cyc-gauge'},svg);
    svgEl('rect',{x:X,y:120,width:(210*Math.sqrt(prog)).toFixed(1),height:14,class:'cyc-fill r'},svg);
    svgText(svg,X+210,150,fmt(r*100,3)+' cm of 50 cm',{'text-anchor':'end'});
    svgText(svg,X,190,'Time for each half-turn',{class:'cyc-label'});
    svgText(svg,X,210,'1/(2f) = '+fmtTime7(1/(2*P.f))+', the same on every turn',{});
    svgText(svg,X,250,'Energy gained per gap crossing',{class:'cyc-label'});
    svgText(svg,X,270,'qV = '+fmt(P.dE/E_CH/1e3,3)+' keV',{});
    box.querySelector('[data-cyc-b-out]').textContent=(+bIn.value).toFixed(2)+' T';
    box.querySelector('[data-cyc-v-out]').textContent=vIn.value+' kV';
    box.querySelector('[data-cyc-f]').textContent=fmt(P.f/1e6,3)+' MHz';
    box.querySelector('[data-cyc-e]').textContent=fmt(E/E_CH/1e6,3)+' MeV';
    box.querySelector('[data-cyc-r]').textContent=fmt(r*100,3)+' cm';
    box.querySelector('[data-cyc-n]').textContent=Math.floor(prog*P.nHalf/2)+' / '+Math.ceil(P.nHalf/2);
    readout.textContent=prog<=0?'The '+ion.name+' starts almost at rest at the centre. Press Play.'
      :prog<1?'Half-turn '+Math.ceil(prog*P.nHalf)+' of about '+Math.ceil(P.nHalf)+'. The ion is faster on every turn, but its orbit is larger in proportion, so each half-turn still takes '+fmtTime7(1/(2*P.f))+'.'
      :'Extracted at R = 50 cm with '+fmt(P.Emax/E_CH/1e6,3)+' MeV after about '+Math.ceil(P.nHalf/2)+' turns.';
  }
  const loop=makeLoop(dt=>{prog=Math.min(1,prog+dt/DUR);draw();if(prog>=1)return false;},run=>{play.textContent=run?'Pause':prog>=1?'Play again':'Play';});
  play.addEventListener('click',()=>{if(loop.running()){loop.stop();return;}if(prog>=1)prog=0;if(reduceMotion){prog=1;draw();play.textContent='Play again';return;}loop.start();});
  function reset(){loop.stop();prog=0;play.textContent='Play';draw();}
  box.querySelector('[data-cyc-reset]').addEventListener('click',reset);
  presetGroup(box,'data-cyc-ion',k=>{ion=IONS[k];reset();});
  [bIn,vIn].forEach(i=>i.addEventListener('input',()=>{loop.stop();prog=0;play.textContent='Play';draw();}));
  draw();
})();

/* ------------------------------------------------------------------ Lesson 4: neutron time of flight. */
(function setupTimeOfFlight(){
  const box=document.querySelector('[data-tof]');
  if(!box)return;
  const svg=box.querySelector('[data-tof-svg]'),play=box.querySelector('[data-tof-play]'),lIn=box.querySelector('[data-tof-l]'),readout=box.querySelector('[data-tof-readout]');
  const MN=939.565e3,C=2.99792458e8;          // keV, m/s
  const v=EkeV=>C*Math.sqrt(2*EkeV/MN);       // non-relativistic
  const N=[['γ',0,'tof-g'],['1 MeV',1000,'tof-n1'],['100 keV',100,'tof-n2'],['30 keV',30,'tof-n3'],['10 keV',10,'tof-n4'],['1 keV',1,'tof-n5']];
  const TREF=60/v(1),DISP=8;                  // the slowest neutron over the longest path takes 8 s on screen
  const X0=40,X1=600,Y0=70;
  let tnow=-1;                                 // real time since the pulse (s); -1 = not started
  const tof=(L,E)=>E?L/v(E):L/C;
  function draw(){
    const L=+lIn.value;
    // Timeline of arrivals (real time, fixed axis up to the 1 keV arrival over 60 m). makeChart clears the drawing, so it comes first.
    const tmax=TREF*1e6;
    const c=makeChart(svg,{x0:0,x1:tmax*1.04,y0:0,y1:1,top:130,height:290,left:40,bottom:44,xticks:linTicks(0,tmax*1.04,6,0),yticks:[],xtitle:'arrival time after the pulse (µs)'});
    svgEl('line',{x1:X0,x2:X1,y1:Y0,y2:Y0,class:'tof-line'},svg);
    svgEl('rect',{x:X0-26,y:Y0-22,width:22,height:44,class:'tof-src'},svg);svgText(svg,X0-15,Y0+38,'target',{'text-anchor':'middle'});
    svgEl('rect',{x:X1+4,y:Y0-22,width:22,height:44,class:'tof-det'},svg);svgText(svg,X1+15,Y0+38,'detector',{'text-anchor':'middle'});
    svgText(svg,(X0+X1)/2,Y0-30,'flight path L = '+L+' m',{'text-anchor':'middle',class:'ax-title'});
    N.forEach(([lab,E,cls],i)=>{
      if(tnow<0)return;
      const t=tof(L,E),f=Math.min(1,tnow/t),x=X0+(X1-X0)*f,y=Y0+(i-2.5)*6;
      if(E===0){if(tnow<t*40){svgEl('line',{x1:X0,x2:x,y1:Y0,y2:Y0,class:'tof-gline'},svg);}}
      else svgEl('circle',{cx:x.toFixed(1),cy:y.toFixed(1),r:5,class:'tof-dot '+cls},svg);
    });
    N.forEach(([lab,E,cls],i)=>{
      const t=tof(L,E)*1e6,x=c.xs(t),y=c.T+14+i*17;
      const arrived=tnow>=0&&tnow*1e6>=t;
      svgEl('line',{x1:x,x2:x,y1:c.T,y2:c.T+c.ph,class:'tof-mark '+cls+(arrived?' on':'')},svg);
      svgText(svg,Math.min(x+4,c.L+c.pw-60),y,lab,{class:'tof-lab '+cls+(arrived?' on':'')});
    });
    if(tnow>=0&&tnow*1e6<=tmax*1.04)svgEl('line',{x1:c.xs(tnow*1e6),x2:c.xs(tnow*1e6),y1:c.T,y2:c.T+c.ph,class:'tof-now'},svg);
    box.querySelector('[data-tof-l-out]').textContent=L+' m';
    box.querySelector('[data-tof-g]').textContent=fmtTime7(tof(L,0));
    box.querySelector('[data-tof-30]').textContent=fmtTime7(tof(L,30));
    box.querySelector('[data-tof-1]').textContent=fmtTime7(tof(L,1));
    box.querySelector('[data-tof-gap]').textContent=fmtTime7(tof(L,30)-tof(L,33));
    const n=N.filter(([l,E])=>tnow>=tof(L,E)).length;
    readout.textContent=tnow<0?'Press Play to send a pulse of electrons onto the neutron-production target.'
      :n<=1?'The γ flash has reached the detector after '+fmtTime7(tof(L,0))+'. The neutrons are still on their way.'
      :n<N.length?'Arrived so far: '+N.slice(0,n).map(a=>a[0]).join(', ')+'. Slower neutrons arrive later: t = L/v.'
      :'All have arrived. Over '+L+' m, neutrons of 30 and 33 keV arrive '+fmtTime7(tof(L,30)-tof(L,33))+' apart; the longer the path, the better they are separated.';
  }
  const loop=makeLoop(dt=>{tnow+=dt*TREF/DISP;draw();if(tnow>=tof(+lIn.value,1))return false;},run=>{play.textContent=run?'Playing…':'Play';});
  play.addEventListener('click',()=>{if(loop.running())return;tnow=0;if(reduceMotion){tnow=tof(+lIn.value,1);draw();return;}loop.start();});
  box.querySelector('[data-tof-reset]').addEventListener('click',()=>{loop.stop();tnow=-1;draw();});
  lIn.addEventListener('input',draw);
  draw();
})();

/* ------------------------------------------------------------------ Lesson 5: sensitivity of rates to the beam energy. */
(function setupEnergyAccuracy(){
  const box=document.querySelector('[data-acc]');
  if(!box)return;
  const svg=box.querySelector('[data-acc-svg]'),dIn=box.querySelector('[data-acc-de]'),tIn=box.querySelector('[data-acc-t]');
  const K=0.08617333;                                   // MeV per GK
  const tpe=E=>0.989534*8*Math.sqrt((16/17)/E);         // 2πη for p + 16O, E in MeV
  const res=(de,t9)=>Math.exp(de/1000/(K*t9));          // N_A<σv> with E_R − ΔE over N_A<σv> with E_R
  const non=de=>{const E=0.1,E2=0.1+de/1000;return E/E2*Math.exp(tpe(E)-tpe(E2));};
  const NICE=[0.001,0.002,0.005,0.01,0.02,0.05,0.1,0.2,0.5,1,2,5,10,20,50,100,200,500,1000];
  function draw(){
    const de=+dIn.value,t9=+tIn.value;
    let lo=1e9,hi=-1e9;for(let x=-5;x<=5.001;x+=0.25){[res(x,t9),non(x)].forEach(r=>{lo=Math.min(lo,r);hi=Math.max(hi,r);});}
    const y0=Math.log10(lo)-0.08,y1=Math.log10(hi)+0.08;
    const c=makeChart(svg,{x0:-5,x1:5,y0,y1,ylog:true,height:280,xticks:linTicks(-5,5,10,0),
      yticks:NICE.filter(v=>Math.log10(v)>=y0&&Math.log10(v)<=y1).map(v=>({v,label:String(v)})),xtitle:'energy shift ΔE (keV)',ytitle:'ratio'});
    const g=clipRect(svg,'acc-clip',c);
    svgEl('line',{x1:c.L,x2:c.L+c.pw,y1:c.ys(1),y2:c.ys(1),class:'marker-line'},g);
    const P=[],Q=[];for(let i=0;i<=100;i++){const x=-5+i/10;P.push([x,res(x,t9)]);Q.push([x,non(x)]);}
    svgEl('path',{d:pathFrom(P,c.xs,c.ys),class:'curve sum acc-res'},g);
    svgEl('path',{d:pathFrom(Q,c.xs,c.ys),class:'curve ni'},g);
    svgEl('circle',{cx:c.xs(de),cy:c.ys(res(de,t9)),r:5,class:'marker-dot'},svg);
    svgEl('circle',{cx:c.xs(de),cy:c.ys(non(de)),r:5,class:'marker-dot'},svg);
    svgText(svg,c.L+8,c.T+14,'resonant ¹⁸O(p,γ)¹⁹F, resonance at 143 keV',{class:'acc-lab res'});
    svgText(svg,c.L+8,c.T+30,'non-resonant ¹⁶O(p,γ)¹⁷F, E = 100 keV',{class:'acc-lab non'});
    box.querySelector('[data-acc-de-out]').textContent=(de>0?'+':'')+de.toFixed(1)+' keV';
    box.querySelector('[data-acc-t-out]').textContent=t9.toFixed(3)+' GK';
    box.querySelector('[data-acc-kt]').textContent=fmt(K*t9*1000,3)+' keV';
    box.querySelector('[data-acc-res]').textContent='× '+fmt(res(de,t9),3);
    box.querySelector('[data-acc-non]').textContent='× '+fmt(non(de),3);
  }
  [dIn,tIn].forEach(i=>i.addEventListener('input',draw));draw();
})();

/* ------------------------------------------------------------------ Lesson 6: γ-ray transmission through a backing. */
(function setupBacking(){
  const box=document.querySelector('[data-bk]');
  if(!box)return;
  const svg=box.querySelector('[data-bk-svg]'),xIn=box.querySelector('[data-bk-x]'),eIn=box.querySelector('[data-bk-e]');
  // NIST XCOM / Hubbell–Seltzer μ/ρ (cm² g⁻¹), with densities (g cm⁻³).
  const EN=[0.3,0.4,0.5,0.6,0.8,1,1.25,1.5,2,3,4,5,6,8,10];
  const MAT={Ta:{name:'tantalum',rho:16.65,mu:[0.3149,0.1881,0.1352,0.1076,0.07981,0.06567,0.05545,0.04977,0.04413,0.04057,0.04018,0.04082,0.04188,0.04446,0.04717]},
    Cu:{name:'copper',rho:8.96,mu:[0.1119,0.09413,0.08362,0.07625,0.06605,0.05901,0.05261,0.04803,0.04205,0.03599,0.03318,0.03177,0.03108,0.03074,0.03103]},
    Ni:{name:'nickel',rho:8.90,mu:[0.1154,0.09765,0.08698,0.07944,0.06891,0.06160,0.05494,0.05015,0.04387,0.03745,0.03444,0.03289,0.03210,0.03164,0.03185]}};
  let m=MAT.Ta;
  function muAt(E){ // log–log interpolation
    if(E<=EN[0])return m.mu[0];if(E>=EN[EN.length-1])return m.mu[m.mu.length-1];
    let i=0;while(EN[i+1]<E)i++;
    const f=Math.log(E/EN[i])/Math.log(EN[i+1]/EN[i]);
    return Math.exp(Math.log(m.mu[i])+f*Math.log(m.mu[i+1]/m.mu[i]));
  }
  const T=(E,mm)=>Math.exp(-muAt(E)*m.rho*mm/10);
  function draw(){
    const mm=+xIn.value,E=Math.pow(10,+eIn.value);
    const lo=Math.min(T(0.3,mm),T(0.3,2),0.5),y0=Math.max(0,Math.floor(lo*10)/10-0.05);
    const c=makeChart(svg,{x0:Math.log10(0.3),x1:1,y0,y1:1.02,xlog:true,height:260,
      xticks:[0.3,0.5,1,2,5,10].map(v=>({v,label:String(v)})),yticks:linTicks(y0,1,5,2).map(t=>({v:t.v,label:Math.round(t.v*100)+'%'})),xtitle:'γ-ray energy (MeV)',ytitle:'transmitted'});
    const g=clipRect(svg,'bk-clip',c);
    const curve=x=>{const P=[];for(let i=0;i<=120;i++){const e=0.3*Math.pow(10/0.3,i/120);P.push([e,T(e,x)]);}return P;};
    [[0.5,'0.5 mm'],[2,'2 mm']].forEach(([x,l])=>{svgEl('path',{d:pathFrom(curve(x),c.xs,c.ys),class:'curve ref'},g);
      svgText(svg,c.xs(9),c.ys(T(9,x))-5,l,{'text-anchor':'end',class:'bk-ref'});});
    svgEl('path',{d:pathFrom(curve(mm),c.xs,c.ys),class:'curve co'},g);
    svgEl('line',{x1:c.L,x2:c.L+c.pw,y1:c.ys(0.95),y2:c.ys(0.95),class:'marker-line'},g);
    svgText(svg,c.L+6,c.ys(0.95)-5,'95 %',{});
    svgEl('circle',{cx:c.xs(E),cy:c.ys(T(E,mm)),r:5,class:'marker-dot'},svg);
    box.querySelector('[data-bk-x-out]').textContent=mm.toFixed(2)+' mm';
    box.querySelector('[data-bk-e-out]').textContent=fmt(E,3)+' MeV';
    box.querySelector('[data-bk-mu]').textContent=fmt(muAt(E),3)+' cm² g⁻¹';
    box.querySelector('[data-bk-lin]').textContent=fmt(muAt(E)*m.rho,3)+' cm⁻¹';
    box.querySelector('[data-bk-t]').textContent=pct(T(E,mm))+' through '+mm.toFixed(2)+' mm of '+m.name;
  }
  presetGroup(box,'data-bk-mat',k=>{m=MAT[k];draw();});
  [xIn,eIn].forEach(i=>i.addEventListener('input',draw));draw();
})();

/* ------------------------------------------------------------------ Lesson 7: thin-target yield and counting statistics. */
(function setupYield(){
  const box=document.querySelector('[data-yl]');
  if(!box)return;
  const q=s=>box.querySelector('[data-yl-'+s+']');
  const I=q('i'),T=q('t'),D=q('d'),S=q('s'),F=q('f'),EF=q('e');
  const EPS=11.8e-15;                                       // eV cm² per atom (lecture)
  const PRE={lecture:{i:0,t:0,d:5,s:-7,f:1.1,e:100},enriched:{i:0,t:0,d:5,s:-7,f:99,e:100},long:{i:2,t:Math.log10(24),d:5,s:-7,f:1.1,e:100}};
  function update(){
    const cur=Math.pow(10,+I.value),hrs=Math.pow(10,+T.value),dkeV=+D.value,sig=Math.pow(10,+S.value),f=+F.value/100,eff=+EF.value/100;
    const epsEff=EPS/f,Y=sig*1e-24*dkeV*1e3/epsEff,Np=cur*1e-6*hrs*3600/E_CH,Ng=Y*Np,Nd=Ng*eff;
    q('i-out').textContent=fmt(cur,3)+' μA';q('t-out').textContent=fmt(hrs,3)+' h';q('d-out').textContent=dkeV+' keV';
    q('s-out').textContent=fmt(sig,2)+' b';q('f-out').textContent=(+F.value).toFixed(1)+' %';q('e-out').textContent=(+EF.value).toFixed(1)+' %';
    q('eps').textContent=fmt(epsEff,3)+' eV cm²';q('y').textContent=fmt(Y,3);q('np').textContent=fmt(Np,3);
    q('ng').textContent=Ng<1e5?Ng.toFixed(Ng<100?1:0):fmt(Ng,3);q('nd').textContent=Nd<1e5?Nd.toFixed(Nd<100?1:0):fmt(Nd,3);
    q('u').textContent=Nd<1?'more than 100 % (under one count)':pct(1/Math.sqrt(Nd),Nd>1e4?2:1);
  }
  presetGroup(box,'data-yl-preset',k=>{const p=PRE[k];I.value=p.i;T.value=p.t;D.value=p.d;S.value=p.s;F.value=p.f;EF.value=p.e;update();});
  [I,T,D,S,F,EF].forEach(x=>x.addEventListener('input',update));update();
})();

/* ------------------------------------------------------------------ Lesson 8: subtracting a backing-only run. */
(function setupContaminant(){
  const box=document.querySelector('[data-ct]');
  if(!box)return;
  const svg=box.querySelector('[data-ct-svg]'),fIn=box.querySelector('[data-ct-f]'),readout=box.querySelector('[data-ct-readout]');
  const E0=5.6,E1=6.8,BW=0.01,NB=Math.round((E1-E0)/BW),SIG=0.060/2.355,ELINE=6.25,ECON=6.13,A=400,C0=500;
  const W0=6.15,W1=6.35;
  let view='both',run1=[],run2=[],exp1=[];
  const gArea=(e,mu)=>{const z1=(e-mu)/(SIG*Math.SQRT2),z2=(e+BW-mu)/(SIG*Math.SQRT2);return 0.5*(erf(z2)-erf(z1));};
  function erf(x){const t=1/(1+0.3275911*Math.abs(x)),y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-0.284496736)*t+0.254829592)*t*Math.exp(-x*x);return x>=0?y:-y;}
  function simulate(){
    const f=+fIn.value,r=rng(6);
    run1=[];run2=[];exp1=[];
    for(let i=0;i<NB;i++){
      const e=E0+i*BW,bg=40*Math.exp(-(e-E0)/0.5),con=C0*f*gArea(e,ECON),sig=A*gArea(e,ELINE);
      exp1.push(sig);run1.push(poisson(r,bg+con+sig));run2.push(poisson(r,bg+con));
    }
  }
  function draw(){
    const data=view==='both'?run1:view==='back'?run2:run1.map((v,i)=>v-run2[i]);
    let hi=Math.max(10,...data),lo=view==='diff'?Math.min(0,...data):0;
    hi=Math.ceil(hi*1.15/10)*10;lo=view==='diff'?Math.floor(lo*1.15/10)*10:0;
    const c=makeChart(svg,{x0:E0,x1:E1,y0:lo,y1:hi,height:260,xticks:linTicks(E0,E1,6,1),yticks:linTicks(lo,hi,5,0),xtitle:'γ-ray energy (MeV)',ytitle:'counts per 10 keV'});
    svgEl('rect',{x:c.xs(W0),y:c.T,width:c.xs(W1)-c.xs(W0),height:c.ph,class:'ct-win'},svg);
    if(view==='diff')svgEl('line',{x1:c.L,x2:c.L+c.pw,y1:c.ys(0),y2:c.ys(0),class:'marker-line'},svg);
    let d='M'+c.xs(E0).toFixed(1)+' '+c.ys(Math.max(lo,0)).toFixed(1);
    data.forEach((v,i)=>{const x0=c.xs(E0+i*BW),x1=c.xs(E0+(i+1)*BW),y=c.ys(v);d+=' L'+x0.toFixed(1)+' '+y.toFixed(1)+' L'+x1.toFixed(1)+' '+y.toFixed(1);});
    svgEl('path',{d,class:'ct-hist '+view},svg);
    [[ECON,'¹⁹F 6.13 MeV'],[ELINE,'line of interest 6.25 MeV']].forEach(([e,l],k)=>{
      svgEl('line',{x1:c.xs(e),x2:c.xs(e),y1:c.T,y2:c.T+12,class:'ax'},svg);
      svgText(svg,c.xs(e)+(k?4:-4),c.T+10,l,{'text-anchor':k?'start':'end',class:'ct-lab'});});
    const iw=i=>{const e=E0+(i+0.5)*BW;return e>=W0&&e<=W1;};
    const sum=a=>a.reduce((s,v,i)=>s+(iw(i)?v:0),0);
    const s1=sum(run1),s2=sum(run2),tr=sum(exp1),net=s1-s2,err=Math.sqrt(s1+s2);
    box.querySelector('[data-ct-f-out]').textContent='× '+(+fIn.value).toFixed(1);
    box.querySelector('[data-ct-win]').textContent=view==='back'?s2+' (backing only)':s1+' (target + backing)';
    box.querySelector('[data-ct-true]').textContent='≈ '+Math.round(tr);
    box.querySelector('[data-ct-net]').textContent=net+' ± '+Math.round(err);
    readout.textContent=view==='both'?'Target on its backing: the fluorine line sits right beside the line of interest and adds counts to the window.'
      :view==='back'?'Backing alone, same beam charge: only the background and the fluorine line remain.'
      :'Difference: the background and the fluorine line cancel on average, leaving the line of interest with its statistical noise.';
  }
  presetGroup(box,'data-ct-view',k=>{view=k;draw();});
  fIn.addEventListener('input',()=>{simulate();draw();});
  simulate();draw();
})();

/* ------------------------------------------------------------------ Lesson 9: decay schemes, one decay at a time. */
(function setupDecay(){
  const box=document.querySelector('[data-dk]');
  if(!box)return;
  const svg=box.querySelector('[data-dk-svg]'),play=box.querySelector('[data-dk-play]'),readout=box.querySelector('[data-dk-readout]'),results=box.querySelector('[data-dk-results]');
  // Levels: [energy keV, label]. Branches: probability, kind, final level, list of γ transitions [from, to, label], positron?
  const S={
    cs:{parent:'¹³⁷Cs  7/2⁺  30.08 y',levels:{l1:[661.7,'661.7 keV  11/2⁻  ¹³⁷ᵐBa (2.55 min)'],l0:[0,'0  3/2⁺  ¹³⁷Ba (stable)']},emax:661.7,
      lines:[['g662','662 keV γ']],
      branches:[{p:0.946,kind:'β⁻',to:'l1',cascade:[{p:0.8996,g:['l1','l0','g662']},{p:0.1004,ic:'l1'}]},{p:0.054,kind:'β⁻',to:'l0',cascade:[]}]},
    co:{parent:'⁶⁰Co  5⁺  5.27 y',levels:{l2:[2505.7,'2505.7 keV  4⁺'],l1:[1332.5,'1332.5 keV  2⁺'],l0:[0,'0  0⁺  ⁶⁰Ni (stable)']},emax:2505.7,
      lines:[['g1173','1173 keV γ'],['g1332','1332 keV γ']],
      branches:[{p:0.9988,kind:'β⁻',to:'l2',cascade:[{p:1,g:['l2','l1','g1173'],then:['l1','l0','g1332']}]},{p:0.0012,kind:'β⁻',to:'l1',cascade:[{p:1,g:['l1','l0','g1332']}]}]},
    na:{parent:'²²Na  3⁺  2.60 y',levels:{l1:[1274.5,'1274.5 keV  2⁺'],l0:[0,'0  0⁺  ²²Ne (stable)']},emax:1274.5,
      lines:[['g1275','1275 keV γ'],['g511','511 keV (annihilation)']],
      branches:[{p:0.9030,kind:'β⁺',to:'l1',cascade:[{p:1,g:['l1','l0','g1275']}]},{p:0.0964,kind:'EC',to:'l1',cascade:[{p:1,g:['l1','l0','g1275']}]},{p:0.0006,kind:'β⁺',to:'l0',cascade:[]}]}};
  let src=S.cs,key='cs',count={},nDec=0,last=null,k=1,auto=false;
  const r=rng(7);
  const PX=50,PY=36,DX0=250,DX1=430,YT=90,YB=270;
  const yl=E=>YB-(YB-YT)*E/src.emax;
  function sample(){
    let u=r(),b=src.branches[src.branches.length-1];for(const x of src.branches){if(u<x.p){b=x;break;}u-=x.p;}
    let c=null;if(b.cascade.length){let v=r();c=b.cascade[b.cascade.length-1];for(const y of b.cascade){if(v<y.p){c=y;break;}v-=y.p;}}
    const ev={b,gs:[],ic:!!(c&&c.ic),pos:b.kind==='β⁺'};
    if(c&&c.g)ev.gs.push(c.g);if(c&&c.then)ev.gs.push(c.then);
    return ev;
  }
  function record(ev){nDec++;ev.gs.forEach(g=>{count[g[2]]=(count[g[2]]||0)+1;});if(ev.pos)count.g511=(count.g511||0)+2;}
  function draw(){
    clearSvg(svg);
    // Parent level and daughter levels.
    svgEl('line',{x1:PX,x2:PX+150,y1:PY,y2:PY,class:'dk-level parent'},svg);svgText(svg,PX,PY-8,src.parent,{class:'dk-lab'});
    Object.entries(src.levels).forEach(([id,[E,l]])=>{svgEl('line',{x1:DX0,x2:DX1,y1:yl(E),y2:yl(E),class:'dk-level'},svg);svgText(svg,DX0+2,yl(E)+15,l,{class:'dk-lab small'});});
    // β branches (diagonal arrows) and γ transitions (vertical arrows).
    src.branches.forEach((b,i)=>{
      const on=last&&last.b===b,x2=DX0+20+i*34,y2=yl(src.levels[b.to][0]);
      const t=on?seg(k,0,0.35):0;
      svgEl('line',{x1:PX+150,y1:PY,x2,y2,class:'dk-beta'+(on?' on':'')},svg);
      if(on&&t<1)svgEl('circle',{cx:lerp(PX+150,x2,ease(t)),cy:lerp(PY,y2,ease(t)),r:5,class:'dk-dot'},svg);
      svgText(svg,lerp(PX+150,x2,0.5)-(i?0:6),lerp(PY,y2,0.5)+(i?14:-4)+i*10,b.kind+' '+(b.p*100>=1?(b.p*100).toFixed(1):(b.p*100).toFixed(2))+' %',{'text-anchor':i?'start':'end',class:'dk-pct'+(on?' on':'')});
    });
    const gx={};let gi=0;
    src.branches.forEach(b=>b.cascade.forEach(c=>{[c.g,c.then].forEach(g=>{if(!g||gx[g[0]+g[1]])return;gx[g[0]+g[1]]=DX1-14-(gi++)*28;});}));
    Object.entries(gx).forEach(([kk,x])=>{
      const [a,b2]=[kk.slice(0,2),kk.slice(2)],ya=yl(src.levels[a][0]),yb=yl(src.levels[b2][0]);
      const idx=last?last.gs.findIndex(g=>g[0]+g[1]===kk):-1,on=idx>=0;
      const t=on?seg(k,0.4+idx*0.25,0.65+idx*0.25):0;
      svgEl('line',{x1:x,x2:x,y1:ya,y2:yb,class:'dk-gamma'+(on&&t>0?' on':'')},svg);
      svgEl('path',{d:`M${x-4} ${yb-8} L${x} ${yb} L${x+4} ${yb-8}`,class:'dk-head'+(on&&t>0?' on':'')},svg);
      if(on&&t>0&&t<1)svgEl('circle',{cx:x,cy:lerp(ya,yb,t),r:6,class:'dk-photon'},svg);
    });
    if(last&&last.ic&&k>0.4)svgText(svg,DX0+2,yl(src.levels.l1[0])+32,'internal conversion: an electron instead of a γ ray',{class:'dk-note'});
    if(last&&last.pos&&k>0.35){const op=Math.min(1,seg(k,0.35,0.6));const t=svgText(svg,PX,PY+40,'e⁺ + e⁻ → 2 × 511 keV',{class:'dk-note'});t.setAttribute('opacity',op.toFixed(2));}
    // Counters as bars: γ rays per 100 decays.
    const X=470;svgText(svg,X,60,'per 100 decays ('+nDec+' decays)',{class:'dk-lab'});
    src.lines.forEach(([id,l],i)=>{const per=nDec?100*(count[id]||0)/nDec:0,y=80+i*46;
      svgEl('rect',{x:X,y,width:170,height:14,class:'cyc-gauge'},svg);
      svgEl('rect',{x:X,y,width:(170*Math.min(1,per/200)).toFixed(1),height:14,class:'dk-bar'},svg);
      svgText(svg,X,y+30,l+': '+(nDec?per.toFixed(1):'—'),{});});
    svgText(svg,X,80+src.lines.length*46+4,'bar full scale = 200',{class:'dk-small'});
    results.innerHTML='<div><span>Decays</span><strong>'+nDec+'</strong></div>'+src.lines.map(([id,l])=>'<div><span>'+l+' per 100 decays</span><strong>'+(nDec?(100*(count[id]||0)/nDec).toFixed(1):'—')+'</strong></div>').join('');
    if(!last){readout.textContent='Press Play to watch single decays, or add 1000 at once to see the averages.';return;}
    const b=last.b,txt=b.kind+' decay to the '+(src.levels[b.to][0]?src.levels[b.to][0]+' keV level':'ground state');
    readout.textContent=txt+(last.gs.length?', then '+last.gs.map(g=>src.lines.find(x=>x[0]===g[2])[1]).join(' and '):'')+(last.ic?', but the level de-excites by internal conversion (no γ ray)':'')+(last.pos?'; the positron annihilates into two 511 keV photons':'')+'.';
  }
  const loop=makeLoop(dt=>{
    k+=dt/1.1;
    if(k>=1){if(!auto){k=1;draw();return false;}last=sample();record(last);k=0;}
    draw();
  });
  function setAuto(on){auto=on;play.textContent=on?'Pause':'Play';}
  play.addEventListener('click',()=>{
    if(auto){setAuto(false);loop.stop();return;}
    if(reduceMotion){last=sample();record(last);k=1;draw();return;}
    setAuto(true);if(k>=1){last=sample();record(last);k=0;}loop.start();
  });
  box.querySelector('[data-dk-many]').addEventListener('click',()=>{for(let i=0;i<1000;i++){last=sample();record(last);}k=1;draw();});
  function reset(){setAuto(false);loop.stop();count={};nDec=0;last=null;k=1;draw();}
  box.querySelector('[data-dk-reset]').addEventListener('click',reset);
  presetGroup(box,'data-dk-src',s=>{key=s;src=S[s];reset();});
  draw();
})();

/* ------------------------------------------------------------------ Lesson 11: the regions of a gas-filled detector. */
(function setupGasRegions(){
  const box=document.querySelector('[data-gas]');
  if(!box)return;
  const svg=box.querySelector('[data-gas-svg]'),vIn=box.querySelector('[data-gas-v]'),readout=box.querySelector('[data-gas-readout]');
  const SAT=10;
  // log10 of the collected charge (schematic): primary ion pairs × collection fraction × gas gain, with a soft limit
  // that makes all pulses equal in the Geiger–Müller region, and a steep rise into continuous discharge.
  function lq(V,n0){
    const coll=Math.log10(1-Math.exp(-V/4)),gain=V>40?(V-40)/5:0,q=n0+coll+gain;
    let s=SAT-Math.log10(1+Math.pow(10,SAT-q));
    if(V>94)s+=(V-94)*0.45;
    return s;
  }
  const REG=[[0,12,'Recombination','—','Too weak a field: many ion pairs recombine before they are collected; the charge collected grows with voltage.'],
    [12,40,'Ionization','Ionization chamber','All primary ion pairs are collected and nothing more: the charge is constant with voltage and proportional to the energy deposited.'],
    [40,62,'Proportional','Proportional counter','Electrons gain enough energy to ionize again (gas multiplication); the charge grows with voltage but stays proportional to the primary ionization.'],
    [62,78,'Limited proportionality','—','Space charge from the many positive ions begins to limit the avalanche; the α and β pulses approach each other.'],
    [78,94,'Geiger–Müller','Geiger–Müller counter','Each avalanche spreads along the whole wire: every pulse has the same size, whatever particle or energy started it.'],
    [94,100,'Continuous discharge','—','The gas breaks down and discharges continuously: the detector must not be operated here.']];
  function draw(){
    const V=+vIn.value;
    const c=makeChart(svg,{x0:0,x1:100,y0:1,y1:13,height:280,top:30,xticks:[0,20,40,60,80,100].map(v=>({v,label:String(v)})),yticks:[2,4,6,8,10,12].map(e=>({v:e,label:powLabel(e)})),xtitle:'applied voltage (arbitrary units)',ytitle:'charge collected (ion pairs)'});
    REG.forEach(([a,b,n],i)=>{svgEl('rect',{x:c.xs(a),y:c.T,width:c.xs(b)-c.xs(a),height:c.ph,class:'gas-band'+(i%2?' alt':'')+(V>=a&&V<b?' on':'')},c.g);
      svgText(svg,(c.xs(a)+c.xs(b))/2,c.T-6,['Recomb.','Ionization','Proportional','Limited','GM','Disch.'][i],{'text-anchor':'middle',class:'gas-reg'});});
    const g=clipRect(svg,'gas-clip',c);
    [[5,'curve sum','α'],[3,'curve co','β']].forEach(([n0,cls,l])=>{const P=[];for(let v=1;v<=100;v+=0.5)P.push([v,lq(v,n0)]);
      svgEl('path',{d:pathFrom(P,c.xs,c.ys),class:cls},g);svgText(svg,c.xs(30),c.ys(lq(30,n0))-6,l,{class:'gas-curve-lab'});});
    svgEl('line',{x1:c.xs(V),x2:c.xs(V),y1:c.T,y2:c.T+c.ph,class:'marker-line'},svg);
    svgEl('circle',{cx:c.xs(V),cy:c.ys(lq(V,5)),r:5,class:'marker-dot'},svg);svgEl('circle',{cx:c.xs(V),cy:c.ys(lq(V,3)),r:5,class:'marker-dot'},svg);
    const R=REG.find(([a,b])=>V>=a&&V<b)||REG[REG.length-1];
    box.querySelector('[data-gas-v-out]').textContent=V.toFixed(1);
    box.querySelector('[data-gas-region]').textContent=R[2];
    box.querySelector('[data-gas-ratio]').textContent=fmt(Math.pow(10,lq(V,5)-lq(V,3)),3);
    box.querySelector('[data-gas-det]').textContent=R[3];
    readout.textContent=R[4];
  }
  vIn.addEventListener('input',draw);draw();
})();

/* ------------------------------------------------------------------ Lesson 12: solid angle and source strength. */
(function setupSolidAngle(){
  const box=document.querySelector('[data-sa]');
  if(!box)return;
  const svg=box.querySelector('[data-sa-svg]'),q=s=>box.querySelector('[data-sa-'+s+']');
  const D=q('d'),A=q('a'),N=q('n'),EF=q('e');
  function update(){
    const d=+D.value,a=+A.value,n=Math.pow(10,+N.value),e=+EF.value/100;
    const om=2*Math.PI*(1-d/Math.sqrt(d*d+a*a)),ap=Math.PI*a*a/(d*d),S=4*Math.PI*n/(e*om);
    // Side view, scaled to fit.
    clearSvg(svg);
    const sc=Math.min(470/(d+6),78/a),sx=50,sy=100,fx=sx+d*sc,h=a*sc,len=Math.min(90,6*sc+20);
    svgEl('polygon',{points:`${sx},${sy} ${fx},${sy-h} ${fx},${sy+h}`,class:'sa-cone'},svg);
    svgEl('rect',{x:fx,y:sy-h,width:len,height:2*h,class:'sa-det'},svg);
    svgEl('line',{x1:sx,x2:fx,y1:sy,y2:sy,class:'marker-line'},svg);
    svgEl('circle',{cx:sx,cy:sy,r:5,class:'sa-src'},svg);svgText(svg,sx,sy+20,'source',{'text-anchor':'middle'});
    svgText(svg,(sx+fx)/2,sy-6,'d = '+d+' cm',{'text-anchor':'middle'});
    svgEl('line',{x1:fx+len+8,x2:fx+len+8,y1:sy,y2:sy-h,class:'ax'},svg);svgText(svg,fx+len+12,sy-h/2+4,'a = '+a.toFixed(2)+' cm',{});
    svgText(svg,fx+len/2,sy+h+16,'detector',{'text-anchor':'middle'});
    q('d-out').textContent=d+' cm';q('a-out').textContent=a.toFixed(2)+' cm';q('n-out').textContent=fmt(n,3)+' s⁻¹';q('e-out').textContent=(+EF.value)+' %';
    q('om').textContent=fmt(om,4)+' sr';
    q('ap').textContent=fmt(ap,4)+' sr'+(ap>2*Math.PI?' (impossible: > 2π)':'');
    q('err').textContent=(ap/om-1>=0?'+':'')+((ap/om-1)*100).toFixed(1)+' %';
    q('fr').textContent=pct(om/(4*Math.PI),2);
    q('s').textContent=fmt(S,3)+' γ s⁻¹';
  }
  [D,A,N,EF].forEach(x=>x.addEventListener('input',update));update();
})();

/* ------------------------------------------------------------------ Lesson 13: pulse formation in an ionization chamber. */
(function setupIonChamber(){
  const box=document.querySelector('[data-ic]');
  if(!box)return;
  const svg=box.querySelector('[data-ic-svg]'),play=box.querySelector('[data-ic-play]'),xIn=box.querySelector('[data-ic-x]'),readout=box.querySelector('[data-ic-readout]');
  const XL=60,XR=280,YC=262,YA=38,YG=92,TE=1.8,ION=10,TEND=3.2;   // electrons cross the whole gap in TE seconds
  let mode='plain',t=-1;
  const gridded=()=>mode==='grid';
  // Track height as a fraction of the drift region (cathode to anode, or cathode to grid).
  const yTrack=x=>gridded()?YC-(YC-YG)*x:YC-(YC-YA)*x;
  const ve=(YC-YA)/TE;                                                // pixels per second
  // Electron-sensitive anode signal, as a fraction of n0 e / C.
  function pulse(tt,x){
    const y0=yTrack(x),ye=Math.max(YA,y0-ve*tt);
    if(!gridded())return (y0-ye)/(YC-YA);
    return ye>=YG?0:(YG-ye)/(YG-YA);
  }
  const height=x=>gridded()?1:1-(YC-yTrack(x))/(YC-YA);
  function draw(){
    const x=+xIn.value,y0=yTrack(x),tt=Math.max(0,t);
    // Pulse plot first: makeChart clears the drawing.
    const c=makeChart(svg,{x0:0,x1:TEND,y0:0,y1:1.1,left:360,height:280,top:24,bottom:40,xticks:[],yticks:[0,0.5,1].map(v=>({v,label:String(v)})),xtitle:'time',ytitle:''});
    svgEl('rect',{x:XL,y:YA-8,width:XR-XL,height:8,class:'ic-plate an'},svg);svgText(svg,XR+6,YA,'anode (+)',{});
    svgEl('rect',{x:XL,y:YC,width:XR-XL,height:8,class:'ic-plate'},svg);svgText(svg,XR+6,YC+8,'cathode (−)',{});
    if(gridded()){svgEl('line',{x1:XL,x2:XR,y1:YG,y2:YG,class:'ic-grid'},svg);svgText(svg,XR+6,YG+4,'grid',{});}
    svgEl('line',{x1:XL+20,x2:XR-20,y1:y0,y2:y0,class:'ic-track'},svg);
    svgText(svg,XL-6,y0+4,'track',{'text-anchor':'end',class:'ic-small'});
    for(let i=0;i<7;i++){
      const px=XL+35+i*25;
      const ye=t<0?y0:Math.max(YA,y0-ve*tt),yi=t<0?y0:Math.min(YC,y0+ve/ION*tt);
      if(ye>YA+0.5||t<0)svgEl('circle',{cx:px,cy:ye,r:4,class:'ic-e'},svg);
      svgEl('circle',{cx:px+8,cy:yi,r:4.5,class:'ic-ion'},svg);
    }
    svgText(svg,c.L+4,c.T-6,'anode pulse (units of n₀e/C)',{class:'ax-title'});
    const P=[];for(let i=0;i<=120;i++){const s=TEND*i/120;if(t>=0&&s>tt)break;P.push([s,pulse(s,x)]);}
    if(t>=0&&P.length>1)svgEl('path',{d:pathFrom(P,c.xs,c.ys),class:'curve co'},svg);
    svgEl('line',{x1:c.L,x2:c.L+c.pw,y1:c.ys(height(x)),y2:c.ys(height(x)),class:'marker-line'},svg);
    const other=x<0.5?Math.min(0.95,x+0.5):Math.max(0.05,x-0.5);
    box.querySelector('[data-ic-x-out]').textContent=x.toFixed(2);
    box.querySelector('[data-ic-h]').textContent=height(x).toFixed(2);
    box.querySelector('[data-ic-h2]').textContent='at '+other.toFixed(2)+': '+height(other).toFixed(2);
    const arrive=gridded()?(y0-YA)/ve:(y0-YA)/ve;
    readout.textContent=t<0?'Ion pairs have just been created along the track. Press Play.'
      :tt<arrive?(gridded()&&y0-ve*tt>YG?'Electrons are drifting towards the grid: the grid shields the anode, so no signal yet.':'Electrons are drifting to the anode and the signal grows. The positive ions have barely moved.')
      :'Electrons collected: pulse height '+height(x).toFixed(2)+(gridded()?', the same wherever the track was.':', proportional to how far the electrons drifted, so it depends on where the track was.')+' The ions are still drifting (about 1000 times slower in reality).';
  }
  const loop=makeLoop(dt=>{t+=dt;draw();if(t>=TEND)return false;},run=>{play.textContent=run?'Playing…':'Play';});
  play.addEventListener('click',()=>{if(loop.running())return;t=0;if(reduceMotion){t=TEND;draw();return;}loop.start();});
  function reset(){loop.stop();t=-1;draw();}
  box.querySelector('[data-ic-reset]').addEventListener('click',reset);
  presetGroup(box,'data-ic-mode',m=>{mode=m;reset();});
  xIn.addEventListener('input',reset);
  draw();
})();

/* ------------------------------------------------------------------ Lesson 14: statistical limit of scintillator resolution. */
(function setupScintillator(){
  const box=document.querySelector('[data-sc]');
  if(!box)return;
  const svg=box.querySelector('[data-sc-svg]'),q=s=>box.querySelector('[data-sc-'+s+']');
  const E=q('e'),Y=q('y'),C=q('c'),Q=q('q');
  const MAT={nai:40,csi:54,labr:63,bgo:8};
  function update(){
    const e=+E.value,y=+Y.value,c=+C.value/100,qe=+Q.value/100;
    const n1=e*y,n2=n1*c,n3=n2*qe,rms=1/Math.sqrt(n3),fw=2.355*rms;
    const ch=makeChart(svg,{x0:0,x1:6,y0:0,y1:3,xlog:false,left:190,height:200,top:16,bottom:40,xticks:[0,1,2,3,4,5,6].map(v=>({v,label:powLabel(v)})),yticks:[],xtitle:'number (log scale)'});
    [['scintillation photons',n1],['at the photocathode',n2],['photoelectrons',n3]].forEach(([l,n],i)=>{
      const yc=ch.T+ch.ph*(i+0.5)/3,w=ch.xs(Math.max(0,Math.log10(Math.max(1,n))))-ch.L;
      svgEl('rect',{x:ch.L,y:yc-12,width:Math.max(1,w).toFixed(1),height:24,class:'sc-bar b'+i},svg);
      svgText(svg,ch.L-8,yc+4,l,{'text-anchor':'end'});
      svgText(svg,ch.L+w+6,yc+4,Math.round(n).toLocaleString('en-US'),{class:'sc-val'});
    });
    q('e-out').textContent=e+' keV';q('y-out').textContent=y;q('c-out').textContent=Math.round(c*100)+' %';q('q-out').textContent=Math.round(qe*100)+' %';
    q('n').textContent=Math.round(n3).toLocaleString('en-US');
    q('rms').textContent=pct(rms,2);q('fwhm').textContent=pct(fw,2);q('kev').textContent=fmt(fw*e,3)+' keV';
  }
  presetGroup(box,'data-sc-mat',k=>{Y.value=MAT[k];update();});
  [E,Y,C,Q].forEach(x=>x.addEventListener('input',update));update();
})();
