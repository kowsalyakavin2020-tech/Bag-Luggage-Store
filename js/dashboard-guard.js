/* ==========================================================================
   DASHBOARD GUARD — redirects to login if not authenticated / wrong role
   Must be loaded before any dashboard content renders
   ========================================================================== */
(function () {
  const role = sessionStorage.getItem('bagstore_role');
  const email = sessionStorage.getItem('bagstore_email');

  /* Redirect immediately if not logged in — runs in <head>, before body exists,
     so this check must not touch document.body. */
  if (!role || !email) {
    window.location.href = '../pages/login.html';
    return;
  }

  /* Role check needs document.body, which only exists once the parser reaches
     it. Since this script tag sits in <head>, wait for it via readystatechange
     rather than DOMContentLoaded (which would render the page first). */
  function enforceRole() {
    const requiredRole = document.body.dataset.requireRole;
    if (requiredRole && role !== requiredRole) {
      window.location.href = role === 'admin' ? 'admin.html' : 'client.html';
    }
  }

  if (document.body) {
    enforceRole();
  } else {
    document.addEventListener('readystatechange', function onReady() {
      if (document.body) {
        document.removeEventListener('readystatechange', onReady);
        enforceRole();
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-user-email]').forEach(el => el.textContent = email);
    document.querySelectorAll('[data-user-name]').forEach(el => {
      el.textContent = sessionStorage.getItem('bagstore_name') || email.split('@')[0];
    });
    document.querySelectorAll('[data-user-initial]').forEach(el => {
      const name = sessionStorage.getItem('bagstore_name') || email;
      el.textContent = name.trim().charAt(0).toUpperCase();
    });
  });

  window.logoutBagStore = function () {
    sessionStorage.removeItem('bagstore_role');
    sessionStorage.removeItem('bagstore_email');
    sessionStorage.removeItem('bagstore_name');
    window.location.href = '../pages/login.html';
  };
})();
