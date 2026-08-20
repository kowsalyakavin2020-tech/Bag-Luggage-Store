/* ==========================================================================
   REVEAL ENGINE — Intersection Observer based scroll reveal (AOS-style)
   Applies to any element with [data-reveal] and staggers [data-stagger] groups
   ========================================================================== */
(function () {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const targets = document.querySelectorAll('[data-reveal]');
  if (!targets.length) return;

  if (reduceMotion) {
    targets.forEach(el => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const delay = el.dataset.delay || 0;
        setTimeout(() => el.classList.add('is-visible'), Number(delay));
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });

  targets.forEach((el, i) => {
    const group = el.closest('[data-stagger]');
    if (group && !el.dataset.delay) {
      const step = Number(group.dataset.stagger) || 90;
      const siblings = Array.from(group.querySelectorAll('[data-reveal]'));
      el.dataset.delay = siblings.indexOf(el) * step;
    }
    observer.observe(el);
  });
})();
