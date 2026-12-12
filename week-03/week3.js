/* Week 3 page script. No external libraries. Each widget is set up only if its markup is present. */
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

/* ------------------------------------------------------------------ Week 3 helpers. */
const LOG10E=Math.LOG10E;
/* Format a number given by its base-10 logarithm, so values far below 1e-308 still display. */
function fmtLog(lg,digits){
  if(!isFinite(lg))return '0';
  if(lg>-300&&lg<300)return fmt(Math.pow(10,lg),digits||2);
  const e=Math.floor(lg),m=Math.pow(10,lg-e);
  return m.toFixed(1)+' × '+powLabel(e);
}
function fmtTime(s){
  if(!isFinite(s))return '—';
  const yr=3.156e7;
  if(s<60)return fmt(s,3)+' s';
  if(s<3600)return fmt(s,3)+' s ('+fmt(s/60,2)+' min)';
  if(s<86400)return fmt(s,3)+' s ('+fmt(s/3600,2)+' h)';
  if(s<yr)return fmt(s,3)+' s ('+fmt(s/86400,2)+' days)';
  return fmt(s,3)+' s ('+fmt(s/yr,2)+' years)';
}
function fmtTemp(t9){
  const K=t9*1e9;
  if(K<1e9)return fmt(K/1e6,3)+' million K (T₉ = '+fmt(t9,3)+')';
  return fmt(t9,3)+' billion K (T₉ = '+fmt(t9,3)+')';
}
function fmtEnergyMeV(e){return e<1?fmt(e*1000,3)+' keV':fmt(e,3)+' MeV';}
/* A "nice" tick step (1, 2 or 5 × 10ⁿ) giving about n ticks over a span. */
function niceStep(span,n){
  const raw=span/n,p=Math.pow(10,Math.floor(Math.log10(raw))),f=raw/p;
  return (f<1.5?1:f<3.5?2:f<7.5?5:10)*p;
}
/* Decade tick values from y0 (a negative power of ten) up to 0, about n ticks. */
function decadeTicks(y0,n){
  const raw=-y0/n,p=Math.pow(10,Math.floor(Math.log10(raw))),f=raw/p,st=(f<1.5?1:f<3.5?2:f<7.5?5:10)*p,out=[];
  for(let v=0;v>=y0-1e-9;v-=st)out.push(v);
  return out;
}
const K_MEV=0.086173; // kT in MeV per T9

/* ------------------------------------------------------------------ Lesson 1: the factor E e^(−E/kT). */
(function setupKT(){
  const box=document.querySelector('[data-kt-widget]');
  if(!box)return;
  const svg=box.querySelector('[data-kt-svg]'),slider=box.querySelector('[data-kt-logt]'),out=box.querySelector('[data-kt-t-out]');
  const presets=[...box.querySelectorAll('[data-kt-preset]')];
  let exact=0.015; // a preset's exact T9, so the slider's rounding does not change the displayed values
  function draw(){
    const t9=exact||Math.pow(10,Number(slider.value)),kt=K_MEV*t9; // MeV
    const useMeV=kt*6>=2,unit=useMeV?'MeV':'keV',scale=useMeV?1:1000;
    const xmax=6*kt*scale,step=niceStep(xmax,6);
    const ticks=[];for(let v=0;v<=xmax+1e-9;v+=step)ticks.push({v,label:String(Number(v.toPrecision(6)))});
    const c=makeChart(svg,{x0:0,x1:xmax,y0:0,y1:1.1,xticks:ticks,
      yticks:[0,0.25,0.5,0.75,1].map(v=>({v,label:String(v)})),
      xtitle:'Centre-of-mass energy E ('+unit+')',ytitle:'E e^(−E/kT), peak = 1'});
    const pts=[];for(let i=0;i<=240;i++){const x=xmax*i/240,u=x/(kt*scale);pts.push([x,u*Math.exp(1-u)]);}
    svgEl('path',{d:pathFrom(pts,c.xs,c.ys),class:'curve ni'},svg);
    const px=c.xs(kt*scale);
    svgEl('line',{x1:px,x2:px,y1:c.ys(1),y2:c.T+c.ph,class:'marker-line'},svg);
    svgEl('circle',{cx:px,cy:c.ys(1),r:5,class:'marker-dot'},svg);
    svgText(svg,px+8,c.ys(1)-6,'peak at E = kT');
    // The linear-rise and exponential-fall regimes, labelled at the ends of the curve.
    svgText(svg,c.xs(0.5*kt*scale),c.ys(0.3),'rises ∝ E',{class:'ax-title'});
    svgText(svg,c.xs(3.6*kt*scale),c.ys(0.42),'falls ∝ e^(−E/kT)',{class:'ax-title'});
    out.textContent=fmt(t9,3);
    box.querySelector('[data-kt-tk]').textContent=fmtTemp(t9);
    box.querySelector('[data-kt-kt]').textContent=fmtEnergyMeV(kt);
    box.querySelector('[data-kt-peak]').textContent='E = kT = '+fmtEnergyMeV(kt);
    presets.forEach(b=>b.classList.toggle('active',Number(b.dataset.ktPreset)===exact));
  }
  presets.forEach(b=>{b.addEventListener('click',()=>{exact=Number(b.dataset.ktPreset);slider.value=Math.log10(exact).toFixed(3);draw();});});
  slider.addEventListener('input',()=>{exact=0;draw();});draw();
})();

/* ------------------------------------------------------------------ Lesson 2: thermal velocity v_T. */
(function setupVT(){
  const box=document.querySelector('[data-vt-widget]');
  if(!box)return;
  const tIn=box.querySelector('[data-vt-t]'),aIn=box.querySelector('[data-vt-a]');
  function update(){
    const t9=Number(tIn.value),A=Number(aIn.value),kt=K_MEV*t9;
    const mu=1.0087*A/(A+1.0087);
    const v=2.99792e5*Math.sqrt(2*kt/(mu*931.494)); // km/s
    box.querySelector('[data-vt-t-out]').textContent=t9.toFixed(2);
    box.querySelector('[data-vt-a-out]').textContent=A;
    box.querySelector('[data-vt-kt]').textContent=fmtEnergyMeV(kt);
    box.querySelector('[data-vt-mu]').textContent=mu.toFixed(4)+' u';
    box.querySelector('[data-vt-v]').textContent=fmt(v,3)+' km/s ('+fmt(v*1e5,3)+' cm/s)';
  }
  tIn.addEventListener('input',update);aIn.addEventListener('input',update);update();
})();

/* ------------------------------------------------------------------ Lesson 3: Planck photon spectrum and the fraction above a threshold. */
(function setupPlanck(){
  const box=document.querySelector('[data-planck-widget]');
  if(!box)return;
  const svg=box.querySelector('[data-pl-svg]'),tIn=box.querySelector('[data-pl-t]'),qIn=box.querySelector('[data-pl-q]'),readout=box.querySelector('[data-pl-readout]');
  const ZETA3=1.2020569,HC=1.23984e-10; // hc in MeV cm
  const XPEAK=1.5936; // maximum of x²/(eˣ−1)
  const fPeak=XPEAK*XPEAK/Math.expm1(XPEAK);
  /* log10 of the fraction of photons with x = E/kT ≥ q: ∫q^∞ x²/(eˣ−1)dx / 2ζ(3). */
  function logFraction(q){
    if(q>40)return -q*LOG10E+Math.log10(q*q+2*q+2)-Math.log10(2*ZETA3);
    let s=0;
    for(let n=1;n<=400;n++){const t=Math.exp(-n*q)*(q*q/n+2*q/(n*n)+2/(n*n*n));s+=t;if(t<1e-16*s)break;}
    return Math.log10(s/(2*ZETA3));
  }
  /* log10 of x²/(eˣ−1) relative to its peak. */
  const logRel=x=>x>50?(2*Math.log10(x)-x*LOG10E-Math.log10(fPeak)):Math.log10(x*x/Math.expm1(x)/fPeak);
  function draw(){
    const t9=Number(tIn.value),Q=Number(qIn.value),kt=K_MEV*t9;
    // The lower limit follows the spectrum down to 10 MeV, so the whole curve and the threshold region stay on the chart.
    const Y0=Math.min(-30,Math.floor(logRel(10/kt)/10)*10);
    // The y axis is in powers of ten (log10 units), so values far below 1e-308 can still be placed.
    const c=makeChart(svg,{x0:0,x1:10,y0:Y0,y1:0,
      xticks:[0,1,2,3,4,5,6,7,8,9,10].map(v=>({v,label:String(v)})),
      yticks:decadeTicks(Y0,6).map(e=>({v:e,label:powLabel(e)})),
      xtitle:'Photon energy E (MeV)',ytitle:'Photons per MeV, relative to peak'});
    const clip=svgEl('clipPath',{id:'pl-clip'},svg);svgEl('rect',{x:c.L,y:c.T,width:c.pw,height:c.ph},clip);
    const cg=svgEl('g',{'clip-path':'url(#pl-clip)'},svg);
    const yAt=E=>c.T+c.ph-(Math.max(logRel(E/kt),Y0-1)-Y0)/(0-Y0)*c.ph;
    const pts=[];for(let i=1;i<=400;i++){const E=10*i/400;pts.push(c.xs(E).toFixed(1)+' '+yAt(E).toFixed(1));}
    const d0=pts.map((p,i)=>(i?'L':'M')+p).join(' ');
    // Shade the part of the spectrum above the threshold.
    const sh=[];for(let i=0;i<=200;i++){const E=Q+(10-Q)*i/200;sh.push(c.xs(E).toFixed(1)+' '+yAt(E).toFixed(1));}
    svgEl('path',{d:'M'+c.xs(Q)+' '+(c.T+c.ph)+' L'+sh.join(' L')+' L'+c.xs(10)+' '+(c.T+c.ph)+' Z',class:'pl-shade'},cg);
    svgEl('path',{d:d0,class:'curve co'},cg);
    const qx=c.xs(Q);
    svgEl('line',{x1:qx,x2:qx,y1:c.T,y2:c.T+c.ph,class:'marker-line'},svg);
    if(Q>7.5)svgText(svg,qx-6,c.T+14,'threshold |Q|',{'text-anchor':'end'});else svgText(svg,qx+6,c.T+14,'threshold |Q|');
    const lf=logFraction(Q/kt);
    const nTot=16*Math.PI*ZETA3*Math.pow(kt/HC,3);
    tIn.parentElement.querySelector('[data-pl-t-out]').textContent=t9.toFixed(2);
    qIn.parentElement.querySelector('[data-pl-q-out]').textContent=Q.toFixed(2);
    box.querySelector('[data-pl-kt]').textContent=fmtEnergyMeV(kt);
    box.querySelector('[data-pl-peak]').textContent='E ≈ 1.59 kT = '+fmtEnergyMeV(XPEAK*kt);
    box.querySelector('[data-pl-frac]').textContent=fmtLog(lf);
    const lAbove=lf+Math.log10(nTot);
    let msg='At T₉ = '+t9.toFixed(2)+' there are about '+fmt(nTot,2)+' photons per cm³. ';
    if(lAbove>=0)msg+='About '+fmtLog(lAbove)+' of them per cm³ have enough energy to break a nucleus with |Q| = '+Q.toFixed(2)+' MeV.';
    else msg+='On average fewer than one photon per cm³ ('+fmtLog(lAbove)+') is above |Q| = '+Q.toFixed(2)+' MeV, so photodisintegration of this nucleus is negligible here.';
    readout.textContent=msg;
  }
  tIn.addEventListener('input',draw);qIn.addEventListener('input',draw);draw();
})();

/* ------------------------------------------------------------------ Lesson 4: number density from matter density. */
(function setupNX(){
  const box=document.querySelector('[data-nx-widget]');
  if(!box)return;
  const rIn=box.querySelector('[data-nx-rho]'),xIn=box.querySelector('[data-nx-x]'),mIn=box.querySelector('[data-nx-m]');
  function update(){
    const rho=Math.pow(10,Number(rIn.value)),X=Number(xIn.value),M=Number(mIn.value);
    box.querySelector('[data-nx-rho-out]').textContent=fmt(rho,3)+' g/cm³';
    box.querySelector('[data-nx-x-out]').textContent=X.toFixed(2);
    box.querySelector('[data-nx-y]').textContent=fmt(X/M,4)+' mol/g';
    box.querySelector('[data-nx-n]').textContent=fmt(rho*6.02214e23*X/M,3)+' cm⁻³';
  }
  [rIn,xIn].forEach(i=>i.addEventListener('input',update));mIn.addEventListener('change',update);update();
})();

/* ------------------------------------------------------------------ Lesson 6: inverse-to-forward rate ratio e^(−11.605 Q/T9). */
(function setupRatio(){
  const box=document.querySelector('[data-ratio-widget]');
  if(!box)return;
  const svg=box.querySelector('[data-rr-svg]'),qIn=box.querySelector('[data-rr-q]'),tIn=box.querySelector('[data-rr-logt]');
  function draw(){
    const Q=Number(qIn.value),lt=Number(tIn.value),t9=Math.pow(10,lt),kt=K_MEV*t9;
    // The lower limit follows the curve at the lowest temperature shown (0.1 GK), so it is never cut off.
    const Y0=Math.min(-10,Math.floor(-11.605*Q/0.1*LOG10E/10)*10);
    // The y axis is in powers of ten (log10 units), so values far below 1e-308 can still be placed.
    const c=makeChart(svg,{x0:-1,x1:1,y0:Y0,y1:0,xlog:true,
      xticks:[0.1,0.2,0.5,1,2,5,10].map(v=>({v,label:String(v)})),
      yticks:decadeTicks(Y0,6).map(e=>({v:e,label:powLabel(e)})),
      xtitle:'Temperature T₉ (GK)',ytitle:'e^(−Q/kT)'});
    const clip=svgEl('clipPath',{id:'rr-clip'},svg);svgEl('rect',{x:c.L,y:c.T,width:c.pw,height:c.ph},clip);
    const cg=svgEl('g',{'clip-path':'url(#rr-clip)'},svg);
    const lg=T=>-11.605*Q/T*LOG10E;
    const yv=T=>c.T+c.ph-(Math.max(lg(T),Y0-2)-Y0)/(0-Y0)*c.ph;
    const pts=[];for(let i=0;i<=200;i++){const T=Math.pow(10,-1+2*i/200);pts.push((i?'L':'M')+c.xs(T).toFixed(1)+' '+yv(T).toFixed(1));}
    svgEl('path',{d:pts.join(' '),class:'curve ni'},cg);
    const x=c.xs(t9);
    svgEl('line',{x1:x,x2:x,y1:c.T,y2:c.T+c.ph,class:'marker-line'},svg);
    svgEl('circle',{cx:x,cy:yv(t9),r:5,class:'marker-dot'},svg);
    box.querySelector('[data-rr-q-out]').textContent=Q.toFixed(2)+' MeV';
    box.querySelector('[data-rr-t-out]').textContent=fmt(t9,3);
    box.querySelector('[data-rr-kt]').textContent=fmtEnergyMeV(kt);
    box.querySelector('[data-rr-qkt]').textContent=fmt(Q/kt,3);
    box.querySelector('[data-rr-ratio]').textContent=fmtLog(lg(t9));
  }
  qIn.addEventListener('input',draw);tIn.addEventListener('input',draw);draw();
})();

/* ------------------------------------------------------------------ Lesson 9: lifetime against reaction versus decay. */
(function setupLifetime(){
  const box=document.querySelector('[data-life-widget]');
  if(!box)return;
  const rIn=box.querySelector('[data-life-rho]'),xIn=box.querySelector('[data-life-x]'),sIn=box.querySelector('[data-life-sv]'),hIn=box.querySelector('[data-life-half]');
  function update(){
    const rho=Math.pow(10,Number(rIn.value)),X=Number(xIn.value),sv=Math.pow(10,Number(sIn.value)),half=Number(hIn.value);
    const tr=1/(rho*X/1.0078*sv),td=half/Math.LN2,tt=1/(1/tr+1/td);
    box.querySelector('[data-life-rho-out]').textContent=fmt(rho,3)+' g/cm³';
    box.querySelector('[data-life-x-out]').textContent=X.toFixed(2);
    box.querySelector('[data-life-sv-out]').textContent=fmt(sv,3);
    box.querySelector('[data-life-half-out]').textContent=half.toFixed(1)+' s';
    box.querySelector('[data-life-tr]').textContent=fmtTime(tr);
    box.querySelector('[data-life-td]').textContent=fmtTime(td);
    box.querySelector('[data-life-tt]').textContent=fmtTime(tt);
    const share=(1/tr)/(1/tr+1/td)*100;
    let msg;
    if(share>=90)msg='The reaction dominates: '+share.toFixed(share>99.9?2:1)+' % of the nuclei are destroyed by it before they can decay.';
    else if(share>10)msg='Both processes matter: '+share.toFixed(0)+' % are destroyed by the reaction and '+(100-share).toFixed(0)+' % decay.';
    else msg='Decay dominates: '+(100-share).toFixed(share<0.1?2:1)+' % of the nuclei decay before the reaction can destroy them.';
    box.querySelector('[data-life-readout]').textContent=msg;
  }
  [rIn,xIn,sIn,hIn].forEach(i=>i.addEventListener('input',update));update();
})();
