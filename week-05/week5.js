/* Week 5 page script. No external libraries. Each widget is set up only if its markup is present. */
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


/* ------------------------------------------------------------------ Week 5 helpers. */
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
/* ------------------------------------------------------------------ Lesson 1: thermalisation by elastic collisions. */
(function setupThermal(){
  const box=document.querySelector('[data-thermal]');
  if(!box)return;
  const svg=box.querySelector('[data-th-svg]'),chart=box.querySelector('[data-th-chart]'),play=box.querySelector('[data-th-play]');
  const media={
    star:{label:'star',targets:[[1,0.92],[4,0.08]],stop:2.6e4,stopLabel:'kT ≈ 26 keV (T₉ = 0.3)'},
    water:{label:'water',targets:[[1,1]],stop:0.025,stopLabel:'0.025 eV (room temperature)'},
    graphite:{label:'graphite',targets:[[12,1]],stop:0.025,stopLabel:'0.025 eV (room temperature)'}};
  const xi=A=>A===1?1:1+((A-1)*(A-1)/(2*A))*Math.log((A-1)/(A+1));
  const E0=1e6;
  let m=media.star,rand,E,n,hist,pos,target,nuclei,prog;
  function reset(){
    rand=rng(7);E=E0;n=0;hist=[E0];prog=0;
    nuclei=[];for(let i=0;i<46;i++)nuclei.push([30+rand()*600,20+rand()*200,m.targets.length>1&&rand()<m.targets[1][1]?4:m.targets[0][0]]);
    pos=[20,120];target=pick();draw();
  }
  function pick(){let best=null,d=1e9;for(const q of nuclei){const dd=Math.hypot(q[0]-pos[0],q[1]-pos[1]);if(dd>40&&dd<d&&rand()<0.6){d=dd;best=q;}}return best||nuclei[Math.floor(rand()*nuclei.length)];}
  function collide(){
    let A=m.targets[0][0];if(m.targets.length>1){A=rand()<m.targets[0][1]?1:4;}
    const a=Math.pow((A-1)/(A+1),2);E=E*(a+(1-a)*rand());n++;hist.push(E);
  }
  function draw(){
    clearSvg(svg);
    nuclei.forEach(q=>svgEl('circle',{cx:q[0],cy:q[1],r:q[2]>1?7:4.5,class:'th-nuc'},svg));
    const x=lerp(pos[0],target[0],prog),y=lerp(pos[1],target[1],prog);
    svgEl('line',{x1:pos[0],y1:pos[1],x2:x,y2:y,class:'th-trail'},svg);
    svgEl('circle',{cx:x,cy:y,r:7,class:'th-n'+(E<=m.stop?' cold':'')},svg);
    // Energy chart.
    const nmax=Math.max(8,Math.ceil(Math.log(E0/m.stop)/avgXi()*1.6),hist.length+2);
    const c=makeChart(chart,{x0:0,x1:nmax,y0:Math.log10(m.stop)-0.5,y1:Math.log10(E0)+0.3,height:200,
      xticks:linTicks(0,nmax,6,0),yticks:linTicks(Math.floor(Math.log10(m.stop)),6,4,0).filter(t=>Number.isInteger(t.v)&&t.v>=Math.log10(m.stop)-0.5).map(t=>({v:t.v,label:fmtE(Math.pow(10,t.v))})),xtitle:'collision number',ytitle:'energy'});
    svgEl('line',{x1:c.L,x2:c.L+c.pw,y1:c.ys(Math.log10(m.stop)),y2:c.ys(Math.log10(m.stop)),class:'marker-line'},chart);
    svgText(chart,c.L+c.pw-4,c.ys(Math.log10(m.stop))-6,m.stopLabel,{'text-anchor':'end'});
    svgEl('path',{d:pathFrom(hist.map((e,i)=>[i,Math.log10(Math.max(e,m.stop/3))]),c.xs,c.ys),class:'curve ni'},chart);
    if(hist.length<=40)hist.forEach((e,i)=>svgEl('circle',{cx:c.xs(i),cy:c.ys(Math.log10(Math.max(e,m.stop/3))),r:2.5,class:'marker-dot'},chart));
    box.querySelector('[data-th-n]').textContent=n;
    box.querySelector('[data-th-e]').textContent=fmtE(E)+(E<=m.stop?' (thermal)':'');
    box.querySelector('[data-th-avg]').textContent='≈ '+fmt(Math.log(E0/m.stop)/avgXi(),3);
  }
  function avgXi(){return m.targets.reduce((s,[A,w])=>s+w*xi(A),0);}
  const loop=makeLoop(dt=>{
    if(E<=m.stop)return false;
    const speed=Math.max(3,Math.log(E0/m.stop)/avgXi()/8);
    prog+=dt*speed;
    if(prog>=1){prog=0;pos=[target[0],target[1]];collide();target=pick();}
    draw();
  },run=>{play.textContent=run?'Pause':'Play';});
  play.addEventListener('click',()=>{if(loop.running()){loop.stop();return;}if(E<=m.stop)reset();
    if(reduceMotion){while(E>m.stop)collide();draw();return;}loop.start();});
  box.querySelector('[data-th-reset]').addEventListener('click',()=>{loop.stop();reset();});
  presetGroup(box,'data-th-medium',k=>{loop.stop();m=media[k];reset();});
  reset();
})();

/* ------------------------------------------------------------------ Lesson 2: partial waves and the effective energy window. */
(function setupPartialWaves(){
  const box=document.querySelector('[data-pw]');
  if(!box)return;
  const s1=box.querySelector('[data-pw-xs]'),s2=box.querySelector('[data-pw-win]'),kIn=box.querySelector('[data-pw-kt]');
  const cls=['ni','co','sum'];
  function draw(){
    const kt=Number(kIn.value);
    let c=makeChart(s1,{x0:0,x1:3,y0:-3,y1:3,xlog:true,ylog:true,height:230,
      xticks:[1,10,100,1000].map(v=>({v,label:String(v)})),yticks:[-3,-2,-1,0,1,2,3].map(e=>({v:Math.pow(10,e),label:powLabel(e)})),
      xtitle:'Neutron energy E (keV)',ytitle:'σ relative to 30 keV'});
    let g=clipRect(s1,'pw1-clip',c);
    [0,1,2].forEach(l=>{const pts=[];for(let i=0;i<=60;i++){const E=Math.pow(10,3*i/60);pts.push([E,Math.pow(E/30,l-0.5)]);}svgEl('path',{d:pathFrom(pts,c.xs,c.ys),class:'curve '+cls[l]},g);});
    svgEl('line',{x1:c.xs(30),x2:c.xs(30),y1:c.T,y2:c.T+c.ph,class:'marker-line'},s1);svgText(s1,c.xs(30)+4,c.T+12,'30 keV');
    const xmax=Math.max(8*kt,50);
    c=makeChart(s2,{x0:0,x1:xmax,y0:0,y1:1.1,height:250,xticks:linTicks(0,xmax,6),yticks:[0,0.5,1].map(v=>({v,label:String(v)})),
      xtitle:'Neutron energy E (keV)',ytitle:'window (peak = 1)'});
    g=clipRect(s2,'pw2-clip',c);
    [0,1,2].forEach(l=>{const a=l+0.5,peak=Math.pow(a,a)*Math.exp(-a),pts=[];for(let i=0;i<=200;i++){const E=xmax*i/200,x=E/kt;pts.push([E,Math.pow(x,a)*Math.exp(-x)/peak]);}
      svgEl('path',{d:pathFrom(pts,c.xs,c.ys),class:'curve '+cls[l]},g);
      svgEl('line',{x1:c.xs(a*kt),x2:c.xs(a*kt),y1:c.ys(1),y2:c.T+c.ph,class:'marker-line'},g);
      box.querySelector('[data-pw-p'+l+']').textContent=fmt(a*kt,3)+' keV';});
    svgText(s2,c.xs(kt)+4,c.T+12,'kT');svgEl('line',{x1:c.xs(kt),x2:c.xs(kt),y1:c.T,y2:c.T+18,class:'ax'},s2);
    box.querySelector('[data-pw-kt-out]').textContent=kt+' keV';
  }
  kIn.addEventListener('input',draw);draw();
})();

/* ------------------------------------------------------------------ Lesson 4: one p + p reaction. */
(function setupPPR(){
  const box=document.querySelector('[data-ppr]');
  if(!box)return;
  const start={t:['p','p',19,330,110],i:['p','p',19,40,110]};
  const steps=[
    {in:['t','i'],at:[330,110],out:{id:'d',label:'d',cls:'d',r:25},
     emit:[{id:'pos',label:'e⁺',cls:'pos',r:11,to:[500,55]},{id:'nu',label:'ν',cls:'nu',r:10,to:[480,180]}]},
    {in:['pos',{id:'ele',label:'e⁻',cls:'ele',r:11,from:[690,30]}],at:[500,55],
     emit:[{id:'g1',label:'γ',cls:'gam',r:9,to:[600,-25],leave:true,trail:true},{id:'g2',label:'γ',cls:'gam',r:9,to:[400,135],leave:true,trail:true}]},
    {go:[{id:'nu',to:[700,200],leave:true}]}];
  const states=reactionStates(start,steps);
  const texts=['A proton (left) approaches the proton in the circle. Almost every such encounter is just a Coulomb scattering: fusion needs the weak interaction, so it is extremely rare.',
    'Weak interaction: one proton turns into a neutron. The deuteron stays; a positron and a neutrino fly off. Q = 1.44 MeV, of which 0.42 MeV is kinetic energy shared by e⁺ and ν.',
    'The positron meets an electron and annihilates into two 511 keV gamma rays (1.02 MeV), which are absorbed in the star.',
    'The neutrino escapes from the star, carrying on average 0.263 MeV. Energy deposited per p + p reaction: 1.44 − 0.263 ≈ 1.18 MeV.'];
  function bar(svg,s,k){
    // Energy bookkeeping bar: 1.44 MeV = annihilation 1.02 + e⁺ kinetic ≈ 0.157 + ν 0.263. Each part fills as it is released.
    const x0=40,w=580,y=226,sc=w/1.44;
    const fill=[s>2||(s===2&&k>=1)?1:s===2?seg(k,PH_F,1):0, s>1||(s===1&&k>=1)?1:s===1?seg(k,PH_F,1):0];
    const parts=[[1.02,'annihilation γ 1.02 MeV','ppr-g',fill[0]],[0.157,'e⁺ 0.16','ppr-e',fill[1]],[0.263,'ν 0.26 (lost)','ppr-nu',fill[1]]];
    let x=x0;svgText(svg,x0,y-8,'Energy of one p + p reaction, Q = 1.44 MeV');
    parts.forEach(([v,l,c,f])=>{const wd=v*sc;svgEl('rect',{x,y,width:wd,height:18,class:'ppr-bar off'},svg);
      if(f>0)svgEl('rect',{x,y,width:(wd*f).toFixed(1),height:18,class:'ppr-bar '+c},svg);
      if(f>=1)svgText(svg,x+wd/2,y+13,l,{'text-anchor':'middle',class:'ppr-bar-label'});x+=wd;});
  }
  stepAnimator(box,{svg:'[data-ppr-svg]',readout:'[data-ppr-readout]',play:'[data-ppr-play]',next:'[data-ppr-next]',prev:'[data-ppr-prev]',reset:'[data-ppr-reset]',n:4,tween:2.6,hold:1.6,
    text:s=>texts[s],
    draw:(svg,s,k)=>{drawReaction(svg,states,steps,s,k,'t');
      if(s===3)svgText(svg,640,166,'escapes from the star →',{'text-anchor':'end',opacity:seg(k,0.1,0.4).toFixed(3)});
      bar(svg,s,k);}});
})();

/* ------------------------------------------------------------------ Lesson 5: the Sun's hydrogen budget. */
(function setupSunAge(){
  const box=document.querySelector('[data-sunage]');
  if(!box)return;
  const lIn=box.querySelector('[data-sa-l]'),mIn=box.querySelector('[data-sa-m]'),fIn=box.querySelector('[data-sa-f]');
  function update(){
    const L=Number(lIn.value)*1e39,M=Number(mIn.value)*2e30,f=Number(fIn.value);
    const N=L/26.2,kg=N*4*1.6726e-27,up=M/kg/3.156e7,life=up*f;
    box.querySelector('[data-sa-l-out]').textContent=Number(lIn.value).toFixed(1);
    box.querySelector('[data-sa-m-out]').textContent=Number(mIn.value).toFixed(2)+' M☉';
    box.querySelector('[data-sa-f-out]').textContent=Math.round(f*100)+' %';
    box.querySelector('[data-sa-n]').textContent=fmt(N,3)+' s⁻¹';
    box.querySelector('[data-sa-kg]').textContent=fmt(kg,3)+' kg';
    box.querySelector('[data-sa-up]').textContent=fmtYears(up);
    box.querySelector('[data-sa-life]').textContent=fmtYears(life);
  }
  [lIn,mIn,fIn].forEach(i=>i.addEventListener('input',update));update();
})();

/* ------------------------------------------------------------------ Lesson 7: building one ⁴He in the pp-I chain. */
(function setupPPI(){
  const box=document.querySelector('[data-ppi]');
  if(!box)return;
  const P=(x,y)=>['p','p',13,x,y];
  const start={a:P(80,90),b:P(150,90),c:P(230,200),d:P(430,200),e:P(510,90),f:P(580,90)};
  const nu=(id,x,y)=>({id,label:'ν',cls:'nu',r:8,to:[x,y],leave:true});
  const pos=(id,x,y)=>({id,label:'e⁺',cls:'pos',r:8,to:[x,y],leave:true});
  const gam=(id,x,y)=>({id,label:'γ',cls:'gam',r:8,to:[x,y],leave:true,trail:true});
  const steps=[
    {in:['a','b'],at:[115,90],out:{id:'ab',label:'d',cls:'d',r:17},emit:[pos('e1',175,-25),nu('n1',55,-25)]},
    {in:['e','f'],at:[545,90],out:{id:'ef',label:'d',cls:'d',r:17},emit:[pos('e2',485,-25),nu('n2',605,-25)]},
    {in:['ab','c'],at:[200,150],out:{id:'abc',label:'³He',cls:'he3',r:20},emit:[gam('g1',90,325)]},
    {in:['ef','d'],at:[460,150],out:{id:'efd',label:'³He',cls:'he3',r:20},emit:[gam('g2',570,325)]},
    {in:['abc','efd'],at:[330,150],out:{id:'he4',label:'⁴He',cls:'he4',r:24},
     emit:[{id:'r1',label:'p',cls:'p',r:13,to:[250,245]},{id:'r2',label:'p',cls:'p',r:13,to:[410,245]}]}];
  const states=reactionStates(start,steps);
  const ev=[[0,0,0],[2,1.442,1],[4,2.884,2],[5,8.377,2],[6,13.87,2],[4,26.73,2]];
  const texts=['Six protons in the hot plasma.','p + p → d + e⁺ + ν (weak interaction, Q = 1.44 MeV including annihilation).','A second p + p → d + e⁺ + ν elsewhere. Two neutrinos are now on their way out of the star.',
    'd + p → ³He + γ (electromagnetic, Q = 5.49 MeV).','The second deuteron also captures a proton: two ³He nuclei.','³He + ³He → ⁴He + 2p (strong interaction, Q = 12.86 MeV). Two protons are returned: net, 4 protons became one ⁴He, releasing 26.73 MeV, of which about 0.53 MeV leaves with the neutrinos.'];
  stepAnimator(box,{svg:'[data-ppi-svg]',readout:'[data-ppi-readout]',play:'[data-ppi-play]',next:'[data-ppi-next]',prev:'[data-ppi-prev]',reset:'[data-ppi-reset]',n:steps.length+1,tween:2.4,hold:1.4,
    text:s=>texts[s],
    draw:(svg,s,k)=>{
      drawReaction(svg,states,steps,s,k);
      // The counters change at the moment of each reaction (the flash).
      const e=k>=PH_A?s:Math.max(0,s-1),[p,en,n]=ev[e];
      box.querySelector('[data-ppi-p]').textContent=e===5?'4 net (6 in, 2 returned)':String(p);
      box.querySelector('[data-ppi-e]').textContent=fmt(en,4)+' MeV';
      box.querySelector('[data-ppi-nu]').textContent=n?n+' ν, ≈ '+(n*0.263).toFixed(2)+' MeV':'—';
    }});
})();

/* ------------------------------------------------------------------ Lesson 8: pp chain versus CNO cycle. */
(function setupPPvsCNO(){
  const box=document.querySelector('[data-ppcno]');
  if(!box)return;
  const svg=box.querySelector('[data-pc-svg]'),zIn=box.querySelector('[data-pc-z]'),tIn=box.querySelector('[data-pc-t]');
  const tPP=T=>33.8/Math.cbrt(T),tCNO=T=>152.3/Math.cbrt(T);
  const K=152.3/Math.cbrt(18)-33.8/Math.cbrt(18); // ln of the CNO/pp normalisation that puts the crossover at 18 MK for solar composition
  // log10 of ε relative to ε_pp at 15 MK.
  const lgPP=T=>(-2/3*Math.log(T)-tPP(T)-(-2/3*Math.log(15)-tPP(15)))*LOG10E;
  const lgCNO=(T,z)=>lgPP(T)+(K-(tCNO(T)-tPP(T)))*LOG10E+z;
  function draw(){
    const z=Number(zIn.value),T=Number(tIn.value);
    let lo=1e9,hi=-1e9;for(let x=5;x<=40;x+=0.5){[lgPP(x),lgCNO(x,z)].forEach(v=>{lo=Math.min(lo,v);hi=Math.max(hi,v);});}
    lo=Math.floor(lo/2)*2;hi=Math.ceil(hi/2)*2;
    const st=niceStep(hi-lo,6),yt=[];for(let v=Math.ceil(lo/st)*st;v<=hi+1e-9;v+=st)yt.push({v,label:powLabel(Math.round(v))});
    const c=makeChart(svg,{x0:5,x1:40,y0:lo,y1:hi,height:280,xticks:[5,10,15,20,25,30,35,40].map(v=>({v,label:String(v)})),yticks:yt,
      xtitle:'Central temperature T₆ (10⁶ K)',ytitle:'ε relative to pp at 15 MK'});
    const g=clipRect(svg,'pc-clip',c);
    const P=[],C=[];for(let x=5;x<=40;x+=0.25){P.push([x,lgPP(x)]);C.push([x,lgCNO(x,z)]);}
    svgEl('path',{d:pathFrom(P,c.xs,c.ys),class:'curve ni'},g);svgEl('path',{d:pathFrom(C,c.xs,c.ys),class:'curve co'},g);
    // Crossover: solve lgCNO = lgPP, i.e. K + z ln10 = tCNO − tPP = 118.5/T^(1/3).
    const xT=Math.pow(118.5/(K+z/LOG10E),3);
    if(xT>=5&&xT<=40){svgEl('line',{x1:c.xs(xT),x2:c.xs(xT),y1:c.T,y2:c.T+c.ph,class:'marker-line'},svg);svgText(svg,c.xs(xT)+4,c.T+12,'crossover');}
    svgEl('circle',{cx:c.xs(T),cy:c.ys(lgPP(T)),r:5,class:'marker-dot'},svg);svgEl('circle',{cx:c.xs(T),cy:c.ys(lgCNO(T,z)),r:5,class:'marker-dot'},svg);
    svgText(svg,c.xs(6),c.ys(lgPP(6))-8,'pp');svgText(svg,c.xs(38),c.ys(lgCNO(38,z))+16,'CNO',{'text-anchor':'end'});
    box.querySelector('[data-pc-z-out]').textContent='× '+fmt(Math.pow(10,z),2);
    box.querySelector('[data-pc-t-out]').textContent=T+' MK';
    box.querySelector('[data-pc-x]').textContent=fmt(xT,3)+' MK';
    box.querySelector('[data-pc-r]').textContent=fmtLog(lgCNO(T,z)-lgPP(T));
    box.querySelector('[data-pc-nu]').textContent=fmt((tPP(T)-2)/3,3)+' / '+fmt((tCNO(T)-2)/3,3);
  }
  [zIn,tIn].forEach(i=>i.addEventListener('input',draw));draw();
})();

/* ------------------------------------------------------------------ Lesson 9: the three pp chains. */
(function setupChains(){
  const box=document.querySelector('[data-chains]');
  if(!box)return;
  const svg=box.querySelector('[data-ch-svg]'),play=box.querySelector('[data-ch-play]');
  const N={A:[330,26,'p + p → d + e⁺ + ν'],B:[330,74,'d + p → ³He + γ'],C:[120,150,'³He + ³He → ⁴He + 2p'],D:[470,150,'³He + ⁴He → ⁷Be + γ'],
    E:[340,215,'⁷Be + e⁻ → ⁷Li + ν'],F:[340,270,'⁷Li + p → 2 ⁴He'],G:[560,215,'⁷Be + p → ⁸B + γ'],H:[560,258,'⁸B → ⁸Be* + e⁺ + ν'],I:[560,301,'⁸Be* → 2 ⁴He']};
  const E=[['A','B'],['B','C','86 %'],['B','D','14 %'],['D','E'],['E','F'],['D','G'],['G','H'],['H','I']];
  const paths={I:['A','B','C'],II:['A','B','D','E','F'],III:['A','B','D','G','H','I']};
  const info={I:['86 %','26.2 MeV','2 %'],II:['≈ 14 %','25.66 MeV','4 %'],III:['≈ 0.02 %','19.17 MeV','28.3 %']};
  let chain='I',prog=1;
  function draw(){
    clearSvg(svg);
    const path=paths[chain],lit=Math.floor(prog*path.length+1e-9);
    E.forEach(([a,b,l])=>{const on=path.includes(a)&&path.includes(b)&&path.indexOf(b)<=lit-1;
      svgEl('path',{d:`M${N[a][0]} ${N[a][1]+12} L${N[b][0]} ${N[b][1]-14}`,class:'ch-edge'+(on?' on':'')},svg);
      if(l)svgText(svg,(N[a][0]+N[b][0])/2+(b==='C'?-14:14),(N[a][1]+N[b][1])/2,l,{'text-anchor':b==='C'?'end':'start',class:'ch-pct'});});
    Object.entries(N).forEach(([k,[x,y,l]])=>{const on=path.slice(0,lit).includes(k);
      const w=Math.max(150,l.length*8.4);svgEl('rect',{x:x-w/2,y:y-15,width:w,height:30,rx:6,class:'ch-node'+(on?' on':'')},svg);
      svgText(svg,x,y+5,l,{'text-anchor':'middle',class:'ch-label'+(on?' on':'')});});
    svgText(svg,120,186,'pp-I',{'text-anchor':'middle',class:'ch-name'});svgText(svg,340,312,'pp-II',{'text-anchor':'middle',class:'ch-name'});svgText(svg,450,320,'pp-III',{'text-anchor':'end',class:'ch-name'});
    const [sh,q,loss]=info[chain];
    box.querySelector('[data-ch-share]').textContent=sh;box.querySelector('[data-ch-q]').textContent=q;box.querySelector('[data-ch-loss]').textContent=loss;
  }
  const loop=makeLoop(dt=>{prog=Math.min(1,prog+dt/2.4);draw();if(prog>=1)return false;},run=>{play.textContent=run?'Playing…':'Play';});
  play.addEventListener('click',()=>{if(reduceMotion){prog=1;draw();return;}prog=0;draw();loop.start();});
  presetGroup(box,'data-ch-chain',k=>{loop.stop();chain=k;prog=1;draw();});
  draw();
})();

/* ------------------------------------------------------------------ Lessons 10–12: catalytic cycles. */
(function setupCycles(){
  const box=document.querySelector('[data-cycles]');
  if(!box)return;
  const svg=box.querySelector('[data-cy-svg]'),play=box.querySelector('[data-cy-play]'),readout=box.querySelector('[data-cy-readout]');
  // Each cycle: list of [nucleus, step that leaves it]. Steps: pg = (p,γ), b = β⁺ decay, pa = (p,α).
  const C={
    CN:{name:'CN cycle',seq:[['¹²C','pg'],['¹³N','b'],['¹³C','pg'],['¹⁴N','pg'],['¹⁵O','b'],['¹⁵N','pa']],note:'¹⁴N(p,γ)¹⁵O is the slowest step and sets the rate.'},
    CNO2:{name:'CNO-II branch',seq:[['¹⁵N','pg'],['¹⁶O','pg'],['¹⁷F','b'],['¹⁷O','pa'],['¹⁴N','pg'],['¹⁵O','b']],note:'Entered about once in 1000 times at ¹⁵N, when (p,γ) wins over (p,α).'},
    HOT:{name:'Hot CNO cycle',seq:[['¹²C','pg'],['¹³N','pg'],['¹⁴O','b'],['¹⁴N','pg'],['¹⁵O','b'],['¹⁵N','pa']],note:'At high temperature ¹³N captures a proton before it can decay; the rate is then limited by the β⁺ decays of ¹⁴O and ¹⁵O.'},
    NENA:{name:'NeNa cycle',seq:[['²⁰Ne','pg'],['²¹Na','b'],['²¹Ne','pg'],['²²Na','b'],['²²Ne','pg'],['²³Na','pa']],note:'Leakage: ²³Na(p,γ)²⁴Mg feeds the MgAl cycle.'},
    MGAL:{name:'MgAl cycle',seq:[['²⁴Mg','pg'],['²⁵Al','b'],['²⁵Mg','pg'],['²⁶Al','b'],['²⁶Mg','pg'],['²⁷Al','pa']],note:'Makes radioactive ²⁶Al (found in meteorites); leakage ²⁷Al(p,γ)²⁸Si leads out to silicon.'}};
  const stepName={pg:'(p,γ)',b:'β⁺ν',pa:'(p,α)'};
  const CX=330,CY=185,RR=148,R=29;
  const TWEEN=2.4,HOLD=0.7;
  let mode='CN',pos=0,k=1,timer=0,auto=false;
  const xy=(i,n)=>{const a=-Math.PI/2+2*Math.PI*i/n;return [CX+RR*Math.cos(a),CY+RR*Math.sin(a)];};
  const out=(x,y,d,turn)=>{const a=Math.atan2(y-CY,x-CX)+(turn||0);return [CX+d*Math.cos(a),CY+d*Math.sin(a)];};
  function arc(i,n){const [x1,y1]=xy(i,n),[x2,y2]=xy((i+1)%n,n),mx=(x1+x2)/2,my=(y1+y2)/2;return {x1,y1,x2,y2,cx:mx+(mx-CX)*0.18,cy:my+(my-CY)*0.18,mx,my};}
  const bez=(a,t)=>[(1-t)*(1-t)*a.x1+2*(1-t)*t*a.cx+t*t*a.x2,(1-t)*(1-t)*a.y1+2*(1-t)*t*a.cy+t*t*a.y2];
  function counts(n){const c={p:0,b:0,a:0},seq=C[mode].seq;for(let j=0;j<n;j++){const st=seq[j%seq.length][1];if(st==='b')c.b++;else c.p++;if(st==='pa')c.a++;}return c;}
  function draw(){
    clearSvg(svg);
    const cy=C[mode],n=cy.seq.length,i=pos%n,moving=k<1,st=cy.seq[i][1];
    // Ring: the steps between neighbouring nuclei. The step in progress brightens and fades back.
    cy.seq.forEach(([nm,s2],j)=>{const a=arc(j,n),glow=moving&&j===i?Math.sin(Math.PI*seg(k,0.25,1)):0;
      svgEl('path',{d:`M${a.x1} ${a.y1} Q${a.cx} ${a.cy} ${a.x2} ${a.y2}`,class:'cy-edge '+s2,style:`opacity:${(0.55+0.45*glow).toFixed(3)};stroke-width:${(2+1.6*glow).toFixed(2)}`},svg);
      svgText(svg,a.mx+(a.mx-CX)*0.4,a.my+(a.my-CY)*0.4+4,stepName[s2],{'text-anchor':'middle',class:'cy-step '+s2});});
    // Nuclei. The one that holds the catalyst is lit; the light passes to the next nucleus as the product arrives.
    const litOld=moving?1-seg(k,0.5,0.62):1,litNew=moving?seg(k,0.86,1):0;
    cy.seq.forEach(([nm],j)=>{const [x,y]=xy(j,n);nucleus(svg,x,y,R,nm,'cy-n');
      const op=j===i?litOld:j===(i+1)%n?litNew:0;
      if(op>0.01){const g=nucleus(svg,x,y,R,nm,'cy-n here');g.setAttribute('opacity',op.toFixed(3));glowRing(svg,x,y,R,op);}});
    svgText(svg,CX,CY-5,cy.name,{'text-anchor':'middle',class:'cy-title'});
    svgText(svg,CX,CY+15,'4p → ⁴He + 2e⁺ + 2ν',{'text-anchor':'middle',class:'cy-sub'});
    if(moving){
      const [x,y]=xy(i,n);
      if(st==='b'){ // the nucleus at rest decays: it trembles, then emits a positron and a neutrino
        const w=Math.sin(seg(k,0,0.4)*Math.PI*6)*3*(1-seg(k,0.3,0.42));
        if(w)svgEl('circle',{cx:x,cy:y,r:R+4+w,class:'nuc-glow',opacity:0.8},svg);
      }else{ // a proton flies in from outside the ring
        const [fx,fy]=out(x,y,RR+170),t=ease(seg(k,0,0.42));
        const op=seg(k,0,0.12)*(1-seg(k,0.42,0.5));
        if(op>0.01)drawParticle(svg,['p','p',11],lerp(fx,x,t),lerp(fy,y,t),op);
      }
      const tf=seg(k,0.39,0.6);if(tf>0&&tf<1)svgEl('circle',{cx:x,cy:y,r:(R+4+30*tf).toFixed(1),class:'nuc-flash',opacity:(1-tf).toFixed(3)},svg);
      // Emitted particles leave the picture, fading as they go.
      const te=ease(seg(k,0.48,1)),fade=seg(k,0.46,0.54)*(1-seg(k,0.78,1));
      const emits=st==='pg'?[['γ','gam',9,0]]:st==='b'?[['e⁺','pos',10,-0.35],['ν','nu',9,0.35]]:[['α','he4',13,0]];
      if(fade>0.01)emits.forEach(([l,c,r,turn])=>{const [tx,ty]=out(x,y,RR+260,turn);
        if(c==='gam')svgEl('line',{x1:x,y1:y,x2:lerp(x,tx,te),y2:lerp(y,ty,te),class:'nuc-trail',opacity:fade.toFixed(3)},svg);
        drawParticle(svg,[l,c,r],lerp(x,tx,te),lerp(y,ty,te),fade);});
      // The new nucleus travels along the ring to its own place.
      const tt=ease(seg(k,0.5,1)),[bx,by]=bez(arc(i,n),tt),op=seg(k,0.48,0.56)*(1-seg(k,0.9,1));
      if(op>0.01)svgEl('circle',{cx:bx,cy:by,r:9,class:'cy-token',opacity:op.toFixed(3)},svg);
    }
    const done=counts(pos+(moving&&k>=0.42?1:0));
    box.querySelector('[data-cy-p]').textContent=done.p;box.querySelector('[data-cy-b]').textContent=done.b;box.querySelector('[data-cy-a]').textContent=done.a;
    const now=cy.seq[(moving?pos+1:pos)%n][0],[nm,ns]=cy.seq[i];
    readout.textContent=moving?nm+' '+stepName[ns]+' '+now+'. '+cy.note:(pos===0?'Start at ':'Now at ')+nm+'. Next: '+nm+' '+stepName[ns]+'. '+cy.note;
  }
  // Moving from nucleus pos to pos + 1 takes k from 0 to 1; while playing, the next step starts after a short pause.
  const loop=makeLoop(dt=>{
    if(k<1){k=Math.min(1,k+dt/TWEEN);if(k>=1)pos++;draw();if(k<1||auto)return;return false;}
    if(!auto)return false;
    timer+=dt;if(timer>HOLD){timer=0;k=0;draw();}
  });
  function setAuto(on){auto=on;play.textContent=on?'Pause':'Play';}
  function step(){if(k<1){pos++;k=1;}if(reduceMotion){pos++;draw();return;}k=0;timer=0;draw();loop.start();}
  play.addEventListener('click',()=>{if(auto){setAuto(false);loop.stop();return;}if(reduceMotion){step();return;}setAuto(true);if(k<1)loop.start();else step();});
  box.querySelector('[data-cy-next]').addEventListener('click',()=>{setAuto(false);step();});
  function reset(){setAuto(false);loop.stop();pos=0;k=1;timer=0;draw();}
  box.querySelector('[data-cy-reset]').addEventListener('click',reset);
  presetGroup(box,'data-cy-mode',m=>{mode=m;reset();});
  reset();
})();

/* ------------------------------------------------------------------ Lesson 13: gamma-ray selection rules. */
(function setupGammaSel(){
  const box=document.querySelector('[data-gsel]');
  if(!box)return;
  const ii=box.querySelector('[data-gs-ii]'),iF=box.querySelector('[data-gs-if]'),pi=box.querySelector('[data-gs-pi]'),pf=box.querySelector('[data-gs-pf]'),out=box.querySelector('[data-gs-out]');
  const spins=[];for(let j=0;j<=9;j++)spins.push(j/2);
  const lab=j=>Number.isInteger(j)?String(j):(2*j)+'/2';
  [ii,iF].forEach((sel,n)=>{spins.forEach(j=>{const o=document.createElement('option');o.value=j;o.textContent=lab(j);sel.appendChild(o);});});
  ii.value='3.5';iF.value='1.5';
  function update(){
    const a=Number(ii.value),b=Number(iF.value),change=Number(pi.value)!==Number(pf.value);
    if(!Number.isInteger(a-b)){out.innerHTML='<p>The two spins must both be integers or both half-integers (they belong to the same nucleus).</p>';return;}
    const lo=Math.max(1,Math.abs(a-b)),hi=a+b;
    if(hi<1){out.innerHTML='<p>0 → 0: no single gamma ray can carry l = 0, so this transition cannot proceed by gamma emission (it can go by internal conversion or pair emission).</p>';return;}
    const rows=[];for(let l=lo;l<=hi;l++){const eChange=l%2===1;const type=(eChange===change?'E':'M')+l;const name=['','dipole','quadrupole','octupole','hexadecapole'][l]||(Math.pow(2,l)+'-pole');rows.push('<tr><td>'+l+'</td><td><strong>'+type+'</strong></td><td>'+(type[0]==='E'?'electric':'magnetic')+' '+name+'</td></tr>');}
    out.innerHTML='<p>Parity change: <strong>'+(change?'yes':'no')+'</strong>. Allowed l: '+lo+' to '+hi+'.</p><div class="table-scroll"><table class="data-table"><thead><tr><th scope="col">l</th><th scope="col">Type</th><th scope="col">Name</th></tr></thead><tbody>'+rows.join('')+'</tbody></table></div>';
  }
  [ii,iF,pi,pf].forEach(s=>s.addEventListener('change',update));update();
})();
