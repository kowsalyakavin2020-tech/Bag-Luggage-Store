/* ==========================================================================
   HEADER — scroll shadow, mobile overlay menu, dropdown handling
   ========================================================================== */
(function () {
  const header = document.querySelector('.site-header');
  const hamburger = document.querySelector('.hamburger');
  const mainNav = document.querySelector('.main-nav');
  const navLinks = document.querySelectorAll('.main-nav a');

  if (!header) return;

  /* Scroll behaviour: add shadow when scrolled — navbar stays visible always */
  let ticking = false;

  function onScroll() {
    const y = window.scrollY;
    header.classList.toggle('header-scrolled', y > 20);
    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(onScroll);
      ticking = true;
    }
  });

  /* Mobile hamburger overlay with scroll lock */
  if (hamburger && mainNav) {
    hamburger.addEventListener('click', () => {
      const isOpen = mainNav.classList.toggle('open');
      hamburger.classList.toggle('active', isOpen);
      hamburger.setAttribute('aria-expanded', String(isOpen));
      document.body.classList.toggle('no-scroll', isOpen);
    });

    navLinks.forEach((link) => {
      link.addEventListener('click', (e) => {
        // Dropdown parent toggle on mobile (tap to expand, not navigate)
        const item = link.closest('.nav-item');
        if (item && item.querySelector('.dropdown-menu') && window.innerWidth <= 1023 && link.classList.contains('dropdown-toggle')) {
          e.preventDefault();
          const wasOpen = item.classList.contains('dropdown-open');
          document.querySelectorAll('.nav-item.dropdown-open').forEach(i => i.classList.remove('dropdown-open'));
          item.classList.toggle('dropdown-open', !wasOpen);
          return;
        }
        if (window.innerWidth <= 1023) {
          mainNav.classList.remove('open');
          hamburger.classList.remove('active');
          document.body.classList.remove('no-scroll');
        }
      });
    });
  }

  /* Mark active nav link — matches current page filename against each link's href */
  const current = (location.pathname.split('/').pop() || 'index.html');
  navLinks.forEach((link) => {
    const linkFile = (link.getAttribute('href') || '').split('/').pop().split('#')[0].split('?')[0];
    if (linkFile && linkFile === current) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
})();

/* ==========================================================================
   NAVBAR SEARCH DROPDOWN TOGGLE
   ========================================================================== */
(function () {
  const trigger = document.getElementById('search-trigger');
  const panel = document.getElementById('navbar-search');
  if (!trigger || !panel) return;

  const input = document.getElementById('navbar-search-input');
  const closeBtn = document.getElementById('navbar-search-close');

  const isRootPage = !location.pathname.includes('/pages/') && !location.pathname.includes('/dashboard/');
  const notFoundHref = isRootPage ? 'pages/404.html' : '404.html';

  function openSearch() {
    panel.classList.add('open');
    setTimeout(() => input.focus(), 250);
  }
  function closeSearch() {
    panel.classList.remove('open');
  }

  trigger.addEventListener('click', () => {
    panel.classList.contains('open') ? closeSearch() : openSearch();
  });
  closeBtn.addEventListener('click', closeSearch);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSearch(); });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const q = input.value.trim();
      if (q) window.location.href = notFoundHref;
    }
  });
})();