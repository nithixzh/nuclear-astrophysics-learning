/* Landing-page starfield. No external libraries; respects reduced-motion settings. */
(() => {
  const canvas = document.getElementById('cosmos-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let width = 0, height = 0, stars = [], frame = 0, raf = 0;
  const makeStars = () => {
    const count = Math.min(190, Math.max(75, Math.round(width * height / 6200)));
    stars = Array.from({length: count}, () => ({
      x: Math.random() * width, y: Math.random() * height,
      radius: Math.random() * 1.25 + .25,
      alpha: Math.random() * .55 + .2,
      phase: Math.random() * Math.PI * 2,
      drift: (Math.random() - .5) * .12
    }));
  };
  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width; height = rect.height;
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    makeStars(); draw();
  };
  // Paint one frame. Motion (drift and twinkle) only advances inside loop(), so a resize can never start a second animation loop.
  const draw = () => {
    ctx.clearRect(0, 0, width, height);
    const glow = ctx.createRadialGradient(width * .75, height * .48, 0, width * .75, height * .48, Math.max(width,height) * .58);
    glow.addColorStop(0, 'rgba(27,91,120,.13)');
    glow.addColorStop(.48, 'rgba(22,47,82,.07)');
    glow.addColorStop(1, 'rgba(8,13,24,0)');
    ctx.fillStyle = glow; ctx.fillRect(0,0,width,height);
    stars.forEach(star => {
      const pulse = reduceMotion ? 1 : .72 + .28 * Math.sin(frame * .018 + star.phase);
      ctx.globalAlpha = star.alpha * pulse;
      ctx.fillStyle = '#d8f3f5';
      ctx.beginPath(); ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 1;
  };
  const loop = () => {
    stars.forEach(star => { star.x += star.drift; if (star.x < 0) star.x = width; if (star.x > width) star.x = 0; });
    frame++; draw(); raf = requestAnimationFrame(loop);
  };
  const start = () => { if (!reduceMotion && !raf) raf = requestAnimationFrame(loop); };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  resize();
  start();
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(canvas);
  else window.addEventListener('resize', resize, {passive:true});
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else start();
  });
})();
