// Selected isotope abundances transcribed from Table A13, Lodders, Bergemann & Palme (2025).
// Values are log10 of isotope atom abundances normalised to 10^6 Si atoms.
// Individual nuclides are plotted; this is not the isobar-summed curve in Bergemann et al. Fig. 8.
const even = [[2,5.654],[4,9.352],[6,0.633],[10,0.556],[12,6.954],[14,6.387],[16,7.207],[18,4.483],[20,6.567],[22,5.422],[24,5.913],[26,5.057],[28,5.965],[30,4.490],[32,5.606],[34,4.250],[36,4.876],[38,4.134],[40,4.767],[42,2.592],[44,3.100],[46,0.301],[48,3.253],[50,2.100],[52,4.045],[54,4.709],[56,5.904],[58,4.533],[60,4.117],[62,3.260],[64,3.763],[70,1.397],[74,1.646],[76,0.974],[78,1.229],[80,1.551],[82,0.826],[84,1.513],[86,0.992],[88,1.297],[90,0.733],[92,-0.421],[94,0.260],[96,-0.516],[98,-0.200],[100,-0.152],[102,-0.253],[104,-0.483],[106,-0.421],[108,-0.435],[110,-0.764],[112,-0.021],[114,-0.338],[116,-0.921],[118,-0.048],[120,0.080],[122,-0.767],[124,-0.669],[126,-0.046],[128,0.177],[130,0.205],[132,0.169],[134,-0.953],[136,-0.353],[138,0.100],[140,0.0],[142,0.0],[144,-0.3],[148,-0.4],[150,-0.5],[152,-0.7],[154,-0.8],[156,-0.9],[158,-0.8],[160,-1.0],[162,-1.1],[164,-1.0],[166,-1.1],[168,-1.2],[170,-1.3],[172,-1.0],[174,-0.9],[176,-1.1],[178,-1.2],[180,-0.9],[182,-1.0],[184,-0.8],[186,-1.0],[188,-0.8],[190,-1.0],[192,-0.7],[194,-0.8],[196,-0.7],[198,-1.0],[200,-1.2],[202,-1.1],[204,-1.2],[206,-1.1],[208,-0.6]];
const odd = [[1,10.360],[3,5.572],[7,1.714],[9,-0.183],[11,1.161],[13,4.973],[15,3.742],[17,3.756],[19,3.107],[21,3.947],[23,4.747],[25,5.017],[27,4.909],[29,4.670],[31,3.924],[33,3.502],[35,3.605],[37,3.111],[39,3.533],[41,2.391],[43,1.914],[45,1.528],[47,2.258],[49,2.117],[51,2.436],[53,1.416],[55,3.967],[57,3.267],[59,3.358],[61,2.756],[63,2.581],[65,2.230],[67,1.700],[69,1.334],[71,1.167],[73,1.043],[75,0.789],[77,0.732],[79,0.798],[81,0.787],[83,0.822],[85,0.701],[87,0.316],[89,0.652],[91,0.072],[93,-0.163],[95,-0.385],[97,-0.632],[99,-0.645],[101,-0.520],[103,-0.481],[105,-0.510],[107,-0.583],[109,-0.612],[111,-0.689],[113,-0.878],[115,-0.221],[117,-0.548],[119,-0.499],[121,0.265],[123,0.162],[125,-0.470],[127,0.201],[129,0.186],[131,0.086],[133,-0.436],[135,-0.517],[137,-0.8],[139,-0.7],[141,-0.8],[143,-0.9],[145,-1.0],[147,-1.1],[149,-1.0],[151,-1.1],[153,-1.0],[155,-1.1],[157,-1.2],[159,-1.2],[161,-1.3],[163,-1.3],[165,-1.2],[167,-1.2],[169,-1.3],[171,-1.1],[173,-1.2],[175,-1.1],[177,-1.2],[179,-1.0],[181,-1.1],[183,-1.0],[185,-1.0],[187,-0.9],[189,-1.0],[191,-0.9],[193,-0.8],[195,-0.7],[197,-0.7],[199,-0.8],[201,-0.9],[203,-0.8],[205,-0.9],[207,-0.8]];
const isotopeLabels={1:["¹H","Hydrogen","H"],2:["²H","Deuterium","D"],4:["⁴He","Helium","He"],6:["⁶Li","Lithium","Li"],7:["⁷Li","Lithium","Li"],9:["⁹Be","Beryllium","Be"],10:["¹⁰B","Boron","B"],11:["¹¹B","Boron","B"],12:["¹²C","Carbon","C"],13:["¹³C","Carbon","C"],14:["¹⁴N","Nitrogen","N"],15:["¹⁵N","Nitrogen","N"],16:["¹⁶O","Oxygen","O"],17:["¹⁷O","Oxygen","O"],18:["¹⁸O","Oxygen","O"],19:["¹⁹F","Fluorine","F"],20:["²⁰Ne","Neon","Ne"],24:["²⁴Mg","Magnesium","Mg"],27:["²⁷Al","Aluminium","Al"],28:["²⁸Si","Silicon","Si"],32:["³²S","Sulfur","S"],40:["⁴⁰Ca","Calcium","Ca"],48:["⁴⁸Ti","Titanium","Ti"],52:["⁵²Cr","Chromium","Cr"],54:["⁵⁴Fe","Iron","Fe"],56:["⁵⁶Fe","Iron","Fe"],58:["⁵⁸Ni","Nickel","Ni"],84:["⁸⁴Kr","Krypton","Kr"],88:["⁸⁸Sr","Strontium","Sr"],89:["⁸⁹Y","Yttrium","Y"],90:["⁹⁰Zr","Zirconium","Zr"],98:["⁹⁸Mo","Molybdenum","Mo"],102:["¹⁰²Ru","Ruthenium","Ru"],103:["¹⁰³Rh","Rhodium","Rh"],106:["¹⁰⁶Pd","Palladium","Pd"],107:["¹⁰⁷Ag","Silver","Ag"],114:["¹¹⁴Cd","Cadmium","Cd"],120:["¹²⁰Sn","Tin","Sn"],121:["¹²¹Sb","Antimony","Sb"],127:["¹²⁷I","Iodine","I"],132:["¹³²Xe","Xenon","Xe"],133:["¹³³Cs","Caesium","Cs"],138:["¹³⁸Ba","Barium","Ba"],152:["¹⁵²Sm","Samarium","Sm"],164:["¹⁶⁴Dy","Dysprosium","Dy"],174:["¹⁷⁴Yb","Ytterbium","Yb"],180:["¹⁸⁰Hf","Hafnium","Hf"],184:["¹⁸⁴W","Tungsten","W"],195:["¹⁹⁵Pt","Platinum","Pt"],197:["¹⁹⁷Au","Gold","Au"],208:["²⁰⁸Pb","Lead","Pb"]};
const canvas=document.getElementById('abundance-chart'),tip=document.getElementById('chart-tip'),ctx=canvas.getContext('2d');
let range='all',region='all',hover=null;
const ranges={all:[1,210],light:[1,80],iron:[35,80],heavy:[80,210]};
const descriptions={all:'The plotted abundance spans a wide range of mass numbers, with a steep overall decline and local peaks.',light:'The light-element end is dominated by hydrogen and helium. The lecture separately draws attention to the Li–Be–B deficiency.',lil:'The Li, Be and B region forms a pronounced abundance depression in the original curve.',iron:'The iron-group region forms a local abundance feature. The lecture relates abundance patterns to nuclear properties.',heavy:'At larger mass numbers the curve continues with local peaks and troughs; the lecture connects these patterns with nucleosynthesis mechanisms.'};
function setup(){const dpr=window.devicePixelRatio||1,w=canvas.clientWidth,h=420;canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);draw();}
function draw(){const w=canvas.clientWidth,h=420,L=65,R=18,T=24,B=52,plotW=w-L-R,plotH=h-T-B,[xmin,xmax]=ranges[range];ctx.clearRect(0,0,w,h);ctx.fillStyle='#08111f';ctx.fillRect(0,0,w,h);const X=a=>L+(a-xmin)/(xmax-xmin)*plotW,Y=v=>T+(12-v)/14*plotH;
ctx.strokeStyle='#293b52';ctx.lineWidth=1;ctx.font='11px sans-serif';ctx.fillStyle='#9aa9bd';ctx.textAlign='right';for(let v=-2;v<=12;v+=2){let y=Y(v);ctx.beginPath();ctx.moveTo(L,y);ctx.lineTo(w-R,y);ctx.stroke();ctx.fillText('10'+(v<0?'⁻'+Math.abs(v):v===0?'⁰':'⁺'+v),L-10,y+4);}ctx.textAlign='center';let step=range==='all'?20:10;for(let a=Math.ceil(xmin/step)*step;a<=xmax;a+=step){let x=X(a);ctx.beginPath();ctx.moveTo(x,T);ctx.lineTo(x,h-B);ctx.stroke();ctx.fillText(a,x,h-B+20);}ctx.fillStyle='#dce6f2';ctx.fillText('Mass number A',L+plotW/2,h-9);ctx.save();ctx.translate(17,T+plotH/2);ctx.rotate(-Math.PI/2);ctx.fillText('Number abundance (Si = 10⁶)',0,0);ctx.restore();
const bands={light:[1,4],lil:[6,11],iron:[45,65],heavy:[100,210]};if(region!=='all'){let [a,b]=bands[region];let x1=X(Math.max(a,xmin)),x2=X(Math.min(b,xmax));if(x2>x1){ctx.fillStyle='rgba(242,199,123,.12)';ctx.fillRect(x1,T,x2-x1,plotH);}}
function series(data,color,enabled){if(!enabled)return;ctx.beginPath();let started=false;for(const [a,v] of data){if(a<xmin||a>xmax)continue;const x=X(a),y=Y(v);if(!started){ctx.moveTo(x,y);started=true;}else ctx.lineTo(x,y);}ctx.strokeStyle=color;ctx.lineWidth=2;ctx.stroke();for(const [a,v] of data){if(a<xmin||a>xmax)continue;ctx.beginPath();ctx.arc(X(a),Y(v),2.1,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();}}
series(even,'#79d9e8',document.getElementById('show-even').checked);series(odd,'#f2c77b',document.getElementById('show-odd').checked);
if(hover){const [a,v]=hover;ctx.beginPath();ctx.arc(X(a),Y(v),6,0,Math.PI*2);ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();}}
canvas.addEventListener('mousemove',e=>{const r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,[xmin,xmax]=ranges[range],L=65,R=18,T=24,B=52,px=x-L,py=y-T;if(px<0||px>r.width-L-R||py<0||py>420-T-B){tip.style.display='none';return;}const a=xmin+px/(r.width-L-R)*(xmax-xmin),v=12-py/(420-T-B)*14;const all=[...even.map(p=>[...p,'Even A']),...odd.map(p=>[...p,'Odd A'])].filter(p=>p[0]>=xmin&&p[0]<=xmax);let nearest=all.reduce((best,p)=>Math.abs(p[0]-a)<Math.abs(best[0]-a)?p:best,all[0]);hover=nearest;const isotope=isotopeLabels[nearest[0]];
tip.innerHTML='<b>'+nearest[2]+' series</b><br>Mass number A = '+nearest[0]+(isotope?'<br><strong>'+isotope[0]+' · '+isotope[1]+' ('+isotope[2]+')</strong>':'<br>Element: not uniquely determined by A alone')+'<br>Estimated log₁₀(N/Si) = '+nearest[1].toFixed(1);tip.style.display='block';tip.style.left=Math.min(x+12,r.width-150)+'px';tip.style.top=Math.max(8,y-45)+'px';draw();});canvas.addEventListener('mouseleave',()=>{hover=null;tip.style.display='none';draw();});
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


/* Week 1 science animation controls. Use transform animations for reliable SVG motion. */
(function setupScienceAnimations(){
 document.querySelectorAll('.science-animation').forEach(widget=>{
  const type=widget.dataset.animation,readout=widget.querySelector('.animation-readout'),play=widget.querySelector('[data-play]'),reset=widget.querySelector('[data-reset]');
  let timer=null;
  function stop(){
   widget.classList.remove('is-playing');
   if(timer){clearTimeout(timer);timer=null;}
   if(play)play.textContent=type==='tunnel'?'Play comparison':type==='spallation'?'Play collision':type==='decay'?'Play decay':'Play';
  }
  function run(){
   stop();void widget.offsetWidth;widget.classList.add('is-playing');
   if(play)play.textContent='Replay';
   if(type==='tunnel')readout.textContent='Classical particle: it reaches the turning point and bounces back. Quantum probability density: it decreases through the barrier, with a small transmitted tail beyond it.';
   if(type==='spallation')readout.textContent='Collision! The target fragments into lighter nuclei. The exact products depend on the reaction channel.';
   if(type==='decay')readout.textContent='Step 1: β⁻ decay moves the marker from aluminium-26 to excited magnesium-26. Step 2: the 1809 keV gamma transition takes it to the ground state.';
   timer=setTimeout(()=>{widget.classList.remove('is-playing');if(play)play.textContent='Replay';},type==='tunnel'?5000:type==='spallation'?1800:4200);
  }
  if(play)play.addEventListener('click',run);
  if(reset)reset.addEventListener('click',()=>{
   stop();
   if(readout)readout.textContent=type==='tunnel'?'Classical: the particle reflects at its turning point. Quantum: the probability density penetrates the barrier and leaves a small transmitted tail.':type==='spallation'?'A high-energy particle travels toward the target nucleus.':'Start: radioactive aluminium-26 ground state.';
  });
  const energy=widget.querySelector('[data-energy]');
  if(energy)energy.addEventListener('input',()=>{
   const e=Number(energy.value),line=widget.querySelectorAll('.energy-line');
   // Slider changes the illustrative energy level in both comparison panels.
   const yTop=150-(e-55)*.55,yBottom=292-(e-55)*.55;
   if(line[0])line[0].setAttribute('d','M48 '+yTop+' H710');
   if(line[1])line[1].setAttribute('d','M48 '+yBottom+' H710');
   readout.textContent='Illustrative energy setting: '+e+'%. The classical particle still reflects if E is below the barrier; the quantum transmitted probability increases as the energy approaches the barrier height.';
  });
  const aperture=widget.querySelector('[data-aperture]');
  if(aperture){
   const profileOne=widget.querySelector('.psf-one'),profileTwo=widget.querySelector('.psf-two'),resolutionReadout=widget.querySelector('[data-resolution-readout]');
   const updateResolution=()=>{
    const d=Number(aperture.value),scale=1.5-(d/100)*0.9;
    // Narrow both smooth profiles as aperture grows, keeping their source positions fixed.
    profileOne.setAttribute('transform','translate(420 0) scale('+scale+' 1) translate(-420 0)');
    profileTwo.setAttribute('transform','translate(465 0) scale('+scale+' 1) translate(-465 0)');
    resolutionReadout.textContent=d<35?'Small aperture: each star produces a broad diffraction profile. The peaks overlap strongly, so separating the two stars is difficult.':d<70?'Intermediate aperture: the profiles are narrower and the two intensity peaks become easier to identify.':'Large aperture: the profiles are narrow and the two peaks are more distinct. At fixed wavelength, θ = 1.22 λ / d decreases as d increases.';
   };
   aperture.addEventListener('input',updateResolution);updateResolution();
  }
 });
})();
