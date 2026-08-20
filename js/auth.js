/* ==========================================================================
   AUTH — tab switching, client-side validation, role-based redirect
   ========================================================================== */
(function () {
  const tabs = document.querySelectorAll('.auth-tab');
  const forms = document.querySelectorAll('.auth-form');
  const switchLinks = document.querySelectorAll('[data-switch]');

  function activateTab(name) {
    tabs.forEach(t => {
      const on = t.dataset.tab === name;
      t.classList.toggle('active', on);
      t.setAttribute('aria-selected', String(on));
    });
    forms.forEach(f => f.classList.toggle('active', f.id === `${name}-form`));
  }

  tabs.forEach(tab => tab.addEventListener('click', () => activateTab(tab.dataset.tab)));
  switchLinks.forEach(btn => btn.addEventListener('click', () => activateTab(btn.dataset.switch)));

  /* Password visibility toggle */
  document.querySelectorAll('.toggle-pass').forEach(btn => {
    btn.addEventListener('click', () => {
      const input = btn.previousElementSibling;
      const isPass = input.type === 'password';
      input.type = isPass ? 'text' : 'password';
      btn.innerHTML = isPass ? '<i class="fa-regular fa-eye-slash"></i>' : '<i class="fa-regular fa-eye"></i>';
    });
  });

  function showError(inputEl, errorEl, message) {
    if (message) {
      inputEl.classList.add('input-error');
      errorEl.textContent = message;
      return false;
    }
    inputEl.classList.remove('input-error');
    errorEl.textContent = '';
    return true;
  }

  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const strongPassRe = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>_\-]).{8,}$/;

  /* ---- LOGIN ---- */
  const loginForm = document.getElementById('login-form');
  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const role = document.getElementById('login-role');
    const email = document.getElementById('login-email');
    const password = document.getElementById('login-password');

    let valid = true;
    valid = showError(role, document.getElementById('login-role-error'), role.value ? '' : 'Please select a role') && valid;
    valid = showError(email, document.getElementById('login-email-error'), emailRe.test(email.value) ? '' : 'Enter a valid email address') && valid;
    valid = showError(password, document.getElementById('login-password-error'), strongPassRe.test(password.value) ? '' : 'Min 8 characters with uppercase, lowercase, number & symbol') && valid;

    if (!valid) return;

    const btn = loginForm.querySelector('.auth-submit');
    btn.classList.add('is-loading');

    setTimeout(() => {
      sessionStorage.setItem('bagstore_role', role.value);
      sessionStorage.setItem('bagstore_email', email.value);
      window.location.href = role.value === 'admin'
        ? '../dashboard/admin.html'
        : '../dashboard/client.html';
    }, 700);
  });

  /* ---- SIGNUP ---- */
  const signupForm = document.getElementById('signup-form');
  signupForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('signup-name');
    const role = document.getElementById('signup-role');
    const email = document.getElementById('signup-email');
    const password = document.getElementById('signup-password');
    const confirm = document.getElementById('signup-confirm');
    const terms = document.getElementById('signup-terms');

    let valid = true;
    valid = showError(name, document.getElementById('signup-name-error'), name.value.trim().length >= 2 ? '' : 'Enter your full name') && valid;
    valid = showError(role, document.getElementById('signup-role-error'), role.value ? '' : 'Please select an account type') && valid;
    valid = showError(email, document.getElementById('signup-email-error'), emailRe.test(email.value) ? '' : 'Enter a valid email address') && valid;
    valid = showError(password, document.getElementById('signup-password-error'), strongPassRe.test(password.value) ? '' : 'Min 8 characters with uppercase, lowercase, number & symbol') && valid;
    valid = showError(confirm, document.getElementById('signup-confirm-error'), confirm.value === password.value && confirm.value ? '' : 'Passwords do not match') && valid;

    const termsError = document.getElementById('signup-terms-error');
    if (!terms.checked) { termsError.textContent = 'Please accept the terms to continue'; valid = false; }
    else { termsError.textContent = ''; }

    if (!valid) return;

    const btn = signupForm.querySelector('.auth-submit');
    btn.classList.add('is-loading');

    setTimeout(() => {
      btn.classList.remove('is-loading');

      // pre-fill the login form so the user doesn't have to retype
      document.getElementById('login-role').value = role.value;
      document.getElementById('login-email').value = email.value;

      // switch to the Login tab
      activateTab('login');

      // show a success message on the login form
      let successMsg = document.getElementById('signup-success-msg');
      if (!successMsg) {
        successMsg = document.createElement('p');
        successMsg.id = 'signup-success-msg';
        successMsg.style.cssText = 'color:var(--color-success);font-size:var(--fs-sm);text-align:center;font-weight:700;margin-top:-6px;';
        loginForm.insertBefore(successMsg, loginForm.querySelector('.auth-submit'));
      }
      successMsg.textContent = 'Account created! Please log in to continue.';

      signupForm.reset();
    }, 700);
  });
})();