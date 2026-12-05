// Complete isotope-specific protosolar abundances transcribed from Table A13,
// Lodders, Bergemann & Palme (2025), normalized to ΣSi = 10^6.
// The plotted points are isobar sums N(A): all listed isotope abundances with the same A are added.
// Even-A and odd-A sums are shown separately; tooltips retain the isotope-level contributors.
const isotopeRowsRaw = "H 1 2.29e10\nH 2 4.51e5\nHe 3 3.73e5\nHe 4 2.25e9\nLi 6 4.3\nLi 7 51.8\nBe 9 0.657\nB 10 3.6\nB 11 14.5\nC 12 8.99e6\nC 13 94000\nN 14 2.44e6\nN 15 5520\nO 16 1.61e7\nO 17 5700\nO 18 30400\nF 19 1278\nNe 20 3.69e6\nNe 21 8860\nNe 22 2.64e5\nNa 23 55900\nMg 24 8.18e5\nMg 25 1.04e5\nMg 26 1.14e5\nAl 27 81100\nSi 28 9.22e5\nSi 29 46800\nSi 30 30900\nP 31 8390\nS 32 4.04e5\nS 33 3180\nS 34 17800\nS 36 62\nCl 35 4030\nCl 37 1290\nAr 36 75100\nAr 38 13600\nAr* 40 21\nK 39 3410\nK* 40 5\nK 41 246\nCa* 40 58500\nCa 42 391\nCa 43 82\nCa 44 1260\nCa 46 2\nCa 48 113\nSc 45 33.7\nTi 46 200\nTi 47 181\nTi 48 1790\nTi 49 131\nTi 50 126\nV 50 0.7\nV 51 273.6\nCr 50 575\nCr 52 11100\nCr 53 1260\nCr 54 313\nMn 55 9270\nFe 54 51100\nFe 56 8.02e5\nFe 57 18500\nFe 58 2460\nCo 59 2290\nNi 58 34100\nNi 60 13100\nNi 61 570\nNi 62 1820\nNi 64 463\nCu 63 381\nCu 65 170\nZn 64 614\nZn 66 346\nZn 67 50\nZn 68 230\nZn 70 8\nGa 69 21.6\nGa 71 14.4\nGe 70 24.9\nGe 72 33.3\nGe 73 9.4\nGe 74 44.3\nGe 76 9.4\nAs 75 6.15\nSe 74 0.6\nSe 76 6.6\nSe 77 5.4\nSe 78 16.9\nSe 80 35.6\nSe^ 82 6.3\nBr 79 6.29\nBr 81 6.12\nKr 78 0.21\nKr 80 1.34\nKr 82 6.70\nKr 83 6.63\nKr 84 32.6\nKr 86 9.82\nRb 85 5.02\nRb* 87 2.07\nSr 84 0.13\nSr 86 2.37\nSr 87 1.66\nSr 88 19.8\nY 89 4.49\nZr 90 5.41\nZr 91 1.18\nZr 92 1.80\nZr 94 1.82\nZr^ 96 0.29\nNb 93 0.766\nMo 92 0.380\nMo 94 0.238\nMo 95 0.412\nMo 96 0.433\nMo 97 0.249\nMo 98 0.630\nMo^ 100 0.253\nRu 96 0.098\nRu 98 0.033\nRu 99 0.226\nRu 100 0.223\nRu 101 0.302\nRu 102 0.558\nRu 104 0.329\nRh 103 0.341\nPd 102 0.014\nPd 104 0.154\nPd 105 0.309\nPd 106 0.379\nPd 108 0.367\nPd 110 0.162\nAg 107 0.261\nAg 109 0.242\nCd 106 0.020\nCd 108 0.014\nCd 110 0.199\nCd 111 0.204\nCd 112 0.385\nCd^ 113 0.195\nCd 114 0.458\nCd^ 116 0.120\nIn 113 0.008\nIn^ 115 0.171\nSn 112 0.036\nSn 114 0.024\nSn 115 0.013\nSn 116 0.537\nSn 117 0.283\nSn 118 0.894\nSn 119 0.317\nSn 120 1.203\nSn 122 0.171\nSn 124 0.214\nSb 121 0.194\nSb 123 0.145\nTe 120 0.005\nTe 122 0.124\nTe^ 123 0.043\nTe 124 0.229\nTe 125 0.339\nTe 126 0.899\nTe^ 128 1.504\nTe^ 130 1.604\nI 127 1.590\nXe^ 124 0.007\nXe 126 0.006\nXe 128 0.124\nXe 129 1.536\nXe 130 0.244\nXe 131 1.219\nXe 132 1.476\nXe 134 0.545\nXe^ 136 0.443\nCs 133 0.367\nBa^ 130 0.004879\nBa 132 0.004667\nBa 134 0.1115\nBa 135 0.3040\nBa 136 0.3621\nBa 137 0.5179\nBa 138 3.306\nLa* 138 0.0004294\nLa 139 0.4684\nCe 136 0.002208\nCe^ 138 0.002967\nCe 140 1.050\nCe^ 142 0.132\nPr 141 0.179\nNd 142 0.237\nNd* 143 0.105\nNd^ 144 0.208\nNd 145 0.077\nNd 146 0.150\nNd 148 0.050\nNd^ 150 0.049\nSm 144 0.0084\nSm* 147 0\nSm^ 148 0.0422\nSm 149 0.0307\nSm 150 0.0377\nSm 152 0.0201\nSm 154 0.0729\nEu^ 151 0.0498\nEu 153 0.0543\nGd^ 152 0.00071\nGd 154 0.00768\nGd 155 0.05213\nGd 156 0.07209\nGd 157 0.05513\nGd 158 0.08747\nGd 160 0.07701\nTb 159 0.0637\nDy 156 0.0002\nDy 158 0.0004\nDy 160 0.0098\nDy 161 0.0793\nDy 162 0.1069\nDy 163 0.1045\nDy 164 0.1186\nHo 165 0.0906\nEr 162 0.0004\nEr 164 0.004\nEr 166 0.088\nEr 167 0.060\nEr 168 0.071\nEr 170 0.039\nTm 169 0.0410\nYb 168 0.0003\nYb 170 0.008\nYb 171 0.036\nYb 172 0.056\nYb 173 0.042\nYb 174 0.083\nYb 176 0.034\nLu 175 0.0373\nLu* 176 0.0011\nHf^ 174 0.0003\nHf 176 0.008\nHf 177 0.029\nHf 178 0.043\nHf 179 0.021\nHf 180 0.055\nTa* 180 0.000003\nTa 181 0.0217\nW^ 180 0.0002\nW 182 0.038\nW 183 0.021\nW 184 0.044\nW 186 0.041\nRe 185 0.0211\nRe* 187 0.038\nOs^ 184 0.0001\nOs^ 186 0.011\nOs 187 0.009\nOs 188 0.090\nOs 189 0.110\nOs 190 0.179\nOs 192 0.278\nIr 191 0.232\nIr 193 0.391\nPt* 190 0.0002\nPt 192 0.010\nPt 194 0.400\nPt 195 0.412\nPt 196 0.308\nPt 198 0.089\nAu 197 0.201\nHg 196 0.001\nHg 198 0.039\nHg 199 0.065\nHg 200 0.089\nHg 201 0.051\nHg 202 0.114\nHg 204 0.026\nTl 203 0.054\nTl 205 0.128\nPb^ 204 0.066\nPb 206 0.612\nPb 207 0.677\nPb 208 1.938\nBi^ 209 0.142\nTh* 232 0.0431\nU* 234 0.00000099\nU* 235 0.0058\nU* 238 0.0180";
const isotopeRows = isotopeRowsRaw.trim().split(/\r?\n/).map(line => {
 const [label, mass, abundance] = line.trim().split(/\s+/);
 const flag = label.endsWith('*') || label.endsWith('^') ? label.slice(-1) : '';
 return {element: flag ? label.slice(0, -1) : label, A: Number(mass), abundance: Number(abundance), flag};
});
const isobarMap = new Map();
for (const isotope of isotopeRows) {
 const entry = isobarMap.get(isotope.A) || {A: isotope.A, abundance: 0, isotopes: []};
 entry.abundance += isotope.abundance;
 entry.isotopes.push(isotope);
 isobarMap.set(isotope.A, entry);
}
const isobarData = [...isobarMap.values()].sort((a, b) => a.A - b.A);
const isobarByA = new Map(isobarData.map(entry => [entry.A, entry]));
const rawEven = isobarData.filter(entry => entry.A % 2 === 0 && entry.abundance > 0).map(entry => [entry.A, entry.abundance]);
const rawOdd = isobarData.filter(entry => entry.A % 2 === 1 && entry.abundance > 0).map(entry => [entry.A, entry.abundance]);
// Convert positive isobar sums to log10 before plotting on the logarithmic abundance axis.
const even = rawEven.map(([A, abundance]) => [A, Math.log10(abundance)]);
const odd = rawOdd.map(([A, abundance]) => [A, Math.log10(abundance)]);
const formatAbundance = value => value === 0 ? '0' : (value >= 1e4 || value < 0.01 ? value.toExponential(2) : Number(value.toPrecision(3)).toString());
const canvas=document.getElementById('abundance-chart'),tip=document.getElementById('chart-tip'),ctx=canvas.getContext('2d');
let range='all',region='all',hover=null;
const ranges={all:[1,238],light:[1,40],iron:[35,65],heavy:[65,238]};
const descriptions={all:'The plotted abundance spans a wide range of mass numbers, with a steep overall decline and local peaks.',light:'The light-element end is dominated by hydrogen and helium. The lecture separately draws attention to the Li–Be–B deficiency.',lil:'The Li, Be and B region forms a pronounced abundance depression in the original curve.',iron:'The iron-group region forms a local abundance feature. The lecture relates abundance patterns to nuclear properties.',heavy:'At larger mass numbers the curve continues with local peaks and troughs; the lecture connects these patterns with nucleosynthesis mechanisms.'};
function setup(){const dpr=window.devicePixelRatio||1,w=canvas.clientWidth,h=420;canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);draw();}
function draw(){const w=canvas.clientWidth,h=420,L=65,R=18,T=24,B=52,plotW=w-L-R,plotH=h-T-B,[xmin,xmax]=ranges[range];ctx.clearRect(0,0,w,h);ctx.fillStyle='#08111f';ctx.fillRect(0,0,w,h);const YMAX=11,YMIN=-7;const X=a=>L+(a-xmin)/(xmax-xmin)*plotW,Y=v=>T+(YMAX-v)/(YMAX-YMIN)*plotH;
ctx.strokeStyle='#293b52';ctx.lineWidth=1;ctx.font='11px sans-serif';ctx.fillStyle='#9aa9bd';ctx.textAlign='right';for(let v=-6;v<=10;v+=2){let y=Y(v);ctx.beginPath();ctx.moveTo(L,y);ctx.lineTo(w-R,y);ctx.stroke();ctx.fillText('10'+(v<0?'⁻'+Math.abs(v):v===0?'⁰':'⁺'+v),L-10,y+4);}ctx.textAlign='center';let step=range==='all'?20:(range==='heavy'?20:5);for(let a=Math.ceil(xmin/step)*step;a<=xmax;a+=step){let x=X(a);ctx.beginPath();ctx.moveTo(x,T);ctx.lineTo(x,h-B);ctx.stroke();ctx.fillText(a,x,h-B+20);}ctx.fillStyle='#dce6f2';ctx.fillText('Mass number A',L+plotW/2,h-9);ctx.save();ctx.translate(17,T+plotH/2);ctx.rotate(-Math.PI/2);ctx.fillText('N(A) per 10⁶ Si atoms (log scale)',0,0);ctx.restore();
const bands={light:[1,4],lil:[6,11],iron:[45,65],heavy:[100,238]};if(region!=='all'){let [a,b]=bands[region];let x1=X(Math.max(a,xmin)),x2=X(Math.min(b,xmax));if(x2>x1){ctx.fillStyle='rgba(242,199,123,.12)';ctx.fillRect(x1,T,x2-x1,plotH);}}
function series(data,color,enabled){if(!enabled)return;for(const [a,v] of data){if(a<xmin||a>xmax)continue;ctx.beginPath();ctx.arc(X(a),Y(v),3.0,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();}}
series(even,'#79d9e8',document.getElementById('show-even').checked);series(odd,'#f2c77b',document.getElementById('show-odd').checked);
if(hover){const [a,v]=hover;ctx.beginPath();ctx.arc(X(a),Y(v),6,0,Math.PI*2);ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();}}
canvas.addEventListener('mousemove',e=>{const r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,[xmin,xmax]=ranges[range],L=65,R=18,T=24,B=52,px=x-L,py=y-T;if(px<0||px>r.width-L-R||py<0||py>420-T-B){tip.style.display='none';return;}const a=xmin+px/(r.width-L-R)*(xmax-xmin),v=11-py/(420-T-B)*18;const all=[...even.map(p=>[...p,'Even A']),...odd.map(p=>[...p,'Odd A'])].filter(p=>p[0]>=xmin&&p[0]<=xmax);if(!all.length){tip.style.display='none';return;}let nearest=all.reduce((best,p)=>Math.abs(p[0]-a)<Math.abs(best[0]-a)?p:best,all[0]);hover=nearest;const entry=isobarByA.get(nearest[0]);const contributors=entry.isotopes.map(item=>item.element+'-'+item.A+item.flag+' ('+formatAbundance(item.abundance)+')').join(', ');tip.innerHTML='<b>'+nearest[2]+' series</b><br>Mass number A = '+entry.A+'<br>N(A) = '+formatAbundance(entry.abundance)+'<br>Contributors ('+entry.isotopes.length+'): '+contributors+'<br>log₁₀ N(A) = '+nearest[1].toFixed(2);tip.style.display='block';tip.style.left=Math.max(8,Math.min(x+12,r.width-290))+'px';tip.style.top=Math.max(8,y-45)+'px';draw();});canvas.addEventListener('mouseleave',()=>{hover=null;tip.style.display='none';draw();});
document.querySelectorAll('[data-region]').forEach(b=>b.addEventListener('click',()=>{region=b.dataset.region;document.querySelectorAll('[data-region]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));document.getElementById('feature-text').textContent=descriptions[region];draw();}));
document.getElementById('mass-range').addEventListener('change',e=>{range=e.target.value;draw();});['show-even','show-odd'].forEach(id=>document.getElementById(id).addEventListener('change',draw));document.getElementById('reset-chart').addEventListener('click',()=>{range='all';region='all';document.getElementById('mass-range').value='all';document.querySelectorAll('[data-region]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.region==='all')));document.getElementById('feature-text').textContent=descriptions.all;draw();});window.addEventListener('resize',setup);setup();

/* Week 1 topic switcher: keep the navigation fixed while one lesson panel is shown at a time. */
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
  if(content) content.scrollTop=0;
  // Recalculate the abundance canvas after its panel becomes visible.
  window.dispatchEvent(new Event('resize'));
}
topicButtons.forEach(button=>button.addEventListener('click',()=>showTopic(button.dataset.topicTarget)));
showTopic('overview');

/* Interactive 26Al decay-path selector. */
const decayButtons=[...document.querySelectorAll('[data-decay-path]')];
const decayGround=document.querySelector('.route-ground');
const decayIsomer=document.querySelector('.route-isomer');
const decayExplanation=document.getElementById('decay-explanation');
decayButtons.forEach(button=>button.addEventListener('click',()=>{
  const isGround=button.dataset.decayPath==='ground';
  decayGround.style.display=isGround?'':'none';
  decayIsomer.style.display=isGround?'none':'';
  decayButtons.forEach(item=>{
    const selected=item===button;
    item.classList.toggle('active',selected);
    item.setAttribute('aria-pressed',String(selected));
  });
  decayExplanation.innerHTML=isGround
    ?'<strong>Ground-state route:</strong> <sup class="nuclide-mass">26</sup>Al undergoes β⁺ emission and electron capture (EC) to the 1809 keV excited state of <sup class="nuclide-mass">26</sup>Mg. The excited magnesium nucleus then emits a 1809 keV γ-ray and reaches its ground state.'
    :'<strong>Metastable route:</strong> The 228 keV isomeric state of <sup class="nuclide-mass">26</sup>Al has a half-life of about 6.35 seconds and β⁺ decays to the ground state of <sup class="nuclide-mass">26</sup>Mg. The lecture notes that direct γ-ray de-excitation of this isomer is inhibited by selection rules.';
}));


/* Original lecture-slide thumbnails open in a separate, keyboard-accessible lightbox. */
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
    if(event.key==='Tab'){
      event.preventDefault();
      closeButton.focus();
    }
  });
})();


/* Week 1 science animation controls. */
(function setupScienceAnimations(){
 document.querySelectorAll('.science-animation').forEach(widget=>{
  const type=widget.dataset.animation,readout=widget.querySelector('.animation-readout'),play=widget.querySelector('[data-play]'),reset=widget.querySelector('[data-reset]');
  let timer=null,decayFrame=null,spallFrame=null;
  const decayDot=widget.querySelector('.decay-dot'),gammaDot=widget.querySelector('.decay-gamma-dot');
  function stop(){
   widget.classList.remove('is-playing','spall-stage-one','spall-stage-two');
   if(timer){clearTimeout(timer);timer=null;}
   if(decayFrame){cancelAnimationFrame(decayFrame);decayFrame=null;}
   if(spallFrame){cancelAnimationFrame(spallFrame);spallFrame=null;}
   if(play)play.textContent=type==='tunnel'?'Play comparison':type==='spallation'?'Play collision':type==='decay'?'Play decay':'Play';
  }
  function resetDecay(){
   if(decayDot){decayDot.setAttribute('cx','205');decayDot.setAttribute('cy','145');}
   if(gammaDot)gammaDot.style.opacity='0';
  }
  function animateDecay(){
   if(!decayDot)return;
   const startTime=performance.now(),betaDuration=2200,gammaDuration=1300;
   function frame(now){
    const elapsed=now-startTime;
    if(elapsed<=betaDuration){
     const t=Math.min(1,elapsed/betaDuration),u=1-t;
     const x=u*u*u*205+3*u*u*t*280+3*u*t*t*355+t*t*t*480;
     const y=u*u*u*145+3*u*u*t*145+3*u*t*t*55+t*t*t*55;
     decayDot.setAttribute('cx',x);decayDot.setAttribute('cy',y);
    }else{
     decayDot.setAttribute('cx','480');
     const t=Math.min(1,(elapsed-betaDuration)/gammaDuration);
     decayDot.setAttribute('cy',55+90*t);
     if(gammaDot)gammaDot.style.opacity=String(Math.min(1,t*4));
    }
    if(elapsed<betaDuration+gammaDuration)decayFrame=requestAnimationFrame(frame);
    else decayFrame=null;
   }
   decayFrame=requestAnimationFrame(frame);
  }
  if(type==='spallation'){
   const tabs=[...widget.querySelectorAll('[data-spall-stage]')];
   const title=widget.querySelector('[data-spall-title]'),subtitle=widget.querySelector('[data-spall-subtitle]');
   const footer=widget.querySelector('[data-spall-footer]'),products=widget.querySelector('[data-spall-products]');
   const targetLabel=widget.querySelector('[data-spall-target-label]'),stageReadout=widget.querySelector('[data-spall-readout]');
   const playBoth=widget.querySelector('[data-spall-play]'),resetBoth=widget.querySelector('[data-spall-reset]');
   const projectile=widget.querySelector('.spall-projectile-dot'),target=widget.querySelector('.spall-target');
   const emissions=[...widget.querySelectorAll('.spall-emissions circle')];
   let sequenceTimer=null;
   function resetVisuals(){
    if(projectile){projectile.setAttribute('cx','55');projectile.setAttribute('cy','145');projectile.style.opacity='1';}
    if(target)target.setAttribute('transform','translate(350 145)');
    emissions.forEach(p=>{p.setAttribute('cx','0');p.setAttribute('cy','0');p.style.removeProperty('opacity');p.style.removeProperty('transform');});
   }
   function setStage(stage,playAnimation=true){
    if(sequenceTimer){clearTimeout(sequenceTimer);sequenceTimer=null;}
    widget.classList.remove('spall-stage-one','spall-stage-two','is-playing');
    resetVisuals();
    widget.classList.add(stage===1?'spall-stage-one':'spall-stage-two');
    tabs.forEach(tab=>{const selected=Number(tab.dataset.spallStage)===stage;tab.classList.toggle('active',selected);tab.setAttribute('aria-pressed',String(selected));});
    if(stage===1){
     title.textContent='STAGE 1 · IMPACT AND NUCLEAR EXCITATION';
     subtitle.textContent='The incoming proton strikes the target nucleus, then the excited nucleus vibrates.';
     footer.textContent='Energy is transferred to the nucleus, leaving an excited remnant.';
     products.textContent='Excited nucleus: nucleons vibrate';targetLabel.textContent='Illustrative target nucleus';
     stageReadout.textContent='Watch the proton travel into the target. The nucleus then vibrates to represent the energy deposited by the collision.';
    }else{
     title.textContent='STAGE 2 · PARTICLE EMISSION / DE-EXCITATION';
     subtitle.textContent='The excited remnant emits nucleons and settles into a smaller nucleus.';
     footer.textContent='Emitted particles carry away energy; a lighter residual nucleus remains.';
     products.textContent='Neutrons and protons emitted';targetLabel.textContent='Lighter residual nucleus';
     stageReadout.textContent='Watch neutrons and protons leave the excited remnant. The remaining nucleus is lighter and less excited.';
    }
    if(playAnimation)widget.classList.add('is-playing');
   }
   tabs.forEach(tab=>tab.addEventListener('click',()=>{stop();setStage(Number(tab.dataset.spallStage),false);}));
   playBoth.addEventListener('click',()=>{
    stop();setStage(1,true);playBoth.textContent='Proton impact and excitation…';
    sequenceTimer=setTimeout(()=>{
     setStage(2,true);playBoth.textContent='Particle emission…';
     sequenceTimer=setTimeout(()=>{widget.classList.remove('is-playing');playBoth.textContent='Replay both stages';sequenceTimer=null;},2600);
    },3600);
   });
   resetBoth.addEventListener('click',()=>{stop();if(sequenceTimer)clearTimeout(sequenceTimer);sequenceTimer=null;setStage(1,false);playBoth.textContent='Play both stages';});
   setStage(1,false);
  }
  function run(){
   stop();void widget.offsetWidth;widget.classList.add('is-playing');
   if(play)play.textContent='Replay';
   if(type==='tunnel')readout.textContent='Classical: '+(widget.classList.contains('energy-above-barrier')?'E is above the barrier, so the particle crosses it.':'E is below the barrier, so the particle reflects. Quantum: the transmitted tail grows as E increases.');

   if(type==='decay'){readout.textContent='Step 1: β⁺ emission and electron capture feed excited magnesium-26. Step 2: the marker follows the 1809 keV gamma transition down to the ground state.';animateDecay();}
   timer=setTimeout(()=>{widget.classList.remove('is-playing');if(play)play.textContent='Replay';},type==='tunnel'?5000:type==='spallation'?1800:type==='decay'?3600:4200);
  }
  if(play)play.addEventListener('click',run);
  if(reset)reset.addEventListener('click',()=>{stop();resetDecay();if(readout)readout.textContent=type==='tunnel'?'Classical: below the barrier the particle reflects; above it the particle escapes. Quantum: the transmitted probability tail grows with particle energy.':type==='spallation'?'A high-energy particle travels toward the target nucleus.':'Start: radioactive aluminium-26 ground state.';});
  const energy=widget.querySelector('[data-energy]');
  if(energy){
   const classicalLine=widget.querySelectorAll('.energy-line')[0],quantumLine=widget.querySelectorAll('.energy-line')[1],classicalParticle=widget.querySelector('.classical-particle'),incoming=widget.querySelector('.classical-incoming'),quantumParticle=widget.querySelector('.quantum-particle'),probability=widget.querySelector('.probability-curve'),energyValue=widget.querySelector('[data-energy-value]'),barrierSymbol=widget.querySelector('[data-barrier-symbol]'),barrierStatus=widget.querySelector('[data-barrier-status]');
   const updateEnergy=()=>{
    const e=Number(energy.value),y=150-(e/130)*110,below=e<112;
    classicalLine.setAttribute('d','M48 '+y.toFixed(1)+' H710');quantumLine.setAttribute('d','M48 '+(y+180).toFixed(1)+' H710');classicalParticle.setAttribute('cy',y);incoming.setAttribute('d','M85 '+y+' H280');widget.classList.toggle('energy-above-barrier',!below);
    if(barrierSymbol)barrierSymbol.textContent=below?'<':'>';if(barrierStatus)barrierStatus.textContent=below?'Barrier cannot be crossed':'Barrier can be crossed';if(energyValue)energyValue.textContent=e;
    const attenuation=0.020+0.105*Math.pow(Math.max(0,(112-e)/112),1.25);let path='';
    for(let x=65;x<=700;x+=3){let amp;if(x<300)amp=22+8*Math.sin((x-65)*0.13);else if(x<=460)amp=(22+8*Math.sin((x-65)*0.13))*Math.exp(-attenuation*(x-300));else amp=1.35*(22+8*Math.sin((460-65)*0.13))*Math.exp(-attenuation*160)*Math.exp(-0.0015*(x-460));const yy=330-amp*2.15;path+=(x===65?'M':'L')+x+' '+yy.toFixed(2)+' ';}
    probability.setAttribute('d',path);readout.textContent='E = '+e+' (illustrative units), '+(below?'below':'above')+' the Coulomb-barrier peak. '+(below?'Classically the particle reflects; quantum mechanically a transmitted tail remains.':'Classically the particle has enough energy to escape over the barrier.')+' The quantum transmitted tail becomes larger as E increases.';
   };
   energy.addEventListener('input',updateEnergy);updateEnergy();
  }
  const aperture=widget.querySelector('[data-aperture]');
  if(aperture){
   const profileOne=widget.querySelector('[data-curve-one]'),profileTwo=widget.querySelector('[data-curve-two]'),profileSum=widget.querySelector('[data-curve-sum]'),resolutionReadout=widget.querySelector('[data-resolution-readout]');
   const makeCurve=fn=>{let path='';for(let x=300;x<=610;x+=2){const y=185-56*fn(x);path+=(x===300?'M':'L')+x.toFixed(1)+' '+y.toFixed(2)+' ';}return path;};
   const updateResolution=()=>{const d=Number(aperture.value),sigma=34-(d/100)*25,g1=x=>Math.exp(-0.5*Math.pow((x-420)/sigma,2)),g2=x=>Math.exp(-0.5*Math.pow((x-465)/sigma,2));profileOne.setAttribute('d',makeCurve(g1));profileTwo.setAttribute('d',makeCurve(g2));profileSum.setAttribute('d',makeCurve(x=>g1(x)+g2(x)));resolutionReadout.textContent=d<30?'Small aperture: broad profiles merge into one mound.':d<72?'Intermediate aperture: a dip begins to form between the maxima.':'Large aperture: two clear maxima appear. At fixed wavelength, θ = 1.22 λ / d decreases as aperture increases.';};
   aperture.addEventListener('input',updateResolution);updateResolution();
  }
 });
})();;

/* Week 1 completion widgets: binary-star centre-of-mass orbit, nebula collapse, and nucleosynthesis origins. */
document.addEventListener('DOMContentLoaded', () => {
  const binary = document.querySelector('[data-binary-widget]');
  if (binary) {
    const slider = binary.querySelector('[data-binary-ratio]');
    const ratioValue = binary.querySelector('[data-binary-ratio-value]');
    const status = binary.querySelector('[data-binary-status]');
    const toggle = binary.querySelector('[data-binary-toggle]');
    const orbitOne = binary.querySelector('[data-orbit-one]');
    const orbitTwo = binary.querySelector('[data-orbit-two]');
    const starOne = binary.querySelector('[data-star-one]');
    const starTwo = binary.querySelector('[data-star-two]');
    const labelOne = binary.querySelector('[data-star-one-label]');
    const labelTwo = binary.querySelector('[data-star-two-label]');
    const separationLine = binary.querySelector('[data-binary-separation]');
    if (slider && toggle && orbitOne && orbitTwo && starOne && starTwo) {
      const cx = 260, cy = 130, separation = 120;
      const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      let q = Number(slider.value), r1 = separation / 2, r2 = separation / 2, angle = 0;
      let running = false, frame = null, lastTime = 0;
      const position = () => {
        const x1 = cx - r1 * Math.cos(angle), y1 = cy - r1 * Math.sin(angle);
        const x2 = cx + r2 * Math.cos(angle), y2 = cy + r2 * Math.sin(angle);
        starOne.setAttribute('cx', x1); starOne.setAttribute('cy', y1);
        starTwo.setAttribute('cx', x2); starTwo.setAttribute('cy', y2);
        if (labelOne) { labelOne.setAttribute('x', x1); labelOne.setAttribute('y', y1 - 20); }
        if (labelTwo) { labelTwo.setAttribute('x', x2); labelTwo.setAttribute('y', y2 - 20); }
        if (separationLine) {
          separationLine.setAttribute('x1', x1); separationLine.setAttribute('y1', y1);
          separationLine.setAttribute('x2', x2); separationLine.setAttribute('y2', y2);
        }
      };
      const update = () => {
        q = Number(slider.value);
        r1 = separation * q / (1 + q);
        r2 = separation / (1 + q);
        orbitOne.setAttribute('r', r1); orbitTwo.setAttribute('r', r2);
        if (ratioValue) ratioValue.textContent = q.toFixed(1);
        if (labelOne) labelOne.textContent = 'M₁ = 1.0 M☉';
        if (labelTwo) labelTwo.textContent = 'M₂ = ' + q.toFixed(1) + ' M☉';
        if (status) status.textContent = Math.abs(q - 1) < 0.05
          ? 'Equal masses: both stars orbit at the same radius.'
          : q > 1
            ? 'M₂ is more massive; M₁ moves on the larger orbit.'
            : 'M₁ is more massive; M₂ moves on the larger orbit.';
        position();
      };
      const tick = now => {
        if (!running) return;
        if (lastTime) angle += (now - lastTime) * 0.00045 * Math.sqrt(1 + q);
        lastTime = now;
        position();
        frame = requestAnimationFrame(tick);
      };
      slider.addEventListener('input', update);
      toggle.addEventListener('click', () => {
        if (reducedMotion) {
          angle += Math.PI / 8;
          position();
          toggle.textContent = 'Step orbit';
          toggle.setAttribute('aria-pressed', 'false');
          return;
        }
        running = !running;
        toggle.setAttribute('aria-pressed', String(running));
        if (running) {
          lastTime = 0;
          toggle.textContent = 'Pause orbit';
          frame = requestAnimationFrame(tick);
        } else {
          if (frame) cancelAnimationFrame(frame);
          frame = null;
          toggle.textContent = 'Play orbit';
        }
      });
      update();
      if (reducedMotion) toggle.textContent = 'Step orbit';
    }
  }

  const collapse = document.querySelector('[data-collapse-widget]');
  if (collapse) {
    const slider = collapse.querySelector('[data-collapse-range]');
    const cloud = collapse.querySelector('[data-collapse-cloud]');
    const core = collapse.querySelector('[data-collapse-core]');
    const status = collapse.querySelector('[data-collapse-stage]');
    const dust = [...collapse.querySelectorAll('[data-collapse-dust]')];
    if (slider && cloud && core) {
      const dustStart = dust.map(dot => ({dot, x: Number(dot.getAttribute('cx')), y: Number(dot.getAttribute('cy'))}));
      const updateCollapse = () => {
        const p = Number(slider.value) / 100;
        cloud.setAttribute('rx', 132 - 76 * p);
        cloud.setAttribute('ry', 78 - 44 * p);
        core.setAttribute('r', 5 + 17 * p);
        core.style.opacity = String(0.08 + 0.92 * p);
        dustStart.forEach(({dot, x, y}) => {
          dot.setAttribute('cx', 260 + (x - 260) * (1 - 0.48 * p));
          dot.setAttribute('cy', 120 + (y - 120) * (1 - 0.48 * p));
        });
        if (status) status.textContent = p < 0.3 ? 'Diffuse cloud: gas and dust are spread out.'
          : p < 0.72 ? 'Contracting core: gravity concentrates the material.'
          : 'Protostar stage: a dense, hot central object has formed.';
      };
      slider.addEventListener('input', updateCollapse);
      updateCollapse();
    }
  }

  const origins = document.querySelector('[data-origin-widget]');
  if (origins) {
    const buttons = [...origins.querySelectorAll('[data-origin-target]')];
    const panels = [...origins.querySelectorAll('[data-origin-panel]')];
    const showOrigin = key => {
      buttons.forEach(button => {
        const active = button.dataset.originTarget === key;
        button.classList.toggle('active', active);
        button.setAttribute('aria-pressed', String(active));
      });
      panels.forEach(panel => { panel.hidden = panel.dataset.originPanel !== key; });
    };
    buttons.forEach(button => button.addEventListener('click', () => showOrigin(button.dataset.originTarget)));
    if (buttons.length) showOrigin(buttons[0].dataset.originTarget);
  }
});
