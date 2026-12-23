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

// The stages run on CSS scroll timelines. Where those are missing, scrub the same keyframes by hand.
if (!CSS.supports('animation-timeline', 'view()')) {
  document.documentElement.classList.add('scrub');
  const stages = all('.stage').map(stage => ({ stage, animations: null }));
  let queued = false;
  const update = () => {
    queued = false;
    const bar = $('header').offsetHeight;
    for (const item of stages) {
      const box = item.stage.getBoundingClientRect();
      if (box.top > innerHeight || box.bottom < 0) continue;
      item.animations ??= item.stage.getAnimations({ subtree: true });
      const enter = Math.min(1, Math.max(0, 1 - (box.top - bar) / (innerHeight - bar)));
      const pinned = Math.min(1, Math.max(0, (bar - box.top) / (box.height - innerHeight + bar)));
      for (const a of item.animations) a.currentTime = 1000 * (a.animationName === 'grow' ? enter : pinned);
    }
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  update();
}
