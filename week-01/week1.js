/* Week 1 page script. No external libraries. Each widget is set up only if its markup is present. */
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


/* ================================================================== Week 1 widgets. */
/* Arrow-head markers, one per colour; ids are prefixed per widget so they stay unique on the page. */
function w1Defs(svg,id,colors){
  const d=svgEl('defs',{},svg);
  Object.entries(colors).forEach(([k,c])=>{
    const m=svgEl('marker',{id:id+'-'+k,viewBox:'0 0 10 10',refX:9,refY:5,markerWidth:7,markerHeight:7,orient:'auto-start-reverse'},d);
    svgEl('path',{d:'M0 0 L10 5 L0 10 z',fill:c},m);
  });
}
function w1Arrow(svg,x1,y1,x2,y2,cls,mid){return svgEl('line',{x1:x1.toFixed(1),y1:y1.toFixed(1),x2:x2.toFixed(1),y2:y2.toFixed(1),class:cls,'marker-end':'url(#'+mid+')'},svg);}
/* A numbered badge (circle with a digit) used to show the order of events. */
function w1Badge(svg,x,y,n,cls){const g=svgEl('g',{class:'w1-badge '+(cls||'')},svg);svgEl('circle',{cx:x,cy:y,r:9},g);svgText(g,x,y+4,String(n),{'text-anchor':'middle'});return g;}
const W1_COL={gold:'#f2c77b',cyan:'#79d9e8',mint:'#8de2c0',pink:'#f28bd3',salmon:'#e58a78',violet:'#b59cff',grey:'#9aaec5',pale:'#fff3b0'};
/* Point under the mouse in the SVG's own coordinates. */
function w1Pt(svg,e){const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const m=svg.getScreenCTM();return m?p.matrixTransform(m.inverse()):{x:0,y:0};}
function fmtLen(km){ // length given in km, shown in km and light-years
  const ly=km/9.4607e12;
  return fmt(km,3)+' km'+(ly>0.01?' = '+fmt(ly,3)+' ly':'');
}

/* ------------------------------------------------------------------ Lesson 1: binding-energy curve. */
(function setupBindingEnergy(){
  const box=document.querySelector('[data-be]');
  if(!box)return;
  const svg=box.querySelector('[data-be-svg]'),readout=box.querySelector('[data-be-readout]');
  // [Z, A, B/A in keV] from AME masses; the most abundant stable isotope of each element plus a few others.
  const P=[[1,1,0.0],[1,2,1112.3],[1,3,2827.3],[2,3,2572.7],[2,4,7073.9],[3,6,5332.3],[3,7,5606.4],[4,9,6462.7],[5,10,6475.1],[5,11,6927.7],[6,12,7680.1],[7,14,7475.6],[8,16,7976.2],[9,19,7779.0],[10,20,8032.2],[11,23,8111.5],[12,24,8260.7],[13,27,8331.6],[14,28,8447.7],[15,31,8481.2],[16,32,8493.1],[17,35,8520.3],[19,39,8557.0],[18,40,8595.3],[20,40,8551.3],[21,45,8618.9],[22,48,8723.0],[23,51,8742.1],[24,52,8776.0],[25,55,8765.0],[26,56,8790.4],[26,58,8792.3],[28,58,8732.1],[27,59,8768.0],[28,62,8794.6],[29,63,8752.1],[30,64,8735.9],[31,69,8724.6],[32,74,8725.2],[33,75,8700.9],[35,79,8687.6],[34,80,8710.8],[36,84,8717.4],[37,85,8697.4],[38,88,8732.6],[39,89,8714.0],[40,90,8710.0],[41,93,8664.2],[42,98,8635.2],[44,102,8607.4],[45,103,8584.2],[46,106,8580.0],[47,107,8553.9],[48,114,8531.5],[49,115,8516.5],[50,120,8504.5],[51,121,8482.1],[53,127,8445.5],[52,130,8430.3],[54,132,8427.6],[55,133,8410.0],[56,138,8393.4],[57,139,8378.0],[58,140,8376.3],[59,141,8354.0],[60,142,8346.0],[62,152,8244.1],[63,153,8228.7],[64,158,8201.8],[65,159,8188.8],[66,164,8158.7],[67,165,8147.0],[68,166,8141.9],[69,169,8114.5],[70,174,8083.8],[71,175,8069.1],[72,180,8034.9],[73,181,8023.4],[74,184,8005.1],[75,187,7978.0],[76,192,7948.5],[77,193,7938.1],[78,195,7926.6],[79,197,7915.7],[80,202,7896.9],[81,205,7878.4],[82,208,7867.5],[83,209,7848.0],[90,232,7615.0],[92,235,7590.9],[92,238,7570.1]];
  const SYM={1:'H',2:'He',3:'Li',4:'Be',5:'B',6:'C',7:'N',8:'O',26:'Fe',28:'Ni',56:'Ba',36:'Kr',92:'U'};
  const PICK={He4:[2,4,'⁴He'],C12:[6,12,'¹²C'],Fe56:[26,56,'⁵⁶Fe'],Ni62:[28,62,'⁶²Ni'],U235:[92,235,'²³⁵U']};
  // Semi-empirical mass formula along the valley of stability (SUPPLEMENTARY).
  function semf(A){const Z=A/(1.98+0.0155*Math.pow(A,2/3));const N=A-Z;
    return (15.75*A-17.8*Math.pow(A,2/3)-0.711*Z*(Z-1)/Math.pow(A,1/3)-23.7*(N-Z)*(N-Z)/A)/A;}
  let pick='He4',rx='none';
  function draw(){
    const c=makeChart(svg,{x0:0,x1:240,y0:0,y1:9.4,height:300,xticks:linTicks(0,240,8,0),yticks:linTicks(0,9,5,0),xtitle:'mass number A',ytitle:'B/A (MeV per nucleon)'});
    w1Defs(svg,'be',{g:W1_COL.gold,p:W1_COL.pink});
    const S=[];for(let A=10;A<=240;A+=2)S.push([A,semf(A)]);
    svgEl('path',{d:pathFrom(S,c.xs,c.ys),class:'curve ref'},svg);
    P.forEach(p=>svgEl('circle',{cx:c.xs(p[1]).toFixed(1),cy:c.ys(p[2]/1000).toFixed(1),r:2.6,class:'w1-be-pt'},svg));
    svgText(svg,c.xs(62),c.ys(8.79)-10,'Fe–Ni peak',{class:'w1-lab','text-anchor':'middle'});
    const q=PICK[pick],p=P.find(o=>o[0]===q[0]&&o[1]===q[1]);
    if(rx==='fus'){ // 4 ¹H (B = 0) → ⁴He
      w1Arrow(svg,c.xs(1),c.ys(0)-4,c.xs(4)-2,c.ys(7.07)+6,'w1-arr gold','be-g');
      svgText(svg,c.xs(14),c.ys(3.6),'fusion: up the left side',{class:'w1-lab gold'});
    }else if(rx==='fis'){ // ²³⁵U → ¹⁴¹Ba + ⁹²Kr
      [[141,8.326],[92,8.513]].forEach(t=>{w1Arrow(svg,c.xs(235),c.ys(7.591)-4,c.xs(t[0])+4,c.ys(t[1])+5,'w1-arr pink','be-p');svgEl('circle',{cx:c.xs(t[0]),cy:c.ys(t[1]),r:5,class:'w1-be-frag'},svg);});
      svgText(svg,c.xs(170),c.ys(7.0),'fission: up the right side',{class:'w1-lab pink','text-anchor':'middle'});
    }
    svgEl('circle',{cx:c.xs(p[1]),cy:c.ys(p[2]/1000),r:6.5,class:'marker-dot'},svg);
    svgText(svg,c.xs(p[1])+(p[1]>200?-10:10),c.ys(p[2]/1000)+(p[1]<20?16:-10),q[2],{class:'w1-lab pale','text-anchor':p[1]>200?'end':'start'});
    box.querySelector('[data-be-o-name]').textContent=q[2]+', Z = '+q[0];
    box.querySelector('[data-be-o-ba]').textContent=(p[2]/1000).toFixed(3)+' MeV';
    box.querySelector('[data-be-o-b]').textContent=fmt(p[2]*p[1]/1000,4)+' MeV';
    readout.textContent=rx==='fus'?'Four ¹H atoms (B = 0) become one ⁴He atom with B = 28.30 MeV. Two of the protons must turn into neutrons, which costs 2 × 0.78 MeV, so the net energy released is 26.73 MeV, the same as Aston\'s mass defect (lesson 2).'
      :rx==='fis'?'²³⁵U (7.59 MeV per nucleon) + n → ¹⁴¹Ba (8.33) + ⁹²Kr (8.51) + 3n. The fragments are more tightly bound, and the masses give Q = 173 MeV per fission, about 0.7 MeV per nucleon.'
      :q[2]+': B/A = '+(p[2]/1000).toFixed(3)+' MeV. '+(pick==='He4'?'Far above its neighbours: ⁴He is exceptionally tightly bound, which is why α particles are emitted in decays and why helium is a major product of fusion.'
        :pick==='C12'?'Carbon-12 lies above lithium, beryllium and boron, so fusing helium into carbon (Week 6) releases energy.'
        :pick==='Fe56'?'⁵⁶Fe sits on the flat top of the curve: neither fusion nor fission of iron releases energy. It has the lowest mass per nucleon of all nuclei.'
        :pick==='Ni62'?'⁶²Ni has the highest B/A of all nuclei, 8.7946 MeV, just above ⁵⁸Fe (8.7923) and ⁵⁶Fe (8.7904); see source note 1.'
        :'Uranium is about 0.9 MeV per nucleon less tightly bound than the middle of the curve, energy that fission releases.');
  }
  presetGroup(box,'data-be-pick',k=>{pick=k;draw();});
  presetGroup(box,'data-be-rx',k=>{rx=k;draw();});
  draw();
})();

/* ------------------------------------------------------------------ Lesson 2: Coulomb barrier against kT. */
(function setupCoulomb(){
  const box=document.querySelector('[data-cb]');
  if(!box)return;
  const tIn=box.querySelector('[data-cb-t]');
  const PAIR={pp:[1,1,1,1,'p + p'],pc:[1,1,6,12,'p + ¹²C'],aa:[2,4,2,4,'α + α'],ac:[2,4,6,12,'α + ¹²C'],cc:[6,12,6,12,'¹²C + ¹²C']};
  let pair=PAIR.pp;
  function draw(){
    const T=Math.pow(10,+tIn.value),r=1.3*(Math.cbrt(pair[1])+Math.cbrt(pair[3])),V=1.44*pair[0]*pair[2]/r*1000,kT=8.617333e-8*T; // keV
    const ratio=V/kT;
    box.querySelector('[data-cb-t-out]').textContent=fmt(T/1e6,3)+' million K';
    box.querySelector('[data-cb-o-r]').textContent=r.toFixed(2)+' fm';
    box.querySelector('[data-cb-o-v]').textContent=V>=1000?(V/1000).toFixed(2)+' MeV':V.toFixed(0)+' keV';
    box.querySelector('[data-cb-o-kt]').textContent=fmt(kT,3)+' keV';
    box.querySelector('[data-cb-o-ratio]').textContent=fmt(ratio,3);
    box.querySelector('[data-cb-o-frac]').textContent=fmtLog(-ratio*LOG10E,2);
  }
  presetGroup(box,'data-cb-pick',k=>{pair=PAIR[k];draw();});
  tIn.addEventListener('input',draw);
  draw();
})();

/* ------------------------------------------------------------------ Lesson 2: classical reflection and quantum tunnelling. */
(function setupTunnelling(){
  const box=document.querySelector('[data-tun]');
  if(!box)return;
  const svg=box.querySelector('[data-tun-svg]'),eIn=box.querySelector('[data-tun-e]'),play=box.querySelector('[data-tun-play]'),readout=box.querySelector('[data-tun-readout]');
  const X0=40,XB1=280,XB2=400,X1=630;          // barrier from XB1 to XB2 (pixels)
  let t=0;                                       // animation time in seconds; the last frame stays when it ends
  const kw=E=>E<1?3.2*Math.sqrt(1-E):0;          // κw in illustrative units
  function draw(){
    clearSvg(svg);
    w1Defs(svg,'tun',{g:W1_COL.gold});
    const E=+eIn.value,below=E<1;
    // Upper panel: potential and classical particle.
    const top=30,base=145,ey=base-E/1.35*(base-top); // the barrier top (E = V) is at 1/1.35 of the panel height
    const by=base-1/1.35*(base-top);
    let d='';for(let x=X0;x<=X1;x+=4)d+=(x===X0?'M':'L')+x+' '+(base-(base-by)*(1/(1+Math.exp(-(x-XB1)/6)))*(1-1/(1+Math.exp(-(x-XB2)/6)))).toFixed(1)+' ';
    svgEl('path',{d,class:'w1-barrier'},svg);
    svgEl('line',{x1:X0,x2:X1,y1:base,y2:base,class:'ax'},svg);
    svgEl('line',{x1:X0,x2:X1,y1:ey,y2:ey,class:'w1-eline'},svg);
    svgText(svg,X1,ey-6,'E',{class:'w1-lab gold','text-anchor':'end'});
    svgText(svg,(XB1+XB2)/2,by-8,'barrier top V',{class:'w1-lab','text-anchor':'middle'});
    svgText(svg,X0,18,'CLASSICAL PARTICLE',{class:'w1-ttl'});
    // Ball position: 0–2 s travel in, then reflect or cross.
    let bx=X0+10;
    if(t>0){const v=(XB1-X0-20)/2;
      if(below){const tt=t%4;bx=tt<2?X0+10+v*tt:XB1-10-v*(tt-2);}   // in for 2 s, back out for 2 s: ends where it started
      else bx=Math.min(X1-10,X0+10+v*1.15*t);}
    svgEl('circle',{cx:bx.toFixed(1),cy:(ey-9).toFixed(1),r:8,class:'w1-ball'},svg);
    if(below)svgText(svg,XB1-14,ey-22,'turning point',{class:'w1-lab','text-anchor':'end'});
    // Lower panel: wave function (real part), decaying inside the barrier.
    const mid=250,A0=34,K=kw(E),phase=t>=0?t*5:0;
    svgText(svg,X0,182,'QUANTUM WAVE (real part)',{class:'w1-ttl'});
    svgEl('rect',{x:XB1,y:190,width:XB2-XB1,height:120,class:'w1-barrier-band'},svg);
    svgEl('line',{x1:X0,x2:X1,y1:mid,y2:mid,class:'grid'},svg);
    let w='';const kx=0.085;
    for(let x=X0;x<=X1;x+=2){
      let a;
      if(x<XB1)a=A0*Math.cos(kx*(x-X0)-phase);
      else if(x<=XB2){const f=(x-XB1)/(XB2-XB1);a=A0*Math.cos(kx*(XB1-X0)-phase)*Math.exp(-K*f);}
      else a=A0*Math.exp(-K)*Math.cos(kx*(XB1-X0)+kx*(x-XB2)-phase);
      w+=(x===X0?'M':'L')+x+' '+(mid-a).toFixed(1)+' ';
    }
    svgEl('path',{d:w,class:'curve co'},svg);
    w1Arrow(svg,X0+6,305,X0+80,305,'w1-arr gold','tun-g');svgText(svg,X0+88,309,'incoming',{class:'w1-lab'});
    svgText(svg,(XB1+XB2)/2,320,'inside: decays as e^(−κx)',{class:'w1-lab','text-anchor':'middle'});
    svgText(svg,X1,320,below?'transmitted (small)':'transmitted',{class:'w1-lab','text-anchor':'end'});
    const T=below?Math.exp(-2*K):1;
    box.querySelector('[data-tun-e-out]').textContent='E = '+E.toFixed(2)+' V';
    box.querySelector('[data-tun-o-cl]').textContent=below?'reflected':'passes over';
    box.querySelector('[data-tun-o-qt]').textContent=below?(T*100<0.1?(T*100).toExponential(1):(T*100).toFixed(1))+' %':'≈ 100 %';
    readout.textContent=below?'E is below the barrier top. Classically the particle stops at the turning point and goes back: it can never get through. Quantum mechanically the wave does not stop at the wall: it decays inside the barrier and a small wave continues beyond it, so the particle has a probability e^(−2κw) ≈ '+(T*100<0.1?(T*100).toExponential(1):(T*100).toFixed(1))+' % of tunnelling through. Lower E: thicker, higher effective barrier, much smaller probability.'
      :'E is above the barrier top: the particle passes over classically, and the wave continues with almost its full amplitude (a small reflection is ignored here).';
  }
  const loop=makeLoop(dt=>{t=Math.min(8,t+dt);draw();if(t>=8)return false;},run=>{play.textContent=run?'Playing…':'Play';});
  play.addEventListener('click',()=>{if(loop.running())return;t=0;if(reduceMotion){draw();return;}loop.start();});
  eIn.addEventListener('input',()=>{loop.stop();t=0;draw();});
  draw();
})();

/* ------------------------------------------------------------------ Lesson 3: resolving power. */
(function setupResolution(){
  const box=document.querySelector('[data-res]');
  if(!box)return;
  const svg=box.querySelector('[data-res-svg]'),dIn=box.querySelector('[data-res-d]'),lIn=box.querySelector('[data-res-l]'),sIn=box.querySelector('[data-res-s]'),readout=box.querySelector('[data-res-readout]');
  const INST={eye:[0.006,550e-9],small:[0.2,550e-9],hst:[2.4,550e-9],radio:[100,0.21]};
  // Bessel J1 by numerical integration of (1/π)∫cos(τ − x sin τ) dτ.
  function J1(x){let s=0;const n=60;for(let i=0;i<n;i++){const tau=(i+0.5)*Math.PI/n;s+=Math.cos(tau-x*Math.sin(tau));}return s/n;}
  const airy=u=>{if(Math.abs(u)<1e-6)return 1;const v=2*J1(u)/u;return v*v;};
  const U1=3.8317; // first zero of J1: θ = 1.22 λ/d
  function lenStr(m){return m>=1?fmt(m,3)+' m':m>=0.01?fmt(m*100,3)+' cm':m>=1e-6?fmt(m*1e3,3)+' mm':fmt(m*1e9,3)+' nm';}
  function wlStr(m){return m>=1e-3?lenStr(m):m>=1e-6?fmt(m*1e6,3)+' µm':fmt(m*1e9,3)+' nm';}
  function angStr(as){return as>=60?fmt(as/60,3)+'′':as>=1?fmt(as,3)+'″':fmt(as*1000,3)+' mas';}
  // The separation is an angle on the sky; the instrument sets θ_min. The plot range adapts to both.
  function draw(){
    const d=Math.pow(10,+dIn.value),lam=Math.pow(10,+lIn.value),sep=Math.pow(10,+sIn.value);
    const th=1.22*lam/d*206264.8,s=sep/th;           // θ_min in arcseconds; s = separation in units of θ_min
    const half=Math.max(2.2,0.5*s+1.6);              // half-range of the plot in units of θ_min
    const ax=half*th;
    const sc=th>=60?1/60:th>=0.5?1:1000,unit=th>=60?'arcmin':th>=0.5?'arcsec':'mas';
    const ymax=Math.max(1.25,1.12*(1+airy(U1*s)));     // the sum reaches 2 when the stars merge
    const c=makeChart(svg,{x0:-half,x1:half,y0:0,y1:ymax,height:260,xticks:linTicks(-ax*sc,ax*sc,6,3).map(t=>({v:t.v/(th*sc),label:t.label})),yticks:(ymax>1.6?[0,0.5,1,1.5,2]:[0,0.5,1]).map(v=>({v,label:String(v)})),xtitle:'angle on the sky ('+unit+')',ytitle:'intensity'});
    const a=[],b=[],sum=[];
    for(let i=0;i<=320;i++){const x=-half+2*half*i/320,i1=airy(U1*(x+s/2)),i2=airy(U1*(x-s/2));a.push([x,i1]);b.push([x,i2]);sum.push([x,i1+i2]);}
    svgEl('path',{d:pathFrom(a,c.xs,c.ys),class:'curve co w1-thin'},svg);
    svgEl('path',{d:pathFrom(b,c.xs,c.ys),class:'curve ni w1-thin'},svg);
    svgEl('path',{d:pathFrom(sum,c.xs,c.ys),class:'curve w1-sum'},svg);
    svgText(svg,c.xs(-s/2)-(s<0.6?18:0),c.ys(1.12),'star 1',{class:'w1-lab cyan','text-anchor':'middle'});
    svgText(svg,c.xs(s/2)+(s<0.6?18:0),c.ys(1.12),'star 2',{class:'w1-lab gold','text-anchor':'middle'});
    const mid=2*airy(U1*s/2),peak=Math.max(...sum.map(p=>p[1])),dip=mid/peak;
    const verdict=s>=1?'resolved':s>=0.8?'barely blended':'not resolved';
    box.querySelector('[data-res-d-out]').textContent=lenStr(d);
    box.querySelector('[data-res-l-out]').textContent=wlStr(lam);
    box.querySelector('[data-res-s-out]').textContent=angStr(sep);
    box.querySelector('[data-res-o-th]').textContent=angStr(th);
    box.querySelector('[data-res-o-sep]').textContent=angStr(sep);
    box.querySelector('[data-res-o-v]').textContent=verdict;
    readout.textContent='With d = '+lenStr(d)+' at λ = '+wlStr(lam)+', θmin = '+angStr(th)+'. Two stars '+angStr(sep)+' apart are '+(s).toFixed(2)+' θmin apart, so they are '+verdict+(s>=1?': the summed profile has two peaks with a dip to '+(dip*100).toFixed(0)+' % between them (73 % exactly at the Rayleigh limit).':': the two patterns merge into a single peak'+(dip>0.99?'.':' with only a shallow dip.'))+' To resolve them better, increase d or use a shorter wavelength.';
  }
  presetGroup(box,'data-res-pick',k=>{dIn.value=Math.log10(INST[k][0]).toFixed(3);lIn.value=Math.log10(INST[k][1]).toFixed(3);draw();});
  [dIn,lIn,sIn].forEach(i=>i.addEventListener('input',()=>{box.querySelectorAll('[data-res-pick]').forEach(b=>b.classList.remove('active'));draw();}));
  draw();
})();

/* ------------------------------------------------------------------ Lesson 3: atmospheric windows. */
(function setupWindows(){
  const box=document.querySelector('[data-win]');
  if(!box)return;
  const svg=box.querySelector('[data-win-svg]'),readout=box.querySelector('[data-win-readout]');
  // Schematic opacity: segments [log10 λ from, to, fraction absorbed] for each platform.
  const SEG={
    ground:[[-13,-6.52,1],[-6.52,-6,0.1],[-6,-5.6,0.35],[-5.6,-5.1,0.65],[-5.1,-4.89,0.3],[-4.89,-3,1],[-3,1.5,0.05],[1.5,2,1]],
    mountain:[[-13,-6.52,1],[-6.52,-6,0.06],[-6,-5.6,0.2],[-5.6,-5.1,0.45],[-5.1,-4.89,0.15],[-4.89,-3.5,0.85],[-3.5,-3,0.5],[-3,1.5,0.04],[1.5,2,1]],
    balloon:[[-13,-10,0.35],[-10,-8,1],[-8,-6.52,0.5],[-6.52,-3,0.08],[-3,1.5,0.03],[1.5,2,1]],
    space:[[-13,2,0]]};
  const BANDS=[[-13,-11,'γ rays'],[-11,-8,'X-rays'],[-8,-6.4,'UV'],[-6.4,-6.15,'visible'],[-6.15,-3,'infrared'],[-3,2,'radio']];
  const NAMES={ground:'from the ground at sea level',mountain:'from a high, dry mountain site',balloon:'from a balloon at 40 km',space:'from a satellite'};
  let plat='ground';
  function op(lg){const s=SEG[plat].find(q=>lg>=q[0]&&lg<=q[1]);return s?s[2]:1;}
  function draw(){
    const c=makeChart(svg,{x0:-13,x1:2,y0:0,y1:1.05,height:250,xticks:[-12,-9,-6,-3,0].map(v=>({v,label:['1 pm','1 nm','1 µm','1 mm','1 m'][[-12,-9,-6,-3,0].indexOf(v)]})),yticks:[{v:0,label:'0'},{v:0.5,label:'50 %'},{v:1,label:'100 %'}],xtitle:'wavelength (log scale)',ytitle:'absorbed by the air',top:34});
    BANDS.forEach((b,i)=>{const w=c.xs(b[1])-c.xs(b[0]);svgEl('rect',{x:c.xs(b[0]),y:8,width:w,height:20,class:'w1-band b'+i},svg);if(w>34)svgText(svg,(c.xs(b[0])+c.xs(b[1]))/2,22,b[2],{'text-anchor':'middle',class:'w1-band-lab'});});
    // Opacity drawn with soft edges.
    let d=`M${c.xs(-13)} ${c.ys(0)}`;
    for(let lg=-13;lg<=2.0001;lg+=0.02){let v=0,wsum=0;for(let j=-3;j<=3;j++){const w=Math.exp(-j*j/4);v+=w*op(lg+j*0.02);wsum+=w;}d+=` L${c.xs(lg).toFixed(1)} ${c.ys(v/wsum).toFixed(1)}`;}
    d+=` L${c.xs(2)} ${c.ys(0)} Z`;
    svgEl('path',{d,class:'w1-opac'},svg);
    // Observable bands along the bottom.
    SEG[plat].forEach(q=>{if(q[2]<0.5)svgEl('rect',{x:c.xs(q[0]),y:c.ys(0)-6,width:c.xs(q[1])-c.xs(q[0]),height:6,class:'w1-open'},svg);});
    svgText(svg,c.xs(-6.27),c.ys(0.55),'optical window',{class:'w1-lab','text-anchor':'middle'});
    if(plat!=='space')svgText(svg,c.xs(-0.7),c.ys(0.55),'radio window',{class:'w1-lab','text-anchor':'middle'});
    const open=BANDS.filter(b=>{let n=0,k=0;for(let lg=b[0];lg<b[1];lg+=0.05){n++;if(op(lg)<0.5)k++;}return k/n>0.25;}).map(b=>b[2]);
    readout.textContent='Observing '+NAMES[plat]+', you can use: '+open.join(', ')+'. '+(plat==='ground'?'Only the optical window (about 300 nm to 1 µm), a few infrared windows and the radio window (about 1 mm to tens of metres) reach the ground; γ rays, X-rays and most UV are absorbed high in the atmosphere.'
      :plat==='mountain'?'Above most of the water vapour, more of the infrared and some sub-millimetre windows open up, but γ rays, X-rays and UV are still absorbed.'
      :plat==='balloon'?'Above 99 % of the air, hard X-rays and γ rays partly get through and most of the infrared opens, but soft X-rays and far UV are still absorbed by the thin air above.'
      :'Above the atmosphere every wavelength is available, with no weather, no twinkling and no sky background: this is why γ-ray, X-ray and UV astronomy must be done from space.');
  }
  presetGroup(box,'data-win-pick',k=>{plat=k;draw();});
  draw();
})();

/* ------------------------------------------------------------------ Lesson 4: parallax. */
(function setupParallax(){
  const box=document.querySelector('[data-plx]');
  if(!box)return;
  const svg=box.querySelector('[data-plx-svg]'),dIn=box.querySelector('[data-plx-d]'),play=box.querySelector('[data-plx-play]'),readout=box.querySelector('[data-plx-readout]');
  const STAR={prox:[4.2465,'Proxima Centauri'],sirius:[8.60,'Sirius'],vega:[25.0,'Vega'],deneb:[2600,'Deneb']};
  let phi=0,name='Proxima Centauri';
  const BG=[[455,40],[500,92],[612,60],[560,140],[640,200],[470,210],[600,118],[520,186]];
  function draw(){
    clearSvg(svg);
    const ly=Math.pow(10,+dIn.value),pc=ly/3.26156,p=1/pc; // parallax in arcsec
    // Left: top view (not to scale).
    const sx=150,sy=170,R=58,star=[150,52];
    svgText(svg,20,18,'TOP VIEW (NOT TO SCALE)',{class:'w1-ttl'});
    svgEl('circle',{cx:sx,cy:sy,r:R,class:'w1-orbit'},svg);
    svgEl('circle',{cx:sx,cy:sy,r:10,class:'w1-sun'},svg);svgText(svg,sx,sy+26,'Sun',{class:'w1-lab','text-anchor':'middle'});
    const ex=sx+R*Math.cos(phi),ey=sy+R*Math.sin(phi);
    // Line of sight from Earth through the star to the background.
    const dx=star[0]-ex,dy=star[1]-ey,tt=(8-ey)/dy,hx=ex+dx*tt;
    svgEl('line',{x1:ex,y1:ey,x2:hx,y2:8,class:'w1-sight'},svg);
    svgEl('line',{x1:20,x2:300,y1:8,y2:8,class:'w1-bgline'},svg);svgText(svg,300,24,'distant stars',{class:'w1-lab','text-anchor':'end'});
    svgEl('circle',{cx:star[0],cy:star[1],r:6,class:'w1-star'},svg);svgText(svg,star[0]+10,star[1]+4,name,{class:'w1-lab gold'});
    svgEl('circle',{cx:ex,cy:ey,r:7,class:'w1-earth'},svg);svgText(svg,ex+(Math.cos(phi)>0?10:-10),ey+4,'Earth',{class:'w1-lab cyan','text-anchor':Math.cos(phi)>0?'start':'end'});
    svgEl('line',{x1:sx,y1:sy,x2:sx+R,y2:sy,class:'w1-au'},svg);svgText(svg,sx+R/2,sy-5,'1 AU',{class:'w1-lab','text-anchor':'middle'});
    // Right: sky view; shift scaled linearly so that Proxima moves ±90 px.
    const X=520,Y=128,scale=90/0.7687,shift=p*scale;
    svgText(svg,340,18,'SKY VIEW (SHIFT EXAGGERATED)',{class:'w1-ttl'});
    svgEl('rect',{x:340,y:30,width:310,height:210,class:'w1-sky'},svg);
    BG.forEach(b=>svgEl('circle',{cx:b[0],cy:b[1],r:2,class:'w1-bgstar'},svg));
    const cx=X+shift*Math.cos(phi);
    svgEl('line',{x1:X-shift,x2:X+shift,y1:Y,y2:Y,class:'w1-track'},svg);
    if(shift>1){svgEl('line',{x1:X-shift,x2:X-shift,y1:Y-8,y2:Y+8,class:'w1-track'},svg);svgEl('line',{x1:X+shift,x2:X+shift,y1:Y-8,y2:Y+8,class:'w1-track'},svg);}
    svgEl('circle',{cx:cx.toFixed(1),cy:Y,r:6,class:'w1-star'},svg);
    svgText(svg,X,Y+30,shift>6?'total shift 2p':'shift too small to see at this scale',{class:'w1-lab','text-anchor':'middle'});
    svgText(svg,X,226,'1″ shown as '+fmt(scale,3)+' px (exaggerated)',{class:'w1-lab','text-anchor':'middle'});
    const meas=p>=0.01?'ground-based telescopes':p>=0.001?'Hipparcos (≈ 1 mas)':p>=2e-5?'Gaia (≈ 0.02–0.5 mas)':'not even Gaia; indirect methods';
    box.querySelector('[data-plx-d-out]').textContent=fmt(ly,3)+' ly';
    box.querySelector('[data-plx-o-p]').textContent=p>=0.01?fmt(p,3)+'″':fmt(p*1000,3)+' mas';
    box.querySelector('[data-plx-o-d]').textContent=fmt(pc,3)+' pc = '+fmt(ly*9.4607e15,3)+' m';
    box.querySelector('[data-plx-o-m]').textContent=meas;
    readout.textContent='At '+fmt(ly,3)+' light-years ('+fmt(pc,3)+' pc) the parallax is p = 1/d = '+(p>=0.01?fmt(p,3)+' arcseconds':fmt(p*1000,3)+' milliarcseconds')+'. Over a year the star moves '+(p>=0.01?fmt(2*p,3)+'″':fmt(2000*p,3)+' mas')+' back and forth against the distant stars; this can be measured with '+meas+'.';
  }
  const loop=makeLoop(dt=>{phi=(phi+dt*2*Math.PI/6)%(2*Math.PI);draw();},run=>{play.textContent=run?'Pause':'Play';});
  play.addEventListener('click',()=>{if(loop.running()){loop.stop();return;}if(reduceMotion){phi=(phi+Math.PI/2)%(2*Math.PI);draw();return;}loop.start();});
  presetGroup(box,'data-plx-pick',k=>{dIn.value=Math.log10(STAR[k][0]).toFixed(3);name=STAR[k][1];draw();});
  dIn.addEventListener('input',()=>{name='Star';box.querySelectorAll('[data-plx-pick]').forEach(b=>b.classList.remove('active'));draw();});
  draw();
})();

/* ------------------------------------------------------------------ Lesson 5: metallicity. */
(function setupMetallicity(){
  const box=document.querySelector('[data-met]');
  if(!box)return;
  const svg=box.querySelector('[data-met-svg]'),fIn=box.querySelector('[data-met-f]');
  const STAR={sun:[0,'Sun'],rich:[0.3,'metal-rich disk star'],gc:[-1.5,'globular-cluster star'],halo:[-3,'very metal-poor halo star'],smss:[-7,'SMSS J0313−6708 (upper limit)']};
  const SUN=-4.42;
  let label='Sun';
  function draw(){
    const f=+fIn.value,lg=f+SUN,ratio=Math.pow(10,lg);
    clearSvg(svg);
    const x=v=>40+(v+7)/7.5*580;
    svgEl('rect',{x:x(-7),y:40,width:x(-1)-x(-7),height:26,class:'w1-pop2'},svg);
    svgEl('rect',{x:x(-1),y:40,width:x(0.5)-x(-1),height:26,class:'w1-pop1'},svg);
    svgText(svg,(x(-7)+x(-1))/2,58,'Population II (old, metal-poor)',{'text-anchor':'middle',class:'w1-lab'});
    svgText(svg,(x(-1)+x(0.5))/2,58,'Pop. I',{'text-anchor':'middle',class:'w1-lab'});
    for(let v=-7;v<=0;v++){svgEl('line',{x1:x(v),x2:x(v),y1:66,y2:72,class:'ax'},svg);svgText(svg,x(v),86,String(v).replace('-','−'),{'text-anchor':'middle'});}
    svgText(svg,x(-3.25),110,'[Fe/H]  (each step = a factor of 10 in iron per hydrogen)',{'text-anchor':'middle',class:'ax-title'});
    svgEl('path',{d:`M${x(f)} 36 l-7 -12 h14 z`,class:'w1-mark'},svg);
    svgText(svg,x(f)+(f<-5?8:-8),18,label,{class:'w1-lab pale','text-anchor':f<-5?'start':'end'});
    box.querySelector('[data-met-f-out]').textContent=(f>0?'+':'')+f.toFixed(2).replace('-','−');
    box.querySelector('[data-met-o-ppm]').textContent=fmt(ratio*1e6,3);
    box.querySelector('[data-met-o-per]').textContent=fmt(1/ratio,3);
    box.querySelector('[data-met-o-rel]').textContent=fmt(Math.pow(10,f),3)+' × Sun';
    box.querySelector('[data-met-o-pop]').textContent=f>-1?'Population I':'Population II';
  }
  presetGroup(box,'data-met-pick',k=>{fIn.value=STAR[k][0];label=STAR[k][1];draw();});
  fIn.addEventListener('input',()=>{label='[Fe/H] = '+(+fIn.value).toFixed(2).replace('-','−');box.querySelectorAll('[data-met-pick]').forEach(b=>b.classList.remove('active'));draw();});
  draw();
})();

/* ------------------------------------------------------------------ Lesson 6: binary star and eclipses. */
(function setupBinary(){
  const box=document.querySelector('[data-bin]');
  if(!box)return;
  const svg=box.querySelector('[data-bin-svg]'),qIn=box.querySelector('[data-bin-q]'),iIn=box.querySelector('[data-bin-i]'),play=box.querySelector('[data-bin-play]'),reset=box.querySelector('[data-bin-reset]'),readout=box.querySelector('[data-bin-readout]');
  let phi=-Math.PI/2;
  // Overlap area of two circles of radii a, b with centres a distance d apart.
  function overlap(a,b,d){
    if(d>=a+b)return 0;if(d<=Math.abs(a-b))return Math.PI*Math.min(a,b)**2;
    const x=(d*d+a*a-b*b)/(2*d*a),y=(d*d+b*b-a*a)/(2*d*b);
    return a*a*Math.acos(Math.min(1,Math.max(-1,x)))+b*b*Math.acos(Math.min(1,Math.max(-1,y)))-0.5*Math.sqrt(Math.max(0,(-d+a+b)*(d+a-b)*(d-a+b)*(d+a+b)));
  }
  function model(q,inc){
    const r1=q/(1+q),r2=1/(1+q),R1=0.17,R2=0.17*Math.pow(q,0.8),S1=1,S2=q*q,ci=Math.cos(inc),si=Math.sin(inc);
    const L0=Math.PI*(R1*R1*S1+R2*R2*S2);
    function at(f){
      const x1=-r1*Math.cos(f),y1=-r1*Math.sin(f),x2=r2*Math.cos(f),y2=r2*Math.sin(f);
      const d=Math.hypot(x1-x2,(y1-y2)*ci),ov=overlap(R1,R2,d);
      // The observer is towards −y: the star with the smaller y is in front.
      const lost=ov*(y1<y2?S2:S1);
      return {x1,y1,x2,y2,flux:(L0-lost)/L0,front:y1<y2?1:2,si,ci};
    }
    return {r1,r2,R1,R2,at};
  }
  function draw(){
    const q=+qIn.value,inc=+iIn.value*Math.PI/180,m=model(q,inc),cur=m.at(phi);
    // Light-curve frame first: makeChart clears the drawing.
    const c=makeChart(svg,{x0:0,x1:1,y0:0,y1:1.08,left:470,right:12,top:28,bottom:40,height:270,xticks:[0,0.5,1].map(v=>({v,label:String(v)})),yticks:[0,0.5,1].map(v=>({v,label:String(v)})),xtitle:'orbital phase',ytitle:''});
    // Top view.
    const cx=120,cy=125,K=90;
    svgText(svg,10,16,'TOP VIEW',{class:'w1-ttl'});
    svgEl('circle',{cx,cy,r:m.r1*K,class:'w1-orbit'},svg);svgEl('circle',{cx,cy,r:m.r2*K,class:'w1-orbit'},svg);
    svgText(svg,cx,cy+5,'+',{'text-anchor':'middle',class:'w1-cm'});
    svgEl('circle',{cx:cx+cur.x1*K,cy:cy+cur.y1*K,r:m.R1*K,class:'w1-s1'},svg);
    svgEl('circle',{cx:cx+cur.x2*K,cy:cy+cur.y2*K,r:Math.max(3,m.R2*K),class:'w1-s2'},svg);
    svgText(svg,cx+cur.x1*K,cy+cur.y1*K+4,'1',{'text-anchor':'middle',class:'w1-snum'});
    svgText(svg,cx+cur.x2*K,cy+cur.y2*K+4,'2',{'text-anchor':'middle',class:'w1-snum'});
    w1Defs(svg,'bin',{g:W1_COL.grey});
    w1Arrow(svg,cx,226,cx,252,'w1-arr grey','bin-g');svgText(svg,cx+8,250,'to observer',{class:'w1-lab'});
    // Sky view.
    const vx=325,vy=125,V=70;
    svgText(svg,250,16,'AS SEEN BY THE OBSERVER',{class:'w1-ttl'});
    svgEl('rect',{x:250,y:28,width:150,height:200,class:'w1-sky'},svg);
    const s1=()=>svgEl('circle',{cx:vx+cur.x1*V,cy:vy-cur.y1*V*cur.ci,r:m.R1*V,class:'w1-s1'},svg);
    const s2=()=>svgEl('circle',{cx:vx+cur.x2*V,cy:vy-cur.y2*V*cur.ci,r:Math.max(2.5,m.R2*V),class:'w1-s2'},svg);
    if(cur.front===1){s2();s1();}else{s1();s2();}
    // Light curve over one orbit.
    svgText(svg,470,16,'BRIGHTNESS',{class:'w1-ttl'});
    const pts=[];let minF=1;
    for(let i=0;i<=240;i++){const f=-Math.PI/2+2*Math.PI*i/240,F=m.at(f).flux;minF=Math.min(minF,F);pts.push([i/240,F]);}
    svgEl('path',{d:pathFrom(pts,c.xs,c.ys),class:'curve co'},svg);
    const ph=((phi+Math.PI/2)/(2*Math.PI)%1+1)%1;
    svgEl('circle',{cx:c.xs(ph),cy:c.ys(cur.flux),r:5,class:'marker-dot'},svg);
    const P=Math.sqrt(2/(1+q));
    box.querySelector('[data-bin-q-out]').textContent=q.toFixed(2);
    box.querySelector('[data-bin-i-out]').textContent=(+iIn.value)+'°';
    box.querySelector('[data-bin-o-r]').textContent='1 : '+(1/q).toFixed(2);
    box.querySelector('[data-bin-o-p]').textContent=P.toFixed(2);
    box.querySelector('[data-bin-o-e]').textContent=minF<0.999?'yes, deepest dip '+((1-minF)*100).toFixed(0)+' %':'no';
    readout.textContent='Star 2 has '+q.toFixed(2)+' times the mass of star 1, so it orbits '+(1/q).toFixed(2)+' times farther from the centre of mass (M₁r₁ = M₂r₂). '+(minF<0.999?'At an inclination of '+(+iIn.value)+'° the stars pass in front of each other twice per orbit: the deeper dip is when the fainter star 2 hides part of the brighter star 1. This is an eclipsing binary.':'At an inclination of '+(+iIn.value)+'° the stars never overlap as seen by the observer, so the brightness stays constant: no eclipses.');
  }
  const loop=makeLoop(dt=>{const q=+qIn.value;phi+=dt*2*Math.PI/(5*Math.sqrt(2/(1+q)));draw();},run=>{play.textContent=run?'Pause':'Play';});
  play.addEventListener('click',()=>{if(loop.running()){loop.stop();return;}if(reduceMotion){phi+=Math.PI/4;draw();return;}loop.start();});
  reset.addEventListener('click',()=>{loop.stop();phi=-Math.PI/2;draw();});
  [qIn,iIn].forEach(i=>i.addEventListener('input',draw));
  draw();
})();

/* ------------------------------------------------------------------ Lesson 7: zooming out from the Earth to the universe. */
(function setupZoom(){
  const box=document.querySelector('[data-zoom]');
  if(!box)return;
  // [name, diameter in km, kind, note]
  const O=[['The Earth',1.2742e4,'planet','Our planet, 12 742 km across.'],
    ['The Sun',1.3927e6,'sun','109 times the Earth\'s diameter.'],
    ['The Earth\'s orbit',2.992e8,'ring','2 AU across: 215 times the Sun\'s diameter.'],
    ['Neptune\'s orbit',9.0e9,'ring','About 60 AU across, 30 times the Earth\'s orbit.'],
    ['Out to the nearest star',8.03e13,'ring','A sphere of radius 4.24 ly reaching Proxima Centauri: about 9000 times Neptune\'s orbit.'],
    ['The Milky Way',9.46e17,'galaxy','About 100 000 ly across: about 12 000 times the distance to the nearest star.'],
    ['The observable universe',8.8e23,'universe','About 93 billion ly across: a million times the Milky Way, containing 10¹¹–10¹² galaxies.']];
  const CX=330,CY=135,RB=105; // radius in px of the current object
  function draw(svg,s,k){
    const from=s>0&&k<1?s-1:s,kk=s>0&&k<1?ease(k):1;
    const lz=lerp(Math.log10(O[from][1]),Math.log10(O[s][1]),kk),px=RB/Math.pow(10,lz)*2; // pixels per km of diameter… (radius RB for current diameter)
    svgEl('rect',{x:0,y:0,width:660,height:260,class:'w1-space'},svg);
    O.forEach((o,i)=>{
      const r=o[1]*px/2;
      if(r>900)return;
      const op=i>s?0:1;if(op===0)return;
      if(r<2.5){svgEl('circle',{cx:CX,cy:CY,r:2.5,class:'w1-zdot'},svg);return;}
      const cls=o[2]==='ring'?'w1-zring':o[2]==='sun'?'w1-zsun':o[2]==='planet'?'w1-zearth':o[2]==='galaxy'?'w1-zgal':'w1-zuni';
      svgEl(o[2]==='galaxy'?'ellipse':'circle',o[2]==='galaxy'?{cx:CX,cy:CY,rx:r,ry:r*0.32,class:cls}:{cx:CX,cy:CY,r,class:cls},svg);
    });
    svgText(svg,20,24,'Step '+(s+1)+' of '+O.length+': '+O[s][0],{class:'w1-ttl'});
    svgText(svg,20,44,'diameter '+fmtLen(O[s][1]),{class:'w1-lab gold'});
    if(s>0)svgText(svg,CX+8,CY-6,'← '+O[s-1][0].charAt(0).toLowerCase()+O[s-1][0].slice(1)+' (now a dot)',{class:'w1-lab'});
    // log ruler along the bottom
    const x=v=>40+(v-4)/20*580;
    svgEl('line',{x1:x(4),x2:x(24),y1:238,y2:238,class:'ax'},svg);
    for(let v=4;v<=24;v+=4){svgEl('line',{x1:x(v),x2:x(v),y1:234,y2:242,class:'ax'},svg);svgText(svg,x(v),255,powLabel(v)+' km',{'text-anchor':'middle'});}
    svgEl('circle',{cx:x(lz),cy:238,r:5,class:'marker-dot'},svg);
  }
  stepAnimator(box,{svg:'[data-zoom-svg]',readout:'[data-zoom-readout]',play:'[data-zoom-play]',next:'[data-zoom-next]',prev:'[data-zoom-prev]',n:O.length,tween:1.6,hold:1.2,draw,
    text:(s)=>O[s][0]+': '+fmtLen(O[s][1])+'. '+O[s][3]});
})();

/* ------------------------------------------------------------------ Lesson 7: how good a vacuum? */
(function setupVacuum(){
  const box=document.querySelector('[data-vac]');
  if(!box)return;
  const svg=box.querySelector('[data-vac-svg]'),readout=box.querySelector('[data-vac-readout]');
  const kB=1.380649e-23,TORR=133.322;
  // [label, pressure in torr, temperature K, note]
  const V={air:['Air at sea level',760,293,'The air we breathe.'],rot:['Rotary pump',1e-3,293,'A mechanical pump: rough vacuum (10⁻² to 10⁻³ torr).'],
    dif:['Diffusion pump',1e-6,293,'High vacuum, about 10⁻⁶ torr.'],uhv:['Best laboratory UHV',1e-12,293,'Ion, turbomolecular and cryogenic pumps: about 10⁻¹² torr at best.'],
    ism:['Interstellar gas',1e6*kB*8000/TORR,8000,'Warm interstellar gas: about one atom per cm³ at 8000 K.'],
    uni:['Mean of the universe',(2e-31/1.6735e-24)*1e6*kB*2.7255/TORR,2.7255,'The lecture\'s 2 × 10⁻³¹ g cm⁻³, as hydrogen atoms, at 2.7 K.']};
  const ORDER=['air','rot','dif','uhv','ism','uni'];
  let pick='ism';
  function draw(){
    clearSvg(svg);
    const x=lg=>190+(lg+28)/31*450;
    for(let v=-27;v<=3;v+=6){svgEl('line',{x1:x(v),x2:x(v),y1:16,y2:236,class:'grid'},svg);svgText(svg,x(v),252,powLabel(v),{'text-anchor':'middle'});}
    svgText(svg,415,268,'pressure (torr, log scale)',{'text-anchor':'middle',class:'ax-title'});
    ORDER.forEach((k,i)=>{const v=V[k],y=22+i*36,lg=Math.log10(v[1]);
      svgEl('rect',{x:x(-28),y,width:x(lg)-x(-28),height:24,class:'w1-vbar'+(k===pick?' on':'')},svg);
      svgText(svg,182,y+16,v[0],{'text-anchor':'end',class:'w1-lab'+(k===pick?' pale':'')});
    });
    const v=V[pick],p=v[1]*TORR,n=p/(kB*v[2])/1e6; // cm⁻³
    box.querySelector('[data-vac-o-p]').textContent=fmt(v[1],2)+' torr = '+fmt(p,2)+' Pa';
    box.querySelector('[data-vac-o-n]').textContent=fmt(n,2);
    const dcm=Math.pow(n,-1/3);
    box.querySelector('[data-vac-o-d]').textContent=dcm<1e-4?fmt(dcm*1e7,3)+' nm':dcm<1?fmt(dcm*1e4,3)+' µm':dcm<100?fmt(dcm,3)+' cm':fmt(dcm/100,3)+' m';
    readout.textContent=v[0]+': '+v[3]+' That is '+fmt(760/v[1],2)+' times lower than atmospheric pressure'+(v[1]<1e-12?', and '+fmt(1e-12/v[1],2)+' times lower than the best laboratory vacuum.':'.');
  }
  presetGroup(box,'data-vac-pick',k=>{pick=k;draw();});
  draw();
})();

/* ------------------------------------------------------------------ Lesson 8: nebula collapse. */
(function setupNebula(){
  const box=document.querySelector('[data-neb]');
  if(!box)return;
  const R=rng(26),N=230,P=[];
  for(let i=0;i<N;i++){const rho=Math.sqrt(R()),th=R()*2*Math.PI,h=(R()*2-1)*Math.sqrt(1-rho*rho),fall=i<N*0.35;P.push({rho,th,h,fall,sz:0.8+R()*1.6});}
  const CX=330,CY=150,R0=120,TILT=0.3;
  const STAGE=['1 · Cloud','2 · Contraction','3 · Disk + protostar','4 · Star + planets'];
  const TXT=['Stage 1: a cold, diffuse cloud of gas (mostly H and He) and dust, slowly rotating. Gravity starts to pull the densest clump together.',
    'Stage 2: the clump contracts. As it shrinks it spins faster (conservation of angular momentum, like a skater pulling in the arms) and heats up.',
    'Stage 3: matter falls to the centre, forming a hot protostar, while the spinning material flattens into a disk around it.',
    'Stage 4: the protostar starts burning hydrogen and becomes a star; planets form from the dust and gas in the disk, as in the solar system.'];
  function geo(c){ // contraction, flattening, spin angle, infall for stage value c ∈ [0, 3]
    const f=c<1?lerp(1,0.65,c):c<2?lerp(0.65,0.9,c-1):0.9;   // the disk spreads out as the cloud flattens
    const g=c<1?lerp(1,0.7,c):c<2?lerp(0.7,0.1,c-1):lerp(0.1,0.06,c-2);
    const spin=0.5*c+0.9*c*c,fall=c<1?0:Math.min(1,c-1);
    return {f,g,spin,fall};
  }
  function draw(svg,s,k){
    const c=s>0&&k<1?s-1+ease(k):s,G=geo(c);
    svgEl('rect',{x:0,y:0,width:660,height:280,class:'w1-space'},svg);
    STAGE.forEach((t,i)=>svgText(svg,20+i*160,22,t,{class:'w1-stage'+(i===Math.round(c)?' on':'')}));
    // Particles, back half first.
    const pts=P.map(p=>{
      let rho=p.rho*G.f,h=p.h*G.g;
      if(p.fall){const ff=ease(G.fall);rho=lerp(rho,0.02,ff);h=lerp(h,0,ff);}
      const th=p.th+G.spin/(0.3+p.rho),x=rho*Math.cos(th),y=rho*Math.sin(th);
      return {sx:CX+x*R0,sy:CY+(y*TILT+h*0.94)*R0,back:y<0,p};
    });
    const drawPts=back=>pts.forEach(q=>{if(q.back!==back)return;if(q.p.fall&&G.fall>0.97)return;svgEl('circle',{cx:q.sx.toFixed(1),cy:q.sy.toFixed(1),r:q.p.sz,class:'w1-dust'},svg);});
    drawPts(true);
    const star=G.fall;
    if(star>0)svgEl('circle',{cx:CX,cy:CY,r:(3+6*star+(c>2?3*(c-2):0)).toFixed(1),class:c>2.5?'w1-sun':'w1-proto'},svg);
    drawPts(false);
    if(c>2.2){const op=seg(c,2.2,3);[[0.3,0.6],[0.52,2.4],[0.74,4.1]].forEach(([r,a])=>{const x=CX+r*R0*Math.cos(a+G.spin*0.2),y=CY+r*R0*Math.sin(a+G.spin*0.2)*TILT;svgEl('circle',{cx:x.toFixed(1),cy:y.toFixed(1),r:4,class:'w1-planet',opacity:op.toFixed(2)},svg);});}
    if(c>0.3&&c<1.7){w1Defs(svg,'neb',{g:W1_COL.gold});[[0,-1],[1,0],[0,1],[-1,0]].forEach(([dx,dy])=>{const a=R0*0.95,b=R0*0.7;w1Arrow(svg,CX+dx*a,CY+dy*a*0.6,CX+dx*b,CY+dy*b*0.6,'w1-arr gold','neb-g');});svgText(svg,CX+R0+12,CY-40,'gravity pulls inward',{class:'w1-lab gold'});}
    if(c>1.4)svgText(svg,CX+R0*0.95,CY+R0*0.5,'spinning, flattened disk',{class:'w1-lab'});
  }
  stepAnimator(box,{svg:'[data-neb-svg]',readout:'[data-neb-readout]',play:'[data-neb-play]',next:'[data-neb-next]',prev:'[data-neb-prev]',n:4,tween:3,hold:1.2,draw,text:s=>TXT[s]});
})();

/* ------------------------------------------------------------------ Lesson 9: the abundance curve. */
(function setupAbundance(){
  const box=document.querySelector('[data-abn]');
  if(!box)return;
  const svg=box.querySelector('[data-abn-svg]'),readout=box.querySelector('[data-abn-readout]');
  // Table A13 of Lodders, Bergemann & Palme (2025): isotope atom abundances, N(Si) = 10⁶.
  const RAW='H1:2.29e+10;H2:4.51e+05;He3:3.73e+05;He4:2.25e+09;Li6:4.3;Li7:51.8;Be9:0.657;B10:3.6;B11:14.5;C12:8.99e+06;C13:9.4e+04;N14:2.44e+06;N15:5520;O16:1.61e+07;O17:5700;O18:3.04e+04;F19:1278;Ne20:3.69e+06;Ne21:8860;Ne22:2.64e+05;Na23:5.59e+04;Mg24:8.18e+05;Mg25:1.04e+05;Mg26:1.14e+05;Al27:8.11e+04;Si28:9.22e+05;Si29:4.68e+04;Si30:3.09e+04;P31:8390;S32:4.04e+05;S33:3180;S34:1.78e+04;S36:62;Cl35:4030;Cl37:1290;Ar36:7.51e+04;Ar38:1.36e+04;Ar40:21;K39:3410;K40:5;K41:246;Ca40:5.85e+04;Ca42:391;Ca43:82;Ca44:1260;Ca46:2;Ca48:113;Sc45:33.7;Ti46:200;Ti47:181;Ti48:1790;Ti49:131;Ti50:126;V50:0.7;V51:273.6;Cr50:575;Cr52:1.11e+04;Cr53:1260;Cr54:313;Mn55:9270;Fe54:5.11e+04;Fe56:8.02e+05;Fe57:1.85e+04;Fe58:2460;Co59:2290;Ni58:3.41e+04;Ni60:1.31e+04;Ni61:570;Ni62:1820;Ni64:463;Cu63:381;Cu65:170;Zn64:614;Zn66:346;Zn67:50;Zn68:230;Zn70:8;Ga69:21.6;Ga71:14.4;Ge70:24.9;Ge72:33.3;Ge73:9.4;Ge74:44.3;Ge76:9.4;As75:6.15;Se74:0.6;Se76:6.6;Se77:5.4;Se78:16.9;Se80:35.6;Se82:6.3;Br79:6.29;Br81:6.12;Kr78:0.21;Kr80:1.34;Kr82:6.7;Kr83:6.63;Kr84:32.6;Kr86:9.82;Rb85:5.02;Rb87:2.07;Sr84:0.13;Sr86:2.37;Sr87:1.66;Sr88:19.8;Y89:4.49;Zr90:5.41;Zr91:1.18;Zr92:1.8;Zr94:1.82;Zr96:0.29;Nb93:0.766;Mo92:0.38;Mo94:0.238;Mo95:0.412;Mo96:0.433;Mo97:0.249;Mo98:0.63;Mo100:0.253;Ru96:0.098;Ru98:0.033;Ru99:0.226;Ru100:0.223;Ru101:0.302;Ru102:0.558;Ru104:0.329;Rh103:0.341;Pd102:0.014;Pd104:0.154;Pd105:0.309;Pd106:0.379;Pd108:0.367;Pd110:0.162;Ag107:0.261;Ag109:0.242;Cd106:0.02;Cd108:0.014;Cd110:0.199;Cd111:0.204;Cd112:0.385;Cd113:0.195;Cd114:0.458;Cd116:0.12;In113:0.008;In115:0.171;Sn112:0.036;Sn114:0.024;Sn115:0.013;Sn116:0.537;Sn117:0.283;Sn118:0.894;Sn119:0.317;Sn120:1.203;Sn122:0.171;Sn124:0.214;Sb121:0.194;Sb123:0.145;Te120:0.005;Te122:0.124;Te123:0.043;Te124:0.229;Te125:0.339;Te126:0.899;Te128:1.504;Te130:1.604;I127:1.59;Xe124:0.007;Xe126:0.006;Xe128:0.124;Xe129:1.536;Xe130:0.244;Xe131:1.219;Xe132:1.476;Xe134:0.545;Xe136:0.443;Cs133:0.367;Ba130:0.004879;Ba132:0.004667;Ba134:0.1115;Ba135:0.304;Ba136:0.3621;Ba137:0.5179;Ba138:3.306;La138:0.0004294;La139:0.4684;Ce136:0.002208;Ce138:0.002967;Ce140:1.05;Ce142:0.132;Pr141:0.179;Nd142:0.237;Nd143:0.105;Nd144:0.208;Nd145:0.077;Nd146:0.15;Nd148:0.05;Nd150:0.049;Sm144:0.0084;Sm147:0;Sm148:0.0422;Sm149:0.0307;Sm150:0.0377;Sm152:0.0201;Sm154:0.0729;Eu151:0.0498;Eu153:0.0543;Gd152:0.00071;Gd154:0.00768;Gd155:0.05213;Gd156:0.07209;Gd157:0.05513;Gd158:0.08747;Gd160:0.07701;Tb159:0.0637;Dy156:0.0002;Dy158:0.0004;Dy160:0.0098;Dy161:0.0793;Dy162:0.1069;Dy163:0.1045;Dy164:0.1186;Ho165:0.0906;Er162:0.0004;Er164:0.004;Er166:0.088;Er167:0.06;Er168:0.071;Er170:0.039;Tm169:0.041;Yb168:0.0003;Yb170:0.008;Yb171:0.036;Yb172:0.056;Yb173:0.042;Yb174:0.083;Yb176:0.034;Lu175:0.0373;Lu176:0.0011;Hf174:0.0003;Hf176:0.008;Hf177:0.029;Hf178:0.043;Hf179:0.021;Hf180:0.055;Ta180:3e-06;Ta181:0.0217;W180:0.0002;W182:0.038;W183:0.021;W184:0.044;W186:0.041;Re185:0.0211;Re187:0.038;Os184:0.0001;Os186:0.011;Os187:0.009;Os188:0.09;Os189:0.11;Os190:0.179;Os192:0.278;Ir191:0.232;Ir193:0.391;Pt190:0.0002;Pt192:0.01;Pt194:0.4;Pt195:0.412;Pt196:0.308;Pt198:0.089;Au197:0.201;Hg196:0.001;Hg198:0.039;Hg199:0.065;Hg200:0.089;Hg201:0.051;Hg202:0.114;Hg204:0.026;Tl203:0.054;Tl205:0.128;Pb204:0.066;Pb206:0.612;Pb207:0.677;Pb208:1.938;Bi209:0.142;Th232:0.0431;U234:9.9e-07;U235:0.0058;U238:0.018';
  const byA={};
  RAW.split(';').forEach(t=>{const m=t.match(/^([A-Z][a-z]?)(\d+):(.+)$/);const A=+m[2],v=+m[3];(byA[A]=byA[A]||[]).push([m[1],v]);});
  const SUPN=n=>String(n).split('').map(c=>SUP[c]).join('');
  const AS=Object.keys(byA).map(Number).sort((a,b)=>a-b).map(A=>({A,v:byA[A].reduce((s,q)=>s+q[1],0),list:byA[A]})).filter(o=>o.v>0);
  const VIEW={all:[0,240,'The whole curve spans 16 orders of magnitude: hydrogen at 2 × 10¹⁰ down to uranium below 0.1 on the scale N(Si) = 10⁶. Note the steep fall to A ≈ 45, the iron peak and the slow decline beyond, with the even-A series (cyan) above the odd-A series (gold).'],
    hhe:[0,8,'¹H (2.3 × 10¹⁰) and ⁴He (2.3 × 10⁹) dominate: about 98 % of the mass of the solar system. Most of both was made in the Big Bang. Deuterium (²H) and ³He are much rarer, and there are no stable nuclei at A = 5 and 8.'],
    libeb:[4,13,'Li, Be and B (A = 6–11) lie about a billion times below their neighbours: they are destroyed by proton capture inside stars and made mainly by cosmic-ray spallation (lesson 10). Compare ⁹Be (0.66) with ¹²C (9 × 10⁶).'],
    cca:[10,50,'From carbon to calcium the abundance falls as the Coulomb barrier grows. The α-nuclei ¹²C, ¹⁶O, ²⁰Ne, ²⁴Mg, ²⁸Si, ³²S, ³⁶Ar and ⁴⁰Ca (A a multiple of 4) stand out above their neighbours, and the minimum is near A = 45 (Sc).'],
    fe:[44,72,'The iron peak: ⁵⁶Fe (8 × 10⁵, as abundant as silicon) and its neighbours, the most tightly bound nuclei. The peak marks the end of fusion in stars and of explosive burning in supernovae (made as ⁵⁶Ni, which decays to ⁵⁶Fe).'],
    heavy:[70,215,'Beyond iron the abundances are made by neutron capture. Each magic neutron number N = 50, 82, 126 gives a double peak: the s process (slow) peaks at A ≈ 88, 138, 208 and the r process (rapid) at A ≈ 80, 130, 195. No long-lived nuclei exist from A = 210 to 231.']};
  let view='all',ser='both',hover=null;
  function draw(){
    const [x0,x1]=VIEW[view];
    const sub=AS.filter(o=>o.A>=x0&&o.A<=x1),lgs=sub.map(o=>Math.log10(o.v));
    const y0=Math.floor(Math.min(...lgs))-1,y1=Math.ceil(Math.max(...lgs))+1;
    const yt=[];const st=y1-y0>12?2:1;for(let v=Math.ceil(y0/st)*st;v<=y1;v+=st)yt.push({v:Math.pow(10,v),label:powLabel(v)});
    const c=makeChart(svg,{x0,x1,y0,y1,ylog:true,height:320,xticks:linTicks(x0,x1,8,0),yticks:yt,xtitle:'mass number A',ytitle:'atoms per 10⁶ Si atoms'});
    const g=clipRect(svg,'abn-clip',c);
    if(view==='heavy'){[[80,88,'N = 50'],[130,138,'N = 82'],[195,208,'N = 126']].forEach(([r,s,n])=>{
      [[r,'r'],[s,'s']].forEach(([a,l])=>{svgEl('line',{x1:c.xs(a),x2:c.xs(a),y1:c.T,y2:c.T+c.ph,class:'w1-magic'},g);svgText(svg,c.xs(a),c.T+12,l,{'text-anchor':'middle',class:'w1-lab violet'});});
      svgText(svg,(c.xs(r)+c.xs(s))/2,c.T+26,n,{'text-anchor':'middle',class:'w1-lab violet'});});}
    const series=(par,cls)=>{const pts=sub.filter(o=>o.A%2===par);
      // connect neighbours only (gaps of more than 4 in A break the line)
      let d='',prev=null;pts.forEach(o=>{const x=c.xs(o.A).toFixed(1),y=c.ys(o.v).toFixed(1);d+=(prev&&o.A-prev<=4?'L':'M')+x+' '+y+' ';prev=o.A;});
      svgEl('path',{d,class:'w1-abn-line '+cls},g);
      pts.forEach(o=>svgEl('circle',{cx:c.xs(o.A).toFixed(1),cy:c.ys(o.v).toFixed(1),r:view==='all'||view==='heavy'?2:3,class:'w1-abn-pt '+cls},g));};
    if(ser!=='odd')series(0,'even');
    if(ser!=='even')series(1,'odd');
    svgText(svg,c.L+c.pw-4,c.T+14,ser==='odd'?'':'● even A',{'text-anchor':'end',class:'w1-lab cyan'});
    svgText(svg,c.L+c.pw-4,c.T+30,ser==='even'?'':'● odd A',{'text-anchor':'end',class:'w1-lab gold'});
    const h=hover&&hover.A>=x0&&hover.A<=x1?hover:null;
    if(h){svgEl('line',{x1:c.xs(h.A),x2:c.xs(h.A),y1:c.T,y2:c.T+c.ph,class:'marker-line'},svg);svgEl('circle',{cx:c.xs(h.A),cy:c.ys(h.v),r:6,class:'marker-dot'},svg);}
    box.querySelector('[data-abn-o-a]').textContent=h?String(h.A)+(h.A%2?' (odd)':' (even)'):'point at the chart';
    box.querySelector('[data-abn-o-n]').textContent=h?h.list.map(q=>SUPN(h.A)+q[0]+' '+fmt(q[1],3)).join(' + '):'—';
    readout.textContent=VIEW[view][2];
    svg._c=c;
  }
  function near(e){const c=svg._c;if(!c)return;const pt=w1Pt(svg,e);if(pt.x<c.L||pt.x>c.L+c.pw)return;
    const A=VIEW[view][0]+(pt.x-c.L)/c.pw*(VIEW[view][1]-VIEW[view][0]);
    const cand=AS.filter(o=>o.A>=VIEW[view][0]&&o.A<=VIEW[view][1]&&(ser==='both'||(o.A%2===(ser==='even'?0:1))));
    let best=null;cand.forEach(o=>{if(!best||Math.abs(o.A-A)<Math.abs(best.A-A))best=o;});
    if(best&&best!==hover){hover=best;draw();}}
  svg.addEventListener('mousemove',near);svg.addEventListener('click',near);
  presetGroup(box,'data-abn-pick',k=>{view=k;hover=null;draw();});
  presetGroup(box,'data-abn-ser',k=>{ser=k;hover=null;draw();});
  draw();
})();

/* ------------------------------------------------------------------ Lesson 10: spallation. */
(function setupSpallation(){
  const box=document.querySelector('[data-spl]');
  if(!box)return;
  const CX=300,CY=138;
  // ¹²C as 6 protons and 6 neutrons packed in a cluster.
  const HOME=[[0,0],[17,0],[-17,0],[8.5,14.7],[-8.5,14.7],[8.5,-14.7],[-8.5,-14.7],[25.5,14.7],[-25.5,-14.7],[0,29.4],[0,-29.4],[25.5,-14.7]];
  const KIND=['p','n','p','n','p','n','p','n','p','n','p','n'];
  // Emitted particles: [index in cluster or 'in', destination, stage emitted, order number, fast?]
  // Stage 2 (cascade): the incident proton and the struck neutron (index 1) leave forward, fast.
  // Stage 3 (evaporation): protons 6 and 8 boil off slowly in other directions.
  const OUT={in:[[610,80],2,1,true],1:[[612,200],2,2,true],6:[[160,40],3,3,false],8:[[150,232],3,4,false]};
  const LEDGER=['Before: p + ¹²C. Z = 1 + 6 = 7, A = 1 + 12 = 13.',
    'Impact: the proton enters and collides with nucleons inside.',
    'Cascade: fast p (1) and n (2) leave forward; residue ¹¹C* (Z = 6, A = 11). Total Z = 1 + 6 = 7, A = 1 + 1 + 11 = 13.',
    'Evaporation: slow p (3) and p (4) leave; residue ⁹Be (Z = 4, A = 9). Total Z = 1 + 2 + 4 = 7, A = 1 + 1 + 2 + 9 = 13.'];
  const TXT=['A cosmic-ray proton with an energy of hundreds of MeV approaches a ¹²C nucleus (6 protons, 6 neutrons) in interstellar gas.',
    'Step 1, impact: the fast proton enters the nucleus and starts colliding with individual nucleons, the intranuclear cascade.',
    'Step 2, cascade: the proton and a struck neutron leave quickly, mostly forward (solid arrows 1 and 2). They carry away much of the energy, but the remaining ¹¹C nucleus is left highly excited (glow).',
    'Step 3, evaporation: the hot ¹¹C* cools by "boiling off" slow particles in any direction (dashed arrows 3 and 4), here two protons. What remains is ⁹Be, one of the rare light nuclei. Z and A are conserved at every step.'];
  function pos(id,s){ // position at rest after stage s
    if(id==='in'){if(s===0)return [70,CY];if(s===1)return [CX-6,CY+2];return OUT.in[0];}
    const o=OUT[id],h=HOME[id];
    if(o&&s>=o[1])return o[0];
    const jit=(s===2&&!(o&&s>=o[1]))?1.12:1;
    return [CX+h[0]*jit,CY+h[1]*jit];
  }
  function draw(svg,s,k){
    const from=s>0&&k<1?s-1:s,kk=s>0&&k<1?ease(k):1;
    w1Defs(svg,'spl',{f:W1_COL.pink,s:W1_COL.cyan});
    const resid=s>=2,glow=(s===2?1:s===3?1-kk:0)*(s===2?kk:1);
    if(glow>0.02)svgEl('circle',{cx:CX,cy:CY,r:52,class:'nuc-glow',opacity:glow.toFixed(2)},svg);
    // trails/arrows for emitted particles
    Object.entries(OUT).forEach(([id,o])=>{
      if(s<o[1]||(s===o[1]&&kk<0.05))return;
      const a=pos(id,o[1]-1),b=pos(id,s),pp=s===o[1]?[lerp(a[0],b[0],kk),lerp(a[1],b[1],kk)]:b;
      w1Arrow(svg,a[0],a[1],pp[0],pp[1],o[3]?'w1-arr pink':'w1-arr cyan dash',o[3]?'spl-f':'spl-s');
      w1Badge(svg,(a[0]+pp[0])/2+10,(a[1]+pp[1])/2-10,o[2],o[3]?'pink':'cyan');
    });
    const ids=['in'].concat(HOME.map((_,i)=>i));
    ids.forEach(id=>{const a=pos(id,from),b=pos(id,s),x=lerp(a[0],b[0],kk),y=lerp(a[1],b[1],kk);
      const kind=id==='in'?'p':KIND[id];svgEl('circle',{cx:x.toFixed(1),cy:y.toFixed(1),r:8,class:'w1-nucleon '+kind},svg);
      svgText(svg,x,y+3.5,kind,{'text-anchor':'middle',class:'w1-ntext'});});
    const lab=s<2?'¹²C':s===2?'¹¹C*':(kk<0.5?'¹¹C*':'⁹Be');
    svgText(svg,CX,CY+64,lab,{'text-anchor':'middle',class:'w1-lab pale'});
    if(s===0)svgText(svg,70,CY-16,'cosmic-ray p',{'text-anchor':'middle',class:'w1-lab'});
    // legend and ledger
    svgEl('line',{x1:440,x2:470,y1:250,y2:250,class:'w1-arr pink'},svg);svgText(svg,476,254,'fast (cascade)',{class:'w1-lab'});
    svgEl('line',{x1:560,x2:590,y1:250,y2:250,class:'w1-arr cyan dash'},svg);svgText(svg,596,254,'slow',{class:'w1-lab'});
    svgText(svg,20,284,LEDGER[s],{class:'w1-ledger'});
  }
  stepAnimator(box,{svg:'[data-spl-svg]',readout:'[data-spl-readout]',play:'[data-spl-play]',next:'[data-spl-next]',prev:'[data-spl-prev]',n:4,tween:2.2,hold:1.4,draw,text:s=>TXT[s]});
})();

/* ------------------------------------------------------------------ Lesson 11: the cycle of matter. */
(function setupCycle(){
  const box=document.querySelector('[data-cyc]');
  if(!box)return;
  const svg=box.querySelector('[data-cyc-svg]'),play=box.querySelector('[data-cyc-play]'),reset=box.querySelector('[data-cyc-reset]'),readout=box.querySelector('[data-cyc-readout]');
  const CX=250,CY=148,R=104,GENS=5;
  const ST=[['Interstellar cloud','gas and dust'],['A star forms','collapse of a clump'],['Burning makes','new elements:','H → He → C, O, …'],['Matter returns','to space: winds,','planetary nebulae,','supernovae']];
  const ANG=[-Math.PI*0.75,-Math.PI*0.25,Math.PI*0.25,Math.PI*0.75];
  const TXT=['1 · A cloud of interstellar gas and dust; its metal content was set by all earlier generations.',
    '2 · A dense clump collapses and forms new stars (lesson 8). The stars inherit the cloud\'s composition.',
    '3 · Nuclear burning releases energy and changes the composition inside the stars: hydrogen to helium, then carbon, oxygen and heavier elements.',
    '4 · Stars eject part of their mass in winds, planetary nebulae and supernovae, returning processed, metal-richer matter to the interstellar medium.'];
  let u=0; // progress in stations (4 per generation)
  const Z=g=>1-Math.exp(-g/2.2); // illustrative metal content after g completed generations
  function draw(){
    clearSvg(svg);
    w1Defs(svg,'cyc',{g:W1_COL.grey});
    for(let i=0;i<4;i++){const a=ANG[i],b=ANG[(i+1)%4]+(i===3?2*Math.PI:0),m=(a+b)/2;
      const p=t=>[CX+R*Math.cos(t),CY+R*Math.sin(t)*0.82];
      const s=p(a+0.32),e=p(b-0.32),c=p(m);
      svgEl('path',{d:`M${s[0].toFixed(1)} ${s[1].toFixed(1)} Q${(2*c[0]-(s[0]+e[0])/2).toFixed(1)} ${(2*c[1]-(s[1]+e[1])/2).toFixed(1)} ${e[0].toFixed(1)} ${e[1].toFixed(1)}`,class:'w1-cyc-arc','marker-end':'url(#cyc-g)'},svg);}
    const st=Math.floor(u)%4,gen=Math.floor(u/4);
    ST.forEach((t,i)=>{const x=CX+R*Math.cos(ANG[i]),y=CY+R*Math.sin(ANG[i])*0.82;
      svgEl('circle',{cx:x,cy:y,r:24,class:'w1-station'+(i===st?' on':'')},svg);w1Badge(svg,x,y,i+1,i===st?'gold':'');
      const right=Math.cos(ANG[i])>0,tx=x+(right?32:-32);
      t.forEach((line,j)=>svgText(svg,tx,y-2+(j-(t.length-2)/2)*14,line,{class:'w1-lab'+(j===0&&i===st?' pale':''),'text-anchor':right?'start':'end'}));});
    // token
    const f=u%1,a=ANG[st]+(ANG[(st+1)%4]-ANG[st]+(st===3?2*Math.PI:0))*ease(f);
    const z=Z(gen+(st===3?ease(f):0));
    svgEl('circle',{cx:CX+R*Math.cos(a),cy:CY+R*Math.sin(a)*0.82,r:9,class:'w1-token',style:'fill:'+`hsl(${(48-40*z).toFixed(0)},85%,${(72-14*z).toFixed(0)}%)`},svg);
    // metal bar
    svgText(svg,560,22,'METALS IN THE GAS',{class:'w1-ttl','text-anchor':'middle'});
    svgEl('rect',{x:540,y:34,width:40,height:220,class:'w1-barbg'},svg);
    svgEl('rect',{x:540,y:(254-220*z).toFixed(1),width:40,height:(220*z).toFixed(1),class:'w1-barfill'},svg);
    svgText(svg,560,272,'generation '+(gen+1),{class:'w1-lab','text-anchor':'middle'});
    svgText(svg,CX,CY+4,'cycle of matter',{class:'w1-lab','text-anchor':'middle'});
    readout.textContent='Generation '+(gen+1)+'. '+TXT[st];
  }
  const loop=makeLoop(dt=>{u+=dt/2.4;if(u>=GENS*4-0.001){u=GENS*4-1;draw();return false;}draw();},run=>{play.textContent=run?'Pause':'Play';});
  play.addEventListener('click',()=>{if(loop.running()){loop.stop();return;}if(u>=GENS*4-1)u=0;if(reduceMotion){u=Math.min(GENS*4-1,Math.floor(u)+1);draw();return;}loop.start();});
  reset.addEventListener('click',()=>{loop.stop();u=0;draw();});
  draw();
})();

/* ------------------------------------------------------------------ Lesson 11: origins of the elements. */
(function setupOrigins(){
  const box=document.querySelector('[data-org]');
  if(!box)return;
  const svg=box.querySelector('[data-org-svg]'),readout=box.querySelector('[data-org-readout]');
  const SYM='H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu'.split(' ');
  function cell(Z){ // [column 0–17, row 0–8]
    if(Z===1)return [0,0];if(Z===2)return [17,0];
    if(Z<=10)return [Z<=4?Z-3:Z+7,1];if(Z<=18)return [Z<=12?Z-11:Z-1,2];
    if(Z<=36)return [Z-19,3];if(Z<=54)return [Z-37,4];
    if(Z>=57&&Z<=71)return [Z-57+2,7.3];if(Z>=89)return [Z-89+2,8.3];
    if(Z<=56)return [Z-55,5];if(Z<=86)return [Z-72+3,5];return [Z-87,6];
  }
  const O={bb:['Big Bang fusion',[1,2,3],'In the first minutes after the Big Bang: hydrogen, most of the helium and a little lithium (lesson 11).'],
    cr:['Cosmic-ray fission',[3,4,5],'Spallation of C, N and O by cosmic rays makes most Be and B and part of Li (lesson 10).'],
    low:['Dying low-mass stars',[3,6,7,38,39,40,56,57,58,82],'Red giants and AGB stars return C and N and, through the slow neutron-capture (s) process, elements such as Sr, Y, Zr, Ba, La, Ce and Pb (Week 6). Merrill\'s technetium was made this way.'],
    mas:['Exploding massive stars',[8,10,11,12,13,14,15,16,17,18,19,20],'Massive stars make O, Ne, Mg, Si, S, Ar, Ca and their neighbours in their burning stages and expel them in core-collapse supernovae (Weeks 2 and 6).'],
    wd:['Exploding white dwarfs',[24,25,26,27,28],'Type Ia supernovae, thermonuclear explosions of white dwarfs, make much of the iron-group elements Cr, Mn, Fe, Co and Ni.'],
    ns:['Merging neutron stars',[52,53,54,63,76,77,78,79,90,92,94],'Neutron-star mergers host the rapid neutron-capture (r) process: Te, I, Xe, Eu, Os, Ir, Pt, Au and, alone among the sources, Th and U.'],
    none:['Nothing left from stars',[43,61,84,85,86,87,88,89,91,93],'These elements have no long-lived isotope: whatever stars made has decayed (Tc, Pm, Po to Ac, Pa, Np). Technetium is seen only in stars that are making it now (lesson 12).']};
  let pick='bb';
  function draw(){
    clearSvg(svg);
    const W=35.5,H=32,X0=10,Y0=8,on=new Set(O[pick][1]);
    for(let Z=1;Z<=94;Z++){const [c,r]=cell(Z),x=X0+c*W,y=Y0+r*H;
      const g=svgEl('g',{class:'w1-el'+(on.has(Z)?' on '+pick:'')},svg);
      svgEl('rect',{x:x.toFixed(1),y:y.toFixed(1),width:W-3,height:H-3,rx:3},g);
      svgText(g,x+4,y+10,String(Z),{class:'w1-elz'});
      svgText(g,x+(W-3)/2,y+24,SYM[Z-1],{'text-anchor':'middle',class:'w1-els'});}
    svgText(svg,X0+2,Y0+7.3*H+19,'lanthanides',{class:'w1-lab'});svgText(svg,X0+2,Y0+8.3*H+19,'actinides',{class:'w1-lab'});
    readout.textContent=O[pick][0]+': '+O[pick][2];
  }
  presetGroup(box,'data-org-pick',k=>{pick=k;draw();});
  draw();
})();

/* ------------------------------------------------------------------ Lesson 12: technetium in a stellar spectrum. */
(function setupTcSpectrum(){
  const box=document.querySelector('[data-tcs]');
  if(!box)return;
  const L=[[421.55,'Sr',0.75],[422.67,'Ca',0.9],[423.82,'Tc',0.55],[425.08,'Fe',0.6],[425.44,'Cr',0.7],[426.23,'Tc',0.5],[429.71,'Tc',0.45]];
  const X=w=>60+(w-420.8)/(430.5-420.8)*560;
  const TXT=['Step 1: light from the star\'s hot interior passes through its cooler outer atmosphere. Atoms there, including technetium, absorb light at their own characteristic wavelengths.',
    'Step 2: a grating (or prism) spreads the light into a spectrum. The absorbed wavelengths appear as dark lines on the bright continuum.',
    'Step 3: each dark line is matched against laboratory spectra. Three lines match neutral technetium (Tc I, 423.8, 426.2 and 429.7 nm); the others are Sr, Ca, Fe and Cr. Technetium is in the star.'];
  function draw(svg,s,k){
    const kk=k<1?ease(k):1;
    w1Defs(svg,'tcs',{g:W1_COL.gold});
    ['1 · Starlight','2 · Spectrum','3 · Compare with the lab'].forEach((t,i)=>{w1Badge(svg,30+i*215,16,i+1,i<=s?'gold':'');svgText(svg,44+i*215,20,t.slice(4),{class:'w1-lab'+(i===s?' pale':'')});});
    // Star and atmosphere
    svgEl('circle',{cx:70,cy:80,r:30,class:'w1-sun'},svg);svgEl('circle',{cx:70,cy:80,r:40,class:'w1-atm'},svg);
    svgText(svg,12,136,'R Gem: cool outer atmosphere',{class:'w1-lab'});
    const rx=s===0?lerp(115,270,kk):270;
    w1Arrow(svg,112,80,rx,80,'w1-arr gold','tcs-g');
    svgEl('rect',{x:272,y:60,width:8,height:40,class:'w1-grating'},svg);svgText(svg,276,54,'grating',{class:'w1-lab','text-anchor':'middle'});
    if(s>=1){const op=s===1?kk:1;['#b59cff','#79d9e8','#8de2c0','#f2c77b','#e58a78'].forEach((c,i)=>svgEl('line',{x1:282,y1:80,x2:560,y2:52+i*14,stroke:c,'stroke-width':1.6,opacity:op.toFixed(2)},svg));}
    // Spectrum strip
    if(s>=1){const reveal=s===1?kk:1,xr=60+560*reveal;
      svgEl('rect',{x:60,y:150,width:(xr-60).toFixed(1),height:34,class:'w1-cont'},svg);
      L.forEach(l=>{const x=X(l[0]);if(x<=xr)svgEl('rect',{x:(x-2).toFixed(1),y:150,width:4,height:34,class:'w1-absline',opacity:l[2]},svg);});
      for(let w=421;w<=430;w++){svgText(svg,X(w),198,String(w),{'text-anchor':'middle',class:'w1-tick'});}
      svgText(svg,640,198,'nm',{'text-anchor':'end',class:'w1-tick'});
      svgText(svg,56,172,'star',{class:'w1-lab','text-anchor':'end'});}
    // Laboratory comparison
    if(s>=2){const op=kk;
      svgEl('rect',{x:60,y:216,width:560,height:22,class:'w1-labstrip',opacity:op.toFixed(2)},svg);
      svgEl('rect',{x:60,y:246,width:560,height:22,class:'w1-labstrip',opacity:op.toFixed(2)},svg);
      svgText(svg,56,231,'lab Tc',{class:'w1-lab pink','text-anchor':'end',opacity:op.toFixed(2)});
      svgText(svg,56,261,'lab others',{class:'w1-lab','text-anchor':'end',opacity:op.toFixed(2)});
      L.forEach(l=>{const x=X(l[0]),tc=l[1]==='Tc',y=tc?216:246;
        svgEl('rect',{x:(x-1.5).toFixed(1),y,width:3,height:22,class:tc?'w1-tcline':'w1-oline',opacity:op.toFixed(2)},svg);
        svgEl('line',{x1:x,x2:x,y1:186,y2:y,class:tc?'w1-match tc':'w1-match',opacity:(op*0.9).toFixed(2)},svg);
        if(tc)svgText(svg,x+5,y+15,'Tc',{class:'w1-lab pink',opacity:op.toFixed(2)});
        else svgText(svg,x+(l[1]==='Fe'?-4:l[1]==='Cr'?4:0),y+36,l[1],{'text-anchor':l[1]==='Fe'?'end':l[1]==='Cr'?'start':'middle',class:'w1-lab',opacity:op.toFixed(2)});});}
  }
  stepAnimator(box,{svg:'[data-tcs-svg]',readout:'[data-tcs-readout]',play:'[data-tcs-play]',next:'[data-tcs-next]',prev:'[data-tcs-prev]',n:3,tween:2.2,hold:1.4,draw,text:s=>TXT[s]});
})();

/* ------------------------------------------------------------------ Lesson 12: the radioactive clock. */
(function setupClock(){
  const box=document.querySelector('[data-clk]');
  if(!box)return;
  const svg=box.querySelector('[data-clk-svg]'),tIn=box.querySelector('[data-clk-t]'),readout=box.querySelector('[data-clk-readout]');
  const YR=365.25*24;   // hours per year
  const ISO={tc99:['⁹⁹Tc',2.111e5],tc97:['⁹⁷Tc',4.21e6],tc99m:['⁹⁹ᵐTc',6.0067/YR],mo99:['⁹⁹Mo',65.94/YR],al26:['²⁶Al',7.17e5]};
  const MARK=[[Math.log10(1/365.25),'1 day'],[0,'1 year'],[Math.log10(4.567e9),'age of the Sun'],[Math.log10(1.38e10),'age of the universe']];
  let iso=ISO.tc99;
  function tStr(y){const h=y*YR;return h<48?fmt(h,3)+' hours':y<1?fmt(h/24,3)+' days':fmt(y,3)+' years';}
  function draw(){
    const lt=+tIn.value,t=Math.pow(10,lt),T=iso[1],h=t/T,lf=-h*Math.log10(2);
    const c=makeChart(svg,{x0:-4,x1:10.3,y0:-12,y1:0.5,height:250,xticks:[-4,-2,0,2,4,6,8,10].map(v=>({v,label:powLabel(v)})),yticks:[0,-3,-6,-9,-12].map(v=>({v,label:v===0?'1':powLabel(v)})),xtitle:'elapsed time (years)',ytitle:'fraction left N/N₀'});
    MARK.forEach(([x,l],i)=>{svgEl('line',{x1:c.xs(x),x2:c.xs(x),y1:c.T,y2:c.T+c.ph,class:'grid w1-mk'},svg);svgText(svg,c.xs(x)+(i>=2?-3:3),c.T+12+(i%2)*13,l,{class:'w1-lab','text-anchor':i>=2?'end':'start'});});
    const P=[];for(let x=-4;x<=10.3;x+=0.02){const y=-Math.pow(10,x)/T*Math.log10(2);P.push([x,Math.max(-12.5,y)]);if(y<-12.5)break;}
    const g=clipRect(svg,'clk-clip',c);
    svgEl('path',{d:pathFrom(P,c.xs,c.ys),class:'curve ni'},g);
    svgEl('line',{x1:c.xs(Math.log10(T)),x2:c.xs(Math.log10(T)),y1:c.ys(0.5),y2:c.ys(-12),class:'marker-line'},svg);
    svgText(svg,c.xs(Math.log10(T))+4,c.ys(-11.2),'T½',{class:'w1-lab gold'});
    const yy=Math.max(-12,lf);
    svgEl('circle',{cx:c.xs(lt),cy:c.ys(yy),r:6,class:'marker-dot'},svg);
    if(lf<-12)svgText(svg,c.xs(lt)+8,c.ys(-12)-8,'off scale ↓',{class:'w1-lab pale'});
    box.querySelector('[data-clk-t-out]').textContent=tStr(t);
    box.querySelector('[data-clk-o-h]').textContent=fmt(h,3);
    box.querySelector('[data-clk-o-f]').textContent=lf>-1e-3?(Math.pow(10,lf)*100).toFixed(3)+' %':fmtLog(lf,2);
    readout.textContent='After '+tStr(t)+', '+iso[0]+' (T½ = '+tStr(T)+') has gone through '+fmt(h,3)+' half-lives; the fraction left is '+(lf>-1e-3?(Math.pow(10,lf)*100).toFixed(3)+' %':fmtLog(lf,2))+'. '+(lf<-80?'There are only about 10⁸⁰ atoms in the observable universe, so not a single atom would survive.':lf<-3?'Practically all of it has decayed.':'');
  }
  presetGroup(box,'data-clk-pick',k=>{iso=ISO[k];draw();});
  tIn.addEventListener('input',draw);
  draw();
})();

/* ------------------------------------------------------------------ Lesson 12: the ⁹⁹Mo → ⁹⁹ᵐTc generator. */
(function setupGenerator(){
  const box=document.querySelector('[data-gen]');
  if(!box)return;
  const svg=box.querySelector('[data-gen-svg]'),play=box.querySelector('[data-gen-play]'),milk=box.querySelector('[data-gen-milk]'),reset=box.querySelector('[data-gen-reset]'),readout=box.querySelector('[data-gen-readout]');
  const l1=Math.LN2/65.94,l2=Math.LN2/6.0067,b=0.876,TEND=240; // per hour; 10 days
  let tnow=0,milks=[];
  const Amo=t=>Math.exp(-l1*t);
  function Atc(t){const tm=milks.filter(m=>m<=t).pop();const t0=tm==null?0:tm;return b*Amo(t0)*l2/(l2-l1)*(Math.exp(-l1*(t-t0))-Math.exp(-l2*(t-t0)));}
  function draw(){
    const c=makeChart(svg,{x0:0,x1:10,y0:0,y1:1.05,height:260,xticks:linTicks(0,10,10,0),yticks:[0,0.25,0.5,0.75,1].map(v=>({v,label:String(v)})),xtitle:'time (days)',ytitle:'activity / initial ⁹⁹Mo activity'});
    const P1=[],P2=[];
    for(let t=0;t<=tnow+1e-9;t+=0.5){P1.push([t/24,Amo(t)]);}
    for(let t=0;t<=tnow+1e-9;t+=0.25){if(milks.some(m=>m>t-0.25&&m<=t))P2.push([t/24,null]);P2.push([t/24,Atc(t)]);}
    if(tnow>0){P1.push([tnow/24,Amo(tnow)]);P2.push([tnow/24,Atc(tnow)]);}
    milks.forEach((m,i)=>{svgEl('line',{x1:c.xs(m/24),x2:c.xs(m/24),y1:c.T,y2:c.T+c.ph,class:'marker-line'},svg);svgText(svg,c.xs(m/24)+3,c.T+12,'milk '+(i+1),{class:'w1-lab'});});
    if(P1.length>1)svgEl('path',{d:pathFrom(P1,c.xs,c.ys),class:'curve co'},svg);
    let d='',pen=false;P2.forEach(p=>{if(p[1]==null){pen=false;return;}d+=(pen?'L':'M')+c.xs(p[0]).toFixed(1)+' '+c.ys(p[1]).toFixed(1)+' ';pen=true;});
    if(d)svgEl('path',{d,class:'curve ni'},svg);
    svgText(svg,c.L+c.pw-4,c.T+14,'⁹⁹Mo (parent)',{'text-anchor':'end',class:'w1-lab cyan'});
    svgText(svg,c.L+c.pw-4,c.T+30,'⁹⁹ᵐTc (daughter)',{'text-anchor':'end',class:'w1-lab gold'});
    const am=Amo(tnow),at=Atc(tnow);
    box.querySelector('[data-gen-o-t]').textContent=(tnow/24).toFixed(2)+' days';
    box.querySelector('[data-gen-o-mo]').textContent=(am*100).toFixed(1)+' %';
    box.querySelector('[data-gen-o-tc]').textContent=(at*100).toFixed(1)+' %';
    readout.textContent=tnow===0?'At the start the generator holds fresh ⁹⁹Mo and no ⁹⁹ᵐTc. Press Play.'
      :'After '+(tnow/24).toFixed(2)+' days the ⁹⁹Mo activity is '+(am*100).toFixed(1)+' % of the start and the ⁹⁹ᵐTc activity '+(at*100).toFixed(1)+' %. '+(at/am>0.9?'The daughter has reached transient equilibrium: it decays as fast as it is produced, at about 96 % of the parent\'s activity, and both fall with the parent\'s 2.75-day half-life.':'The ⁹⁹ᵐTc is still growing back; it takes about a day (four of its half-lives) to approach equilibrium.');
  }
  const loop=makeLoop(dt=>{tnow=Math.min(TEND,tnow+dt*20);draw();if(tnow>=TEND)return false;},run=>{play.textContent=run?'Pause':'Play';});
  play.addEventListener('click',()=>{if(loop.running()){loop.stop();return;}if(tnow>=TEND){tnow=0;milks=[];}if(reduceMotion){tnow=Math.min(TEND,tnow+24);draw();return;}loop.start();});
  milk.addEventListener('click',()=>{if(tnow>0&&!milks.includes(tnow)){milks.push(tnow);draw();}});
  reset.addEventListener('click',()=>{loop.stop();tnow=0;milks=[];draw();});
  draw();
})();

/* ------------------------------------------------------------------ Lesson 13: the ²⁶Al decay scheme. */
(function setupAl26(){
  const box=document.querySelector('[data-al]');
  if(!box)return;
  const svg=box.querySelector('[data-al-svg]'),play=box.querySelector('[data-al-play]'),readout=box.querySelector('[data-al-readout]');
  // Level positions (schematic, not to scale): ²⁶Al on the left, ²⁶Mg on the right.
  const AL={0:170,228:128,417:92,1058:44},MG={0:286,1809:212},AX=[70,250],MX=[400,600];
  // Each step: [kind, from, to, label, badge position, label position, label anchor].
  const R={gs:{steps:[['beta',[230,AL[0]],[500,MG[1809]],'β⁺ / EC, T½ = 7.17 × 10⁵ y',[300,160],[314,164,'start']],
                      ['gam',[500,MG[1809]],[500,MG[0]],'γ 1809 keV',[486,249],[512,253,'start']]],
      text:['Step 1: the ²⁶Al ground state (5⁺) decays by β⁺ emission or electron capture, with a half-life of 7.17 × 10⁵ years, to the 1809 keV (2⁺) state of ²⁶Mg.','Step 2: within a picosecond the ²⁶Mg nucleus drops to its ground state, emitting the 1809 keV γ ray that COMPTEL maps across the Galaxy.']},
    iso:{steps:[['blocked',[110,AL[228]],[110,AL[0]],'γ 0⁺ → 5⁺ (228 keV): effectively forbidden',[88,149],[70,198,'start']],
                ['beta',[230,AL[228]],[440,MG[0]],'β⁺, T½ = 6.35 s',[300,166],[314,166,'start']]],
      text:['Step 1: a γ ray from the 228 keV isomer (0⁺) to the ground state (5⁺) would have to carry 5 units of angular momentum: it effectively never happens (crossed out).','Step 2: instead the isomer decays by β⁺, in 6.35 s, directly to the ²⁶Mg ground state (0⁺ → 0⁺). No 1809 keV γ ray is emitted on this route.']},
    cas:{steps:[['gam',[150,AL[1058]],[150,AL[228]],'γ 830 keV',[136,86],[160,90,'start']],
                ['gam',[200,AL[417]],[200,AL[0]],'γ 417 keV',[186,148],[210,152,'start']]],
      text:['Step 1: the 1058 keV (1⁺) state of ²⁶Al decays by an 830 keV γ ray to the 228 keV isomer (thick arrow on the slide).','Step 2: the 417 keV (3⁺) state decays by a 417 keV γ ray to the ground state (thick arrow). In hot stellar plasma these states are populated by photons and connect the isomer with the ground state.']}};
  let route='gs',t=-1;    // t: progress through the steps, 0…n; −1 = all shown
  function arrowFor(st,frac,num){
    const [kind,a,b,lab,bp,lp]=st,x=lerp(a[0],b[0],frac),y=lerp(a[1],b[1],frac);
    const col=kind==='beta'?'pink':kind==='gam'?'gold':'grey';
    w1Arrow(svg,a[0],a[1],x,y,'w1-arr '+col+(kind==='blocked'?' dash':''),kind==='beta'?'al-p':kind==='gam'?'al-g':'al-x');
    if(kind==='blocked'&&frac>0.6){const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;svgEl('path',{d:`M${mx-7} ${my-7} L${mx+7} ${my+7} M${mx+7} ${my-7} L${mx-7} ${my+7}`,class:'w1-cross'},svg);}
    if(frac>0.3){w1Badge(svg,bp[0],bp[1],num,kind==='blocked'?'':col);svgText(svg,lp[0],lp[1],lab,{class:'w1-lab'+(kind==='blocked'?'':' '+col),'text-anchor':lp[2]});}
    if(frac<1&&kind!=='blocked')svgEl('circle',{cx:x.toFixed(1),cy:y.toFixed(1),r:5,class:'w1-dot',opacity:Math.min(1,frac*6).toFixed(2)},svg);
  }
  function draw(){
    clearSvg(svg);
    w1Defs(svg,'al',{p:W1_COL.pink,g:W1_COL.gold,x:W1_COL.grey});
    svgText(svg,AX[0],22,'²⁶Al (Z = 13), keV',{class:'w1-ttl'});svgText(svg,MX[0],22,'²⁶Mg (Z = 12), keV',{class:'w1-ttl'});
    [[0,'0','5⁺'],[228,'228','0⁺ isomer'],[417,'417','3⁺'],[1058,'1058','1⁺']].forEach(([e,l,j])=>{svgEl('line',{x1:AX[0],x2:AX[1],y1:AL[e],y2:AL[e],class:'lv-line'+(e===0||e===228?' on':'')},svg);svgText(svg,AX[0]-6,AL[e]+4,l,{'text-anchor':'end',class:'lv-e'});svgText(svg,AX[1]+6,AL[e]+4,j,{class:'lv-l'});});
    [[0,'0','0⁺'],[1809,'1809','2⁺']].forEach(([e,l,j])=>{svgEl('line',{x1:MX[0],x2:MX[1],y1:MG[e],y2:MG[e],class:'lv-line'},svg);svgText(svg,MX[0]-6,MG[e]+4,l,{'text-anchor':'end',class:'lv-e'});svgText(svg,MX[1]+6,MG[e]+4,j,{class:'lv-l'});});
    svgText(svg,20,312,'Not to scale: the ²⁶Al ground state lies 4004 keV above the ²⁶Mg ground state (Q_EC).',{class:'w1-lab'});
    [['w1-arr pink','β⁺ / EC decay'],['w1-arr gold','γ transition'],['w1-arr grey dash','forbidden']].forEach(([c,l],i)=>{svgEl('line',{x1:440,x2:470,y1:44+i*18,y2:44+i*18,class:c},svg);svgText(svg,476,48+i*18,l,{class:'w1-lab'});});
    const r=R[route],n=r.steps.length;
    r.steps.forEach((st,i)=>{const f=t<0?1:Math.max(0,Math.min(1,t-i));if(f>0)arrowFor(st,f<1?ease(f):1,i+1);});
    const cur=t<0?n-1:Math.min(n-1,Math.floor(t));
    readout.textContent=t<0?r.text.join(' '):r.text[cur];
  }
  const loop=makeLoop(dt=>{t+=dt/1.8;if(t>=R[route].steps.length){t=-1;draw();return false;}draw();},run=>{play.textContent=run?'Playing…':'Play';});
  play.addEventListener('click',()=>{if(loop.running())return;if(reduceMotion){t=-1;draw();return;}t=0;loop.start();});
  presetGroup(box,'data-al-pick',k=>{route=k;loop.stop();t=-1;draw();});
  draw();
})();

/* ------------------------------------------------------------------ Lesson 13: steady-state ²⁶Al in the Galaxy. */
(function setupGalaxyAl(){
  const box=document.querySelector('[data-gal]');
  if(!box)return;
  const svg=box.querySelector('[data-gal-svg]'),pIn=box.querySelector('[data-gal-p]'),play=box.querySelector('[data-gal-play]'),readout=box.querySelector('[data-gal-readout]');
  const TAU=7.17e5/Math.LN2/1e6,MSUN=1.98892e30,U=1.66054e-27,SPY=3.15576e7,TEND=6; // τ in Myr
  let tnow=-1;
  function draw(){
    const P=+pIn.value,Mss=P*TAU,ymax=6,tmax=tnow<0?TEND:tnow; // fixed axis: P ≤ 5 gives M ≤ 5.2 M☉
    const c=makeChart(svg,{x0:0,x1:TEND,y0:0,y1:ymax,height:250,xticks:linTicks(0,TEND,6,0),yticks:linTicks(0,ymax,5,0),xtitle:'time since production started (million years)',ytitle:'²⁶Al mass (M☉)'});
    const pts=[];for(let t=0;t<=tmax+1e-9;t+=TEND/240)pts.push([t,Mss*(1-Math.exp(-t/TAU))]);
    svgEl('line',{x1:c.L,x2:c.L+c.pw,y1:c.ys(Mss),y2:c.ys(Mss),class:'marker-line'},svg);
    svgText(svg,c.L+6,c.ys(Mss)-6,'steady state M = Pτ = '+Mss.toFixed(2)+' M☉',{class:'w1-lab pale'});
    svgEl('rect',{x:c.L,y:c.ys(3.6),width:c.pw,height:c.ys(2.0)-c.ys(3.6),class:'w1-obs'},svg);
    svgText(svg,c.L+c.pw-6,c.ys(3.6)+14,'measured 2.8 ± 0.8 M☉',{class:'w1-lab mint','text-anchor':'end'});
    svgEl('path',{d:pathFrom(pts,c.xs,c.ys),class:'curve ni'},svg);
    if(tnow>=0)svgEl('circle',{cx:c.xs(tmax),cy:c.ys(pts[pts.length-1][1]),r:5,class:'marker-dot'},svg);
    const rate=Mss*MSUN/(26*U)/(TAU*1e6*SPY);
    box.querySelector('[data-gal-p-out]').textContent=P.toFixed(1)+' M☉ per Myr';
    box.querySelector('[data-gal-o-m]').textContent=Mss.toFixed(2)+' M☉';
    box.querySelector('[data-gal-o-r]').textContent=fmt(rate,2);
    box.querySelector('[data-gal-o-g]').textContent=fmt(rate*0.997,2);
    readout.textContent=tnow>=0&&tnow<TEND?'Production has run for '+tmax.toFixed(2)+' Myr: the mass has reached '+(100*(1-Math.exp(-tmax/TAU))).toFixed(0)+' % of the steady state. It grows as Pτ(1 − e^(−t/τ)).'
      :'With P = '+P.toFixed(1)+' M☉ per million years, the Galaxy holds '+Mss.toFixed(2)+' M☉ of ²⁶Al in steady state (reached after a few τ, i.e. a few million years). Its decays give about '+fmt(rate*0.997,2)+' photons of 1809 keV per second. Since this is set by production in the last few Myr, the map shows where nucleosynthesis is happening now.';
  }
  const loop=makeLoop(dt=>{tnow+=dt*TEND/8;if(tnow>=TEND){tnow=-1;draw();return false;}draw();},run=>{play.textContent=run?'Playing…':'Play';});
  play.addEventListener('click',()=>{if(loop.running())return;if(reduceMotion){tnow=-1;draw();return;}tnow=0;loop.start();});
  pIn.addEventListener('input',()=>{loop.stop();tnow=-1;draw();});
  draw();
})();
