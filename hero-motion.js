(() => {
  const motion = window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)');
  const frame = () => document.querySelector('.hero-media-frame');
  document.addEventListener('pointermove', (event) => {
    if (!motion.matches || !(event.target instanceof Element)) return;
    const el = event.target.closest('.hero-media-frame');
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = Math.max(-1, Math.min(1, (event.clientX - rect.left) / rect.width * 2 - 1));
    const y = Math.max(-1, Math.min(1, (event.clientY - rect.top) / rect.height * 2 - 1));
    el.style.transition = 'transform 650ms cubic-bezier(0.2, 0.7, 0.2, 1)';
    el.style.transform = `perspective(1100px) rotateX(${-y * 3}deg) rotateY(${x * 4}deg)`;
  });
  document.addEventListener('pointerout', (event) => {
    if (!(event.target instanceof Element)) return;
    const el = event.target.closest('.hero-media-frame');
    if (el && !(event.relatedTarget instanceof Node && el.contains(event.relatedTarget))) {
      el.style.transform = 'perspective(1100px) rotateX(0deg) rotateY(0deg)';
    }
  });
  motion.addEventListener('change', () => {
    if (!motion.matches && frame()) {
      frame().style.removeProperty('transform');
      frame().style.removeProperty('transition');
    }
  });
})();
