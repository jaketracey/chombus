// One transform/opacity animation per particle. No frame-by-frame layout or JS tween.
const trailGlyphs = ['✨', '⭐', '🌟', '💫', '⚡'];
const reducedEffects = matchMedia('(prefers-reduced-motion: reduce)');
function scatter(el, {
  x = 0, y = 0, rotation = 0, from = .4, scale = 1.4, duration = .9,
  easing = 'cubic-bezier(.3333, 1, .6667, 1)'
}) {
  if (reducedEffects.matches || document.hidden) {
    el.remove();
    return;
  }
  const motion = el.animate([
    {transform: `translate(0px, 0px) rotate(0deg) scale(${from})`, opacity: 1},
    {transform: `translate(${x}px, ${y}px) rotate(${rotation}deg) scale(${scale})`, opacity: 0}
  ], {duration: duration * 1000, easing, fill: 'forwards'});
  motion.onfinish = () => el.remove();
}

// Independent translation leaves the spinning star's own transform intact.
function startArcadeCursor(interval = 36) {
  const cursor = document.getElementById('cursor');
  let lastTrail = 0;
  document.addEventListener('mousemove', ({clientX, clientY}) => {
    cursor.style.translate = clientX + 'px ' + clientY + 'px';
    const now = performance.now();
    if (reducedEffects.matches || document.hidden || now - lastTrail <= interval) return;
    lastTrail = now;
    const el = document.createElement('div');
    el.className = 'cursor-trail';
    el.textContent = trailGlyphs[Math.floor(Math.random() * trailGlyphs.length)];
    el.style.left = clientX + 'px';
    el.style.top = clientY + 'px';
    el.style.fontSize = (.7 + Math.random() * .7) + 'rem';
    document.body.appendChild(el);
    scatter(el, {
      x: (Math.random() - .5) * 70,
      y: 25 + Math.random() * 50,
      rotation: (Math.random() - .5) * 540
    });
  });
}
