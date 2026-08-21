/* ==========================================================================
   CONTACT FORM VALIDATION — inline errors, no alert()
   ========================================================================== */
(function () {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const submitMsg = document.getElementById('formSubmitMsg');

  function setError(fieldId, message) {
    const field = document.getElementById(fieldId);
    const errorEl = field.querySelector('.field-error-msg');
    if (message) {
      field.classList.add('has-error');
      errorEl.textContent = message;
    } else {
      field.classList.remove('has-error');
      errorEl.textContent = '';
    }
  }

  function isValidEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()); }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let valid = true;

    const name = document.getElementById('cName').value.trim();
    const email = document.getElementById('cEmail').value.trim();
    const subject = document.getElementById('cSubject').value;
    const message = document.getElementById('cMessage').value.trim();

    if (name.length < 2) { setError('nameField', 'Please enter your full name.'); valid = false; }
    else setError('nameField', '');

    if (!isValidEmail(email)) { setError('emailField', 'Please enter a valid email.'); valid = false; }
    else setError('emailField', '');

    if (!subject) { setError('subjectField', 'Please select a subject.'); valid = false; }
    else setError('subjectField', '');

    if (message.length < 10) { setError('messageField', 'Message should be at least 10 characters.'); valid = false; }
    else setError('messageField', '');

    if (!valid) {
      submitMsg.textContent = 'Please fix the errors above and try again.';
      submitMsg.className = 'form-submit-msg show error';
      return;
    }

       
    form.reset();
    window.location.href = '404.html';   // ADD THIS LINE
  });

  /* FAQ accordion (was missing — buttons had no click handler) */
  document.querySelectorAll('.faq-question').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const wasOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(i => i.classList.remove('open'));
      if (!wasOpen) item.classList.add('open');
    });
  });
})();

/* FAQ accordion (was missing — buttons had no click handler) */
document.querySelectorAll('.faq-question').forEach((btn) => {
  btn.addEventListener('click', () => {
    const item = btn.closest('.faq-item');
    const wasOpen = item.classList.contains('open');
    document.querySelectorAll('.faq-item.open').forEach(i => i.classList.remove('open'));
    if (!wasOpen) item.classList.add('open');
  });
});
