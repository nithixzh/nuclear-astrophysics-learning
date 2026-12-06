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

// Selected isotope abundances transcribed from Table A13, Lodders, Bergemann & Palme (2025).
// Raw values are isotope atom abundances per 10^6 Si atoms; convert to log10 for the plotted axis.
// These are individual nuclides, not the isobar-summed curve in Bergemann et al. Fig. 8.
const rawEven=[[2,4.51e5],[4,2.25e9],[6,4.3],[10,3.6],[12,8.99e6],[14,2.44e6],[16,1.61e7],[18,30400],[20,3.69e6],[22,2.64e5],[24,8.18e5],[26,1.14e5],[28,9.22e5],[30,30900],[32,4.04e5],[34,17800],[36,62],[38,13600],[40,58500],[42,391],[44,1260],[46,2],[48,1790],[50,575],[52,11100],[54,51100],[56,8.02e5],[58,34100],[60,13100],[62,1820],[64,614],[66,346],[68,230],[70,8],[72,33.3],[74,44.3],[76,9.4],[78,16.9],[80,35.6],[82,6.3],[84,32.6],[86,9.82],[88,19.8],[90,5.41],[92,.380],[94,.238],[96,.433],[98,.630],[100,.253]];
const rawOdd=[[1,2.29e10],[3,3.73e5],[7,51.8],[9,.657],[11,14.5],[13,94000],[15,5520],[17,5700],[19,1278],[21,8860],[23,55900],[25,1.04e5],[27,81100],[29,46800],[31,8390],[33,3180],[35,4030],[37,1290],[39,3410],[41,246],[43,82],[45,33.7],[47,181],[49,131],[51,273.6],[53,1260],[55,9270],[57,18500],[59,2290],[61,570],[63,381],[65,170],[67,50],[69,21.6],[71,14.4],[73,9.4],[75,6.15],[77,5.4],[79,6.29],[81,6.12],[83,6.63],[85,5.02],[87,2.07],[89,4.49],[91,1.18],[93,.766],[95,.412],[97,.249],[99,.226]];
// Complete heavy-isotope continuation transcribed from Table A13, column 6 (Σ Si = 10^6).
// Existing light-isotope entries are retained through A=100; these extend the distribution to U-238.
rawEven.splice(rawEven.findIndex(([a])=>a>100));
rawOdd.splice(rawOdd.findIndex(([a])=>a>99));
rawEven.push(
[102,.558],[104,.329],[106,.379],[108,.367],[110,.162],[112,.385],[114,.458],[116,.120],[118,.894],
[120,1.203],[122,.171],[124,.214],[126,.899],[128,1.504],[130,1.604],[132,1.476],[134,.545],[136,.443],
[138,3.306],[140,1.050],[142,.132],[144,.208],[146,.150],[148,.0422],[150,.0377],[152,.0201],[154,.0729],
[156,.07209],[158,.08747],[160,.07701],[162,.1069],[164,.1186],[166,.088],[168,.071],[170,.039],
[172,.056],[174,.083],[176,.034],[178,.043],[180,.055],[182,.038],[184,.044],[186,.041],[188,.090],
[190,.179],[192,.278],[194,.400],[196,.308],[198,.089],[200,.039],[202,.114],[204,.026],[206,.612],[208,1.938],
[232,.0431],[234,.00000099],[238,.018]
);
rawOdd.push(
[101,.302],[103,.341],[105,.309],[107,.261],[109,.242],[111,.204],[113,.195],[115,.171],[117,.283],[119,.317],
[121,.194],[123,.145],[125,.339],[127,1.590],[129,1.536],[131,1.219],[133,.367],[135,.304],[137,.517],
[139,.4684],[141,.1786],[143,.105],[145,.077],[147,0],[149,.0307],[151,.0498],[153,.0543],[155,.05213],
[157,.05513],[159,.0637],[161,.036],[163,.060],[165,.0906],[167,.060],[169,.041],[171,.042],[173,.056],
[175,.0373],[177,.029],[179,.021],[181,.0217],[183,.021],[185,.0211],[187,.038],[189,.110],[191,.232],
[193,.391],[195,.412],[197,.201],[199,.065],[201,.051],[203,.054],[205,.128],[207,.677],[209,.142],[235,.005]
);

const even=rawEven.map(([a,n])=>[a,Math.log10(n)]);
const odd=rawOdd.map(([a,n])=>[a,Math.log10(n)]);
const isotopeLabels={1:["¹H","Hydrogen","H"],2:["²H","Deuterium","D"],3:["³He","Helium","He"],4:["⁴He","Helium","He"],6:["⁶Li","Lithium","Li"],7:["⁷Li","Lithium","Li"],9:["⁹Be","Beryllium","Be"],10:["¹⁰B","Boron","B"],11:["¹¹B","Boron","B"],12:["¹²C","Carbon","C"],13:["¹³C","Carbon","C"],14:["¹⁴N","Nitrogen","N"],15:["¹⁵N","Nitrogen","N"],16:["¹⁶O","Oxygen","O"],17:["¹⁷O","Oxygen","O"],18:["¹⁸O","Oxygen","O"],19:["¹⁹F","Fluorine","F"],20:["²⁰Ne","Neon","Ne"],21:["²¹Ne","Neon","Ne"],22:["²²Ne","Neon","Ne"],23:["²³Na","Sodium","Na"],24:["²⁴Mg","Magnesium","Mg"],25:["²⁵Mg","Magnesium","Mg"],26:["²⁶Mg","Magnesium","Mg"],27:["²⁷Al","Aluminium","Al"],28:["²⁸Si","Silicon","Si"],29:["²⁹Si","Silicon","Si"],30:["³⁰Si","Silicon","Si"],31:["³¹P","Phosphorus","P"],32:["³²S","Sulfur","S"],33:["³³S","Sulfur","S"],34:["³⁴S","Sulfur","S"],35:["³⁵Cl","Chlorine","Cl"],36:["³⁶Ar","Argon","Ar"],38:["³⁸Ar","Argon","Ar"],39:["³⁹K","Potassium","K"],40:["⁴⁰Ca","Calcium","Ca"],41:["⁴¹K","Potassium","K"],44:["⁴⁴Ca","Calcium","Ca"],45:["⁴⁵Sc","Scandium","Sc"],48:["⁴⁸Ti","Titanium","Ti"],51:["⁵¹V","Vanadium","V"],52:["⁵²Cr","Chromium","Cr"],54:["⁵⁴Fe","Iron","Fe"],55:["⁵⁵Mn","Manganese","Mn"],56:["⁵⁶Fe","Iron","Fe"],58:["⁵⁸Ni","Nickel","Ni"],59:["⁵⁹Co","Cobalt","Co"],64:["⁶⁴Zn","Zinc","Zn"],70:["⁷⁰Ge","Germanium","Ge"],74:["⁷⁴Se","Selenium","Se"],78:["⁷⁸Se","Selenium","Se"],84:["⁸⁴Kr","Krypton","Kr"],88:["⁸⁸Sr","Strontium","Sr"],89:["⁸⁹Y","Yttrium","Y"],90:["⁹⁰Zr","Zirconium","Zr"],98:["⁹⁸Mo","Molybdenum","Mo"]};
const canvas=document.getElementById('abundance-chart'),tip=document.getElementById('chart-tip'),ctx=canvas.getContext('2d');
let range='all',region='all',hover=null;
const ranges={all:[1,238],light:[1,40],iron:[35,65],heavy:[65,238]};
const descriptions={all:'The plotted abundance spans a wide range of mass numbers, with a steep overall decline and local peaks.',light:'The light-element end is dominated by hydrogen and helium. The lecture separately draws attention to the Li–Be–B deficiency.',lil:'The Li, Be and B region forms a pronounced abundance depression in the original curve.',iron:'The iron-group region forms a local abundance feature. The lecture relates abundance patterns to nuclear properties.',heavy:'At larger mass numbers the curve continues with local peaks and troughs; the lecture connects these patterns with nucleosynthesis mechanisms.'};
function setup(){const dpr=window.devicePixelRatio||1,w=canvas.clientWidth,h=420;canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);draw();}
function draw(){const w=canvas.clientWidth,h=420,L=65,R=18,T=24,B=52,plotW=w-L-R,plotH=h-T-B,[xmin,xmax]=ranges[range];ctx.clearRect(0,0,w,h);ctx.fillStyle='#08111f';ctx.fillRect(0,0,w,h);const YMAX=11,YMIN=-7;const X=a=>L+(a-xmin)/(xmax-xmin)*plotW,Y=v=>T+(YMAX-v)/(YMAX-YMIN)*plotH;
ctx.strokeStyle='#293b52';ctx.lineWidth=1;ctx.font='11px sans-serif';ctx.fillStyle='#9aa9bd';ctx.textAlign='right';for(let v=-6;v<=10;v+=2){let y=Y(v);ctx.beginPath();ctx.moveTo(L,y);ctx.lineTo(w-R,y);ctx.stroke();ctx.fillText('10'+(v<0?'⁻'+Math.abs(v):v===0?'⁰':'⁺'+v),L-10,y+4);}ctx.textAlign='center';let step=range==='all'?20:(range==='heavy'?20:5);for(let a=Math.ceil(xmin/step)*step;a<=xmax;a+=step){let x=X(a);ctx.beginPath();ctx.moveTo(x,T);ctx.lineTo(x,h-B);ctx.stroke();ctx.fillText(a,x,h-B+20);}ctx.fillStyle='#dce6f2';ctx.fillText('Mass number A',L+plotW/2,h-9);ctx.save();ctx.translate(17,T+plotH/2);ctx.rotate(-Math.PI/2);ctx.fillText('Number abundance (Si = 10⁶)',0,0);ctx.restore();
const bands={light:[1,4],lil:[6,11],iron:[45,65],heavy:[100,238]};if(region!=='all'){let [a,b]=bands[region];let x1=X(Math.max(a,xmin)),x2=X(Math.min(b,xmax));if(x2>x1){ctx.fillStyle='rgba(242,199,123,.12)';ctx.fillRect(x1,T,x2-x1,plotH);}}
function series(data,color,enabled){if(!enabled)return;for(const [a,v] of data){if(a<xmin||a>xmax)continue;ctx.beginPath();ctx.arc(X(a),Y(v),3.0,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();}}
series(even,'#79d9e8',document.getElementById('show-even').checked);series(odd,'#f2c77b',document.getElementById('show-odd').checked);
if(hover){const [a,v]=hover;ctx.beginPath();ctx.arc(X(a),Y(v),6,0,Math.PI*2);ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();}}
canvas.addEventListener('mousemove',e=>{const r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,[xmin,xmax]=ranges[range],L=65,R=18,T=24,B=52,px=x-L,py=y-T;if(px<0||px>r.width-L-R||py<0||py>420-T-B){tip.style.display='none';return;}const a=xmin+px/(r.width-L-R)*(xmax-xmin),v=11-py/(420-T-B)*18;const all=[...even.map(p=>[...p,'Even A']),...odd.map(p=>[...p,'Odd A'])].filter(p=>p[0]>=xmin&&p[0]<=xmax);let nearest=all.reduce((best,p)=>Math.abs(p[0]-a)<Math.abs(best[0]-a)?p:best,all[0]);hover=nearest;const isotope=isotopeLabels[nearest[0]];
tip.innerHTML='<b>'+nearest[2]+' series</b><br>Mass number A = '+nearest[0]+(isotope?'<br><strong>'+isotope[0]+' · '+isotope[1]+' ('+isotope[2]+')</strong>':'<br>Element: not uniquely determined by A alone')+'<br>log₁₀(N/Si) = '+nearest[1].toFixed(1);tip.style.display='block';tip.style.left=Math.min(x+12,r.width-150)+'px';tip.style.top=Math.max(8,y-45)+'px';draw();});canvas.addEventListener('mouseleave',()=>{hover=null;tip.style.display='none';draw();});
document.querySelectorAll('[data-region]').forEach(b=>b.addEventListener('click',()=>{region=b.dataset.region;document.querySelectorAll('[data-region]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));document.getElementById('feature-text').textContent=descriptions[region];draw();}));
document.getElementById('mass-range').addEventListener('change',e=>{range=e.target.value;draw();});['show-even','show-odd'].forEach(id=>document.getElementById(id).addEventListener('change',draw));document.getElementById('reset-chart').addEventListener('click',()=>{range='all';region='all';document.getElementById('mass-range').value='all';document.querySelectorAll('[data-region]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.region==='all')));document.getElementById('feature-text').textContent=descriptions.all;draw();});window.addEventListener('resize',setup);setup();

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
    ?'<strong>Ground-state route:</strong> <sup class="nuclide-mass">26</sup>Al undergoes β⁻ decay to the 1809 keV excited state of <sup class="nuclide-mass">26</sup>Mg. The excited magnesium nucleus then emits a 1809 keV γ-ray and reaches its ground state.'
    :'<strong>Metastable route:</strong> The 228 keV isomeric state of <sup class="nuclide-mass">26</sup>Al has a half-life of about 6.34 seconds and β⁻ decays to the ground state of <sup class="nuclide-mass">26</sup>Mg. The lecture notes that direct γ-ray de-excitation of this isomer is inhibited by selection rules.';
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
     subtitle.textContent='The incoming proton strikes the C/O nucleus, then the excited nucleus vibrates.';
     footer.textContent='Energy is transferred to the nucleus, leaving an excited remnant.';
     products.textContent='Excited nucleus: nucleons vibrate';targetLabel.textContent='Carbon / oxygen target';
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
   tabs.forEach(tab=>tab.addEventListener('click',()=>{stop();setStage(Number(tab.dataset.spallStage));}));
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

   if(type==='decay'){readout.textContent='Step 1: β⁻ decay follows the dotted curve to excited magnesium-26. Step 2: the marker follows the 1809 keV gamma transition down to the ground state.';animateDecay();}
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
   const makeCurve=fn=>{let path='';for(let x=300;x<=610;x+=2){const y=185-75*fn(x);path+=(x===300?'M':'L')+x.toFixed(1)+' '+y.toFixed(2)+' ';}return path;};
   const updateResolution=()=>{const d=Number(aperture.value),sigma=34-(d/100)*25,g1=x=>Math.exp(-0.5*Math.pow((x-420)/sigma,2)),g2=x=>Math.exp(-0.5*Math.pow((x-465)/sigma,2));profileOne.setAttribute('d',makeCurve(g1));profileTwo.setAttribute('d',makeCurve(g2));profileSum.setAttribute('d',makeCurve(x=>g1(x)+g2(x)));resolutionReadout.textContent=d<30?'Small aperture: broad profiles merge into one mound.':d<72?'Intermediate aperture: a dip begins to form between the maxima.':'Large aperture: two clear maxima appear. At fixed wavelength, θ = 1.22 λ / d decreases as aperture increases.';};
   aperture.addEventListener('input',updateResolution);updateResolution();
  }
 });
})();;


/* Week 1: conceptual technetium-evidence sequence and stellar-spectrum comparison. */
(function setupTechnetiumSpectrum(){
 const animation=document.querySelector('[data-tc-animation]');
 if(animation){
  const play=animation.querySelector('[data-tc-play]'),reset=animation.querySelector('[data-tc-reset]'),step=animation.querySelector('[data-tc-step]');
  const labels=['Step 1: light leaves the star.','Step 2: the disperser separates the light into a spectrum.','Step 3: absorption features are compared with laboratory technetium data.'];
  let current=0,timer=null;
  function showStage(n){current=n;animation.dataset.stage=String(n+1);step.textContent=labels[n];}
  function stop(){if(timer){clearInterval(timer);timer=null;}play.textContent='Play sequence';}
  function resetAll(){stop();showStage(0);}
  play.addEventListener('click',()=>{
   if(timer){stop();return;}
   if(current===2)showStage(0);
   play.textContent='Playing…';
   timer=setInterval(()=>{if(current<2)showStage(current+1);else stop();},1700);
  });
  reset.addEventListener('click',resetAll);
  showStage(0);
 }

})();


/* Week 1: nebula-collapse and stellar-matter-cycle teaching sequences. */
(function setupStellarMatterAnimations(){
 document.querySelectorAll('[data-process-widget]').forEach(widget=>{
  const scenes=[...widget.querySelectorAll('[data-scene]')];
  const status=widget.querySelector('[data-process-status]');
  const play=widget.querySelector('[data-process-play]');
  const labels=widget.dataset.processWidget==='nebula-collapse'
   ?['diffuse nebula','gravitational contraction','protostar and surrounding material','young star and planetary system']
   :['interstellar cloud','star formation and evolution','stellar material returned to space','enriched interstellar medium'];
  let current=0,timer=null;
  function show(n){
   current=(n+scenes.length)%scenes.length;
   widget.dataset.step=String(current);
   scenes.forEach((scene,i)=>scene.classList.toggle('is-active',i===current));
   status.textContent='Stage '+(current+1)+' of '+scenes.length+': '+labels[current];
  }
  function stop(){if(timer){clearInterval(timer);timer=null;}play.textContent=widget.dataset.processWidget==='nebula-collapse'?'Play sequence':'Play cycle';}
  widget.querySelector('[data-process-prev]').addEventListener('click',()=>{stop();show(current-1);});
  widget.querySelector('[data-process-next]').addEventListener('click',()=>{stop();show(current+1);});
  widget.querySelector('[data-process-reset]').addEventListener('click',()=>{stop();show(0);});
  play.addEventListener('click',()=>{
   if(timer){stop();return;}
   if(current===scenes.length-1)show(0);
   play.textContent='Pause';
   timer=setInterval(()=>{if(current<scenes.length-1)show(current+1);else stop();},2100);
  });
  show(0);
 });
})();


/* Week 1 additions: galaxy/universe scale explorer and lecture nucleosynthesis categories. */
(function setupCosmicScaleExplorer(){
 const widget=document.querySelector('[data-scale-explorer]');
 if(!widget)return;
 const buttons=[...widget.querySelectorAll('[data-scale-step]')];
 const title=widget.querySelector('[data-scale-title-output]');
 const value=widget.querySelector('[data-scale-value-output]');
 const description=widget.querySelector('[data-scale-description-output]');
 buttons.forEach(button=>button.addEventListener('click',()=>{
  buttons.forEach(item=>{
   const active=item===button;
   item.classList.toggle('active',active);
   item.setAttribute('aria-pressed',String(active));
  });
  title.textContent=button.dataset.scaleTitle;
  value.textContent=button.dataset.scaleValue;
  description.textContent=button.dataset.scaleDescription;
 }));
})();

(function setupNucleosynthesisMap(){
 const widget=document.querySelector('.nucleosynthesis-map');
 if(!widget)return;
 const details={
  primordial:{
   title:'01 · Primordial nucleosynthesis',
   description:'The course places this category immediately after the Big Bang. The early sequence described in the lecture leads to protons and neutrons, followed by the formation of hydrogen and helium nuclei.'
  },
  cosmic:{
   title:'02 · Energetic-particle interactions',
   description:'High-energy cosmic-ray particles interact with nuclei in interstellar matter. In the course overview, these interactions are associated with the production of lithium, beryllium and boron (Li, Be and B).'
  },
  stellar:{
   title:'03 · Stellar nucleosynthesis',
   description:'The lecture groups carbon and elements beyond carbon under stellar nucleosynthesis: their formation is associated with nuclear processes taking place in stars.'
  }
 };
 const buttons=[...widget.querySelectorAll('[data-nuc-path]')];
 const title=widget.querySelector('[data-nuc-title]');
 const description=widget.querySelector('[data-nuc-description]');
 buttons.forEach(button=>button.addEventListener('click',()=>{
  const selected=button.dataset.nucPath;
  buttons.forEach(item=>{
   const active=item===button;
   item.classList.toggle('active',active);
   item.setAttribute('aria-pressed',String(active));
  });
  title.textContent=details[selected].title;
  description.textContent=details[selected].description;
 }));
})();
