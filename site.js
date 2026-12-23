const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];

// Language
let english = false;
const t = (tr, en) => english ? en : tr;
function setLanguage(en) {
  english = en;
  document.documentElement.lang = t('tr', 'en');
  document.title = 'Entropiy — ' + t('Projeler', 'Projects');
  for (const el of all('[data-en]')) {
    el.dataset.tr ??= el.textContent;
    el.textContent = t(el.dataset.tr, el.dataset.en);
  }
  for (const el of all('[data-en-alt]')) {
    el.dataset.trAlt ??= el.alt;
    el.alt = t(el.dataset.trAlt, el.dataset.enAlt);
  }
  $('nav').ariaLabel = t('Projeler', 'Projects');
  $('#language span').textContent = t('EN', 'TR');
  $('#language').lang = t('en', 'tr');
  $('#language').ariaLabel = t('English', 'Türkçe');
}
setLanguage(new URLSearchParams(location.search).get('lang') === 'en');
$('#language').onclick = () => {
  setLanguage(!english);
  const url = new URL(location.href);
  if (english) url.searchParams.set('lang', 'en'); else url.searchParams.delete('lang');
  try { history.replaceState(null, '', url); } catch {}
};

// Mark the project on screen in the header
const links = new Map(all('nav a').map(a => [a.hash.slice(1), a]));
const observer = new IntersectionObserver(entries => {
  for (const { target, isIntersecting } of entries) {
    const link = links.get(target.id);
    if (isIntersecting) link.setAttribute('aria-current', 'true'); else link.removeAttribute('aria-current');
  }
}, { rootMargin: '-50% 0px -50% 0px' });
all('.project').forEach(section => observer.observe(section));

// Scenes play while scrolling down and never backwards. Scrolling up, whatever has played takes no room,
// so the page moves straight up past the picture as it was left. A scene below the screen starts over.
const stages = all('.stage').map(el => ({ el, pin: el.firstElementChild, animations: el.getAnimations({ subtree: true }), done: 0, played: 0, grown: 0 }));
const setDone = (s, value) => { s.done = value; s.el.style.setProperty('--p', value); };
const seek = s => {
  for (const a of s.animations) {
    const time = 1000 * (a.animationName === 'grow' ? s.grown : s.played);
    if (a.currentTime !== time) a.currentTime = time;
  }
};
const restart = s => { if (s.done) setDone(s, 0); s.played = s.grown = 0; seek(s); };

let lastY = scrollY, queued = false, idle = false, dragging = false;
function update() {
  queued = false;
  const y = scrollY, bar = $('header').offsetHeight, boxes = stages.map(s => s.el.getBoundingClientRect());
  const fold = !dragging && (idle || y < lastY);
  let shift = 0;
  stages.forEach((s, i) => {
    const { top, height } = boxes[i];
    if (top >= innerHeight) { if (s.grown) restart(s); return; }
    const room = height - s.pin.offsetHeight;
    const offset = Math.min(Math.max(bar - top, 0), room);
    s.grown = Math.max(s.grown, Math.min(1, (innerHeight - top) / (innerHeight - bar)));
    if (offset >= 1) s.played = Math.max(s.played, room - offset < 1 ? 1 : s.done + (1 - s.done) * offset / room);
    seek(s);
    if (fold && s.played > s.done) { setDone(s, s.played); shift += offset; }
  });
  if (shift) scrollTo({ top: y - shift, behavior: 'instant' });
  lastY = scrollY;
  idle = false;
}
const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
const rest = () => { idle = true; queue(); };
let timer;
addEventListener('scroll', () => {
  queue();
  if (!('onscrollend' in window)) { clearTimeout(timer); timer = setTimeout(rest, 160); }
}, { passive: true });
addEventListener('scrollend', rest);
addEventListener('resize', queue);
// Folding a scene changes the page height, which would throw off a scrollbar that is being dragged
addEventListener('pointerdown', e => { dragging = e.clientX >= document.documentElement.clientWidth; });
for (const type of ['pointerup', 'pointercancel']) addEventListener(type, () => { if (dragging) { dragging = false; rest(); } });
// A link to a project shows it from its first step
for (const a of all('a[href^="#"]')) a.addEventListener('click', () => stages.forEach(restart));

// Reload and back return to the same place
addEventListener('pagehide', () => { try { sessionStorage.stages = JSON.stringify(stages.map(s => s.done)); } catch {} });
if (performance.getEntriesByType('navigation')[0]?.type !== 'navigate') {
  try { JSON.parse(sessionStorage.stages).forEach((value, i) => { setDone(stages[i], value); stages[i].played = value; }); } catch {}
}
update();
