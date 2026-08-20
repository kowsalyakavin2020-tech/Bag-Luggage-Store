/* ==========================================================================
   LOADER — hides once content is interactive, min 0.6s / max 2.5s
   Also fires hero entrance animation exactly when the hero becomes visible,
   so it never finishes silently behind the loader overlay.
   ========================================================================== */
(function () {
  document.documentElement.classList.remove('no-js');

  const loader = document.getElementById('site-loader');
  const hero = document.querySelector('.hero');

  if (!loader) {
    hero?.classList.add('hero-ready');
    return;
  }

  const start = performance.now();
  const MIN_VISIBLE = 600;
  const MAX_WAIT = 2500;
  let done = false;

  function hideLoader() {
    if (done) return;
    done = true;
    const elapsed = performance.now() - start;
    const remaining = Math.max(0, MIN_VISIBLE - elapsed);
    setTimeout(() => {
      loader.classList.add('loader-hidden');
      document.body.classList.remove('no-scroll');
      hero?.classList.add('hero-ready');
      loader.addEventListener('transitionend', () => loader.remove(), { once: true });
    }, remaining);
  }

  document.body.classList.add('no-scroll');

  if (document.readyState === 'complete') {
    hideLoader();
  } else {
    window.addEventListener('load', hideLoader);
  }
  setTimeout(hideLoader, MAX_WAIT);
})();
