/* Week 2 page script. No external libraries. Each widget is set up only if its markup is present. */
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

/* ------------------------------------------------------------------ Generic tab groups (radiation comparison, Q-value methods). */
(function setupRadiationTabs(){
  const box=document.querySelector('[data-radiation-compare]');
  if(!box)return;
  const text={
    gamma:'Gamma rays carry no charge, but they are electromagnetic. They interact by the photoelectric effect, Compton scattering or pair production. Each process produces electrons, and those electrons create the detector signal.',
    charged:'Charged particles (α, protons, electrons, positrons, heavy ions) have mass and charge. Coulomb interactions ionise and excite atoms all along the track, so they deposit energy continuously and are easy to detect.',
    neutrino:'Neutrinos interact only through the weak force: neither electromagnetically nor through the strong force. Almost all of them cross the detector, and the whole star, without depositing any energy. Huge detectors and long measuring times are needed to catch a few.'
  };
  const buttons=[...box.querySelectorAll('[data-rc]')];
  const readout=box.querySelector('[data-rc-readout]');
  buttons.forEach(b=>b.addEventListener('click',()=>{
    buttons.forEach(o=>{const on=o===b;o.classList.toggle('active',on);o.setAttribute('aria-selected',on);});
    box.querySelectorAll('[data-rc-scene]').forEach(g=>{if(g.dataset.rcScene===b.dataset.rc)g.removeAttribute('hidden');else g.setAttribute('hidden','');});
    readout.textContent=text[b.dataset.rc];
  }));
})();
(function setupQTabs(){
  const box=document.querySelector('[data-q-tabs]');
  if(!box)return;
  const buttons=[...box.querySelectorAll('[data-q-tab]')];
  buttons.forEach(b=>b.addEventListener('click',()=>{
    buttons.forEach(o=>{const on=o===b;o.classList.toggle('active',on);o.setAttribute('aria-selected',on);});
    box.querySelectorAll('[data-q-panel]').forEach(p=>{p.hidden=p.dataset.qPanel!==b.dataset.qTab;});
  }));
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

/* ------------------------------------------------------------------ Lesson 2: Ni-56 → Co-56 → Fe-56 activity toy model. */
(function setupLightCurve(){
  const box=document.querySelector('[data-light-curve]');
  if(!box)return;
  const svg=box.querySelector('[data-lc-svg]'),slider=box.querySelector('[data-lc-time]'),out=box.querySelector('[data-lc-time-out]'),readout=box.querySelector('[data-lc-readout]');
  const LN2=Math.log(2),tNi=6.075,tCo=77.236,lNi=LN2/tNi,lCo=LN2/tCo;
  // Activities in units of the initial Ni-56 activity λNi·N0 (so A_Ni(0) = 1).
  const aNi=t=>Math.exp(-lNi*t);
  const aCo=t=>(lCo/(lCo-lNi))*(Math.exp(-lNi*t)-Math.exp(-lCo*t));
  const Y0=-4,Y1=0;
  const c=makeChart(svg,{x0:0,x1:400,y0:Y0,y1:Y1,ylog:true,
    xticks:[0,50,100,150,200,250,300,350,400].map(v=>({v,label:String(v)})),
    yticks:[-4,-3,-2,-1,0].map(e=>({v:Math.pow(10,e),label:powLabel(e)})),
    xtitle:'Days after the explosion',ytitle:'Decays per day (relative)'});
  const clip=svgEl('clipPath',{id:'lc-clip'},svg);svgEl('rect',{x:c.L,y:c.T,width:c.pw,height:c.ph},clip);
  const pts=f=>{const a=[];for(let t=0;t<=400;t+=1){const v=f(t);if(v>Math.pow(10,Y0-0.3))a.push([t,v]);}return a;};
  const cg=svgEl('g',{'clip-path':'url(#lc-clip)'},svg);
  svgEl('path',{d:pathFrom(pts(aNi),c.xs,c.ys),class:'curve ni'},cg);
  svgEl('path',{d:pathFrom(pts(aCo),c.xs,c.ys),class:'curve co'},cg);
  svgEl('path',{d:pathFrom(pts(t=>aNi(t)+aCo(t)),c.xs,c.ys),class:'curve sum'},cg);
  const mline=svgEl('line',{y1:c.T,y2:c.T+c.ph,class:'marker-line'},svg);
  const mdot=svgEl('circle',{r:5,class:'marker-dot'},svg);
  function update(){
    const t=Number(slider.value);out.textContent=t;
    const n=aNi(t),co=aCo(t),tot=n+co,x=c.xs(t);
    mline.setAttribute('x1',x);mline.setAttribute('x2',x);
    mdot.setAttribute('cx',x);mdot.setAttribute('cy',c.ys(Math.max(tot,Math.pow(10,Y0))));
    const coShare=co/tot*100;
    let msg=`Day ${t}: ⁵⁶Ni activity ${fmt(n)}, ⁵⁶Co activity ${fmt(co)} (relative to the initial ⁵⁶Ni activity). `;
    if(coShare<50)msg+=`Most decays are still from ⁵⁶Ni (${(100-coShare).toFixed(0)} %).`;
    else if(coShare<99)msg+=`⁵⁶Co now supplies ${coShare.toFixed(0)} % of the decays.`;
    else msg+=`Essentially all decays (${coShare.toFixed(1)} %) are from ⁵⁶Co, so the total falls by half every 77 days: a straight line on this log scale.`;
    readout.textContent=msg;
  }
  slider.addEventListener('input',update);update();
})();

/* ------------------------------------------------------------------ Lesson 3: chart of the lightest nuclides. */
(function setupNuclideChart(){
  const box=document.querySelector('[data-nuclide-chart]');
  if(!box)return;
  const svg=box.querySelector('[data-nc-svg]'),readout=box.querySelector('[data-nc-readout]');
  const sym=['n','H','He','Li','Be','B','C','N','O'];
  const name=['neutron','hydrogen','helium','lithium','beryllium','boron','carbon','nitrogen','oxygen'];
  // [Z, N, status]  S = stable, R = radioactive, U = unbound.
  const data=[[0,1,'R'],[1,0,'S'],[1,1,'S'],[1,2,'R'],[2,1,'S'],[2,2,'S'],[2,3,'U'],[2,4,'R'],[2,6,'R'],
    [3,2,'U'],[3,3,'S'],[3,4,'S'],[3,5,'R'],[3,6,'R'],[4,3,'R'],[4,4,'U'],[4,5,'S'],[4,6,'R'],[4,7,'R'],
    [5,3,'R'],[5,4,'U'],[5,5,'S'],[5,6,'S'],[5,7,'R'],[6,3,'R'],[6,4,'R'],[6,5,'R'],[6,6,'S'],[6,7,'S'],[6,8,'R'],
    [7,5,'R'],[7,6,'R'],[7,7,'S'],[7,8,'S'],[7,9,'R'],[8,6,'R'],[8,7,'R'],[8,8,'S'],[8,9,'S'],[8,10,'S'],[8,11,'R']];
  const special={'2,3':'⁵He is unbound: it breaks up almost at once into ⁴He + n.','3,2':'⁵Li is unbound: it breaks up almost at once into ⁴He + p.',
    '4,4':'⁸Be is unbound by about 92 keV and splits into two α particles within about 10⁻¹⁶ s. It is the first step of the triple-alpha reaction.',
    '5,4':'⁹B is unbound: it breaks up into a proton and two α particles.','0,1':'A free neutron is radioactive: it decays to a proton with a half-life of the order of minutes.',
    '2,2':'⁴He, the α particle, is exceptionally tightly bound. It is the building block of the triple-alpha reaction.','6,6':'¹²C is stable. It is produced in stars by the triple-alpha reaction, which bypasses A = 5 and A = 8.'};
  const statusText={S:'stable',R:'radioactive',U:'unbound'};
  const cls={S:'stable',R:'radioactive',U:'unbound'};
  const CW=46,CH=36,X0=72,Y0=10,NMAX=11,ZMAX=8;
  const cx=n=>X0+n*CW,cy=z=>Y0+(ZMAX-z)*CH;
  const defs=svgEl('defs',{},svg);
  const mk=svgEl('marker',{id:'nc-arrow',viewBox:'0 0 10 10',refX:8,refY:5,markerWidth:6,markerHeight:6,orient:'auto-start-reverse'},defs);
  svgEl('path',{d:'M0 0 L10 5 L0 10 z',fill:'#f2c77b'},mk);
  // axes and labels
  for(let z=0;z<=ZMAX;z++)svgText(svg,X0-10,cy(z)+CH/2+4,sym[z]+'  '+z,{'text-anchor':'end',class:'anim-small'});
  for(let n=0;n<=NMAX;n++)svgText(svg,cx(n)+CW/2,Y0+(ZMAX+1)*CH+16,String(n),{'text-anchor':'middle',class:'anim-small'});
  svgText(svg,X0+(NMAX+1)*CW/2,Y0+(ZMAX+1)*CH+34,'Number of neutrons N',{'text-anchor':'middle',class:'anim-small'});
  svgText(svg,14,Y0+(ZMAX+1)*CH/2,'Number of protons Z',{'text-anchor':'middle',class:'anim-small',transform:`rotate(-90 14 ${Y0+(ZMAX+1)*CH/2})`});
  svgEl('line',{x1:cx(0),y1:cy(0)+CH,x2:cx(ZMAX+1),y2:cy(ZMAX),class:'nc-nz'},svg);
  svgText(svg,cx(0)+6,cy(0)+CH-8,'N = Z ↗',{class:'anim-small'});
  // diagonals for A = 5 and A = 8 (cells with Z + N = A)
  const diag={};
  [5,8].forEach(A=>{diag[A]=svgEl('line',{class:'nc-diag'},svg);
    // The line runs through the centres of the cells with N + Z = A, slightly extended at both ends.
    diag[A].setAttribute('x1',cx(Math.max(0,A-ZMAX))+CW/2-18);diag[A].setAttribute('y1',cy(Math.min(ZMAX,A))+CH/2-14);
    diag[A].setAttribute('x2',cx(A)+CW/2+18);diag[A].setAttribute('y2',cy(0)+CH/2+14);});
  const cells=[];
  data.forEach(([z,n,s])=>{
    const A=z+n;
    const g=svgEl('g',{class:'nc-cell '+cls[s],tabindex:0,role:'button','aria-label':`${sym[z]}${A}: ${z===0?'neutron':name[z]+'-'+A}, Z ${z}, N ${n}, A ${A}, ${statusText[s]}`},svg);
    svgEl('rect',{x:cx(n)+2,y:cy(z)+2,width:CW-4,height:CH-4,rx:4},g);
    svgText(g,cx(n)+CW/2,cy(z)+CH/2+1,sym[z],{'text-anchor':'middle'});
    svgText(g,cx(n)+CW/2,cy(z)+CH/2+13,String(A),{'text-anchor':'middle',class:'nc-a'});
    g.dataset.a=A;g.dataset.key=z+','+n;
    const select=()=>{
      cells.forEach(c=>c.classList.remove('selected'));g.classList.add('selected');
      const label=z===0?'neutron (n)':`${A}${sym[z]} (${name[z]}-${A})`;
      readout.textContent=`${label}: Z = ${z}, N = ${n}, A = ${A}, ${statusText[s]}. `+(special[g.dataset.key]||(s==='S'?'Shaded boxes in the lecture chart are stable isotopes.':''));
    };
    g.addEventListener('click',select);
    g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select();}});
    cells.push(g);
  });
  // triple-alpha path: 4He → 8Be → 12C
  const p=(z,n)=>[cx(n)+CW/2,cy(z)+CH/2];
  const [ax,ay]=p(2,2),[bx,by]=p(4,4),[ccx,ccy]=p(6,6);
  const path=svgEl('path',{d:`M${ax+12} ${ay-9} L${bx-12} ${by+9} M${bx+12} ${by-9} L${ccx-14} ${ccy+10}`,class:'nc-path'},svg);
  const buttons=[...box.querySelectorAll('[data-nc-highlight]')];
  function apply(mode){
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.ncHighlight===mode&&mode!=='none')));
    cells.forEach(c=>c.classList.remove('hl'));
    Object.values(diag).forEach(d=>d.classList.remove('on'));
    path.classList.remove('on');svg.classList.remove('dimmed');
    if(mode==='5'||mode==='8'){
      svg.classList.add('dimmed');diag[mode].classList.add('on');
      cells.filter(c=>c.dataset.a===mode).forEach(c=>c.classList.add('hl'));
      readout.textContent=mode==='5'?'A = 5: ⁵He and ⁵Li exist only as unbound states and fall apart almost immediately. No stable nucleus has A = 5.':'A = 8: ⁸Li and ⁸B are radioactive and ⁸Be is unbound (it splits into two α particles). No stable nucleus has A = 8.';
    }else if(mode==='path'){
      svg.classList.add('dimmed');path.classList.add('on');
      cells.filter(c=>['2,2','4,4','6,6'].includes(c.dataset.key)).forEach(c=>c.classList.add('hl'));
      readout.textContent='Triple-alpha path: ⁴He + ⁴He → ⁸Be (unbound, but it lives long enough), then ⁸Be + ⁴He → ¹²C. Nucleosynthesis jumps from A = 4 straight to A = 12.';
    }else{
      readout.textContent='Select any box. Stable isotopes exist for A = 1, 2, 3, 4, 6, 7, 9, 10, 11 … but not for A = 5 or A = 8.';
    }
  }
  buttons.forEach(b=>b.addEventListener('click',()=>apply(b.dataset.ncHighlight)));
})();

/* ------------------------------------------------------------------ Lesson 3: triple-alpha steps. */
(function setupTripleAlpha(){
  const box=document.querySelector('[data-triple-alpha]');
  if(!box)return;
  const svg=box.querySelector('svg'),label=box.querySelector('[data-ta-label]'),readout=box.querySelector('.animation-readout');
  const text={
    0:['Press “Step 1” to begin','Two alpha particles approach each other.'],
    1:['Step 1: α + α ⇄ ⁸Be','Two α particles fuse to ⁸Be. ⁸Be is unbound and usually splits back into two α particles within about 10⁻¹⁶ s. In a star full of α particles, a third α can still arrive before that happens.'],
    2:['Step 2: ⁸Be + α → ¹²C','⁸Be captures a third α. The capture is fast because ¹²C has a 0⁺ resonance near 7.7 MeV, the Hoyle state. A small fraction of the excited ¹²C de-excites by gamma emission to stable ¹²C, bypassing A = 5 and A = 8.']
  };
  box.querySelectorAll('[data-ta-step]').forEach(b=>b.addEventListener('click',()=>{
    let s=b.dataset.taStep;
    if(s==='2'&&svg.dataset.stage!=='1'&&svg.dataset.stage!=='2'){svg.dataset.stage='1';setTimeout(()=>{svg.dataset.stage='2';},reduceMotion?0:1500);}
    else svg.dataset.stage=s;
    label.textContent=text[s][0];readout.textContent=text[s][1];
  }));
})();

/* ------------------------------------------------------------------ Lesson 4: H-R diagram + Stefan–Boltzmann calculator. */
const HR={};
(function setupHR(){
  const box=document.querySelector('[data-hr-widget]');
  if(!box)return;
  const svg=box.querySelector('[data-hr-svg]'),readout=box.querySelector('[data-hr-readout]');
  const TSUN=5772;
  const lt=Math.log10;
  // x: log T from 4.75 (≈56,000 K) at the left to 3.38 (≈2,400 K) at the right; y: log L from -5 to 6.6.
  const c=makeChart(svg,{height:430,top:30,x0:lt(56000),x1:lt(2400),xlog:true,y0:-5,y1:6.6,ylog:true,
    xticks:[40000,20000,10000,6000,4000].map(v=>({v,label:v.toLocaleString('en-US')+' K'})),
    yticks:[-4,-2,0,2,4,6].map(e=>({v:Math.pow(10,e),label:powLabel(e)})),
    xtitle:'Surface temperature (decreasing to the right)',ytitle:'Luminosity L / L☉'});
  const defs=svgEl('defs',{},svg);
  const grad=svgEl('linearGradient',{id:'hr-ms-grad',x1:'0',x2:'1',y1:'0',y2:'0'},defs);
  [['0','#7fb4ff'],['.45','#f4f1e0'],['.7','#f2c77b'],['1','#e0603d']].forEach(([o,col])=>svgEl('stop',{offset:o,'stop-color':col},grad));
  const P=(T,logL)=>[c.xs(T),c.ys(Math.pow(10,logL))];
  const line=pts=>pts.map((p,i)=>{const [x,y]=P(p[0],p[1]);return (i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1);}).join(' ');
  const regions={};
  regions.ms=svgEl('path',{d:line([[42000,5.6],[30000,4.8],[20000,3.6],[10000,1.7],[7500,0.9],[6000,0.2],[5000,-0.5],[4000,-1.2],[3500,-1.9],[3000,-2.8],[2700,-3.6]]),class:'hr-region hr-ms'},svg);
  const [gx,gy]=P(4500,2.2);regions.giants=svgEl('ellipse',{cx:gx,cy:gy,rx:62,ry:34,class:'hr-region hr-giants'},svg);
  const [sx1,sy1]=P(25000,5.3),[sx2,]=P(3600,5.3);regions.supergiants=svgEl('rect',{x:sx1,y:sy1-22,width:sx2-sx1,height:44,rx:22,class:'hr-region hr-supergiants'},svg);
  // White-dwarf band drawn for R ≈ 0.013 R☉ using L/L☉ = (R/R☉)²(T/T☉)⁴ (schematic).
  regions.wd=svgEl('path',{d:line([[30000,-0.9],[18000,-1.8],[10000,-2.8],[7000,-3.4]]),class:'hr-region hr-wd'},svg);
  const lab=(T,logL,t)=>{const [x,y]=P(T,logL);svgText(svg,x,y,t,{class:'hr-region-label','text-anchor':'middle'});};
  lab(11500,3.0,'Main sequence');lab(4300,3.0,'Red giants');lab(9000,5.95,'Supergiants');lab(16000,-3.0,'White dwarfs');
  // spectral classes along the top
  [['O',38000],['B',17000],['A',9000],['F',6750],['G',5500],['K',4250],['M',3000]].forEach(([k,T])=>svgText(svg,c.xs(T),c.T-10,k,{class:'hr-class','text-anchor':'middle'}));
  const [sunx,suny]=P(TSUN,0);svgEl('circle',{cx:sunx,cy:suny,r:6,class:'sun-dot'},svg);svgText(svg,sunx+9,suny+15,'Sun',{class:'anim-small'});
  const star=svgEl('circle',{r:7,class:'hr-star',opacity:0},svg);
  HR.place=(T,logL,show)=>{
    const Tc=Math.min(56000,Math.max(2400,T)),Lc=Math.min(6.6,Math.max(-5,logL));
    star.setAttribute('cx',c.xs(Tc));star.setAttribute('cy',c.ys(Math.pow(10,Lc)));star.setAttribute('opacity',show?1:0);
  };
  const info={ms:'Main sequence: about 90 % of stars. Upper left: blue, hot (~30,000 K) and very luminous. Lower right: red, cool and faint.',
    giants:'Red giants: low surface temperature (red), but very high luminosity because they are enormous. Mean density is extremely low.',
    supergiants:'Supergiants: luminosity up to ~10⁵–10⁶ L☉ at only ~4,000 K for the red ones, so they have the largest radii of all.',
    wd:'White dwarfs: hot and blue-white, but faint because they are tiny. One of the most common final stages of stellar evolution.'};
  const buttons=[...box.querySelectorAll('[data-hr-group]')];
  buttons.forEach(b=>b.addEventListener('click',()=>{
    const on=b.getAttribute('aria-pressed')!=='true';
    buttons.forEach(o=>o.setAttribute('aria-pressed','false'));
    Object.values(regions).forEach(r=>r.classList.remove('on'));
    svg.classList.toggle('focus',on);
    if(on){b.setAttribute('aria-pressed','true');regions[b.dataset.hrGroup].classList.add('on');readout.textContent=info[b.dataset.hrGroup];}
    else readout.textContent='About 90 % of stars lie on a narrow band, the main sequence, running from hot, blue, luminous stars at the upper left to cool, red, faint stars at the lower right.';
  }));
})();
(function setupSBCalc(){
  const box=document.querySelector('[data-sb-calc]');
  if(!box)return;
  const q=s=>box.querySelector(s);
  const sL=q('[data-sb-logl]'),sT=q('[data-sb-t]'),sM=q('[data-sb-m]');
  const oL=q('[data-sb-logl-out]'),oT=q('[data-sb-t-out]'),oM=q('[data-sb-m-out]');
  const rR=q('[data-sb-r]'),rRho=q('[data-sb-rho]'),rTk=q('[data-sb-tk]'),readout=q('[data-sb-readout]'),answer=q('[data-sb-answer]');
  const presetButtons=[...box.querySelectorAll('[data-sb-preset]')];
  const presets={sun:[0,1,1,'Sun: L/L☉ = 1 and T/T☉ = 1 give R/R☉ = 1 and ρ/ρ☉ = 1.'],
    ul:[6,4,50,'Example 1 (lecture): L/L☉ = 10⁶, T/T☉ = 4 → R/R☉ = 1000/16 = 62.5 (≈ 60 in the lecture). With M/M☉ = 50, ρ/ρ☉ ≈ 2 × 10⁻⁴.'],
    rg:[4,0.5,50,'Example 2 (lecture): L/L☉ = 10⁴, T/T☉ = ½ → R/R☉ = 100 × 4 = 400. With M/M☉ = 50, ρ/ρ☉ ≈ 7.8 × 10⁻⁷, so ρ/ρ☉ ≤ 10⁻⁶.'],
    wd:[-2,3,0.6,'Your turn: L/L☉ = 10⁻², T/T☉ = 3, M/M☉ = 0.6. Work out R/R☉ and ρ/ρ☉ on paper, then check below or move any slider to reveal the values.']};
  let hidden=false;
  function update(fromUser){
    if(fromUser){hidden=false;presetButtons.forEach(b=>b.classList.remove('active'));}
    const logL=Number(sL.value),t=Number(sT.value),m=Number(sM.value);
    oL.textContent=logL.toFixed(1);oT.textContent=t.toFixed(2);oM.textContent=m.toFixed(1);
    const R=Math.sqrt(Math.pow(10,logL))/(t*t),rho=m/Math.pow(R,3),Tk=t*5772;
    rR.textContent=hidden?'?':fmt(R);rRho.textContent=hidden?'?':fmt(rho);rTk.textContent=Math.round(Tk).toLocaleString('en-US')+' K';
    if(HR.place)HR.place(Tk,logL,true);
    if(fromUser)readout.textContent=`R/R☉ = (10^${logL.toFixed(1)})^½ × (${t.toFixed(2)})⁻² = ${fmt(R)};  ρ/ρ☉ = ${m.toFixed(1)} / (${fmt(R)})³ = ${fmt(rho)}.`;
  }
  presetButtons.forEach(b=>b.addEventListener('click',()=>{
    const p=presets[b.dataset.sbPreset];
    presetButtons.forEach(o=>o.classList.toggle('active',o===b));
    sL.value=p[0];sT.value=p[1];sM.value=p[2];hidden=b.dataset.sbPreset==='wd';
    readout.textContent=p[3];update(false);
  }));
  [sL,sT,sM].forEach(s=>s.addEventListener('input',()=>update(true)));
  answer.addEventListener('toggle',()=>{if(answer.open){hidden=false;update(false);}});
  update(false);
})();

/* ------------------------------------------------------------------ Lesson 5: mass–luminosity relation. */
(function setupML(){
  const box=document.querySelector('[data-ml-widget]');
  if(!box)return;
  const svg=box.querySelector('[data-ml-svg]'),slider=box.querySelector('[data-ml-logm]'),out=box.querySelector('[data-ml-m-out]');
  const oL=box.querySelector('[data-ml-l]'),oT=box.querySelector('[data-ml-t]'),readout=box.querySelector('[data-ml-readout]');
  const c=makeChart(svg,{height:320,x0:-1,x1:Math.log10(60),xlog:true,y0:-4,y1:6.5,ylog:true,
    xticks:[0.1,0.3,1,3,10,30].map(v=>({v,label:String(v)})),
    yticks:[-4,-2,0,2,4,6].map(e=>({v:Math.pow(10,e),label:powLabel(e)})),
    xtitle:'Mass M / M☉ (log scale)',ytitle:'Luminosity L / L☉'});
  const pts=[];for(let lm=-1;lm<=Math.log10(50)+1e-9;lm+=0.02){pts.push([Math.pow(10,lm),Math.pow(10,3.5*lm)]);}
  svgEl('path',{d:pathFrom(pts,c.xs,c.ys),class:'curve co'},svg);
  svgText(svg,c.L+14,c.T+20,'Line: L/L☉ = (M/M☉)³·⁵ (slope 3.5 on log–log axes)',{class:'anim-small'});
  svgEl('circle',{cx:c.xs(1),cy:c.ys(1),r:6,class:'sun-dot'},svg);svgText(svg,c.xs(1)+10,c.ys(1)+16,'Sun',{class:'anim-small'});
  const dot=svgEl('circle',{r:7,class:'hr-star'},svg);
  function update(){
    const lm=Number(slider.value),M=Math.pow(10,lm),Lr=Math.pow(M,3.5),life=M/Lr;
    out.textContent=fmt(M);oL.textContent=fmt(Lr);oT.textContent=fmt(life)+' × Sun';
    dot.setAttribute('cx',c.xs(M));dot.setAttribute('cy',c.ys(Lr));
    if(M>1.05)readout.textContent=`A ${fmt(M)} M☉ star has ${fmt(M)} times the Sun's fuel but shines ${fmt(Lr)} times as brightly, so it burns through its fuel about ${fmt(1/life)} times faster.`;
    else if(M<0.95)readout.textContent=`A ${fmt(M)} M☉ star has ${fmt(M)} times the Sun's fuel but shines only ${fmt(Lr)} times as brightly, so its fuel lasts about ${fmt(life)} times longer than the Sun's (strict power law; see the note on the exponent).`;
    else readout.textContent='The Sun: M/M☉ = 1 and L/L☉ = 1.';
  }
  slider.addEventListener('input',update);update();
})();

/* ------------------------------------------------------------------ Lesson 6: Doppler z and Hubble's law. */
(function setupDoppler(){
  const box=document.querySelector('[data-doppler-widget]');
  if(!box)return;
  const svg=box.querySelector('[data-dz-svg]'),slider=box.querySelector('[data-dz-beta]'),out=box.querySelector('[data-dz-beta-out]');
  const oE=box.querySelector('[data-dz-exact]'),oA=box.querySelector('[data-dz-approx]'),oErr=box.querySelector('[data-dz-err]');
  const zex=b=>Math.sqrt((1+b)/(1-b))-1;
  const c=makeChart(svg,{x0:0,x1:0.95,y0:0,y1:5.5,
    xticks:[0,0.2,0.4,0.6,0.8].map(v=>({v,label:String(v)})),
    yticks:[0,1,2,3,4,5].map(v=>({v,label:String(v)})),xtitle:'v / c',ytitle:'Redshift z'});
  const ex=[],ap=[];for(let b=0;b<=0.95001;b+=0.005){ex.push([b,zex(b)]);ap.push([b,b]);}
  svgEl('path',{d:pathFrom(ex,c.xs,c.ys),class:'curve co'},svg);
  svgEl('path',{d:pathFrom(ap,c.xs,c.ys),class:'curve approx'},svg);
  const m1=svgEl('circle',{r:6,class:'marker-dot'},svg),mline=svgEl('line',{y1:c.T,y2:c.T+c.ph,class:'marker-line'},svg);
  function update(){
    const b=Number(slider.value),z=zex(b);
    out.textContent=b.toFixed(3);
    oE.textContent=z.toFixed(4);oA.textContent=b.toFixed(4);
    oErr.textContent=b===0?'0 %':(((z-b)/z)*100).toFixed(1)+' %';
    m1.setAttribute('cx',c.xs(b));m1.setAttribute('cy',c.ys(z));mline.setAttribute('x1',c.xs(b));mline.setAttribute('x2',c.xs(b));
  }
  slider.addEventListener('input',update);update();
})();
(function setupHubble(){
  const box=document.querySelector('[data-hubble-widget]');
  if(!box)return;
  const sD=box.querySelector('[data-hb-d]'),sH=box.querySelector('[data-hb-h]');
  const oD=box.querySelector('[data-hb-d-out]'),oH=box.querySelector('[data-hb-h-out]');
  const oV=box.querySelector('[data-hb-v]'),oB=box.querySelector('[data-hb-beta]'),oLy=box.querySelector('[data-hb-ly]'),readout=box.querySelector('[data-hb-readout]');
  const C=299792.458;
  function update(){
    const d=Number(sD.value),H=Number(sH.value),v=H*d,beta=v/C;
    oD.textContent=d;oH.textContent=H;
    oV.textContent=Math.round(v).toLocaleString('en-US')+' km/s';oB.textContent=beta.toFixed(4);oLy.textContent=fmt(d*3.26e6);
    readout.textContent=`v = ${H} km s⁻¹ Mpc⁻¹ × ${d} Mpc = ${Math.round(v).toLocaleString('en-US')} km/s. `+(beta<0.1?'Here v ≪ c, so z ≈ v/c ≈ '+beta.toFixed(4)+'.':'At v/c ≈ '+beta.toFixed(2)+' the simple forms v = H r and z ≈ v/c are only rough; very distant galaxies need the relativistic and cosmological treatment.');
  }
  [sD,sH].forEach(s=>s.addEventListener('input',update));update();
})();

/* ------------------------------------------------------------------ Lesson 9: geometrical cross-section and interaction comparison. */
(function setupGeo(){
  const box=document.querySelector('[data-geo-widget]');
  if(!box)return;
  const q=s=>box.querySelector(s);
  const sP=q('[data-geo-ap]'),sT=q('[data-geo-at]'),sR=q('[data-geo-r0]'),svg=q('[data-geo-svg]');
  const oP=q('[data-geo-ap-out]'),oT=q('[data-geo-at-out]'),oR=q('[data-geo-r0-out]');
  const rr=q('[data-geo-r]'),rf=q('[data-geo-fm]'),rb=q('[data-geo-b]');
  const presets=[...box.querySelectorAll('[data-geo-preset]')];
  const disc=svgEl('circle',{cx:150,cy:75,class:'geo-disc'},svg);
  const np=svgEl('circle',{cy:75,class:'geo-nuc'},svg),nt=svgEl('circle',{cy:75,class:'geo-nuc t'},svg);
  const lbl=svgText(svg,250,62,'',{class:'anim-small'}),lbl2=svgText(svg,250,84,'',{class:'anim-small'}),lbl3=svgText(svg,250,106,'dashed disc: radius Rp + Rt  (1 b = 100 fm²)',{class:'anim-small'});
  const scale=3.4; // px per fm; the largest disc (U + U, r0 = 1.5) has radius ≈ 18.6 fm ≈ 63 px
  function update(fromUser){
    if(fromUser)presets.forEach(b=>b.classList.remove('active'));
    const Ap=Number(sP.value),At=Number(sT.value),r0=Number(sR.value);
    oP.textContent=Ap;oT.textContent=At;oR.textContent=r0.toFixed(2);
    const Rp=r0*Math.cbrt(Ap),Rt=r0*Math.cbrt(At),S=Rp+Rt,sig=Math.PI*S*S;
    rr.textContent=S.toFixed(2)+' fm';rf.textContent=Math.round(sig).toLocaleString('en-US')+' fm²';rb.textContent=(sig/100).toFixed(2)+' b';
    disc.setAttribute('r',S*scale);
    np.setAttribute('r',Rp*scale);nt.setAttribute('r',Rt*scale);
    np.setAttribute('cx',150-S*scale+Rp*scale);nt.setAttribute('cx',150-S*scale+2*Rp*scale+Rt*scale);
    lbl.textContent=`Projectile (blue): Rp = ${r0.toFixed(2)} × ${Ap}^(1/3) = ${Rp.toFixed(2)} fm`;
    lbl2.textContent=`Target (gold): Rt = ${r0.toFixed(2)} × ${At}^(1/3) = ${Rt.toFixed(2)} fm`;
  }
  presets.forEach(b=>b.addEventListener('click',()=>{const [a,t]=b.dataset.geoPreset.split(',');sP.value=a;sT.value=t;sR.value=1.3;presets.forEach(o=>o.classList.toggle('active',o===b));update(false);}));
  [sP,sT,sR].forEach(s=>s.addEventListener('input',()=>update(true)));update(false);
})();
(function setupXsBars(){
  const box=document.querySelector('[data-xs-bars]');
  if(!box)return;
  const svg=box.querySelector('svg');
  const L=200,R=30,W=660,pw=W-L-R,x0=-21,x1=0.5;
  const xs=e=>L+(e-x0)/(x1-x0)*pw;
  [-20,-15,-10,-5,0].forEach(e=>{svgEl('line',{x1:xs(e),x2:xs(e),y1:16,y2:170,class:'grid'},svg);svgText(svg,xs(e),188,powLabel(e)+' b',{'text-anchor':'middle'});});
  svgText(svg,L+pw/2,212,'Cross-section at ~2 MeV (log scale)',{'text-anchor':'middle',class:'ax-title'});
  const rows=[['strong','¹⁵N(p,α)¹²C · strong',0.5],['em','³He(α,γ)⁷Be · electromagnetic',1e-6],['weak','p(p,e⁺ν)d · weak',1e-20]];
  rows.forEach(([k,label,v],i)=>{
    const y=26+i*50;
    svgText(svg,L-10,y+18,label,{'text-anchor':'end'});
    svgEl('rect',{x:xs(x0),y,width:xs(Math.log10(v))-xs(x0),height:28,class:'xs-bar '+k},svg);
    svgText(svg,xs(Math.log10(v))+6,y+18,'≈ '+(v===0.5?'0.5 b':fmt(v)+' b'),{});
  });
  svgEl('path',{d:`M${L} 16 V170 H${L+pw}`,class:'ax'},svg);
  svg.classList.add('chart-svg');
})();

/* ------------------------------------------------------------------ Lesson 10: Maxwell–Boltzmann energy distribution. */
/* Complementary error function (Abramowitz & Stegun 7.1.26, |error| < 1.5e-7). */
function erfc(x){
  const t=1/(1+0.3275911*x);
  const y=t*(0.254829592+t*(-0.284496736+t*(1.421413741+t*(-1.453152027+t*1.061405429))));
  return y*Math.exp(-x*x);
}
/* Fraction of a Maxwell–Boltzmann energy distribution above E = x·kT: erfc(√x) + 2√(x/π)·e^(−x). */
function mbTail(x){return erfc(Math.sqrt(x))+2*Math.sqrt(x/Math.PI)*Math.exp(-x);}
(function setupMB(){
  const box=document.querySelector('[data-mb-widget]');
  if(!box)return;
  const svg=box.querySelector('[data-mb-svg]'),slider=box.querySelector('[data-mb-t]'),out=box.querySelector('[data-mb-t-out]');
  const oKT=box.querySelector('[data-mb-kt]'),oPk=box.querySelector('[data-mb-peak]'),oTail=box.querySelector('[data-mb-tail]'),readout=box.querySelector('[data-mb-readout]');
  const K=8.617e-5; // eV per K
  const ESTAR=10; // keV: fixed reference energy for the tail fraction
  const niceMax=x=>[20,30,40,60,80,100,150].find(v=>v>=x)||150;
  const P=(E,kT)=>(2/Math.sqrt(Math.PI))*Math.sqrt(E)*Math.pow(kT,-1.5)*Math.exp(-E/kT); // per keV
  function draw(){
    const T6=Number(slider.value),kT=K*T6*1e6/1000; // keV
    const EMAX=niceMax(10*kT); // the axis extends to at least 10 kT so the tail stays visible
    const kTsun=K*15e6/1000;
    const pk=P(kT/2,kT),pkSun=P(kTsun/2,kTsun);
    const ymax=Math.max(pk,0.02)*1.12;
    const c=makeChart(svg,{x0:0,x1:EMAX,y0:0,y1:ymax,
      xticks:[0,0.2,0.4,0.6,0.8,1].map(f=>({v:f*EMAX,label:String(Math.round(f*EMAX))})),
      yticks:[0,0.25,0.5,0.75,1].map(f=>({v:f*ymax,label:(f*ymax).toFixed(ymax<0.1?3:2)})),
      xtitle:'Relative kinetic energy E (keV)',ytitle:'P(E) per keV'});
    const N=600,pts=[],ref=[];
    for(let i=1;i<=N;i++){const E=EMAX*i/N;pts.push([E,Math.min(P(E,kT),ymax*1.05)]);ref.push([E,Math.min(P(E,kTsun),ymax*1.05)]);}
    const clip=svgEl('clipPath',{id:'mb-clip'},svg);svgEl('rect',{x:c.L,y:c.T,width:c.pw,height:c.ph},clip);
    const g=svgEl('g',{'clip-path':'url(#mb-clip)'},svg);
    if(T6!==15)svgEl('path',{d:pathFrom(ref,c.xs,c.ys),class:'curve ref'},g);
    svgEl('path',{d:'M'+c.xs(0)+' '+c.ys(0)+' '+pathFrom(pts,c.xs,c.ys).replace(/^M/,'L'),class:'curve co'},g);
    [[kT/2,'kT/2 (peak)'],[kT,'kT']].forEach(([E,t],i)=>{if(E<=EMAX){const x=c.xs(E);svgEl('line',{x1:x,x2:x,y1:c.T,y2:c.T+c.ph,class:'marker-line'},g);svgText(svg,x+4,c.T+14+i*15,t,{class:'anim-small'});}});
    if(ESTAR<=EMAX){const x=c.xs(ESTAR);svgEl('line',{x1:x,x2:x,y1:c.T+c.ph-40,y2:c.T+c.ph,class:'marker-line'},g);svgText(svg,x+4,c.T+c.ph-28,'E = 10 keV',{class:'anim-small'});}
    if(T6!==15&&pkSun>ymax)svgText(svg,c.xs(kTsun/2)+8,c.T+44,'↑ Sun’s core (15 × 10⁶ K) peak is off-scale',{class:'anim-small'});
    else if(T6!==15)svgText(svg,c.xs(kTsun/2)+8,c.ys(Math.min(pkSun,ymax))+4,'dashed: Sun’s core, 15 × 10⁶ K',{class:'anim-small'});
    out.textContent=T6;
    oKT.textContent=kT.toFixed(kT<1?3:2)+' keV';oPk.textContent=(kT/2).toFixed(kT<2?3:2)+' keV';
    const frac=mbTail(ESTAR/kT);
    oTail.textContent=frac<1e-4?fmt(frac):(frac*100).toFixed(frac<0.01?3:1)+' %';
    readout.textContent=`At T = ${T6} × 10⁶ K, kT = ${kT.toFixed(2)} keV. Only a fraction ${frac<1e-4?fmt(frac):(frac*100).toFixed(2)+' %'} of pairs have E > 10 keV. Raising T moves the peak to higher energy and makes the high-energy tail grow very rapidly.`;
  }
  slider.addEventListener('input',draw);draw();
})();
