/* ==========================================================================
   ABOUT PAGE INTERACTIONS — sustainability bars fill on scroll into view
   ========================================================================== */
(function () {
  const bars = document.querySelectorAll('.sustain-bar-row');
  if (!bars.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });

  bars.forEach(bar => observer.observe(bar));
})();
