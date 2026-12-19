// A bounded, reversible drift, composited without a JavaScript frame loop.
const beanDrifts = [];
const reduceDrift = matchMedia('(prefers-reduced-motion: reduce)');
function syncDrift() {
  const paused = document.hidden || reduceDrift.matches || document.body.classList.contains('resting');
  for (const animation of beanDrifts) {
    if (paused) animation.pause();
    else animation.play();
  }
}
document.addEventListener('visibilitychange', syncDrift);
reduceDrift.addEventListener('change', syncDrift);

function animateFloater(el, depth = 0) {
  const range = n => (Math.random() - .5) * n;
  const motion = el.animate([
    {transform: `translate3d(0px, 0px, ${depth}px) rotateY(${depth ? range(60) : 0}deg) rotate(0deg)`},
    {transform: `translate3d(${range(innerWidth*.54)}px, ${range(innerHeight*.54)}px, ${depth}px) rotateY(${depth ? range(145) : 0}deg) rotate(${range(360)}deg)`}
  ], {
    duration: 8000 + Math.random() * 12000, iterations: Infinity,
    direction: 'alternate', easing: 'ease-in-out'
  });
  if (reduceDrift.matches || document.hidden) motion.pause();
  beanDrifts.push(motion);
}

// Keep decorative twinkles off the game loop. Suspend spawning behind overlays.
function startArcadeSparkles() {
  const container = document.getElementById('sparkles');
  const glyphs = ['✨', '⭐', '🌟', '💫', '⚡', '🐾'];
  let interval;
  function sparkle() {
    if (document.body.classList.contains('waiting')) return;
    const el = document.createElement('div');
    el.className = 'sparkle';
    el.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
    el.style.left = Math.random() * 100 + 'vw';
    el.style.top = Math.random() * 100 + 'vh';
    el.style.fontSize = (.9 + Math.random() * 1.4) + 'rem';
    container.appendChild(el);
    el.animate([
      {transform: 'scale(0)', opacity: 0},
      {transform: 'rotate(360deg)', opacity: 1},
      {transform: 'rotate(360deg) scale(0)', opacity: 0}
    ], 1100).onfinish = () => el.remove();
  }
  function sync() {
    clearInterval(interval);
    if (!document.hidden && !reduceDrift.matches) interval = setInterval(sparkle, 275);
  }
  document.addEventListener('visibilitychange', sync);
  reduceDrift.addEventListener('change', sync);
  sync();
}
