/* ==========================================================================
   NEWSLETTER FORMS — validation + inline feedback (no alert())
   ========================================================================== */
(function () {
  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
  }

  /* Main newsletter section form */
  const form = document.getElementById('newsletterForm');
  const emailInput = document.getElementById('newsletterEmail');
  const msg = document.getElementById('newsletterMsg');

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const value = emailInput.value;
      if (!isValidEmail(value)) {
        msg.textContent = 'Please enter a valid email address.';
        msg.className = 'news-msg error';
        emailInput.focus();
        return;
      }
      form.reset();
      const isRootPage = !location.pathname.includes('/pages/') && !location.pathname.includes('/dashboard/');
      const notFoundHref = isRootPage ? 'pages/404.html' : '404.html';
      window.location.href = notFoundHref;
    });
  }

  /* Footer newsletter form */
  const footerForm = document.getElementById('footerNewsletterForm');
  const footerEmail = document.getElementById('footerEmail');
  const footerError = document.getElementById('footerEmailError');

  if (footerForm) {
    footerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!isValidEmail(footerEmail.value)) {
        footerError.textContent = 'Enter a valid email address.';
        return;
      }
      footerForm.reset();
      const isRootPage = !location.pathname.includes('/pages/') && !location.pathname.includes('/dashboard/');
      const notFoundHref = isRootPage ? 'pages/404.html' : '404.html';
      window.location.href = notFoundHref;
    });
  }

  /* Track Order page — Section 10 newsletter form */
  const trackForm = document.getElementById('trackNewsletterForm');
  const trackEmail = document.getElementById('trackNewsletterEmail');
  const trackMsg = document.getElementById('trackNewsletterMsg');

  if (trackForm) {
    trackForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!isValidEmail(trackEmail.value)) {
        trackMsg.textContent = 'Please enter a valid email address.';
        trackMsg.style.color = '';
        return;
      }
      trackForm.reset();
      window.location.href = '404.html';
    });
  }
})();