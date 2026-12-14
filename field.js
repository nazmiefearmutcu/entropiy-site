(() => {
  const field = document.querySelector('.field');
  if (!field) return;
  const image = field.querySelector('img');
  const motion = matchMedia('(min-width: 851px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  let frame = 0, x, y;

  // Move the pre-rendered artwork as one layer, at most once per frame.
  function move(event) {
    if (event.pointerType === 'touch') return;
    x = event.offsetX;
    y = event.offsetY;
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const dx = x / field.clientWidth - .5;
      const dy = y / field.clientHeight - .5;
      image.style.transform = `perspective(1100px) rotateX(${-dy * 18}deg) rotateY(${dx * 20}deg) rotateZ(${dx * 12}deg)`;
    });
  }

  function reset() {
    cancelAnimationFrame(frame);
    frame = 0;
    image.style.removeProperty('transform');
  }

  function sync() {
    reset();
    if (motion.matches) field.addEventListener('pointermove', move);
    else field.removeEventListener('pointermove', move);
  }

  field.addEventListener('pointerleave', reset);
  field.addEventListener('pointercancel', reset);
  motion.addEventListener('change', sync);
  sync();
})();
