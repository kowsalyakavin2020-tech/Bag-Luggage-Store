/* ==========================================================================
   TRACK ORDER — form validation + FAQ accordion
   ========================================================================== */
(function () {
  const form = document.getElementById('track-form');
  const errorEl = document.getElementById('track-error');
  const result = document.getElementById('track-result');
  const empty = document.getElementById('track-empty');
  const resultTitle = document.getElementById('result-order-number');

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const orderNo = document.getElementById('order-number').value.trim();
      const email = document.getElementById('order-email').value.trim();
      const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!orderNo) { errorEl.textContent = 'Please enter your order number.'; return; }
      if (!emailRe.test(email)) { errorEl.textContent = 'Please enter a valid email address.'; return; }

      errorEl.textContent = '';
      resultTitle.textContent = `Order #${orderNo.toUpperCase()}`;
      empty.style.display = 'none';
      result.classList.add('show');
      result.querySelectorAll('[data-reveal]').forEach(el => el.classList.remove('is-visible'));
      requestAnimationFrame(() => {
        result.querySelectorAll('[data-reveal]').forEach((el, i) => {
          setTimeout(() => el.classList.add('is-visible'), i * 120);
        });
      });
      result.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  /* FAQ accordion */
  document.querySelectorAll('.faq-question').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const wasOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(i => i.classList.remove('open'));
      if (!wasOpen) item.classList.add('open');
    });
  });
})();
