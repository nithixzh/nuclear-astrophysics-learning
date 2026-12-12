/* Week 4 page script. No external libraries. Each widget is set up only if its markup is present. */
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

/* ------------------------------------------------------------------ Week 4 helpers. */
const LOG10E=Math.LOG10E;
/* Format a number given by its base-10 logarithm, so values far below 1e-308 still display. */
function fmtLog(lg,digits){
  if(!isFinite(lg))return '0';
  if(lg>-300&&lg<300)return fmt(Math.pow(10,lg),digits||2);
  const e=Math.floor(lg),m=Math.pow(10,lg-e);
  return m.toFixed(1)+' × '+powLabel(e);
}
/* Energy given in keV, shown in eV, keV or MeV. */
function fmtKeV(e){
  if(e<1)return fmt(e*1000,3)+' eV';
  if(e<1000)return fmt(e,3)+' keV';
  return fmt(e/1000,3)+' MeV';
}
function niceStep(span,n){
  const raw=span/n,p=Math.pow(10,Math.floor(Math.log10(raw))),f=raw/p;
  return (f<1.5?1:f<3.5?2:f<7.5?5:10)*p;
}
function linTicks(x0,x1,n,dec){
  const st=niceStep(x1-x0,n),out=[];
  for(let v=Math.ceil(x0/st-1e-9)*st;v<=x1+1e-9;v+=st)out.push({v,label:String(Number(v.toFixed(dec==null?6:dec)))});
  return out;
}
const K_KEV=0.086173; // kT in keV per T6
/* The four reactions used throughout the lecture (μ in u as on the slides). */
const RX={
  pp:{z1:1,z2:1,a1:1,a2:1,mu:0.504,label:'p + p'},
  p14N:{z1:1,z2:7,a1:1,a2:14,mu:0.940,label:'p + ¹⁴N'},
  a12C:{z1:2,z2:6,a1:4,a2:12,mu:3.0,label:'α + ¹²C'},
  O16:{z1:8,z2:8,a1:16,a2:16,mu:8.0,label:'¹⁶O + ¹⁶O'}
};
/* Coulomb barrier in keV, with Rn = 1.3 fm (A1^(1/3) + A2^(1/3)) and e² = 1.44 MeV fm (as on the slides). */
function barrierKeV(z1,z2,a1,a2){return z1*z2*1440/(1.3*(Math.cbrt(a1)+Math.cbrt(a2)));}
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

/* ------------------------------------------------------------------ Lesson 1: smooth versus resonant cross-sections (schematic). */
(function setupXsTypes(){
  const box=document.querySelector('[data-xs-types]');
  if(!box)return;
  const svg=box.querySelector('[data-xs-svg]'),readout=box.querySelector('[data-xs-readout]');
  const non=E=>Math.exp(-4/Math.sqrt(E))/E*0.02;
  const res=E=>non(E)*(1+300*(0.0025*0.0025)/((E-0.3)**2+0.0025*0.0025)+120*(0.004*0.004)/((E-0.65)**2+0.004*0.004));
  const text={non:'Non-resonant: σ(E) changes smoothly. It falls steeply towards low energy because tunnelling through the Coulomb barrier becomes harder, but there are no sudden features.',
    res:'Resonant: at particular energies σ(E) jumps by orders of magnitude. There, the projectile energy plus the Q-value matches an excited state of the compound nucleus.',
    both:'Both together: away from the resonances the resonant reaction follows the same smooth trend; near them it is enhanced enormously.'};
  function draw(mode){
    const c=makeChart(svg,{x0:0,x1:1,y0:-9,y1:-1,ylog:true,height:280,
      xticks:linTicks(0,1,5,1),yticks:[-9,-7,-5,-3,-1].map(e=>({v:Math.pow(10,e),label:powLabel(e)})),
      xtitle:'Projectile energy E (MeV)',ytitle:'σ (arbitrary units)'});
    const g=clipRect(svg,'xs-clip',c);
    const pts=f=>{const a=[];for(let i=0;i<=800;i++){const E=0.05+0.95*i/800;a.push([E,f(E)]);}return a;};
    if(mode!=='non')svgEl('path',{d:pathFrom(pts(res),c.xs,c.ys),class:'curve co'},g);
    if(mode!=='res')svgEl('path',{d:pathFrom(pts(non),c.xs,c.ys),class:mode==='both'?'curve ref':'curve ni'},g);
    readout.textContent=text[mode];
  }
  presetGroup(box,'data-xs-mode',draw);draw('non');
})();

/* ------------------------------------------------------------------ Lesson 2: classical projectile and the Coulomb barrier. */
(function setupBarrier(){
  const box=document.querySelector('[data-barrier]');
  if(!box)return;
  const svg=box.querySelector('[data-bar-svg]'),eIn=box.querySelector('[data-bar-e]'),play=box.querySelector('[data-bar-play]'),readout=box.querySelector('[data-bar-readout]');
  let rx=RX.pp,x=21,dir=-1,state='in',hold=0,ball,c;
  const XMAX=21;
  function geometry(){
    c=makeChart(svg,{x0:0,x1:XMAX,y0:-0.8,y1:1.35,xticks:[0,1,5,10,15,20].map(v=>({v,label:String(v)})),
      yticks:[-0.5,0,0.5,1].map(v=>({v,label:String(v)})),xtitle:'Distance r / Rn',ytitle:'V(r) / Vc'});
    const g=clipRect(svg,'bar-clip',c);
    const e=Number(eIn.value);
    // Nuclear well (schematic depth) and Coulomb barrier.
    const pts=[[0,-0.6],[1,-0.6],[1,1]];for(let i=1;i<=300;i++){const r=1+i*(XMAX-1)/300;pts.push([r,1/r]);}
    svgEl('path',{d:pathFrom(pts,c.xs,c.ys),class:'curve co'},g);
    svgEl('line',{x1:c.xs(0),x2:c.xs(XMAX),y1:c.ys(0),y2:c.ys(0),class:'marker-line'},g);
    svgEl('line',{x1:c.xs(0),x2:c.xs(XMAX),y1:c.ys(e),y2:c.ys(e),class:'bar-eline'},g);
    svgText(svg,c.xs(XMAX)-4,c.ys(e)-6,'projectile energy E',{'text-anchor':'end'});
    svgText(svg,c.xs(1)+6,c.ys(1)+4,'Vc (barrier top)');
    svgText(svg,c.xs(1.4),c.ys(-0.55),'nuclear well (schematic depth)');
    if(e<1){const xr=1/e;if(xr<=XMAX){svgEl('line',{x1:c.xs(xr),x2:c.xs(xr),y1:c.ys(e),y2:c.ys(-0.8),class:'marker-line'},g);svgText(svg,c.xs(xr)+4,c.ys(-0.7),'Rc');}}
    ball=svgEl('circle',{r:7,class:'bar-ball'},svg);
    place();
  }
  function place(){const e=Number(eIn.value);ball.setAttribute('cx',c.xs(Math.min(Math.max(x,0.3),XMAX)));ball.setAttribute('cy',c.ys(e));}
  function info(){
    const e=Number(eIn.value),vc=barrierKeV(rx.z1,rx.z2,rx.a1,rx.a2),rn=1.3*(Math.cbrt(rx.a1)+Math.cbrt(rx.a2));
    box.querySelector('[data-bar-e-out]').textContent=e.toFixed(2);
    box.querySelector('[data-bar-vc]').textContent=fmtKeV(vc)+' (Rn = '+rn.toFixed(2)+' fm)';
    box.querySelector('[data-bar-en]').textContent=fmtKeV(e*vc);
    box.querySelector('[data-bar-rc]').textContent=e<1?fmt(rn/e,3)+' fm = '+fmt(1/e,3)+' Rn':'none: E ≥ Vc';
    box.querySelector('[data-bar-t]').textContent=fmt(vc/8.617e-8/1e9,2)+' × 10⁹ K';
    readout.textContent=e<1?'Classically the projectile stops at Rc, '+fmt(1/e,3)+' times the nuclear radius, and is reflected: no reaction.':'With E ≥ Vc the projectile passes over the barrier and reaches the nucleus: classically, fusion is possible.';
  }
  const loop=makeLoop(dt=>{
    const e=Number(eIn.value),turn=e<1?1/e:0.5;
    if(state==='in'){x-=9*dt;if(x<=turn){x=turn;state=e<1?'out':'fused';hold=0;}}
    else if(state==='out'){x+=9*dt;if(x>=XMAX){x=XMAX;state='in';}}
    else{hold+=dt;ball.classList.add('fused');if(hold>1){ball.classList.remove('fused');x=XMAX;state='in';}}
    place();
  },run=>{play.textContent=run?'Pause':'Play';});
  play.addEventListener('click',()=>loop.running()?loop.stop():loop.start());
  eIn.addEventListener('input',()=>{state='in';geometry();info();});
  presetGroup(box,'data-bar-rx',k=>{rx=RX[k];info();});
  geometry();info();
})();

/* ------------------------------------------------------------------ Lesson 3: tunnelling wave (schematic) and the Gamow factor. */
(function setupTunnel(){
  const box=document.querySelector('[data-tunnel]');
  if(!box)return;
  const wave=box.querySelector('[data-tn-wave]'),svg=box.querySelector('[data-tn-svg]'),eIn=box.querySelector('[data-tn-e]'),play=box.querySelector('[data-tn-play]');
  let rx=RX.pp,phase=0;
  const twoPiEta=E=>31.29*rx.z1*rx.z2*Math.sqrt(rx.mu/E); // E in keV
  // Static parts of the wave picture are redrawn when the energy changes; the wave path animates.
  let wpath,geo;
  function drawWave(){
    while(wave.lastChild&&wave.lastChild.tagName!=='title')wave.removeChild(wave.lastChild);
    const E=Math.pow(10,Number(eIn.value)),vc=barrierKeV(rx.z1,rx.z2,rx.a1,rx.a2),ratio=vc/E;
    const x0=150,yE=120,yTop=28;
    const above=E>=vc;
    const bx=above?x0:Math.min(520,x0+30+120*Math.log10(ratio));
    const lg=above?0:-twoPiEta(E)*LOG10E; // log10 of the Gamow factor
    const amp=above?1:Math.min(1,Math.max(0.05,1+lg/14));
    geo={x0,bx,yE,amp,above};
    svgEl('rect',{x:20,y:20,width:x0-20,height:150,class:'tn-nucleus'},wave);
    svgText(wave,85,186,'nucleus',{'text-anchor':'middle'});
    if(!above){
      // Schematic hill: highest at the nuclear surface, falling to the energy line at the turning point.
      const pts=[];for(let i=0;i<=60;i++){const f=i/60,y=yE-(yE-yTop)*Math.pow(1-f,1.6);pts.push((i?'L':'M')+(x0+(bx-x0)*f).toFixed(1)+' '+y.toFixed(1));}
      svgEl('path',{d:pts.join(' ')+' L'+bx+' '+yE+' L'+x0+' '+yE+' Z',class:'tn-barrier'},wave);
      // Envelope of the decaying wave inside the barrier.
      const env=[];for(let i=0;i<=60;i++){const f=i/60,x=x0+(bx-x0)*f,a=22*Math.pow(amp,1-f);env.push([x,a]);}
      svgEl('path',{d:env.map((q,i)=>(i?'L':'M')+q[0].toFixed(1)+' '+(yE-q[1]).toFixed(1)).join(' '),class:'tn-env'},wave);
      svgEl('path',{d:env.map((q,i)=>(i?'L':'M')+q[0].toFixed(1)+' '+(yE+q[1]).toFixed(1)).join(' '),class:'tn-env'},wave);
      svgText(wave,(x0+bx)/2,yE+40,'inside the barrier the wave decays',{'text-anchor':'middle'});
    }else svgText(wave,x0+10,yTop+6,'E above the barrier');
    svgEl('line',{x1:20,x2:640,y1:yE,y2:yE,class:'bar-eline'},wave);
    svgText(wave,636,yE-8,'E',{'text-anchor':'end'});
    svgText(wave,Math.min(600,(bx+640)/2),186,'incoming wave',{'text-anchor':'middle'});
    wpath=svgEl('path',{class:'tn-wave'},wave);
    renderWave();
  }
  function renderWave(){
    const {x0,bx,yE,amp,above}=geo,A0=22,k=0.12,pts=[];
    for(let x=20;x<=640;x+=2){
      let y;
      if(x>=bx)y=A0*Math.sin(k*x-phase);
      else if(x>=x0&&!above){const f=(bx-x)/(bx-x0);y=A0*Math.pow(amp,f)*Math.sin(k*bx-phase);}
      else y=A0*amp*Math.sin(k*x-phase);
      pts.push((x===20?'M':'L')+x+' '+(yE-y).toFixed(1));
    }
    wpath.setAttribute('d',pts.join(' '));
  }
  /* Energy range for the chosen reaction: from Vc/1000 to 1.2 Vc, so the whole approach to the barrier is shown. */
  function range(){const vc=barrierKeV(rx.z1,rx.z2,rx.a1,rx.a2);return [Math.log10(vc/1000),Math.log10(1.2*vc)];}
  function setSlider(frac){const [a,b]=range();eIn.min=a.toFixed(3);eIn.max=b.toFixed(3);eIn.value=(a+frac*(b-a)).toFixed(3);}
  function drawChart(){
    const E=Math.pow(10,Number(eIn.value)),vc=barrierKeV(rx.z1,rx.z2,rx.a1,rx.a2),[a,b]=range();
    // The y axis is in powers of ten (log10 units), with its lower limit set by the lowest energy shown.
    const lgP=e=>-twoPiEta(e)*LOG10E,Y0=Math.floor(lgP(Math.pow(10,a))/10)*10;
    const st=niceStep(-Y0,5),yt=[];for(let v=0;v>=Y0-1e-9;v-=st)yt.push({v,label:powLabel(v)});
    const xt=[];for(let d=Math.ceil(a);d<=Math.floor(b);d++)xt.push({v:Math.pow(10,d),label:fmtKeV(Math.pow(10,d))});
    const c=makeChart(svg,{x0:a,x1:b,y0:Y0,y1:0,xlog:true,height:280,xticks:xt,yticks:yt,
      xtitle:'Centre-of-mass energy E',ytitle:'e^(−2πη)'});
    const g=clipRect(svg,'tn-clip',c);
    const pts=[];for(let i=0;i<=300;i++){const e=Math.pow(10,a+(Math.log10(vc)-a)*i/300);pts.push([e,lgP(e)]);}
    svgEl('path',{d:pathFrom(pts,c.xs,c.ys),class:'curve co'},g);
    svgEl('line',{x1:c.xs(vc),x2:c.xs(vc),y1:c.T,y2:c.T+c.ph,class:'marker-line'},svg);svgText(svg,c.xs(vc)-6,c.T+c.ph-10,'Vc = '+fmtKeV(vc),{'text-anchor':'end'});
    if(E<vc)svgEl('circle',{cx:c.xs(E),cy:c.ys(lgP(E)),r:5,class:'marker-dot'},svg);
    const eta=twoPiEta(E);
    box.querySelector('[data-tn-e-out]').textContent=fmtKeV(E);
    box.querySelector('[data-tn-eta]').textContent=E<vc?fmt(eta,3):'— (above barrier)';
    box.querySelector('[data-tn-p]').textContent=E<vc?fmtLog(-eta*LOG10E):'≈ 1';
    box.querySelector('[data-tn-ev]').textContent=fmt(E/vc,3);
  }
  const loop=makeLoop(dt=>{phase+=4*dt;renderWave();},run=>{play.textContent=run?'Pause':'Play';});
  play.addEventListener('click',()=>loop.running()?loop.stop():loop.start());
  eIn.addEventListener('input',()=>{drawWave();drawChart();});
  presetGroup(box,'data-tn-rx',k=>{const [a,b]=range(),f=(Number(eIn.value)-a)/(b-a);rx=RX[k];setSlider(Math.min(1,Math.max(0,f)));drawWave();drawChart();});
  setSlider((0-range()[0])/(range()[1]-range()[0])); // start at 1 keV for p + p
  drawWave();drawChart();
  if(!reduceMotion)loop.start();else play.textContent='Play';
})();

/* ------------------------------------------------------------------ Lesson 4: extrapolating σ versus S (illustrative model). */
(function setupSfactor(){
  const box=document.querySelector('[data-sfac]');
  if(!box)return;
  const s1=box.querySelector('[data-sf-sigma]'),s2=box.querySelector('[data-sf-s]'),eIn=box.querySelector('[data-sf-e]');
  const S=E=>9*(1-0.05*E);                    // keV b, E in MeV
  const eta=E=>31.29*8*Math.sqrt(0.948/(E*1000));
  const sigma=E=>S(E)/(E*1000)*Math.exp(-eta(E)); // barns
  const scat=[1.05,0.96,1.03,0.98,1.06,0.95,1.02,0.97,1.04,0.99];
  const meas=scat.map((f,i)=>{const E=0.6+0.2*i;return [E,f];});
  function draw(){
    const Ex=Number(eIn.value);
    let c=makeChart(s1,{x0:0,x1:2.5,y0:-17,y1:-4,ylog:true,height:250,xticks:linTicks(0,2.5,5,1),
      yticks:[-16,-13,-10,-7,-4].map(e=>({v:Math.pow(10,e),label:powLabel(e)})),xtitle:'E (MeV)',ytitle:'σ (barn)'});
    let g=clipRect(s1,'sf1-clip',c);
    const curve=(a,b)=>{const p=[];for(let i=0;i<=120;i++){const E=a+(b-a)*i/120;p.push([E,sigma(E)]);}return p;};
    svgEl('path',{d:pathFrom(curve(0.6,2.5),c.xs,c.ys),class:'curve co'},g);
    svgEl('path',{d:pathFrom(curve(Ex,0.6),c.xs,c.ys),class:'curve ref'},g);
    meas.forEach(([E,f])=>svgEl('circle',{cx:c.xs(E),cy:c.ys(sigma(E)*f),r:4,class:'sf-point'},s1));
    svgEl('circle',{cx:c.xs(Ex),cy:c.ys(sigma(Ex)),r:5,class:'marker-dot'},s1);
    svgText(s1,c.xs(1.5),c.ys(1e-5)-4,'measured range',{'text-anchor':'middle'});
    c=makeChart(s2,{x0:0,x1:2.5,y0:0,y1:12,height:230,xticks:linTicks(0,2.5,5,1),yticks:[0,3,6,9,12].map(v=>({v,label:String(v)})),xtitle:'E (MeV)',ytitle:'S (keV b)'});
    g=clipRect(s2,'sf2-clip',c);
    svgEl('path',{d:pathFrom([[0.6,S(0.6)],[2.5,S(2.5)]],c.xs,c.ys),class:'curve ni'},g);
    svgEl('path',{d:pathFrom([[Ex,S(Ex)],[0.6,S(0.6)]],c.xs,c.ys),class:'curve ref'},g);
    meas.forEach(([E,f])=>svgEl('circle',{cx:c.xs(E),cy:c.ys(S(E)*f),r:4,class:'sf-point'},s2));
    svgEl('circle',{cx:c.xs(Ex),cy:c.ys(S(Ex)),r:5,class:'marker-dot'},s2);
    box.querySelector('[data-sf-e-out]').textContent=Ex.toFixed(2)+' MeV';
    box.querySelector('[data-sf-sig]').textContent=fmt(sigma(Ex),3)+' b';
    box.querySelector('[data-sf-sv]').textContent=fmt(S(Ex),3)+' keV b';
    const dec=Math.log10(sigma(2.4)/sigma(Ex));
    box.querySelector('[data-sf-ratio]').textContent='σ: ÷ '+fmt(Math.pow(10,dec),2)+'; S: +'+((S(Ex)/S(2.4)-1)*100).toFixed(0)+' %';
  }
  eIn.addEventListener('input',draw);draw();
})();

/* ------------------------------------------------------------------ Lesson 5: building the Gamow peak. */
(function setupGamow(){
  const box=document.querySelector('[data-gamow]');
  if(!box)return;
  const svg=box.querySelector('[data-gp-svg]'),tIn=box.querySelector('[data-gp-logt]'),play=box.querySelector('[data-gp-play]'),readout=box.querySelector('[data-gp-readout]');
  let rx=RX.pp,prod=null,progress=1,c,xmax,unit,scale,prodPts;
  function params(){
    const t6=Math.pow(10,Number(tIn.value)),kt=K_KEV*t6,b=31.29*rx.z1*rx.z2*Math.sqrt(rx.mu);
    const e0=Math.pow(b*kt/2,2/3),d=4/Math.sqrt(3)*Math.sqrt(e0*kt);
    return {t6,kt,b,e0,d};
  }
  function draw(){
    const p=params();
    xmax=Math.max(p.e0+2.6*p.d,5*p.kt);
    unit=xmax>=2000?'MeV':'keV';scale=unit==='MeV'?1/1000:1;
    c=makeChart(svg,{x0:0,x1:xmax*scale,y0:0,y1:1.12,xticks:linTicks(0,xmax*scale,6),yticks:[0,0.25,0.5,0.75,1].map(v=>({v,label:String(v)})),
      xtitle:'Centre-of-mass energy E ('+unit+')',ytitle:'relative value'});
    const g=clipRect(svg,'gp-clip',c);
    const N=300,mb=[],tn=[];prodPts=[];
    const tnMax=Math.exp(-p.b/Math.sqrt(xmax));
    for(let i=1;i<=N;i++){const E=xmax*i/N;
      mb.push([E*scale,Math.exp(-E/p.kt)]);
      tn.push([E*scale,Math.exp(-p.b/Math.sqrt(E))/tnMax]);
      prodPts.push([E*scale,Math.exp(-E/p.kt-p.b/Math.sqrt(E)+3*p.e0/p.kt)]);}
    svgEl('path',{d:pathFrom(mb,c.xs,c.ys),class:'curve ni'},g);
    svgEl('path',{d:pathFrom(tn,c.xs,c.ys),class:'curve co'},g);
    prod=svgEl('path',{class:'curve sum'},g);
    [[p.kt,'kT'],[p.e0,'E₀']].forEach(([E,l])=>{svgEl('line',{x1:c.xs(E*scale),x2:c.xs(E*scale),y1:c.T,y2:c.T+c.ph,class:'marker-line'},g);svgText(svg,c.xs(E*scale)+4,c.T+12,l);});
    renderProd();
    box.querySelector('[data-gp-t-out]').textContent=fmt(p.t6,3)+' (T = '+(p.t6<1000?fmt(p.t6,3)+' MK':fmt(p.t6/1000,3)+' GK')+')';
    box.querySelector('[data-gp-kt]').textContent=fmtKeV(p.kt);
    box.querySelector('[data-gp-e0]').textContent=fmtKeV(p.e0);
    box.querySelector('[data-gp-d]').textContent=fmtKeV(p.d);
    box.querySelector('[data-gp-ratio]').textContent=fmt(p.e0/p.kt,3);
    const vc=barrierKeV(rx.z1,rx.z2,rx.a1,rx.a2);
    readout.textContent=rx.label+': most reactions occur between '+fmtKeV(Math.max(p.e0-p.d/2,0))+' and '+fmtKeV(p.e0+p.d/2)+', about '+fmt(p.e0/p.kt,2)+' times kT. Peak height Imax = e^(−3E₀/kT) = '+fmtLog(-3*p.e0/p.kt*LOG10E)+'. '+(p.e0<vc?'E₀ is '+fmt(vc/p.e0,3)+' times below the Coulomb barrier ('+fmtKeV(vc)+'): the reactions proceed by tunnelling.':'At this temperature E₀ exceeds the Coulomb barrier ('+fmtKeV(vc)+').');
  }
  function renderProd(){
    const n=Math.max(2,Math.round(prodPts.length*progress));
    prod.setAttribute('d',pathFrom(prodPts.slice(0,n),c.xs,c.ys));
  }
  const loop=makeLoop(dt=>{progress=Math.min(1,progress+dt/1.8);renderProd();if(progress>=1)return false;},run=>{play.textContent=run?'Building…':'Build';});
  play.addEventListener('click',()=>{if(reduceMotion){progress=1;renderProd();return;}progress=0;renderProd();loop.start();});
  tIn.addEventListener('input',()=>{loop.stop();progress=1;draw();});
  presetGroup(box,'data-gp-rx',k=>{rx=RX[k];loop.stop();progress=1;draw();});
  draw();
})();

/* ------------------------------------------------------------------ Lesson 6: Gamow window calculator. */
(function setupPeakCalc(){
  const box=document.querySelector('[data-peakcalc]');
  if(!box)return;
  const pIn=box.querySelector('[data-pc-p]'),tIn=box.querySelector('[data-pc-t]'),lIn=box.querySelector('[data-pc-logt]'),svg=box.querySelector('[data-pc-svg]');
  function update(){
    const [z1,a1]=pIn.value.split(',').map(Number),[z2,a2]=tIn.value.split(',').map(Number);
    const t6=Math.pow(10,Number(lIn.value)),mu=a1*a2/(a1+a2),kt=K_KEV*t6;
    const q=z1*z1*z2*z2*mu,e0=1.22*Math.cbrt(q*t6*t6),d=0.749*Math.pow(q*Math.pow(t6,5),1/6),tau=3*e0/kt,vc=barrierKeV(z1,z2,a1,a2);
    box.querySelector('[data-pc-t-out]').textContent=fmt(t6,3)+' (T = '+(t6<1000?fmt(t6,3)+' MK':fmt(t6/1000,3)+' GK')+')';
    box.querySelector('[data-pc-mu]').textContent=fmt(mu,4)+' u';
    box.querySelector('[data-pc-kt]').textContent=fmtKeV(kt);
    box.querySelector('[data-pc-e0]').textContent=fmtKeV(e0);
    box.querySelector('[data-pc-d]').textContent=fmtKeV(d);
    box.querySelector('[data-pc-win]').textContent=fmtKeV(Math.max(e0-d/2,0))+' – '+fmtKeV(e0+d/2);
    box.querySelector('[data-pc-imax]').textContent=fmtLog(-tau*LOG10E)+' (τ = '+fmt(tau,3)+')';
    box.querySelector('[data-pc-vc]').textContent=fmtKeV(vc);
    box.querySelector('[data-pc-ev]').textContent=fmt(e0/vc,3);
    // Log energy strip: 0.1 keV to 100 MeV.
    while(svg.lastChild&&svg.lastChild.tagName!=='title')svg.removeChild(svg.lastChild);
    const L=30,W=600,xs=e=>L+(Math.log10(e)+1)/6*W,y=70;
    svgEl('line',{x1:L,x2:L+W,y1:y,y2:y,class:'ax'},svg);
    for(let e=-1;e<=5;e++){svgEl('line',{x1:xs(Math.pow(10,e)),x2:xs(Math.pow(10,e)),y1:y,y2:y+6,class:'ax'},svg);svgText(svg,xs(Math.pow(10,e)),y+20,['0.1 keV','1 keV','10 keV','100 keV','1 MeV','10 MeV','100 MeV'][e+1],{'text-anchor':'middle'});}
    const lo=Math.max(e0-d/2,0.1),hi=e0+d/2;
    svgEl('rect',{x:xs(lo),y:y-26,width:Math.max(3,xs(hi)-xs(lo)),height:26,class:'pc-window'},svg);
    svgText(svg,(xs(lo)+xs(hi))/2,y-32,'Gamow window',{'text-anchor':'middle'});
    [[kt,'kT','pc-kt'],[vc,'Vc','pc-vc']].forEach(([e,l,cl])=>{if(e>=0.1&&e<=1e5){svgEl('line',{x1:xs(e),x2:xs(e),y1:y-40,y2:y,class:cl},svg);svgText(svg,xs(e),y-44,l,{'text-anchor':'middle'});}});
  }
  [pIn,tIn].forEach(s=>s.addEventListener('change',update));lIn.addEventListener('input',update);update();
})();

/* ------------------------------------------------------------------ Lesson 7: burn, contract, ignite (schematic). */
(function setupBurning(){
  const box=document.querySelector('[data-burn]');
  if(!box)return;
  const svg=box.querySelector('[data-burn-svg]'),readout=box.querySelector('[data-burn-readout]'),play=box.querySelector('[data-burn-play]');
  const fuels=[
    {name:'Hydrogen burning',fuel:'¹H',rx:'p + p',vc:0.55,T:0.015,r:105},
    {name:'Helium burning',fuel:'⁴He',rx:'α + α, α + ¹²C',vc:1.39,T:0.15,r:82,vc2:3.43},
    {name:'Carbon burning',fuel:'¹²C',rx:'¹²C + ¹²C',vc:8.71,T:0.8,r:62},
    {name:'Oxygen burning',fuel:'¹⁶O',rx:'¹⁶O + ¹⁶O',vc:14.07,T:2.0,r:48}];
  // States: burn 0, contract 0→1, burn 1, …
  const states=[];fuels.forEach((f,i)=>{states.push({kind:'burn',i});if(i<fuels.length-1)states.push({kind:'contract',i});});
  let s=0,tween=1,timer=0;
  const hot=T=>{const f=Math.min(1,Math.max(0,(Math.log10(T)+2)/2.4));return 'hsl('+(18+f*190)+','+(90-f*30)+'%,'+(55+f*20)+'%)';};
  function current(){
    const st=states[s];
    if(st.kind==='burn'){const f=fuels[st.i];return {T:f.T,r:f.r,f};}
    const a=fuels[st.i],b=fuels[st.i+1],k=tween;
    return {T:Math.pow(10,Math.log10(a.T)+(Math.log10(b.T)-Math.log10(a.T))*k),r:a.r+(b.r-a.r)*k,f:a,next:b};
  }
  function draw(){
    while(svg.lastChild&&svg.lastChild.tagName!=='title')svg.removeChild(svg.lastChild);
    const st=states[s],cur=current();
    // Star envelope and core.
    svgEl('circle',{cx:160,cy:150,r:132,class:'burn-env'},svg);
    svgEl('circle',{cx:160,cy:150,r:cur.r,fill:hot(cur.T),class:'burn-core'},svg);
    svgText(svg,160,146,st.kind==='burn'?cur.f.fuel+' burning':'contracting',{'text-anchor':'middle',class:'burn-core-label'});
    svgText(svg,160,164,st.kind==='burn'?cur.f.rx:'no fuel ignited',{'text-anchor':'middle',class:'burn-core-sub'});
    if(st.kind==='contract'){[0,90,180,270].forEach(a=>{const r=a*Math.PI/180,x=160+Math.cos(r)*(cur.r+22),y=150+Math.sin(r)*(cur.r+22);svgEl('path',{d:`M${x} ${y} L${160+Math.cos(r)*(cur.r+6)} ${150+Math.sin(r)*(cur.r+6)}`,class:'burn-arrow'},svg);});}
    // Temperature gauge, log scale 0.01–3 GK.
    const gx=330,gy0=270,gy1=30,ty=T=>gy0-(Math.log10(T)+2)/Math.log10(300)*(gy0-gy1);
    svgEl('rect',{x:gx,y:gy1,width:16,height:gy0-gy1,rx:8,class:'burn-gauge'},svg);
    svgEl('rect',{x:gx,y:ty(cur.T),width:16,height:gy0-ty(cur.T),rx:8,fill:hot(cur.T)},svg);
    [0.01,0.1,1].forEach(T=>{svgEl('line',{x1:gx+18,x2:gx+24,y1:ty(T),y2:ty(T),class:'ax'},svg);svgText(svg,gx+28,ty(T)+4,T+' GK');});
    svgText(svg,gx+8,20,'T = '+fmt(cur.T,2)+' GK',{'text-anchor':'middle'});
    // Coulomb barrier bars.
    const bx=430,by=270,bh=220;
    svgText(svg,bx+100,20,'Coulomb barrier of the fuel',{'text-anchor':'middle'});
    fuels.forEach((f,i)=>{
      const h=f.vc/15*bh,x=bx+i*52,reached=i<=st.i+(st.kind==='contract'?0:0);
      const on=st.kind==='burn'&&st.i===i;
      svgEl('rect',{x,y:by-h,width:34,height:h,class:'burn-bar'+(on?' on':'')+(i>st.i?' future':'')},svg);
      svgText(svg,x+17,by+16,f.fuel,{'text-anchor':'middle'});
      svgText(svg,x+17,by-h-6,f.vc+' MeV',{'text-anchor':'middle'});
    });
    let msg;
    if(st.kind==='burn'){const f=fuels[st.i];msg=f.name+' ('+f.rx+'): the fuel with the lowest remaining Coulomb barrier ('+f.vc+(f.vc2?'–'+f.vc2:'')+' MeV) burns at about '+f.T+' GK. Its energy holds the star against contraction.';
      if(st.i===fuels.length-1)msg+=' Later stages (neon, silicon burning) are covered in later weeks.';}
    else{const a=fuels[st.i],b=fuels[st.i+1];msg=a.fuel+' is exhausted. With no energy source the core contracts and heats up, from '+a.T+' GK towards '+b.T+' GK, until '+b.fuel+' (barrier '+b.vc+' MeV) can ignite.';}
    readout.textContent=msg;
  }
  function go(n){s=Math.max(0,Math.min(states.length-1,n));tween=states[s].kind==='contract'&&!reduceMotion?0:1;timer=0;draw();}
  const loop=makeLoop(dt=>{
    timer+=dt;
    if(states[s].kind==='contract'&&tween<1){tween=Math.min(1,tween+dt/1.6);draw();return;}
    if(timer>2.2){if(s>=states.length-1)return false;go(s+1);}
  },run=>{play.textContent=run?'Pause':'Play';});
  play.addEventListener('click',()=>{if(loop.running()){loop.stop();return;}if(s>=states.length-1)go(0);loop.start();});
  box.querySelector('[data-burn-next]').addEventListener('click',()=>{loop.stop();go(s+1);});
  box.querySelector('[data-burn-prev]').addEventListener('click',()=>{loop.stop();go(s-1);});
  box.querySelector('[data-burn-reset]').addEventListener('click',()=>{loop.stop();go(0);});
  go(0);
})();

/* ------------------------------------------------------------------ Lesson 8: temperature sensitivity of the rate. */
(function setupTdep(){
  const box=document.querySelector('[data-tdep]');
  if(!box)return;
  const svg=box.querySelector('[data-td-svg]'),tIn=box.querySelector('[data-td-logt]'),tbody=box.querySelector('[data-td-table] tbody');
  const keys=['pp','p14N','a12C','O16'],cls=['ni','co','sum','ox'];
  const tau=(r,t6)=>3*1.22*Math.cbrt(r.z1*r.z1*r.z2*r.z2*r.mu*t6*t6)/(K_KEV*t6);
  const lgRatio=(t0,x)=>r=>{const a=tau(r,t0),b=tau(r,t0*x);return (2*Math.log(b/a)-(b-a))*LOG10E;};
  function draw(){
    const t0=Math.pow(10,Number(tIn.value));
    // Symmetric y range (in powers of ten) set by the steepest curve, so no curve is cut off.
    let top=0;keys.forEach(k=>{top=Math.max(top,Math.abs(lgRatio(t0,0.9)(RX[k])),Math.abs(lgRatio(t0,1.1)(RX[k])));});
    top=Math.max(2,Math.ceil(top/2)*2);const st=niceStep(top,2),yt=[];for(let v=-Math.floor(top/st)*st;v<=top+1e-9;v+=st)yt.push({v,label:powLabel(Math.round(v))});
    const c=makeChart(svg,{x0:0.9,x1:1.1,y0:-top,y1:top,xticks:[0.9,0.95,1,1.05,1.1].map(v=>({v,label:String(v)})),
      yticks:yt,xtitle:'T / T₀',ytitle:'⟨σv⟩(T) / ⟨σv⟩(T₀)'});
    const g=clipRect(svg,'td-clip',c);
    tbody.innerHTML='';
    keys.forEach((k,i)=>{
      const r=RX[k],pts=[];
      for(let j=0;j<=100;j++){const x=0.9+0.2*j/100;pts.push([x,lgRatio(t0,x)(r)]);}
      svgEl('path',{d:pathFrom(pts,c.xs,c.ys),class:'curve '+cls[i]},g);
      const ta=tau(r,t0),nu=(ta-2)/3,f1=Math.pow(10,lgRatio(t0,1.01)(r)),l10=lgRatio(t0,1.1)(r);
      const tr=document.createElement('tr');
      tr.innerHTML='<th scope="row">'+r.label+'</th><td>'+fmt(ta,3)+'</td><td>'+fmt(nu,3)+'</td><td>× '+fmt(f1,3)+'</td><td>× '+fmtLog(l10)+'</td>';
      tbody.appendChild(tr);
    });
    box.querySelector('[data-td-t-out]').textContent=fmt(t0,3)+' (T₀ = '+fmt(t0,3)+' MK)';
  }
  tIn.addEventListener('input',draw);draw();
})();

/* ------------------------------------------------------------------ Lesson 9: electron screening for p + p. */
(function setupScreening(){
  const box=document.querySelector('[data-screen]');
  if(!box)return;
  const pot=box.querySelector('[data-sc-pot]'),svg=box.querySelector('[data-sc-svg]'),eIn=box.querySelector('[data-sc-e]'),rIn=box.querySelector('[data-sc-ra]');
  const b=31.29*Math.sqrt(0.504);                         // 2πη = b/√E for p + p, E in keV
  const m=(E,ue)=>(E/(E+ue))*Math.exp(b/Math.sqrt(E)-b/Math.sqrt(E+ue))-1;
  function draw(){
    const E=Math.pow(10,Number(eIn.value)),ra=Number(rIn.value),ue=0.0144/ra; // keV (e² = 1.44e-10 keV cm, Ra in Å)
    // Schematic potentials (not to scale).
    while(pot.lastChild&&pot.lastChild.tagName!=='title')pot.removeChild(pot.lastChild);
    const X0=60,X1=640,Y0=170,ys=v=>Y0-v*140,xr=r=>X0+r*(X1-X0)/10,Ra=7,u=1/Ra;
    svgEl('line',{x1:X0,x2:X1,y1:Y0,y2:Y0,class:'ax'},pot);svgEl('line',{x1:X0,x2:X0,y1:20,y2:Y0,class:'ax'},pot);
    const bare=[],scr=[];for(let i=0;i<=200;i++){const r=0.9+i*(9.1)/200;bare.push((i?'L':'M')+xr(r).toFixed(1)+' '+ys(Math.min(1.05,1/r)).toFixed(1));scr.push((i?'L':'M')+xr(r).toFixed(1)+' '+ys(r<Ra?Math.min(1.05,1/r-u):0).toFixed(1));}
    svgEl('path',{d:bare.join(' '),class:'curve ref'},pot);svgEl('path',{d:scr.join(' '),class:'curve co'},pot);
    svgEl('line',{x1:xr(Ra),x2:xr(Ra),y1:20,y2:Y0,class:'marker-line'},pot);svgText(pot,xr(Ra)+4,34,'Ra (atomic radius)');
    svgText(pot,xr(1.6),ys(0.66),'bare nucleus',{class:'ax-title'});svgText(pot,xr(3.2),ys(0.19),'screened: lowered by Ue',{class:'ax-title'});
    svgText(pot,X0-6,ys(0)+4,'0',{'text-anchor':'end'});svgText(pot,X1,Y0+16,'r →',{'text-anchor':'end'});
    // Enhancement chart.
    const c=makeChart(svg,{x0:0,x1:2,y0:-4,y1:2,xlog:true,ylog:true,height:260,xticks:[1,2,5,10,20,50,100].map(v=>({v,label:String(v)})),
      yticks:[-4,-3,-2,-1,0,1,2].map(e=>({v:Math.pow(10,e),label:powLabel(e)+' %'})),xtitle:'Es (keV)',ytitle:'enhancement m'});
    const g=clipRect(svg,'sc-clip',c);
    const pts=[];for(let i=0;i<=200;i++){const e=Math.pow(10,2*i/200);pts.push([e,m(e,ue)*100]);}
    svgEl('path',{d:pathFrom(pts,c.xs,c.ys),class:'curve sum'},g);
    [[1,33],[5,2.3],[20,0.21],[100,0.0027]].forEach(([e,v])=>svgEl('circle',{cx:c.xs(e),cy:c.ys(v),r:4,class:'sf-point'},svg));
    svgEl('circle',{cx:c.xs(E),cy:c.ys(m(E,ue)*100),r:5,class:'marker-dot'},svg);
    svgText(svg,c.L+c.pw-6,c.T+14,'dots: values on the slide',{'text-anchor':'end'});
    box.querySelector('[data-sc-e-out]').textContent=fmt(E,3)+' keV';
    box.querySelector('[data-sc-ra-out]').textContent=ra.toFixed(2)+' Å';
    box.querySelector('[data-sc-ue]').textContent=fmt(ue*1000,3)+' eV';
    box.querySelector('[data-sc-m]').textContent=fmt(m(E,ue)*100,3)+' %';
  }
  eIn.addEventListener('input',draw);rIn.addEventListener('input',draw);draw();
})();

/* ------------------------------------------------------------------ Lesson 10: driven oscillator and Breit–Wigner. */
(function setupBW(){
  const box=document.querySelector('[data-bw]');
  if(!box)return;
  const osc=box.querySelector('[data-bw-osc]'),svg=box.querySelector('[data-bw-svg]'),eIn=box.querySelector('[data-bw-e]'),gIn=box.querySelector('[data-bw-g]'),play=box.querySelector('[data-bw-play]'),readout=box.querySelector('[data-bw-readout]');
  const ER=200;let t=0,spring,mass,drive;
  const resp=(E,G)=>(G*G/4)/((E-ER)**2+G*G/4);
  function drawChart(){
    const E=Number(eIn.value),G=Number(gIn.value);
    const c=makeChart(svg,{x0:0,x1:400,y0:0,y1:1.1,height:260,xticks:linTicks(0,400,8),yticks:[0,0.5,1].map(v=>({v,label:String(v)})),xtitle:'Projectile energy E (keV)',ytitle:'σ / σR'});
    const g=clipRect(svg,'bw-clip',c);
    const pts=[];for(let i=0;i<=400;i++)pts.push([i,resp(i,G)]);
    svgEl('path',{d:pathFrom(pts,c.xs,c.ys),class:'curve sum'},g);
    svgEl('line',{x1:c.xs(ER-G/2),x2:c.xs(ER+G/2),y1:c.ys(0.5),y2:c.ys(0.5),class:'bw-fwhm'},g);
    svgText(svg,c.xs(ER+G/2)+6,c.ys(0.5)+4,'Γ (full width at half maximum)');
    svgText(svg,c.xs(ER),c.T+12,'ER',{'text-anchor':'middle'});
    svgEl('line',{x1:c.xs(E),x2:c.xs(E),y1:c.T,y2:c.T+c.ph,class:'marker-line'},svg);
    svgEl('circle',{cx:c.xs(E),cy:c.ys(resp(E,G)),r:5,class:'marker-dot'},svg);
    box.querySelector('[data-bw-e-out]').textContent=E+' keV';
    box.querySelector('[data-bw-g-out]').textContent=G+' keV';
    const r=resp(E,G);
    readout.textContent='σ/σR = '+fmt(r,3)+'. '+(Math.abs(E-ER)<=G/2?'Within Γ/2 of the resonance energy: the system responds strongly.':'Off resonance: the response drops as 1/(E − ER)². A narrower resonance (smaller Γ, longer-lived state since Γτ = ħ) is higher relative to its surroundings but harder to hit.');
  }
  function drawOsc(){
    while(osc.lastChild&&osc.lastChild.tagName!=='title')osc.removeChild(osc.lastChild);
    svgEl('rect',{x:40,y:40,width:12,height:90,class:'bw-wall'},osc);
    svgEl('line',{x1:30,x2:640,y1:132,y2:132,class:'ax'},osc);
    spring=svgEl('path',{class:'bw-spring'},osc);
    mass=svgEl('rect',{y:62,width:60,height:60,rx:6,class:'bw-mass'},osc);
    drive=svgText(osc,620,30,'',{'text-anchor':'end'});
    svgText(osc,330,156,'rest position',{'text-anchor':'middle'});svgEl('line',{x1:330,x2:330,y1:136,y2:146,class:'ax'},osc);
    render();
  }
  function render(){
    const E=Number(eIn.value),G=Number(gIn.value),A=200*Math.sqrt(resp(E,G))+3;
    const xm=330+A*Math.sin(t*2*Math.PI*0.9)-30;
    const n=14,x0=52,x1=xm,pts=['M'+x0+' 92'];for(let i=1;i<n;i++){const x=x0+(x1-x0)*i/n;pts.push('L'+x.toFixed(1)+' '+(92+(i%2?-14:14)));}pts.push('L'+x1.toFixed(1)+' 92');
    spring.setAttribute('d',pts.join(' '));mass.setAttribute('x',xm.toFixed(1));
    drive.textContent='drive energy E = '+E+' keV · amplitude ∝ √(σ/σR)';
  }
  const loop=makeLoop(dt=>{t+=dt;render();},run=>{play.textContent=run?'Pause':'Play';});
  play.addEventListener('click',()=>loop.running()?loop.stop():loop.start());
  [eIn,gIn].forEach(i=>i.addEventListener('input',()=>{drawChart();render();}));
  drawChart();drawOsc();
  if(!reduceMotion)loop.start();else play.textContent='Play';
})();

/* ------------------------------------------------------------------ Lesson 11: resonance strength and low- versus high-energy resonances. */
(function setupStrength(){
  const box=document.querySelector('[data-strength]');
  if(!box)return;
  const svg=box.querySelector('[data-st-svg]'),xIn=box.querySelector('[data-st-gx]'),gIn=box.querySelector('[data-st-gg]');
  function draw(){
    const gx=Math.pow(10,Number(xIn.value)),gg=Number(gIn.value),wg=gx*gg/(gx+gg);
    const c=makeChart(svg,{x0:-12,x1:6,y0:-12,y1:1,xlog:true,ylog:true,height:260,
      xticks:[-12,-9,-6,-3,0,3,6].map(e=>({v:Math.pow(10,e),label:powLabel(e)})),yticks:[-12,-9,-6,-3,0].map(e=>({v:Math.pow(10,e),label:powLabel(e)})),
      xtitle:'Formation width Γx (eV)',ytitle:'ωγ (eV)'});
    const g=clipRect(svg,'st-clip',c);
    const pts=[];for(let i=0;i<=200;i++){const x=Math.pow(10,-12+18*i/200);pts.push([x,x*gg/(x+gg)]);}
    svgEl('path',{d:pathFrom([[1e-12,1e-12],[10,10]],c.xs,c.ys),class:'curve ref'},g);
    svgEl('path',{d:pathFrom([[1e-12,gg],[1e6,gg]],c.xs,c.ys),class:'curve ref'},g);
    svgEl('path',{d:pathFrom(pts,c.xs,c.ys),class:'curve sum'},g);
    svgText(svg,c.xs(1e-9),c.ys(1e-9)-10,'ωγ ≈ ωΓx',{'text-anchor':'middle'});
    svgText(svg,c.xs(1e3),c.ys(gg)-8,'ωγ ≈ ωΓγ',{'text-anchor':'middle'});
    svgEl('circle',{cx:c.xs(gx),cy:c.ys(wg),r:5,class:'marker-dot'},svg);
    box.querySelector('[data-st-gx-out]').textContent=fmt(gx,2)+' eV';
    box.querySelector('[data-st-gg-out]').textContent=gg.toFixed(2)+' eV';
    box.querySelector('[data-st-wg]').textContent=fmt(wg,3)+' eV';
    box.querySelector('[data-st-lim]').textContent=gx>10*gg?'Γγ (resonance near the barrier)':gx<gg/10?'Γx (far below the barrier)':'both widths';
  }
  [xIn,gIn].forEach(i=>i.addEventListener('input',draw));draw();
})();
(function setupResRatio(){
  const box=document.querySelector('[data-resratio]');
  if(!box)return;
  const svg=box.querySelector('[data-rs-svg]'),tIn=box.querySelector('[data-rs-t]'),aIn=box.querySelector('[data-rs-e1]'),bIn=box.querySelector('[data-rs-e2]');
  function draw(){
    const t6=Number(tIn.value),kt=K_KEV*t6,e1=Number(aIn.value),e2=Number(bIn.value);
    const lg=E=>-E/kt*LOG10E,ymin=Math.min(-10,Math.floor(lg(3000)/50)*50);
    const st=niceStep(-ymin,5),yt=[];for(let v=0;v>=ymin;v-=st)yt.push({v,label:powLabel(v)});
    const c=makeChart(svg,{x0:0,x1:3000,y0:ymin,y1:0,height:260,xticks:linTicks(0,3000,6),yticks:yt,xtitle:'Resonance energy ER (keV)',ytitle:'e^(−ER/kT)'});
    const g=clipRect(svg,'rs-clip',c);
    svgEl('path',{d:pathFrom([[0,0],[3000,lg(3000)]],c.xs,c.ys),class:'curve ni'},g);
    [[e1,'E₁'],[e2,'E₂']].forEach(([e,l])=>{svgEl('circle',{cx:c.xs(e),cy:c.ys(lg(e)),r:5,class:'marker-dot'},svg);svgText(svg,c.xs(e)+8,c.ys(lg(e))-6,l);});
    box.querySelector('[data-rs-t-out]').textContent=t6;
    box.querySelector('[data-rs-e1-out]').textContent=e1+' keV';
    box.querySelector('[data-rs-e2-out]').textContent=e2+' keV';
    box.querySelector('[data-rs-kt]').textContent=fmtKeV(kt);
    box.querySelector('[data-rs-ratio]').textContent=fmtLog((e2-e1)/kt*LOG10E);
  }
  [tIn,aIn,bIn].forEach(i=>i.addEventListener('input',draw));draw();
})();

/* ------------------------------------------------------------------ Lesson 12: approach to equilibrium (Saha). */
(function setupSaha(){
  const box=document.querySelector('[data-saha]');
  if(!box)return;
  const svg=box.querySelector('[data-sa-svg]'),tauIn=box.querySelector('[data-sa-tau]'),play=box.querySelector('[data-sa-play]'),readout=box.querySelector('[data-sa-readout]');
  const P=1;let TMAX=10,t=10,c,curve,dot;
  const N=(tt,tau)=>P*tau*(1-Math.exp(-tt/tau));
  function draw(){
    const tau=Number(tauIn.value);
    TMAX=Math.max(6,Math.ceil(6*tau));t=Math.min(t,TMAX); // about six lifetimes, so equilibrium is always reached
    c=makeChart(svg,{x0:0,x1:TMAX,y0:0,y1:4.4,height:260,xticks:linTicks(0,TMAX,5),yticks:[0,1,2,3,4].map(v=>({v,label:String(v)})),xtitle:'time (arbitrary units)',ytitle:'N₁₂ (arbitrary units)'});
    svgEl('line',{x1:c.xs(0),x2:c.xs(TMAX),y1:c.ys(P*tau),y2:c.ys(P*tau),class:'marker-line'},svg);
    svgText(svg,c.xs(TMAX)-4,c.ys(P*tau)-6,'equilibrium N = Pτb',{'text-anchor':'end'});
    curve=svgEl('path',{class:'curve co'},svg);dot=svgEl('circle',{r:5,class:'marker-dot'},svg);
    box.querySelector('[data-sa-tau-out]').textContent=tau.toFixed(1);
    render();
  }
  function render(){
    const tau=Number(tauIn.value),pts=[];for(let i=0;i<=200;i++){const tt=t*i/200;pts.push([tt,N(tt,tau)]);}
    curve.setAttribute('d',pathFrom(pts,c.xs,c.ys));dot.setAttribute('cx',c.xs(t));dot.setAttribute('cy',c.ys(N(t,tau)));
    const n=N(t,tau);
    box.querySelector('[data-sa-p]').textContent=P.toFixed(2);
    box.querySelector('[data-sa-d]').textContent=(n/tau).toFixed(2);
    box.querySelector('[data-sa-n]').textContent=(n/(P*tau)*100).toFixed(1)+' %';
    readout.textContent=n/(P*tau)<0.99?'Production exceeds decay, so the population of the state is still growing.':'Equilibrium: as many nuclei enter the state per unit time as leave it. A longer-lived state (larger τb) holds a larger population.';
  }
  const loop=makeLoop(dt=>{t=Math.min(TMAX,t+dt*TMAX/4);render();if(t>=TMAX)return false;},run=>{play.textContent=run?'Running…':'Play';});
  play.addEventListener('click',()=>{if(reduceMotion){t=TMAX;render();return;}t=0;render();loop.start();});
  tauIn.addEventListener('input',()=>{loop.stop();t=1e9;draw();});
  draw();
})();
