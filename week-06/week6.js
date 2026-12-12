/* Week 6 page script. No external libraries. Each widget is set up only if its markup is present. */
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

/* ------------------------------------------------------------------ Week 6 helpers. */
const SUPD={'0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'};
const supNum=n=>String(n).split('').map(c=>SUPD[c]).join('');
const K_KEV_MK=0.08617333;            // kT in keV at T = 1 MK
/* Gamow peak centroid and 1/e width in MeV (Z1Z2 product, reduced mass in u, T9). */
const gamowE0=(zz,mu,t9)=>0.122*Math.cbrt(zz*zz*mu*t9*t9);
const gamowD=(zz,mu,t9)=>0.2368*Math.pow(zz*zz*mu*Math.pow(t9,5),1/6);
function fmtTime(s){
  if(!isFinite(s))return '∞';
  if(s<60)return fmt(s,3)+' s';
  if(s<3600)return fmt(s/60,3)+' min';
  if(s<86400)return fmt(s/3600,3)+' h';
  if(s<3.156e7)return fmt(s/86400,3)+' d';
  return fmt(s/3.156e7,3)+' years';
}

/* ------------------------------------------------------------------ Lesson 2: equilibrium abundance of 8Be (Saha). */
(function setupBe8(){
  const box=document.querySelector('[data-be8]');
  if(!box)return;
  const tIn=box.querySelector('[data-be-t]'),rIn=box.querySelector('[data-be-r]');
  const HBAR=1.054572e-27,KB=1.380649e-16,MU=2.0013*1.660539e-24,NA=6.022141e23,ER=91.84;
  function update(){
    const t8=Number(tIn.value),lr=Number(rIn.value),T=t8*1e8,kT=K_KEV_MK*t8*100;
    const nA=Math.pow(10,lr)*NA/4.0026;
    const lam=Math.pow(2*Math.PI*HBAR*HBAR/(MU*KB*T),1.5);
    const bz=Math.exp(-ER/kT),ratio=nA*lam*bz;
    box.querySelector('[data-be-t-out]').textContent=t8.toFixed(2)+' × 10⁸ K';
    box.querySelector('[data-be-r-out]').textContent=fmt(Math.pow(10,lr),2)+' g cm⁻³';
    box.querySelector('[data-be-na]').textContent=fmt(nA,3);
    box.querySelector('[data-be-bz]').textContent=fmt(bz,3);
    box.querySelector('[data-be-ratio]').textContent=fmt(ratio,2)+' (1 per '+fmt(1/ratio,2)+')';
    box.querySelector('[data-be-e0]').textContent=fmt(gamowE0(4,2,t8/10)*1000,3)+' keV';
  }
  [tIn,rIn].forEach(i=>i.addEventListener('input',update));update();
})();

/* ------------------------------------------------------------------ Lesson 3: the triple-alpha process, step by step. */
(function setupTripleAlpha(){
  const box=document.querySelector('[data-ta]');
  if(!box)return;
  const A=(x,y)=>['α','alpha',13,x,y];
  const start={a1:A(70,110),a2:A(290,110),a5:A(380,240)};
  const al=(id,x,y)=>({id,label:'α',cls:'alpha',r:13,to:[x,y]});
  const gam=(id,x,y)=>({id,label:'γ',cls:'gam',r:9,to:[x,y],leave:true,trail:true});
  const steps=[
    {in:['a1','a2'],at:[180,110],out:{id:'be1',label:'⁸Be',cls:'be8',r:20}},
    {in:['be1'],at:[180,110],emit:[al('a3',95,60),al('a4',265,60)]},
    {in:['a3','a4'],at:[180,110],out:{id:'be2',label:'⁸Be',cls:'be8',r:20}},
    {in:['be2','a5'],at:[250,170],out:{id:'c1',label:'¹²C*',cls:'hoyle',r:25}},
    {in:['c1'],at:[250,170],emit:[al('b1',165,95),al('b2',345,110),al('b3',250,265)]},
    {in:['b1','b2','b3'],at:[250,170],out:{id:'c12',label:'¹²C',cls:'c12',r:25},emit:[gam('g1',420,40),gam('g2',90,280)]}];
  const states=reactionStates(start,steps);
  const texts=['Three α particles in a helium core at about 10⁸ K.',
    'α + α → ⁸Be: the ⁸Be ground state is only 92 keV above two α particles.',
    'After about 10⁻¹⁶ s, ⁸Be breaks up again into two α particles. Formation and break-up keep a tiny equilibrium population of ⁸Be.',
    '⁸Be forms again …',
    '… and this time it captures a third α before breaking up (an α passes in about 10⁻¹⁹ s). The resonance makes ¹²C in the Hoyle state, 7.654 MeV.',
    'Almost always (2499 times in 2500) the Hoyle state breaks up again into three α particles.',
    'About once in 2500 times it de-excites instead: a γ cascade 7.654 → 4.44 → 0 MeV (or an e⁺e⁻ pair) leaves stable ¹²C in its ground state.'];
  // Level diagram of 12C (schematic, not to scale): [label, y, energy text].
  const LV=[['0⁺ ground state',268,'0'],['2⁺',212,'4.44'],['3α threshold',118,'7.275'],['α + ⁸Be threshold',100,'7.367'],['0⁺ Hoyle state',70,'7.654']];
  const X0=470,X1=640;
  function levels(svg,s,k){
    svgText(svg,(X0+X1)/2,26,'¹²C levels (MeV, not to scale)',{'text-anchor':'middle',class:'lv-title'});
    LV.forEach(([l,y,e],i)=>{
      const dash=i===2||i===3;
      svgEl('line',{x1:X0,x2:X1,y1:y,y2:y,class:'lv-line'+(dash?' thr':'')+(i===4&&s>=4&&s<=6?' on':'')},svg);
      svgText(svg,X0-6,y+4,e,{'text-anchor':'end',class:'lv-e'});
      svgText(svg,X1,y-5,l,{'text-anchor':'end',class:'lv-l'});
    });
    // Where the system is: a dot that moves between levels.
    // 3α at the 3α threshold; α + ⁸Be at its threshold; the Hoyle state; the ground state after the cascade.
    const Y=[118,100,118,100,70,118,268];
    let y=Y[s];
    if(k<1&&s>0){
      if(s===6)y=k<0.3?lerp(118,70,ease(seg(k,0.05,0.3))):k<0.55?lerp(70,212,ease(seg(k,0.3,0.55))):lerp(212,268,ease(seg(k,0.55,0.85)));
      else y=lerp(Y[s-1],Y[s],ease(seg(k,0.3,0.6)));
    }
    if(s===6){const t1=seg(k,0.3,0.55),t2=seg(k,0.55,0.85);
      if(t1>0)svgEl('line',{x1:X0+40,x2:X0+40,y1:70,y2:lerp(70,212,t1),class:'lv-gamma'},svg);
      if(t2>0)svgEl('line',{x1:X0+70,x2:X0+70,y1:212,y2:lerp(212,268,t2),class:'lv-gamma'},svg);
      if(t1>0.6)svgText(svg,X0+44,150,'γ',{class:'lv-gl'});if(t2>0.6)svgText(svg,X0+74,246,'γ',{class:'lv-gl'});}
    svgEl('circle',{cx:X0+105,cy:y,r:6,class:'lv-dot'},svg);
  }
  stepAnimator(box,{svg:'[data-ta-svg]',readout:'[data-ta-readout]',play:'[data-ta-play]',next:'[data-ta-next]',prev:'[data-ta-prev]',reset:'[data-ta-reset]',n:steps.length+1,tween:2.4,hold:1.5,
    text:s=>texts[s],
    draw:(svg,s,k)=>{svgEl('line',{x1:440,x2:440,y1:20,y2:290,class:'lv-sep'},svg);drawReaction(svg,states,steps,s,k);levels(svg,s,k);}});
})();

/* ------------------------------------------------------------------ Lesson 3: Gamow window of α + 8Be and the T^41 law. */
(function setupTripleWindow(){
  const box=document.querySelector('[data-tw]');
  if(!box)return;
  const s1=box.querySelector('[data-tw-win]'),s2=box.querySelector('[data-tw-rate]'),tIn=box.querySelector('[data-tw-t]');
  const Q=379.4,ER=287.5,QK=Q/(K_KEV_MK*100);  // Q/kT at T8 = 1 is 44.0
  const lgRel=t8=>(-3*Math.log(t8)-QK*(1/t8-1))*LOG10E;
  function draw(){
    const t8=Number(tIn.value),t9=t8/10,e0=gamowE0(8,2.667,t9)*1000,d=gamowD(8,2.667,t9)*1000;
    let c=makeChart(s1,{x0:0,x1:600,y0:0,y1:1.15,height:220,xticks:linTicks(0,600,6),yticks:[],xtitle:'Energy above the α + ⁸Be threshold (keV)'});
    const g=clipRect(s1,'tw-clip',c),pts=[];
    for(let i=0;i<=200;i++){const E=600*i/200;pts.push([E,Math.exp(-Math.pow((E-e0)/(d/2),2))]);}
    svgEl('path',{d:pathFrom(pts,c.xs,c.ys),class:'curve ni'},g);
    svgEl('line',{x1:c.xs(ER),x2:c.xs(ER),y1:c.T,y2:c.T+c.ph,class:'res-line'},s1);
    svgText(s1,c.xs(ER)+5,c.T+14,'Hoyle state (288 keV)',{class:'res-label'});
    svgText(s1,c.xs(Math.min(e0,520)),c.ys(1)-6,'Gamow window',{'text-anchor':'middle'});
    const lo=lgRel(0.5),hi=lgRel(3),y0=Math.floor(lo/5)*5,y1=Math.ceil(hi/5)*5,yt=[];
    for(let v=y0;v<=y1;v+=5)yt.push({v,label:powLabel(v)});
    c=makeChart(s2,{x0:0.5,x1:3,y0,y1,height:240,xticks:linTicks(0.5,3,5,1),yticks:yt,xtitle:'Temperature T (10⁸ K)',ytitle:'rate ÷ rate at 10⁸ K'});
    const P=[];for(let i=0;i<=125;i++){const t=0.5+2.5*i/125;P.push([t,lgRel(t)]);}
    svgEl('path',{d:pathFrom(P,c.xs,c.ys),class:'curve co'},clipRect(s2,'tw2-clip',c));
    svgEl('circle',{cx:c.xs(t8),cy:c.ys(lgRel(t8)),r:5,class:'marker-dot'},s2);
    box.querySelector('[data-tw-t-out]').textContent=t8.toFixed(2)+' × 10⁸ K';
    box.querySelector('[data-tw-e0]').textContent=Math.round(e0)+' ± '+Math.round(d/2)+' keV';
    box.querySelector('[data-tw-r]').textContent=fmtLog(lgRel(t8),3);
    box.querySelector('[data-tw-nu]').textContent=fmt(QK/t8-3,3);
  }
  tIn.addEventListener('input',draw);draw();
})();

/* ------------------------------------------------------------------ Lesson 5: Gamow window of α + 12C among the levels of 16O. */
(function setupO16Window(){
  const box=document.querySelector('[data-ow]');
  if(!box)return;
  const svg=box.querySelector('[data-ow-svg]'),tIn=box.querySelector('[data-ow-t]');
  const ER=2.423,GR=0.42;
  function draw(){
    const t9=Number(tIn.value),e0=gamowE0(12,3,t9),d=gamowD(12,3,t9);
    const c=makeChart(svg,{x0:-0.5,x1:3.2,y0:0,y1:1.25,height:260,xticks:linTicks(-0.5,3.2,7,1),yticks:[],xtitle:'Centre-of-mass energy E (MeV), measured from the α + ¹²C threshold'});
    const g=clipRect(svg,'ow-clip',c);
    // Broad 1⁻ resonance (Lorentzian) and the Gamow window (Gaussian), both scaled to a peak of 1.
    const R=[],W=[];
    for(let i=0;i<=300;i++){const E=-0.5+3.7*i/300;R.push([E,1/(1+Math.pow((E-ER)/(GR/2),2))]);if(E>=0)W.push([E,Math.exp(-Math.pow((E-e0)/(d/2),2))]);}
    svgEl('path',{d:pathFrom(R,c.xs,c.ys),class:'curve sum'},g);
    svgEl('path',{d:pathFrom(W,c.xs,c.ys),class:'curve ni'},g);
    // Schematic high-energy tails of the two sub-threshold states (they reach into the window).
    [[-0.245,0.95],[-0.045,0.62]].forEach(([E,h])=>{const T=[];for(let i=0;i<=80;i++){const x=E+3.4*i/80;T.push([x,h/(1+Math.pow((x-E)/0.12,2))]);}
      svgEl('path',{d:pathFrom(T,c.xs,c.ys),class:'curve tail'},g);});
    // Threshold and the two sub-threshold states.
    svgEl('line',{x1:c.xs(0),x2:c.xs(0),y1:c.T,y2:c.T+c.ph,class:'thr-line'},svg);
    [[-0.245,'6.917 MeV, 2⁺',0.95],[-0.045,'7.117 MeV, 1⁻',0.62]].forEach(([E,l,h])=>{
      svgEl('line',{x1:c.xs(E),x2:c.xs(E),y1:c.ys(h),y2:c.T+c.ph,class:'res-line'},svg);
      svgText(svg,c.xs(E)-4,c.ys(h)-4,l,{'text-anchor':'end',class:'res-label'});});
    svgText(svg,c.xs(0)+4,c.T+12,'threshold 7.162 MeV',{class:'res-label'});
    svgText(svg,c.xs(ER),c.ys(1)-6,'9.585 MeV, 1⁻ (E = 2.42 MeV)',{'text-anchor':'middle',class:'res-label'});
    svgText(svg,c.xs(e0),c.ys(1)+(e0>1.8?28:-6),'Gamow window',{'text-anchor':'middle'});
    box.querySelector('[data-ow-t-out]').textContent=t9.toFixed(2)+' GK';
    box.querySelector('[data-ow-e0]').textContent=fmt(e0*1000,3)+' keV';
    box.querySelector('[data-ow-d]').textContent=fmt(d*1000,3)+' keV';
    box.querySelector('[data-ow-dist]').textContent=fmt((ER-e0)*1000,3)+' keV ('+fmt((ER-e0)/(d/2),2)+' half-widths)';
  }
  tIn.addEventListener('input',draw);draw();
})();

/* ------------------------------------------------------------------ Lesson 7: the burning stages of a 25 solar-mass star. */
(function setupOnion(){
  const box=document.querySelector('[data-onion]');
  if(!box)return;
  const CX=165,CY=165;
  // Layers from the outside in. Each state gives the outer radius of every layer present (0 = absent).
  const KEYS=['H','He','CO','ONe','OMg','SiS','Fe'];
  const NAME={H:'H',He:'He',CO:'C, O',ONe:'O, Ne, Mg',OMg:'O, Mg, Si',SiS:'Si, S',Fe:'Fe'};
  const S=[
    {r:{H:150,He:45},burn:['core'],stage:'Hydrogen burning',T:'0.06 GK',dur:'7 × 10⁶ years',text:'Main sequence: hydrogen burns to helium in the core (CNO cycle).'},
    {r:{H:158,He:78,CO:42},burn:['core','He'],stage:'Helium burning',T:'0.23 GK',dur:'5 × 10⁵ years',text:'Core helium burning (triple-alpha and ¹²C(α,γ)¹⁶O) makes carbon and oxygen; hydrogen burns in a shell; the envelope swells into a red supergiant.'},
    {r:{H:158,He:100,CO:70,ONe:42},burn:['core','He','CO'],stage:'Carbon burning',T:'0.93 GK',dur:'600 years',text:'¹²C + ¹²C in the core makes O, Ne, Mg (and Na); helium and hydrogen burn in shells.'},
    {r:{H:158,He:108,CO:86,ONe:62,OMg:38},burn:['core','He','CO','ONe'],stage:'Neon burning',T:'1.7 GK',dur:'1 year',text:'²⁰Ne(γ,α)¹⁶O and α captures leave O, Mg and Si; carbon now burns in a shell.'},
    {r:{H:158,He:112,CO:94,ONe:76,OMg:56,SiS:34},burn:['core','He','CO','ONe','OMg'],stage:'Oxygen burning',T:'2.3 GK',dur:'6 months',text:'¹⁶O + ¹⁶O in the core makes Si and S; neon burns in a shell.'},
    {r:{H:158,He:114,CO:98,ONe:82,OMg:66,SiS:48,Fe:26},burn:['core','He','CO','ONe','OMg','SiS'],stage:'Silicon burning',T:'4.1 GK',dur:'1 day',text:'Photodisintegration rearrangement turns Si and S into iron-peak nuclei; oxygen burns in a shell.'},
    {r:{H:158,He:114,CO:98,ONe:82,OMg:66,SiS:48,Fe:32},burn:[],stage:'Iron core',T:'~7 GK',dur:'seconds',text:'Iron-peak nuclei are the most tightly bound: no more energy from fusion. The core collapses and the star explodes as a supernova.'}];
  // Shell burning happens at the outer edge of the layer below the named layer's fuel: 'He' = hydrogen shell at the He edge, etc.
  function radius(st,key){return st.r[key]||0;}
  function draw(svg,s,k){
    const a=S[Math.max(0,s-1)],b=S[s],t=s===0?1:ease(k);
    const R={};KEYS.forEach(key=>{R[key]=lerp(radius(a,key),radius(b,key),t);});
    KEYS.forEach(key=>{if(R[key]>0.5)svgEl('circle',{cx:CX,cy:CY,r:R[key].toFixed(1),class:'onion-'+key},svg);});
    // Burning: glowing rings at shell edges and a pulsing core.
    const pulse=0.8;
    const show=(list,key)=>list.includes(key);
    const fadeIn=s===0?1:seg(k,0.5,0.9),fadeOut=s===0?0:1-seg(k,0,0.4);
    KEYS.forEach(key=>{
      const op=(show(b.burn,key)?fadeIn:0)+(s>0&&show(a.burn,key)&&!show(b.burn,key)?fadeOut:0);
      if(key!=='H'&&op>0.02&&R[key]>0.5)svgEl('circle',{cx:CX,cy:CY,r:R[key].toFixed(1),class:'burn-ring',opacity:(op*pulse).toFixed(3)},svg);
    });
    const inner=KEYS.filter(key=>R[key]>0.5).pop();
    const coreOp=(b.burn.includes('core')?fadeIn:0)+(s>0&&a.burn.includes('core')&&!b.burn.includes('core')?fadeOut:0);
    if(coreOp>0.02)svgEl('circle',{cx:CX,cy:CY,r:(R[inner]*0.85).toFixed(1),class:'burn-core',opacity:(coreOp*pulse).toFixed(3)},svg);
    // Labels: each layer's composition, between its edge and the next layer's edge, above the centre.
    const present=KEYS.filter(key=>R[key]>0.5);
    present.forEach((key,i)=>{const r1=R[key],r0=i+1<present.length?R[present[i+1]]:0;if(r1-r0<13)return;
      svgText(svg,CX,CY-(r1+r0)/2+4,NAME[key],{'text-anchor':'middle',class:'onion-label'});});
    // Legend on the right.
    svgText(svg,350,40,b.stage,{class:'onion-stage'});
    svgText(svg,350,68,'Core '+b.T+' · lasts '+b.dur,{class:'onion-sub'});
    svgText(svg,350,102,'Burning now:',{class:'onion-sub'});
    const lines=[];
    if(b.burn.includes('core'))lines.push('core: '+b.stage.toLowerCase());
    const shellName={He:'hydrogen shell',CO:'helium shell',ONe:'carbon shell',OMg:'neon shell',SiS:'oxygen shell'};
    b.burn.filter(x=>x!=='core').forEach(x=>lines.push(shellName[x]));
    if(!lines.length)lines.push('nothing: core collapse follows');
    lines.forEach((l,i)=>svgText(svg,362,126+i*24,'• '+l,{class:'onion-li'}));
  }
  stepAnimator(box,{svg:'[data-onion-svg]',readout:'[data-onion-readout]',play:'[data-onion-play]',next:'[data-onion-next]',prev:'[data-onion-prev]',reset:'[data-onion-reset]',n:S.length,tween:2.2,hold:2.4,
    text:s=>S[s].text,
    draw:(svg,s,k)=>{draw(svg,s,k);
      box.querySelector('[data-onion-stage]').textContent=S[s].stage;
      box.querySelector('[data-onion-t]').textContent=S[s].T;
      box.querySelector('[data-onion-dur]').textContent=S[s].dur;}});
})();

/* ------------------------------------------------------------------ Lesson 12: capture or decay? */
(function setupBranch(){
  const box=document.querySelector('[data-branch]');
  if(!box)return;
  const nIn=box.querySelector('[data-br-n]'),sIn=box.querySelector('[data-br-s]');
  const HALF={i128:24.99*60,gd159:18.479*3600,tb160:72.3*86400,tc99:2.111e5*3.156e7};
  const VT=2.396e8; // cm/s at kT = 30 keV
  let nuc='i128';
  function update(){
    const ln=Number(nIn.value),sig=Number(sIn.value),Nn=Math.pow(10,ln);
    const lamN=Nn*sig*1e-24*VT,lamB=Math.LN2/HALF[nuc],f=lamN/(lamN+lamB);
    box.querySelector('[data-br-n-out]').textContent=fmt(Nn,2)+' cm⁻³';
    box.querySelector('[data-br-s-out]').textContent=sig.toFixed(2)+' b';
    box.querySelector('[data-br-tn]').textContent=fmtTime(1/lamN);
    box.querySelector('[data-br-tb]').textContent=fmtTime(1/lamB);
    box.querySelector('[data-br-f]').textContent=(f<1e-3?fmt(f*100,2):(f*100).toFixed(1))+' %';
    box.querySelector('[data-br-v]').textContent=f<0.1?'s-process: decays first':f>0.9?'r-process: captures first':'branching point: both happen';
  }
  presetGroup(box,'data-br-nuc',k=>{nuc=k;update();});
  [nIn,sIn].forEach(i=>i.addEventListener('input',update));update();
})();

/* ------------------------------------------------------------------ Lesson 13: s-path and r-decays on the chart of nuclides. */
(function setupChartOfNuclides(){
  const box=document.querySelector('[data-chart]');
  if(!box)return;
  const svg=box.querySelector('[data-ch-svg]'),play=box.querySelector('[data-ch-play]'),readout=box.querySelector('[data-ch-readout]');
  const N0=91,N1=98,CW=62,CH=52,X0=118,YTOP=40;
  const SYM={62:'Sm',63:'Eu',64:'Gd',65:'Tb',66:'Dy'};
  const STABLE=new Set(['64-155','64-156','64-157','64-158','64-160','65-159','66-158','66-160','66-161','66-162','66-163','66-164']);
  const CLASS={'64-155':'s+r','64-156':'s+r','64-157':'s+r','64-158':'s+r','64-160':'r only','65-159':'s+r','66-158':'p','66-160':'s only','66-161':'s+r','66-162':'s+r','66-163':'s+r','66-164':'s+r'};
  const cx=n=>X0+(n-N0)*CW+CW/2, cy=z=>YTOP+(66-z)*CH+CH/2;
  // s-path: [Z, N] positions; capture = right, β⁻ = up-left.
  const SP=[[64,91],[64,92],[64,93],[64,94],[64,95],[65,94],[65,95],[66,94],[66,95],[66,96],[66,97],[66,98],[66,99]];
  // r-process isobars A = 155–164 start below the grid at Z = 62 and β⁻-decay until they reach a stable isobar.
  const RA=[];for(let A=155;A<=164;A++){let z=62;while(!STABLE.has(z+'-'+A)&&z<66)z++;RA.push({A,stop:z});}
  let mode='s',t=0,done=false;
  const SEG=0.85,RSTEP=0.75;
  const posOnPath=tt=>{const i=Math.min(SP.length-1,Math.floor(tt/SEG)),f=i>=SP.length-1?0:ease(seg(tt-i*SEG,0,SEG*0.8));const a=SP[i],b=SP[Math.min(SP.length-1,i+1)];return {z:lerp(a[0],b[0],f),n:lerp(a[1],b[1],f),i};};
  function cell(z,n,lit,label){
    const A=z+n,key=z+'-'+A,st=STABLE.has(key),x=X0+(n-N0)*CW,y=YTOP+(66-z)*CH;
    svgEl('rect',{x:x+2,y:y+2,width:CW-4,height:CH-4,rx:4,class:'nuc-cell'+(st?' stable':' unstable')+(lit?' lit '+lit:'')},svg);
    svgText(svg,x+CW/2,y+CH/2+(label?-2:4),supNum(A)+SYM[z],{'text-anchor':'middle',class:'nuc-name'+(st?'':' dim')});
    if(label)svgText(svg,x+CW/2,y+CH/2+14,label,{'text-anchor':'middle',class:'nuc-tag '+label.replace(/[^a-z]/g,'')});
  }
  function frame(){
    clearSvg(svg);
    // Axes and row/column labels.
    for(let n=N0;n<=N1;n++)svgText(svg,cx(n),YTOP-8,'N = '+n,{'text-anchor':'middle',class:'ch-axis'});
    [66,65,64].forEach(z=>svgText(svg,X0-8,cy(z)+4,SYM[z]+' (Z = '+z+')',{'text-anchor':'end',class:'ch-axis'}));
    svgText(svg,X0-8,cy(63)+4,'more neutron-rich',{'text-anchor':'end',class:'ch-axis dim'});
    svgText(svg,X0-8,cy(63)+18,'nuclei (Z ≤ 63)',{'text-anchor':'end',class:'ch-axis dim'});
    const lit={},labels={};
    if(mode==='s'){
      const p=posOnPath(t);
      for(let j=0;j<=p.i;j++){const [z,n]=SP[j],key=z+'-'+(z+n);if(STABLE.has(key)){lit[key]='s';labels[key]='s';}}
    }else if(mode==='r'){
      RA.forEach(r=>{const steps=r.stop-62,tt=Math.max(0,t-(r.A-155)*0.12),k=tt/RSTEP;if(k>=steps){const key=r.stop+'-'+r.A;lit[key]='r';labels[key]='r';}});
    }else Object.keys(CLASS).forEach(key=>{lit[key]=CLASS[key].replace(/[^a-z]/g,'');labels[key]=CLASS[key];});
    for(let z=64;z<=66;z++)for(let n=N0;n<=N1;n++){const key=z+'-'+(z+n);cell(z,n,lit[key],labels[key]);}
    if(mode==='s'){
      // Arrows of the path travelled so far, then the moving nucleus.
      const p=posOnPath(t);
      for(let j=0;j<Math.min(p.i,SP.length-1);j++){const [z1,n1]=SP[j],[z2,n2]=SP[j+1];if(n2>N1)continue;
        const ax=cx(n1),ay=cy(z1),bx=cx(n2),by=cy(z2);  // drawn between the box edges, not across the labels
        svgEl('line',{x1:lerp(ax,bx,0.32),y1:lerp(ay,by,0.32),x2:lerp(ax,bx,0.68),y2:lerp(ay,by,0.68),class:'path-arrow '+(z2>z1?'beta':'cap')},svg);}
      if(p.n<=N1+0.6)svgEl('circle',{cx:cx(p.n),cy:cy(p.z),r:9,class:'path-token',opacity:(1-seg(p.n,N1,N1+0.6)).toFixed(3)},svg);
    }else if(mode==='r'){
      RA.forEach(r=>{
        const steps=r.stop-62,tt=Math.max(0,t-(r.A-155)*0.12),k=Math.min(steps,tt/RSTEP),i=Math.floor(k),f=ease(k-i);
        const z=62+Math.min(steps,i+f),n=r.A-z;
        // Faint isobar line from the start to the stop.
        svgEl('line',{x1:cx(r.A-62),y1:cy(62),x2:cx(r.A-r.stop),y2:cy(r.stop),class:'isobar'},svg);
        if(cx(r.A-62)<630)svgText(svg,cx(r.A-62),cy(62)+20,'A = '+r.A,{'text-anchor':'middle',class:'ch-axis dim'});
        if(k<steps)svgEl('circle',{cx:cx(n),cy:cy(z),r:8,class:'path-token r'},svg);
      });
    }
  }
  const TEXT={s:'s-process: each stable nucleus captures a neutron (→). ¹⁵⁹Gd and ¹⁶⁰Tb are unstable and β⁻-decay (↖) before they can capture another neutron, so the path skips ¹⁶⁰Gd and passes through ¹⁶⁰Dy.',
    r:'After the r-process, neutron-rich nuclei β⁻-decay along their isobars (constant A) and stop at the first stable nucleus. The A = 160 chain stops at ¹⁶⁰Gd, so ¹⁶⁰Dy is shielded; the A = 158 chain stops at ¹⁵⁸Gd, so ¹⁵⁸Dy is shielded too.',
    class:'Result: ¹⁶⁰Gd is r-only (bypassed by the s-path); ¹⁶⁰Dy is s-only (shielded from the r-process); ¹⁵⁸Dy is reached by neither, so it is a p-nucleus. The others are made by both processes.'};
  const DUR={s:SP.length*SEG+0.4,r:4*RSTEP+9*0.12+0.4,class:0};
  const loop=makeLoop(dt=>{t+=dt;frame();if(t>=DUR[mode]){done=true;play.textContent='Play again';return false;}},run=>{if(run)play.textContent='Pause';else if(!done)play.textContent='Play';});
  play.addEventListener('click',()=>{if(loop.running()){loop.stop();return;}if(done||mode==='class'){t=0;done=false;}if(reduceMotion||mode==='class'){t=DUR[mode];done=true;frame();play.textContent='Play again';return;}loop.start();});
  function reset(){loop.stop();t=0;done=false;play.textContent='Play';frame();readout.textContent=TEXT[mode];}
  box.querySelector('[data-ch-reset]').addEventListener('click',reset);
  presetGroup(box,'data-ch-mode',m=>{mode=m;reset();});
  reset();
})();
