// Helpers for the three new games. No polling or animation loop on the puzzle boards.
const byId = id => document.getElementById(id);
if (window.top !== window) document.body.classList.add('embedded');
const heading = document.querySelector('h1');
heading.setAttribute('aria-label', heading.textContent);
const rainbow = ['#ff5074', '#ffac46', '#ffea00', '#40f698', '#48cffc', '#ca9eff', '#ff73aa'];
heading.replaceChildren(...[...heading.textContent].map((c, i) => {
  const span = document.createElement('span');
  span.textContent = c;
  span.style.color = rainbow[i % rainbow.length];
  return span;
}));

async function beanPhotos(size) {
  try {
    const response = await fetch('../manifest.json', {cache: 'no-cache'});
    const data = await response.json();
    return (data[size] || data.photos).map(path => '../' + path);
  } catch { return []; }
}
function record(key, moves) {
  try {
    const best = Number(localStorage.getItem(key)) || 0;
    if (!moves || best && best <= moves) return best || '—';
    localStorage.setItem(key, String(moves));
  } catch { /* optional when storage is blocked */ }
  return moves || '—';
}
function directions(move) {
  const keys = {ArrowLeft: -1, ArrowRight: 1, ArrowUp: -2, ArrowDown: 2, a: -1, d: 1, w: -2, s: 2};
  document.addEventListener('keydown', e => {
    if (e.target.matches('select') || e.metaKey || e.altKey || e.ctrlKey || !Object.hasOwn(keys, e.key)) return;
    e.preventDefault();
    if (!e.repeat) move(keys[e.key]);
  });
  const board = byId('board');
  let start;
  board.addEventListener('pointerdown', e => {
    if (e.isPrimary) start = [e.clientX, e.clientY];
  });
  board.addEventListener('pointercancel', () => { start = null; });
  board.addEventListener('pointerup', e => {
    if (!start || !e.isPrimary) return;
    const dx = e.clientX - start[0], dy = e.clientY - start[1];
    start = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
    move(Math.abs(dx) > Math.abs(dy) ? Math.sign(dx) : Math.sign(dy) * 2);
    // A swipe may also generate a click on the tile under the pointer.
    const cancelClick = ev => { ev.stopImmediatePropagation(); ev.preventDefault(); };
    board.addEventListener('click', cancelClick, {capture:true, once:true});
    setTimeout(() => board.removeEventListener('click', cancelClick, true), 0);
  });
}
