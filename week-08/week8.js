/* Week 8 page script. No external libraries. Each widget is set up only if its markup is present. */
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


/* ------------------------------------------------------------------ Week 8 helpers. */
const U_MEV=931.494;                       // atomic mass unit (MeV)
const ME_MEV=0.51099895;                   // electron rest energy (MeV)
function gauss8(r){let u=0;while(u===0)u=r();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*r());}
function logTicks(e0,e1,lab){const t=[];for(let e=Math.ceil(e0-1e-9);e<=e1+1e-9;e++)t.push({v:Math.pow(10,e),label:lab?lab(e):powLabel(e)});return t;}
function fmtT8(s){ // seconds to a readable unit
  if(s<1e-6)return fmt(s*1e9,3)+' ns';
  if(s<1e-3)return fmt(s*1e6,3)+' µs';
  if(s<1)return fmt(s*1e3,3)+' ms';
  return fmt(s,3)+' s';
}
function fmtMeV(E){return E>=1?fmt(E,4)+' MeV':fmt(E*1e3,4)+' keV';}
/* Log–log interpolation in a table [[x, y], …] (x ascending). */
function loglog(tab,x){
  if(x<=tab[0][0])return tab[0][1];
  for(let i=1;i<tab.length;i++)if(x<=tab[i][0]){const [x0,y0]=tab[i-1],[x1,y1]=tab[i];
    if(y0<=0||y1<=0)return y0+(y1-y0)*(x-x0)/(x1-x0);
    return Math.exp(Math.log(y0)+(Math.log(y1)-Math.log(y0))*(Math.log(x)-Math.log(x0))/(Math.log(x1)-Math.log(x0)));}
  return tab[tab.length-1][1];
}

/* ------------------------------------------------------------------ Lesson 1: matching a scintillator to a photomultiplier. */
(function setupPmtMatch(){
  const box=document.querySelector('[data-pm]');
  if(!box)return;
  const svg=box.querySelector('[data-pm-svg]');
  // Emission peak and width (nm) of common scintillators; bialkali quantum efficiency, schematic.
  const S={nai:{name:'NaI(Tl)',peak:415,w:80},csi:{name:'CsI(Tl)',peak:550,w:120},labr:{name:'LaBr₃:Ce',peak:380,w:45},bgo:{name:'BGO',peak:480,w:90}};
  const qe=l=>0.27*Math.exp(-Math.pow((l-390)/(l<390?110:135),2));
  const em=(s,l)=>Math.exp(-4*Math.LN2*Math.pow((l-s.peak)/s.w,2));
  let cur=S.nai;
  function draw(){
    const c=makeChart(svg,{x0:250,x1:700,y0:0,y1:1.12,height:250,right:46,xticks:linTicks(250,700,9,0),yticks:[0,0.5,1].map(v=>({v,label:String(v)})),xtitle:'Wavelength (nm)',ytitle:'emission (peak = 1)'});
    const g=clipRect(svg,'pm-clip',c),E=[],Q=[];let num=0,den=0;
    for(let l=250;l<=700;l+=2){E.push([l,em(cur,l)]);Q.push([l,qe(l)/0.30]);num+=em(cur,l)*qe(l);den+=em(cur,l);}
    svgEl('path',{d:pathFrom(Q,c.xs,c.ys),class:'curve co'},g);
    svgEl('path',{d:pathFrom(E,c.xs,c.ys),class:'curve ni'},g);
    [0,10,20,30].forEach(p=>svgText(svg,c.L+c.pw+6,c.ys(p/30)+4,p+' %',{class:'pm-qe'}));
    svgText(svg,c.L+c.pw+6,c.T-4,'QE',{class:'pm-qe'});
    svgEl('line',{x1:c.xs(cur.peak),x2:c.xs(cur.peak),y1:c.T,y2:c.T+c.ph,class:'marker-line'},svg);
    svgText(svg,c.xs(cur.peak)+4,c.T+12,cur.name+' peak');
    svgText(svg,c.xs(300),c.ys(qe(300)/0.30)-8,'bialkali PMT',{class:'pm-lab'});
    box.querySelector('[data-pm-peak]').textContent=cur.peak+' nm';
    box.querySelector('[data-pm-qe]').textContent=(qe(cur.peak)*100).toFixed(1)+' %';
    box.querySelector('[data-pm-avg]').textContent=(num/den*100).toFixed(1)+' %';
  }
  presetGroup(box,'data-pm-x',k=>{cur=S[k];draw();});
  draw();
})();

/* ------------------------------------------------------------------ Lesson 2: resolving the two 60Co lines. */
(function setupCobaltLines(){
  const box=document.querySelector('[data-co]');
  if(!box)return;
  const svg=box.querySelector('[data-co-svg]');
  // FWHM in keV at energy E (keV). Scintillators: FWHM ∝ √E from the value at 662 keV; HPGe: noise plus statistics.
  const D={baf:{name:'BaF₂',r:0.11},nai:{name:'NaI(Tl)',r:0.065},labr:{name:'LaBr₃:Ce',r:0.029},hpge:{name:'HPGe',ge:true}};
  const fw=(d,E)=>d.ge?Math.sqrt(0.64+0.00226*E):d.r*662*Math.sqrt(E/662);
  const L1=1173.2,L2=1332.5,CE=L2-L2/(1+2*L2/511.0);   // Compton edge of the 1332 keV line
  let d=D.nai;
  function spec(E){
    let y=0;
    [L1,L2].forEach(L=>{const s=fw(d,L)/2.3548;y+=Math.exp(-0.5*Math.pow((E-L)/s,2))/s;});
    const s2=fw(d,CE)/2.3548,edge=0.5*(1-Math.tanh((E-CE)/(0.7*s2)));  // smeared Compton edge
    return y+0.0016*(0.4+edge);
  }
  function draw(){
    let ymax=0;const P=[];
    for(let E=1000;E<=1500;E+=0.5){const y=spec(E);P.push([E,y]);ymax=Math.max(ymax,y);}
    const c=makeChart(svg,{x0:1000,x1:1500,y0:0,y1:1.12,height:250,xticks:linTicks(1000,1500,5,0),yticks:[],xtitle:'γ-ray energy (keV)',ytitle:'counts (schematic)'});
    svgEl('path',{d:pathFrom(P.map(p=>[p[0],p[1]/ymax]),c.xs,c.ys),class:'curve ni'},clipRect(svg,'co-clip',c));
    [L1,L2].forEach(L=>{svgText(svg,c.xs(L),c.T+12,L+' keV',{'text-anchor':'middle'});});
    // Valley between the peaks relative to the 1332 keV peak.
    let vmin=1e9;for(let E=L1;E<=L2;E+=0.5)vmin=Math.min(vmin,spec(E));
    const valley=vmin/spec(L2),f=fw(d,L2);
    box.querySelector('[data-co-fw]').textContent=fmt(f,3)+' keV ('+(f/L2*100).toFixed(2)+' %)';
    box.querySelector('[data-co-fw6]').textContent=fmt(fw(d,662),3)+' keV ('+(fw(d,662)/662*100).toFixed(1)+' %)';
    box.querySelector('[data-co-sep]').textContent=fmt((L2-L1)/f,3)+' FWHM';
    box.querySelector('[data-co-v]').textContent=(valley*100).toFixed(valley<0.01?2:0)+' % of the peak';
  }
  presetGroup(box,'data-co-det',k=>{d=D[k];draw();});
  draw();
})();

/* ------------------------------------------------------------------ Lesson 3: Compton scattering. */
(function setupCompton(){
  const box=document.querySelector('[data-cmp]');
  if(!box)return;
  const svg=box.querySelector('[data-cmp-svg]'),eIn=box.querySelector('[data-cmp-e]'),tIn=box.querySelector('[data-cmp-t]');
  const scat=(E,th)=>E/(1+E/ME_MEV*(1-Math.cos(th)));
  function draw(){
    const E=Math.pow(10,+eIn.value),th=+tIn.value*Math.PI/180;
    const c=makeChart(svg,{x0:0,x1:180,y0:-2,y1:1,ylog:true,height:270,xticks:[0,30,60,90,120,150,180].map(v=>({v,label:v+'°'})),
      yticks:[0.01,0.1,1,10].map(v=>({v,label:v>=1?v+' MeV':v*1e3+' keV'})),xtitle:'Scattering angle θ',ytitle:'scattered γ energy'});
    const g=clipRect(svg,'cmp-clip',c);
    [0.1,0.3,1,3,10].forEach(E0=>{const P=[];for(let a=0;a<=180;a+=2)P.push([a,scat(E0,a*Math.PI/180)]);svgEl('path',{d:pathFrom(P,c.xs,c.ys),class:'curve ref'},g);
      svgText(svg,c.xs(2),c.ys(E0)-4,E0>=1?E0+' MeV':E0*1e3+' keV',{class:'cmp-ref'});});
    const P=[];for(let a=0;a<=180;a+=1)P.push([a,scat(E,a*Math.PI/180)]);svgEl('path',{d:pathFrom(P,c.xs,c.ys),class:'curve ni'},g);
    svgEl('line',{x1:c.xs(0),x2:c.xs(180),y1:c.ys(ME_MEV/2),y2:c.ys(ME_MEV/2),class:'marker-line'},svg);
    svgText(svg,c.xs(178),c.ys(ME_MEV/2)-5,'m₀c²/2 = 256 keV',{'text-anchor':'end'});
    const Es=scat(E,th);svgEl('circle',{cx:c.xs(+tIn.value),cy:c.ys(Es),r:5,class:'marker-dot'},svg);
    const back=scat(E,Math.PI);
    box.querySelector('[data-cmp-e-out]').textContent=fmtMeV(E);
    box.querySelector('[data-cmp-t-out]').textContent=tIn.value+'°';
    box.querySelector('[data-cmp-es]').textContent=fmtMeV(Es);
    box.querySelector('[data-cmp-ee]').textContent=fmtMeV(E-Es);
    box.querySelector('[data-cmp-edge]').textContent=fmtMeV(E-back);
    box.querySelector('[data-cmp-back]').textContent=fmtMeV(back);
  }
  [eIn,tIn].forEach(i=>i.addEventListener('input',draw));draw();
})();

/* ------------------------------------------------------------------ Lesson 4: response of a detector to γ rays (simplified Monte Carlo). */
(function setupResponse(){
  const box=document.querySelector('[data-resp]');
  if(!box)return;
  const svg=box.querySelector('[data-resp-svg]'),play=box.querySelector('[data-resp-play]'),readout=box.querySelector('[data-resp-readout]'),last=box.querySelector('[data-resp-last]');
  const E0=6.129;                                   // the 6.13 MeV γ ray of 16O
  // Approximate mass attenuation coefficients of NaI (cm² g⁻¹): photoelectric, Compton, pair.
  const PE=[[0.05,8],[0.1,1.45],[0.2,0.22],[0.3,0.077],[0.5,0.022],[1,0.0057],[2,0.0017],[5,0.0005],[10,0.0002]];
  const CO=[[0.05,0.12],[0.1,0.12],[0.2,0.11],[0.3,0.1],[0.5,0.082],[1,0.06],[2,0.042],[5,0.024],[10,0.015]];
  const PP=[[1.022,0],[2,0.0028],[5,0.011],[10,0.019]];
  const SIZE={small:{name:'small',R:32,esc:0.9},inter:{name:'intermediate',R:58,esc:0.45},large:{name:'large',R:92,esc:0}};
  const NB=130,BW=0.05,EDGE=E0-E0/(1+2*E0/ME_MEV);
  let size=SIZE.inter,rand,hist,n,tracks,acc=0;
  function kn(r,E){ // Klein–Nishina sampling of the scattered energy by rejection
    const k=E/ME_MEV;
    for(;;){const c=-1+2*r(),f=1/(1+k*(1-c)),w=f*f*(f+1/f-(1-c*c))/2;if(r()<w)return E*f;}
  }
  /* One photon history. Returns the deposited energy, the drawing segments and a plain-language account.
     Segment kinds: in (γ ray arriving), sc (scattered γ ray travelling to its next interaction), out (scattered γ ray escaping),
     an (511 keV photon travelling to an interaction), ae (511 keV photon escaping), dot / pair (numbered interaction points). */
  function history(){
    const segs=[],steps=[],R=size.R;let dep=0,num=0,pairs=0;
    const pt=()=>{const a=2*Math.PI*rand(),q=Math.sqrt(rand())*R*0.85;return [q*Math.cos(a),q*Math.sin(a)];};
    const away=(q,a)=>[q[0]+Math.cos(a)*(R+70),q[1]+Math.sin(a)*(R+70)];
    let p=pt();segs.push(['in',[-R-70,p[1]],p]);
    const stack=[[E0,p,false]];
    while(stack.length){
      let [E,q,ann]=stack.pop();
      for(let guard=0;guard<40;guard++){
        const pe=loglog(PE,E),co=loglog(CO,E),pp=E>1.022?loglog(PP,E):0,tot=pe+co+pp,x=rand()*tot;
        if(x<pe){dep+=E;segs.push(['dot',q,++num]);steps.push(num+' photoelectric absorption'+(ann?' of a 511 keV photon':''));break;}
        if(x<pe+co){const Es=kn(rand,E);dep+=E-Es;E=Es;segs.push(['dot',q,++num]);steps.push(num+' Compton scattering'+(ann?' of a 511 keV photon':''));
          if(rand()<size.esc){segs.push([ann?'ae':'out',q,away(q,2*Math.PI*rand())]);steps.push('the scattered photon escapes');break;}
          const nq=pt();segs.push([ann?'an':'sc',q,nq]);q=nq;continue;}
        dep+=E-2*ME_MEV;pairs++;segs.push(['pair',q,++num]);steps.push(num+' pair production');
        const a=2*Math.PI*rand();
        [a,a+Math.PI].forEach(b=>{
          if(rand()<size.esc){segs.push(['ae',q,away(q,b)]);steps.push('a 511 keV photon escapes');}
          else{const nq=[Math.max(-R*0.85,Math.min(R*0.85,q[0]+Math.cos(b)*R*0.6)),Math.max(-R*0.85,Math.min(R*0.85,q[1]+Math.sin(b)*R*0.6))];segs.push(['an',q,nq]);stack.push([ME_MEV,nq,true]);}});
        break;
      }
    }
    // Where the event lands in the spectrum.
    const near=E=>Math.abs(dep-E)<1e-6;
    const where=near(E0)?'full-energy peak':near(E0-ME_MEV)?'single-escape peak':near(E0-2*ME_MEV)?'double-escape peak'
      :pairs?(dep>E0-2*ME_MEV?'between the escape peaks and the full energy (a 511 keV photon was only partly absorbed)':'below the double-escape peak (a 511 keV photon was only partly absorbed)')
      :dep<=EDGE+1e-9?'Compton continuum (single Compton scattering, then escape)':'between the Compton edge and the full-energy peak (multiple Compton scattering, then escape)';
    return {dep,segs,text:'Latest γ ray: '+steps.join(' → ')+'. Deposited '+fmt(dep,4)+' MeV: '+where+'.'};
  }
  function addEvents(k){for(let i=0;i<k;i++){const h=history();const b=Math.min(NB-1,Math.floor(h.dep/BW));hist[b]++;n++;tracks.push(h);if(tracks.length>3)tracks.shift();}}
  function reset(){rand=rng(20261210);hist=new Array(NB).fill(0);n=0;tracks=[];acc=0;draw();}
  function arrowDefs(){
    const defs=svgEl('defs',{},svg);
    [['ra-in','#f2c77b'],['ra-sc','#f2c77b'],['ra-out','#e58a78'],['ra-an','#f28bd3']].forEach(([id,c])=>{
      const m=svgEl('marker',{id,viewBox:'0 0 10 10',refX:9,refY:5,markerWidth:7,markerHeight:7,orient:'auto-start-reverse'},defs);
      svgEl('path',{d:'M0 0 L10 5 L0 10 z',fill:c},m);});
  }
  const ARROW={in:'ra-in',sc:'ra-sc',out:'ra-out',an:'ra-an',ae:'ra-an'};
  function drawHistory(h,CX,CY,faint){
    const P=q=>[CX+q[0],CY+q[1]];
    h.segs.forEach(s=>{if(s[0]==='dot'||s[0]==='pair')return;
      let [x1,y1]=P(s[1]),[x2,y2]=P(s[2]);const cls='resp-'+s[0]+(faint?' faint':'');
      if(!faint){const L=Math.hypot(x2-x1,y2-y1)||1,ux=(x2-x1)/L,uy=(y2-y1)/L;
        if(s[0]!=='in'){x1+=ux*8;y1+=uy*8;}                       // start at the edge of the circle it leaves
        if(s[0]==='in'||s[0]==='sc'||s[0]==='an'){x2-=ux*8;y2-=uy*8;}} // stop at the edge of the circle it enters
      const attrs={x1,y1,x2,y2,class:cls};if(!faint)attrs['marker-end']='url(#'+ARROW[s[0]]+')';
      svgEl('line',attrs,svg);});
    h.segs.forEach(s=>{if(s[0]!=='dot'&&s[0]!=='pair')return;const [x,y]=P(s[1]);
      if(faint){svgEl('circle',{cx:x,cy:y,r:2.5,class:'resp-'+s[0]+' faint'},svg);return;}
      svgEl('circle',{cx:x,cy:y,r:7,class:'resp-'+s[0]},svg);
      svgText(svg,x,y+3.5,String(s[2]),{'text-anchor':'middle',class:'resp-num'});});
  }
  function draw(){
    clearSvg(svg);arrowDefs();
    const CX=118,CY=168,R=size.R;
    // Legend for the crystal picture.
    [['resp-in','γ ray arriving',8,16],['resp-sc','scattered γ ray',8,34],['resp-out','photon escapes',140,16],['resp-an','511 keV photon',140,34]].forEach(([c,l,x,y])=>{
      svgEl('line',{x1:x,x2:x+22,y1:y,y2:y,class:c},svg);svgText(svg,x+27,y+4,l,{class:'resp-leg'});});
    svgEl('circle',{cx:CX,cy:CY,r:R,class:'resp-crystal'},svg);
    svgText(svg,CX,CY+R+18,size.name+' crystal',{'text-anchor':'middle'});
    // Older histories stay as faint traces; the latest one is drawn clearly, with its interactions numbered in order.
    tracks.slice(0,-1).forEach(h=>drawHistory(h,CX,CY,true));
    if(tracks.length)drawHistory(tracks[tracks.length-1],CX,CY,false);
    // Spectrum.
    const X0=250,X1=640,Y0=70,Y1=272,ymax=Math.max(3,...hist)*1.1;
    const ys=v=>Y1-(Y1-Y0)*Math.min(1,v/ymax);
    svgEl('path',{d:`M${X0} ${Y0-10} V${Y1} H${X1}`,class:'ax'},svg);
    hist.forEach((v,i)=>{if(!v)return;const x=X0+(X1-X0)*i/NB,w=(X1-X0)/NB;svgEl('rect',{x:x.toFixed(1),y:ys(v).toFixed(1),width:Math.max(1,w-0.4).toFixed(1),height:(Y1-ys(v)).toFixed(1),class:'resp-bar'},svg);});
    const xE=E=>X0+(X1-X0)*E/(NB*BW);
    // Markers ordered by energy, highest first: each label sits at its own height, left of its own line, so no leader crosses another.
    [[E0,'full energy','fe'],[EDGE,'Compton edge','ce'],[E0-ME_MEV,'single escape','se'],[E0-2*ME_MEV,'double escape','de']].forEach(([E,l,c],i)=>{
      const y=Y0-38+i*16,x=xE(E);
      svgEl('line',{x1:x,x2:x,y1:y,y2:Y1,class:'resp-mark '+c},svg);
      svgEl('line',{x1:x-6,x2:x,y1:y,y2:y,class:'resp-mark '+c},svg);
      svgEl('circle',{cx:x,cy:y,r:2.5,class:'resp-tip '+c},svg);
      svgText(svg,x-9,y+4,l,{'text-anchor':'end',class:'resp-lab '+c});});
    [0,2,4,6].forEach(E=>svgText(svg,xE(E),Y1+16,E+' MeV',{'text-anchor':'middle'}));
    svgText(svg,(X0+X1)/2,Y1+34,'energy deposited in the crystal',{'text-anchor':'middle',class:'ax-title'});
    const bin=E=>hist[Math.min(NB-1,Math.floor((E+1e-6)/BW))];
    const fe=bin(E0),se=bin(E0-ME_MEV),de=bin(E0-2*ME_MEV),pc=v=>n?(v/n*100).toFixed(1)+' %':'—';
    box.querySelector('[data-resp-n]').textContent=n;
    box.querySelector('[data-resp-fe]').textContent=pc(fe);
    box.querySelector('[data-resp-se]').textContent=pc(se);
    box.querySelector('[data-resp-de]').textContent=pc(de);
    last.textContent=tracks.length?tracks[tracks.length-1].text:'No γ ray yet. Press “One γ ray” to follow a single history, or Play.';
    readout.textContent=!n?'6.13 MeV γ rays will enter the '+size.name+' crystal from the left, one at a time.'
      :size.R<40?'In a small crystal most secondary photons escape: a Compton continuum and a double-escape peak (both 511 keV photons lost) dominate.'
      :size.R<80?'In an intermediate crystal some secondary photons are absorbed: single- and double-escape peaks, multiple Compton events between the edge and the full-energy peak.'
      :'In a large crystal nothing escapes: every γ ray deposits its full energy, by any sequence of interactions, so only the full-energy peak remains.';
  }
  // Play slowly at first, so that single histories can be followed, then faster to build up the spectrum.
  const loop=makeLoop(dt=>{acc+=dt*(n<12?1:30);const k=Math.floor(acc);acc-=k;if(k)addEvents(k);draw();if(n>=4000)return false;},run=>{play.textContent=run?'Pause':'Play';});
  play.addEventListener('click',()=>{if(loop.running()){loop.stop();return;}if(reduceMotion){addEvents(500);draw();return;}if(n===0)addEvents(1);acc=0;draw();loop.start();});
  box.querySelector('[data-resp-one]').addEventListener('click',()=>{loop.stop();addEvents(1);draw();});
  box.querySelector('[data-resp-add]').addEventListener('click',()=>{addEvents(2000);draw();});
  box.querySelector('[data-resp-reset]').addEventListener('click',()=>{loop.stop();reset();});
  presetGroup(box,'data-resp-size',k=>{loop.stop();size=SIZE[k];reset();});
  reset();
})();

/* ------------------------------------------------------------------ Lesson 5: detecting a thermal neutron. */
(function setupNeutronCapture(){
  const box=document.querySelector('[data-nd]');
  if(!box)return;
  const M={n:1.008665,a:4.002603,t:3.016049,p:1.007825,li7:7.016003};
  // Products share Q by momentum conservation (thermal neutron: no momentum brought in): E1 = Q m2/(m1 + m2).
  const R={
    b10:{tgt:['¹⁰B','b10',22],cn:['¹¹B*','cn',26],Q:2.310,p1:['α','alpha',13,M.a],p2:['⁷Li','li',18,M.li7],gamma:true,
      text:'¹⁰B(n,α)⁷Li: in 94 % of captures ⁷Li is left in its 478 keV excited state (Q = 2.310 MeV, shown); in 6 % it is left in its ground state (Q = 2.792 MeV).'},
    li6:{tgt:['⁶Li','li',18],cn:['⁷Li*','cn',22],Q:4.78,p1:['³H','tri',14,M.t],p2:['α','alpha',13,M.a],
      text:'⁶Li(n,α)³H: a single branch with the large Q-value 4.78 MeV, so the products are easy to tell from γ-ray background.'},
    he3:{tgt:['³He','he3',15],cn:['⁴He*','cn',19],Q:0.764,p1:['p','p',12,M.p],p2:['³H','tri',14,M.t],
      text:'³He(n,p)³H: Q = 0.764 MeV, shared by a proton and a triton. ³He proportional counters are standard thermal-neutron detectors.'}};
  const CX=330,CY=130;
  function build(r){
    const E1=r.Q*r.p2[3]/(r.p1[3]+r.p2[3]),E2=r.Q-E1,v1=Math.sqrt(2*E1/r.p1[3]),v2=Math.sqrt(2*E2/r.p2[3]),sc=230/Math.max(v1,v2);
    const ang=-0.5;   // direction of particle 1 (radians); particle 2 goes the opposite way
    const start={n:['n','neu',11,40,CY],t:[r.tgt[0],r.tgt[1],r.tgt[2],CX,CY]};
    const emit=[{id:'q1',label:r.p1[0],cls:r.p1[1],r:r.p1[2],to:[CX+sc*v1*Math.cos(ang),CY+sc*v1*Math.sin(ang)]},
                {id:'q2',label:r.p2[0],cls:r.p2[1],r:r.p2[2],to:[CX-sc*v2*Math.cos(ang),CY-sc*v2*Math.sin(ang)]}];
    if(r.gamma)emit.push({id:'g',label:'γ',cls:'gam',r:9,to:[CX+40,CY+190],leave:true,trail:true});
    const steps=[{in:['n','t'],at:[CX,CY],out:{id:'c',label:r.cn[0],cls:r.cn[1],r:r.cn[2]}},{in:['c'],at:[CX,CY],emit}];
    return {states:reactionStates(start,steps),steps,E1,E2,v1,v2};
  }
  let key='b10',cur=build(R.b10);
  const texts=s=>{const r=R[key],c=cur;
    return s===0?'A thermal neutron (about 0.025 eV) approaches a '+r.tgt[0]+' nucleus. It brings almost no energy and almost no momentum.'
      :s===1?'The neutron is captured and forms the compound nucleus '+r.cn[0]+', excited by the capture energy.'
      :'It breaks up. The total momentum is about zero, so the two products fly apart back to back and share the Q-value in inverse proportion to their masses: '
        +r.p1[0]+' '+fmt(c.E1,3)+' MeV, '+r.p2[0]+' '+fmt(c.E2,3)+' MeV. The lighter one is faster (arrows to scale). '+r.text;};
  stepAnimator(box,{svg:'[data-nd-svg]',readout:'[data-nd-readout]',play:'[data-nd-play]',next:'[data-nd-next]',prev:'[data-nd-prev]',reset:'[data-nd-reset]',n:3,tween:2.4,hold:1.4,
    text:s=>texts(s),
    draw:(svg,s,k)=>{
      if(s===2){const f=k>=1?1:ease(seg(k,PH_F,1)),e=cur.steps[1].emit;
        e.slice(0,2).forEach(q=>svgEl('line',{x1:CX,y1:CY,x2:lerp(CX,q.to[0],f),y2:lerp(CY,q.to[1],f),class:'nd-track'},svg));
        if(f>0.02)svgText(svg,CX,CY+34,'capture point',{'text-anchor':'middle',class:'nd-lab'});}
      drawReaction(svg,cur.states,cur.steps,s,k,'t');
      const r=R[key];
      box.querySelector('[data-nd-q]').textContent=fmt(r.Q,4)+' MeV';
      box.querySelector('[data-nd-e1]').textContent=r.p1[0]+': '+fmt(cur.E1,3)+' MeV';
      box.querySelector('[data-nd-e2]').textContent=r.p2[0]+': '+fmt(cur.E2,3)+' MeV';
      box.querySelector('[data-nd-v]').textContent=fmt(cur.v1/cur.v2,3);}});
  presetGroup(box,'data-nd-r',k=>{key=k;cur=build(R[k]);box.querySelector('[data-nd-reset]').click();});
})();

/* ------------------------------------------------------------------ Lesson 6: statistical limit of energy resolution and the Fano factor. */
(function setupFano(){
  const box=document.querySelector('[data-fano]');
  if(!box)return;
  const svg=box.querySelector('[data-fano-svg]'),eIn=box.querySelector('[data-fano-e]'),fIn=box.querySelector('[data-fano-f]');
  // W in eV per information carrier; F typical. NaI(Tl): carriers = photoelectrons (38 photons/keV × 60 % × 20 %), Poisson.
  const D={gas:{name:'Argon gas',W:26.3,F:0.2,cls:'f-gas'},si:{name:'Silicon',W:3.62,F:0.12,cls:'f-si'},ge:{name:'Germanium (77 K)',W:2.96,F:0.1,cls:'f-ge'},nai:{name:'NaI(Tl) photoelectrons',W:1e3/(38*0.6*0.2),F:1,cls:'f-nai'}};
  let key='ge';
  const fwhm=(d,E,F)=>2.35*Math.sqrt(F*d.W*1e-3*E);   // keV, E in keV
  function draw(){
    const E=Math.pow(10,+eIn.value),F=+fIn.value,d=D[key];
    const c=makeChart(svg,{x0:1,x1:4,y0:-1,y1:2,xlog:true,ylog:true,height:260,xticks:logTicks(1,4,e=>e===3?'1 MeV':e===4?'10 MeV':Math.pow(10,e)+' keV'),
      yticks:logTicks(-1,2,e=>Math.pow(10,e)+' keV'),xtitle:'Energy deposited',ytitle:'FWHM (statistical)'});
    const g=clipRect(svg,'fano-clip',c);
    Object.entries(D).forEach(([k,dd])=>{const P=[];for(let x=1;x<=4.001;x+=0.05){const EE=Math.pow(10,x);P.push([EE,fwhm(dd,EE,k===key?F:dd.F)]);}
      svgEl('path',{d:pathFrom(P,c.xs,c.ys),class:'curve '+dd.cls+(k===key?' on':'')},g);
      const yy=fwhm(dd,1e4,k===key?F:dd.F);svgText(svg,c.L+c.pw-4,c.ys(yy)+(k==='ge'?15:-6),dd.name,{'text-anchor':'end',class:'fano-lab '+dd.cls});});
    const f=fwhm(d,E,F);svgEl('circle',{cx:c.xs(E),cy:c.ys(f),r:5,class:'marker-dot'},svg);
    box.querySelector('[data-fano-e-out]').textContent=fmtMeV(E/1e3);
    box.querySelector('[data-fano-f-out]').textContent=F.toFixed(2);
    box.querySelector('[data-fano-n]').textContent=fmt(E*1e3/d.W,3);
    box.querySelector('[data-fano-fw]').textContent=fmt(f,3)+' keV';
    box.querySelector('[data-fano-rel]').textContent=fmt(f/E*100,3)+' %';
  }
  presetGroup(box,'data-fano-d',k=>{key=k;fIn.value=D[k].F;draw();});
  [eIn,fIn].forEach(i=>i.addEventListener('input',draw));draw();
})();

/* ------------------------------------------------------------------ Lesson 7: why germanium must be cooled. */
(function setupIntrinsic(){
  const box=document.querySelector('[data-ni]');
  if(!box)return;
  const svg=box.querySelector('[data-ni-svg]'),tIn=box.querySelector('[data-ni-t]');
  const K=8.617e-5;
  // n_i(T) = n_i(300 K) (T/300)^{3/2} exp[−(E_g/2k)(1/T − 1/300)], band gap taken constant.
  const ni=(n300,Eg,T)=>n300*Math.pow(T/300,1.5)*Math.exp(-Eg/(2*K)*(1/T-1/300));
  const SI=[1.5e10,1.12],GE=[2.4e13,0.66];
  function draw(){
    const T=+tIn.value;
    const c=makeChart(svg,{x0:50,x1:320,y0:-20,y1:15,ylog:true,height:260,xticks:linTicks(50,320,6,0),yticks:[-20,-15,-10,-5,0,5,10,15].map(e=>({v:Math.pow(10,e),label:powLabel(e)})),
      xtitle:'Temperature (K)',ytitle:'intrinsic carriers (cm⁻³)'});
    const g=clipRect(svg,'ni-clip',c),A=[],B=[];
    for(let t=50;t<=320;t+=2){A.push([t,Math.max(1e-21,ni(...GE,t))]);B.push([t,Math.max(1e-21,ni(...SI,t))]);}
    svgEl('path',{d:pathFrom(A,c.xs,c.ys),class:'curve ni'},g);svgEl('path',{d:pathFrom(B,c.xs,c.ys),class:'curve co'},g);
    svgText(svg,c.xs(300)-4,c.ys(ni(...GE,300))-8,'Ge (E_g = 0.66 eV)',{'text-anchor':'end',class:'ni-lab ge'});
    svgText(svg,c.xs(300)-4,c.ys(ni(...SI,300))+16,'Si (E_g = 1.12 eV)',{'text-anchor':'end',class:'ni-lab si'});
    [77,300].forEach(t=>{svgEl('line',{x1:c.xs(t),x2:c.xs(t),y1:c.T,y2:c.T+c.ph,class:'marker-line'},svg);svgText(svg,c.xs(t)+4,c.T+12,t===77?'77 K (liquid N₂)':'300 K');});
    svgEl('circle',{cx:c.xs(T),cy:c.ys(Math.max(1e-21,ni(...GE,T))),r:5,class:'marker-dot'},svg);
    box.querySelector('[data-ni-t-out]').textContent=T+' K';
    box.querySelector('[data-ni-ge]').textContent=fmt(ni(...GE,T),2)+' cm⁻³';
    box.querySelector('[data-ni-si]').textContent=fmt(ni(...SI,T),2)+' cm⁻³';
    box.querySelector('[data-ni-r]').textContent=fmt(ni(...GE,T)/ni(...GE,77),2);
  }
  tIn.addEventListener('input',draw);draw();
})();

/* ------------------------------------------------------------------ Lesson 8: the activation method. */
(function setupActivation(){
  const box=document.querySelector('[data-act]');
  if(!box)return;
  const svg=box.querySelector('[data-act-svg]'),play=box.querySelector('[data-act-play]'),readout=box.querySelector('[data-act-readout]');
  const iIn=box.querySelector('[data-act-i]'),wIn=box.querySelector('[data-act-w]'),cIn=box.querySelector('[data-act-c]');
  const NUC={f18:{name:'¹⁸F',half:109.77*60},i128:{name:'¹²⁸I',half:24.99*60},au198:{name:'¹⁹⁸Au',half:2.6941*86400}};
  let nuc=NUC.f18,tnow=-1;    // time cursor in half-lives; −1 = whole history shown
  const L=Math.LN2;
  const N=(t,ti)=>t<=ti?1-Math.exp(-L*t):(1-Math.exp(-L*ti))*Math.exp(-L*(t-ti));   // N/N_sat, time in half-lives
  function fmtDur(h){const s=h*nuc.half;return s<3600?fmt(s/60,3)+' min':s<86400*2?fmt(s/3600,3)+' h':fmt(s/86400,3)+' d';}
  function draw(){
    const ti=+iIn.value,tw=+wIn.value,tc=+cIn.value,t1=ti+tw,t2=t1+tc,tend=t2+0.6;
    const c=makeChart(svg,{x0:0,x1:tend,y0:0,y1:1.1,height:260,xticks:linTicks(0,tend,7,1),yticks:[0,0.5,1].map(v=>({v,label:String(v)})),xtitle:'time (half-lives)',ytitle:'N(t) / N_sat'});
    svgEl('rect',{x:c.xs(0),y:c.T,width:c.xs(ti)-c.xs(0),height:c.ph,class:'act-irr'},svg);
    svgEl('rect',{x:c.xs(t1),y:c.T,width:c.xs(t2)-c.xs(t1),height:c.ph,class:'act-cnt'},svg);
    svgText(svg,(c.xs(0)+c.xs(ti))/2,c.T+c.ph-8,'irradiation',{'text-anchor':'middle',class:'act-lab'});
    svgText(svg,(c.xs(t1)+c.xs(t2))/2,c.T+c.ph-8,'counting',{'text-anchor':'middle',class:'act-lab'});
    const g=clipRect(svg,'act-clip',c),tmax=tnow<0?tend:Math.min(tend,tnow),P=[],F=[];
    for(let t=0;t<=tmax+1e-9;t+=tend/300)P.push([t,N(t,ti)]);
    // Shaded area: nuclei decaying while the detector counts (activity ∝ N).
    for(let t=t1;t<=Math.min(t2,tmax)+1e-9;t+=tend/300)F.push([t,N(t,ti)]);
    if(F.length>1)svgEl('path',{d:pathFrom(F,c.xs,c.ys)+` L${c.xs(F[F.length-1][0])} ${c.ys(0)} L${c.xs(t1)} ${c.ys(0)} Z`,class:'act-area'},g);
    svgEl('path',{d:pathFrom(P,c.xs,c.ys),class:'curve ni'},g);
    svgEl('line',{x1:c.L,x2:c.L+c.pw,y1:c.ys(1),y2:c.ys(1),class:'marker-line'},svg);svgText(svg,c.L+6,c.ys(1)-5,'saturation N_sat = σXφ/λ');
    if(tnow>=0&&tnow<=tend)svgEl('circle',{cx:c.xs(tmax),cy:c.ys(N(tmax,ti)),r:5,class:'marker-dot'},svg);
    const sat=1-Math.exp(-L*ti),cnt=sat*(Math.exp(-L*tw)-Math.exp(-L*(tw+tc)));  // D / N_sat
    box.querySelector('[data-act-i-out]').textContent=ti.toFixed(1)+' T½ = '+fmtDur(ti);
    box.querySelector('[data-act-w-out]').textContent=tw.toFixed(1)+' T½ = '+fmtDur(tw);
    box.querySelector('[data-act-c-out]').textContent=tc.toFixed(1)+' T½ = '+fmtDur(tc);
    box.querySelector('[data-act-sat]').textContent=(sat*100).toFixed(1)+' %';
    box.querySelector('[data-act-d]').textContent=(cnt*100).toFixed(1)+' % of N_sat';
    box.querySelector('[data-act-eff]').textContent=(cnt/(L*ti)*100).toFixed(1)+' %';
    readout.textContent=tnow<0||tnow>=tend?'After '+fmtDur(ti)+' of irradiation the '+nuc.name+' nuclei reach '+(sat*100).toFixed(1)+' % of saturation. Counting from '+fmtDur(t1)+' to '+fmtDur(t2)+' records the decay of '+(cnt*100).toFixed(1)+' % of N_sat, '+(cnt/(L*ti)*100).toFixed(1)+' % of all the nuclei produced.'
      :tnow<ti?'Beam on: nuclei are produced at a constant rate σXφ and decay at the rate λN, so N grows as 1 − e^(−λt) towards saturation.'
      :tnow<t1?'Beam off: the target is carried to the detector; N falls as e^(−λ(t − t₀)) while we wait.'
      :'Counting: the detector records the γ rays from decays between t₁ and t₂ (shaded area).';
  }
  const loop=makeLoop(dt=>{const tend=+iIn.value+ +wIn.value+ +cIn.value+0.6;tnow+=dt*tend/6;draw();if(tnow>=tend)return false;},run=>{play.textContent=run?'Playing…':'Play';});
  play.addEventListener('click',()=>{if(loop.running())return;tnow=0;if(reduceMotion){tnow=-1;draw();return;}loop.start();});
  presetGroup(box,'data-act-nuc',k=>{nuc=NUC[k];loop.stop();tnow=-1;draw();});
  [iIn,wIn,cIn].forEach(i=>i.addEventListener('input',()=>{loop.stop();tnow=-1;draw();}));
  draw();
})();

/* ------------------------------------------------------------------ Lesson 9: kinematics in the laboratory frame. */
(function setupKinematics(){
  const box=document.querySelector('[data-kin]');
  if(!box)return;
  const svg=box.querySelector('[data-kin-svg]'),eIn=box.querySelector('[data-kin-e]');
  // Atomic masses (u). Q from the masses.
  const R={li7pn:{name:'⁷Li(p,n)⁷Be',mx:1.007825,mX:7.016003,my:1.008665,mY:7.016929,lo:1.85,hi:2.4,def:1.912},
    h3pn:{name:'³H(p,n)³He',mx:1.007825,mX:3.016049,my:1.008665,mY:3.016029,lo:0.98,hi:1.6,def:1.08},
    ddn:{name:'²H(d,n)³He',mx:2.014102,mX:2.014102,my:1.008665,mY:3.016029,lo:0.01,hi:2,def:0.1},
    c13an:{name:'¹³C(α,n)¹⁶O',mx:4.002603,mX:13.003355,my:1.008665,mY:15.994915,lo:0.1,hi:3,def:1}};
  let r=R.li7pn;
  const Qv=r=>(r.mx+r.mX-r.my-r.mY)*U_MEV;
  function sols(r,Ex,th){ // non-relativistic: √E_y = r ± √(r² + s)
    const Q=Qv(r),a=Math.sqrt(r.mx*r.my*Ex)*Math.cos(th)/(r.my+r.mY),s=(Ex*(r.mY-r.mx)+r.mY*Q)/(r.my+r.mY),D=a*a+s;
    if(D<0)return [];
    const out=[];[a+Math.sqrt(D),a-Math.sqrt(D)].forEach(q=>{if(q>0)out.push(q*q);});
    return out.length===2&&Math.abs(out[0]-out[1])<1e-12?[out[0]]:out;
  }
  function setRange(){eIn.min=r.lo;eIn.max=r.hi;eIn.step=r.hi-r.lo>1?0.005:0.001;eIn.value=r.def;}
  function draw(){
    const Ex=+eIn.value,Q=Qv(r);
    const hiB=[],loB=[];let ymax=0;
    for(let a=0;a<=180;a+=0.5){const S=sols(r,Ex,a*Math.PI/180);if(S.length){hiB.push([a,S[0]]);ymax=Math.max(ymax,S[0]);}if(S.length>1)loB.push([a,S[1]]);}
    ymax=Math.max(ymax,0.01)*1.15;
    const c=makeChart(svg,{x0:0,x1:180,y0:0,y1:ymax,height:270,xticks:[0,30,60,90,120,150,180].map(v=>({v,label:v+'°'})),yticks:linTicks(0,ymax,5,3),xtitle:'Laboratory angle θ of the ejectile',ytitle:'ejectile energy (MeV)'});
    const g=clipRect(svg,'kin-clip',c);
    if(hiB.length)svgEl('path',{d:pathFrom(hiB,c.xs,c.ys),class:'curve ni'},g);
    if(loB.length)svgEl('path',{d:pathFrom(loB,c.xs,c.ys),class:'curve co'},g);
    const Eth=Q<0?-Q*(r.mY+r.my)/(r.mY+r.my-r.mx):0,Eup=Q<0?-Q*r.mY/(r.mY-r.mx):0;
    let tmax=180;for(let a=0;a<=180;a+=0.05){if(!sols(r,Ex,a*Math.PI/180).length){tmax=a;break;}}
    if(!hiB.length)svgText(svg,c.L+c.pw/2,c.T+c.ph/2,'below threshold: no ejectile at any angle',{'text-anchor':'middle',class:'kin-warn'});
    else if(loB.length)svgText(svg,c.xs(Math.min(tmax,170))+6,c.T+16,'two energies at each angle up to θ_max',{class:'kin-lab'});
    const S0=sols(r,Ex,0);
    box.querySelector('[data-kin-e-out]').textContent=fmt(Ex*1e3,5)+' keV';
    box.querySelector('[data-kin-q]').textContent=(Q>0?'+':'')+fmt(Q,4)+' MeV';
    box.querySelector('[data-kin-th]').textContent=Q<0?fmt(Eth*1e3,5)+' keV':'none (exothermic)';
    box.querySelector('[data-kin-up]').textContent=Q<0?fmt(Eup*1e3,5)+' keV':'—';
    box.querySelector('[data-kin-max]').textContent=!hiB.length?'—':tmax<180?tmax.toFixed(1)+'°':'180° (all angles)';
    box.querySelector('[data-kin-e0]').textContent=S0.length?S0.map(v=>fmt(v*1e3,4)+' keV').join(' and '):'—';
  }
  presetGroup(box,'data-kin-r',k=>{r=R[k];setRange();draw();});
  eIn.addEventListener('input',draw);setRange();draw();
})();

/* ------------------------------------------------------------------ Lesson 10: the γ-ray energy in radiative capture. */
(function setupDoppler(){
  const box=document.querySelector('[data-dop]');
  if(!box)return;
  const svg=box.querySelector('[data-dop-svg]'),eIn=box.querySelector('[data-dop-e]'),tIn=box.querySelector('[data-dop-t]');
  const R={c12pg:{name:'¹²C(p,γ)¹³N',mx:1.007825,mX:12,mY:13.005739},n14pg:{name:'¹⁴N(p,γ)¹⁵O',mx:1.007825,mX:14.003074,mY:15.003066},
    he3ag:{name:'³He(α,γ)⁷Be',mx:4.002603,mX:3.016029,mY:7.016929},c12ag:{name:'¹²C(α,γ)¹⁶O',mx:4.002603,mX:12,mY:15.994915}};
  let r=R.c12pg;
  function Eg(r,Ex,th){ // exact relativistic γ energy in the laboratory (MeV)
    const mx=r.mx*U_MEV,mX=r.mX*U_MEV,mY=r.mY*U_MEV,Q=mx+mX-mY;
    return (Q*(mx+mX+mY)/2+mX*Ex)/(mx+mX+Ex-Math.cos(th)*Math.sqrt(Ex*(2*mx+Ex)));
  }
  function draw(){
    const Ex=+eIn.value,th=+tIn.value*Math.PI/180,Q=(r.mx+r.mX-r.mY)*U_MEV,Ecm=Ex*r.mX/(r.mx+r.mX);
    const base=Q+Ecm,P=[];let lo=1e9,hi=-1e9;
    for(let a=0;a<=180;a+=1){const d=(Eg(r,Ex,a*Math.PI/180)-base)*1e3;P.push([a,d]);lo=Math.min(lo,d);hi=Math.max(hi,d);}
    const pad=Math.max(1,(hi-lo)*0.15);
    const c=makeChart(svg,{x0:0,x1:180,y0:lo-pad,y1:hi+pad,height:260,xticks:[0,30,60,90,120,150,180].map(v=>({v,label:v+'°'})),yticks:linTicks(lo-pad,hi+pad,6,1),xtitle:'Detector angle θ (to the beam)',ytitle:'E_γ − (Q + E_cm) (keV)'});
    svgEl('line',{x1:c.L,x2:c.L+c.pw,y1:c.ys(0),y2:c.ys(0),class:'marker-line'},svg);
    svgEl('path',{d:pathFrom(P,c.xs,c.ys),class:'curve ni'},clipRect(svg,'dop-clip',c));
    const E=Eg(r,Ex,th),dop=0.04634*Math.sqrt(r.mx*Ex)/r.mY*E*Math.cos(th),rec=5.368e-4*E*E/r.mY;
    svgEl('circle',{cx:c.xs(+tIn.value),cy:c.ys((E-base)*1e3),r:5,class:'marker-dot'},svg);
    // Recoil angle φ(θ) = arctan[sin θ / (p_x c/E_γ − cos θ)]; its maximum over θ.
    const px=Math.sqrt(Ex*(2*r.mx*U_MEV+Ex));let phiMax=0,thAt=0;
    for(let a=0;a<=180;a+=0.25){const t=a*Math.PI/180,Ea=Eg(r,Ex,t),ph=Math.atan2(Ea*Math.sin(t),px-Ea*Math.cos(t));if(ph>phiMax){phiMax=ph;thAt=a;}}
    box.querySelector('[data-dop-e-out]').textContent=fmt(Ex*1e3,4)+' keV';
    box.querySelector('[data-dop-t-out]').textContent=tIn.value+'°';
    box.querySelector('[data-dop-qe]').textContent=fmt(Q,5)+' + '+fmt(Ecm,4)+' MeV';
    box.querySelector('[data-dop-d]').textContent=(dop>=0?'+':'')+fmt(dop*1e3,3)+' keV';
    box.querySelector('[data-dop-rec]').textContent='−'+fmt(rec*1e3,3)+' keV';
    box.querySelector('[data-dop-eg]').textContent=fmt(E*1e3,6)+' keV';
    box.querySelector('[data-dop-phi]').textContent=fmt(phiMax*180/Math.PI,3)+'° (at θ = '+thAt.toFixed(0)+'°)';
  }
  presetGroup(box,'data-dop-r',k=>{r=R[k];draw();});
  [eIn,tIn].forEach(i=>i.addEventListener('input',draw));draw();
})();

/* ------------------------------------------------------------------ Lesson 11: one collision seen in the laboratory and in the CM frame. */
(function setupLabCm(){
  const box=document.querySelector('[data-cm]');
  if(!box)return;
  const svg=box.querySelector('[data-cm-svg]'),play=box.querySelector('[data-cm-play]'),tIn=box.querySelector('[data-cm-t]'),readout=box.querySelector('[data-cm-readout]');
  const P={p12c:{a:'p',A:'¹²C',mx:1,mX:12},a12c:{a:'α',A:'¹²C',mx:4,mX:12},nn:{a:'n',A:'p',mx:1,mX:1},c12p:{a:'¹²C',A:'p',mx:12,mX:1}};
  let p=P.p12c,k=1;   // k: 0 = start, 0.5 = collision, 1 = end
  function kin(){ // elastic scattering, velocities in units of the projectile's laboratory speed
    const th=+tIn.value*Math.PI/180,vc=p.mx/(p.mx+p.mX),u=1-vc,U=vc;   // CM speeds of projectile and target
    const pyc=[u*Math.cos(th),u*Math.sin(th)],pYc=[-U*Math.cos(th),-U*Math.sin(th)];
    const py=[pyc[0]+vc,pyc[1]],pY=[pYc[0]+vc,pYc[1]];
    return {vc,u,U,th,pyc,pYc,py,pY,thLab:Math.atan2(py[1],py[0]),phLab:Math.atan2(-pY[1],pY[0]),Ey:(py[0]*py[0]+py[1]*py[1])};
  }
  function panel(x0,title,vx,vX,after,vcm,sc){
    const CX=x0+150,CY=150;
    svgEl('rect',{x:x0+4,y:28,width:300,height:250,rx:8,class:'cm-panel'},svg);
    svgText(svg,x0+16,48,title,{class:'cm-title'});
    // Before: positions at time t = k − 0.5 (negative), after: positive.
    const t=k-0.5;
    const pos=(v,t0)=>[CX+v[0]*t0*sc,CY-v[1]*t0*sc];
    const ra=p.mx>=p.mX?15:9,rA=p.mX>p.mx?15:9;
    let a,A;
    if(t<0){a=pos(vx,t);A=pos(vX,t);}else{a=pos(after[0],t);A=pos(after[1],t);}
    if(t>=0){ // velocity arrows after the collision
      [[after[0],'cm-arr a'],[after[1],'cm-arr A']].forEach(([v,cl])=>{const e=pos(v,0.5);svgEl('line',{x1:CX,y1:CY,x2:e[0],y2:e[1],class:cl},svg);});}
    else svgEl('line',{x1:CX-140,x2:CX+140,y1:CY,y2:CY,class:'cm-axis'},svg);
    const m=pos([vcm,0],t);svgText(svg,m[0],m[1]+4,'✕',{'text-anchor':'middle',class:'cm-cm'});
    nucleus(svg,A[0],A[1],rA,p.A,'cm-tgt');nucleus(svg,a[0],a[1],ra,p.a,'cm-prj');
  }
  function draw(){
    clearSvg(svg);
    const K=kin(),sc=130/Math.max(1,Math.hypot(K.py[0],K.py[1]),Math.hypot(K.pY[0],K.pY[1]));
    panel(0,'Laboratory frame',[1,0],[0,0],[K.py,K.pY],K.vc,sc);
    panel(340,'Centre-of-mass frame',[K.u,0],[-K.U,0],[K.pyc,K.pYc],0,sc);
    svgText(svg,170,272,'✕ = centre of mass',{'text-anchor':'middle',class:'cm-note'});
    svgText(svg,510,272,'centre of mass at rest',{'text-anchor':'middle',class:'cm-note'});
    const d=x=>(x*180/Math.PI).toFixed(1)+'°';
    box.querySelector('[data-cm-t-out]').textContent=tIn.value+'°';
    box.querySelector('[data-cm-lab]').textContent=d(K.thLab);
    box.querySelector('[data-cm-rec]').textContent=d(K.phLab);
    box.querySelector('[data-cm-g]').textContent=fmt(p.mx/p.mX,3);
    box.querySelector('[data-cm-ey]').textContent=(K.Ey*100).toFixed(1)+' %';
    const g=p.mx/p.mX;
    readout.textContent=(k<0.5?'Before the collision. ':k<1?'After the collision. ':'')+'In the CM frame the two nuclei approach and leave back to back with unchanged speeds, at θ′ = '+tIn.value+'°. In the laboratory the projectile leaves at θ = '+d(K.thLab)+'.'
      +(g>1?' Here the projectile is heavier than the target (γ = '+fmt(g,3)+' > 1, inverse kinematics): in the laboratory it can never go beyond '+(Math.asin(1/g)*180/Math.PI).toFixed(1)+'°, and every lab angle below that comes from two CM angles.'
        :g===1?' With equal masses the two particles always leave at 90° to each other in the laboratory.':'');
  }
  const loop=makeLoop(dt=>{k=Math.min(1,k+dt/4);draw();if(k>=1)return false;},run=>{play.textContent=run?'Playing…':'Play';});
  play.addEventListener('click',()=>{if(loop.running())return;k=0;if(reduceMotion){k=1;draw();return;}loop.start();});
  presetGroup(box,'data-cm-p',key=>{p=P[key];loop.stop();k=1;draw();});
  tIn.addEventListener('input',()=>{if(!loop.running())k=1;draw();});
  draw();
})();

/* ------------------------------------------------------------------ Lesson 12: resolution of the time-of-flight method. */
(function setupTofRes(){
  const box=document.querySelector('[data-tf]');
  if(!box)return;
  const svg=box.querySelector('[data-tf-svg]'),lIn=box.querySelector('[data-tf-l]'),dIn=box.querySelector('[data-tf-dt]'),eIn=box.querySelector('[data-tf-e]'),xIn=box.querySelector('[data-tf-dl]');
  const tof=(L,EeV)=>72.3e-6*L/Math.sqrt(EeV);       // s; t(µs) = 72.3 L(m)/√E(eV)
  const res=(L,dt,dL,EeV)=>2*Math.sqrt(Math.pow(dL/L,2)+Math.pow(dt/tof(L,EeV),2));
  function draw(){
    const L=Math.pow(10,+lIn.value),dt=Math.pow(10,+dIn.value)*1e-9,E=Math.pow(10,+eIn.value),dL=+xIn.value/100;
    const c=makeChart(svg,{x0:0,x1:7,y0:-5,y1:0,xlog:true,ylog:true,height:260,xticks:logTicks(0,7,e=>e<3?Math.pow(10,e)+' eV':e<6?Math.pow(10,e-3)+' keV':Math.pow(10,e-6)+' MeV'),
      yticks:logTicks(-5,0,e=>Number(Math.pow(10,e+2).toPrecision(1))+' %'),xtitle:'Neutron energy',ytitle:'ΔE/E'});
    const g=clipRect(svg,'tf-clip',c),P=[];
    for(let x=0;x<=7.001;x+=0.05){const EE=Math.pow(10,x);P.push([EE,res(L,dt,dL,EE)]);}
    svgEl('path',{d:pathFrom(P,c.xs,c.ys),class:'curve ni'},g);
    svgEl('line',{x1:c.L,x2:c.L+c.pw,y1:c.ys(0.01),y2:c.ys(0.01),class:'marker-line'},svg);svgText(svg,c.L+6,c.ys(0.01)-5,'1 %');
    svgEl('circle',{cx:c.xs(E),cy:c.ys(Math.max(1e-5,Math.min(1,res(L,dt,dL,E)))),r:5,class:'marker-dot'},svg);
    const t=tof(L,E),tg=L/2.99792458e8,r=res(L,dt,dL,E);
    box.querySelector('[data-tf-l-out]').textContent=fmt(L,3)+' m';
    box.querySelector('[data-tf-dt-out]').textContent=fmt(dt*1e9,3)+' ns';
    box.querySelector('[data-tf-e-out]').textContent=E<1e3?fmt(E,3)+' eV':E<1e6?fmt(E/1e3,3)+' keV':fmt(E/1e6,3)+' MeV';
    box.querySelector('[data-tf-dl-out]').textContent=xIn.value+' cm';
    box.querySelector('[data-tf-t]').textContent=fmtT8(t);
    box.querySelector('[data-tf-g]').textContent=fmtT8(tg);
    box.querySelector('[data-tf-r]').textContent=fmt(r*100,3)+' %';
    box.querySelector('[data-tf-de]').textContent=r*E<1e3?fmt(r*E,3)+' eV':r*E<1e6?fmt(r*E/1e3,3)+' keV':fmt(r*E/1e6,3)+' MeV';
  }
  [lIn,dIn,eIn,xIn].forEach(i=>i.addEventListener('input',draw));draw();
})();

/* ------------------------------------------------------------------ Lesson 13: Coulomb dissociation, the time-reverse of radiative capture. */
(function setupCoulombDissociation(){
  const box=document.querySelector('[data-cd]');
  if(!box)return;
  const start={be:['⁷Be','be7',19,40,70],pb:['²⁰⁸Pb','pb',30,320,170]};
  const steps=[
    {go:[{id:'be',to:[240,70]}]},
    {in:['be',{id:'vg',label:'γ*',cls:'gam',r:9,from:[320,140]}],at:[330,70],emit:[{id:'al',label:'α',cls:'alpha',r:13,to:[480,35]},{id:'he',label:'³He',cls:'he3',r:15,to:[480,108]}]},
    {go:[{id:'al',to:[610,22],leave:true},{id:'he',to:[610,122],leave:true}]},
    {in:[{id:'a2',label:'α',cls:'alpha',r:13,from:[200,252]},{id:'h2',label:'³He',cls:'he3',r:15,from:[630,252]}],at:[470,252],out:{id:'b2',label:'⁷Be',cls:'be7',r:19},
     emit:[{id:'g2',label:'γ',cls:'gam',r:9,to:[570,330],leave:true,trail:true}]}];
  const states=reactionStates(start,steps);
  const texts=['A fast ⁷Be beam (tens of MeV per nucleon) passes a heavy lead nucleus at an impact parameter larger than the sum of the radii, so the nuclear force does not act.',
    '⁷Be moves past ²⁰⁸Pb. In its frame the strong, rapidly changing Coulomb field of Pb is a pulse of virtual photons (γ*).',
    'A virtual photon is absorbed and ⁷Be breaks up: ⁷Be + γ* → α + ³He. This is photodisintegration, the inverse of the capture reaction.',
    'α and ³He fly forward and are detected in coincidence. From their relative energy one obtains the photodisintegration cross-section.',
    'Detailed balance (reciprocity) converts it into the cross-section of the reaction that matters in stars: ³He + α → ⁷Be + γ.'];
  stepAnimator(box,{svg:'[data-cd-svg]',readout:'[data-cd-readout]',play:'[data-cd-play]',next:'[data-cd-next]',prev:'[data-cd-prev]',reset:'[data-cd-reset]',n:steps.length+1,tween:2.4,hold:1.6,
    text:s=>texts[s],
    draw:(svg,s,k)=>{
      svgEl('line',{x1:20,x2:640,y1:205,y2:205,class:'cd-sep'},svg);
      svgText(svg,24,24,'In the laboratory: Coulomb dissociation',{class:'cd-title'});
      svgText(svg,24,226,'In the star: radiative capture (time-reversed)',{class:'cd-title'});
      if(s>=3||(s===2&&k>0.6))svgText(svg,612,70,'detectors',{'text-anchor':'end',class:'cd-det'});
      drawReaction(svg,states,steps,s,k);}});
})();
