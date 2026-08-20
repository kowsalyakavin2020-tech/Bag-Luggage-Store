/* ==========================================================================
   DASHBOARD SHELL JS — mobile sidebar toggle, count-up stats, bar chart fill,
   and SPA-style page router (sidebar/topbar stay fixed, only .dash-page swaps)
   ========================================================================== */
(function () {
  const toggle = document.querySelector('.dash-menu-toggle');
  const sidebar = document.querySelector('.dash-sidebar');
  const overlay = document.querySelector('.dash-overlay');
  const closeBtn = document.querySelector('.dash-sidebar-close');

  function closeSidebar() {
    sidebar?.classList.remove('open');
    overlay?.classList.remove('show');
  }

  if (toggle && sidebar) {
    toggle.addEventListener('click', () => {
      sidebar.classList.toggle('open');
      overlay?.classList.toggle('show');
    });
    overlay?.addEventListener('click', closeSidebar);
    closeBtn?.addEventListener('click', closeSidebar);
  }

  /* ---- Count-up stat values ---- */
  function animateCounters(scope) {
    scope.querySelectorAll('[data-count]').forEach((el) => {
      if (el.dataset.counted) return; // avoid re-animating every page switch
      const target = Number(el.dataset.count);
      const prefix = el.dataset.prefix || '';
      const suffix = el.dataset.suffix || '';
      const dur = 1200;
      const start = performance.now();
      function tick(now) {
        const p = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = prefix + Math.round(target * eased).toLocaleString() + suffix;
        if (p < 1) requestAnimationFrame(tick);
        else el.dataset.counted = 'true';
      }
      const obs = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) { requestAnimationFrame(tick); obs.disconnect(); }
      }, { threshold: 0.4 });
      obs.observe(el);
    });

    /* Animate bar chart + progress bars on view */
    scope.querySelectorAll('.bar-chart .bar[data-height]').forEach((bar) => {
      const obs = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
          requestAnimationFrame(() => bar.style.height = bar.dataset.height + '%');
          obs.disconnect();
        }
      }, { threshold: 0.3 });
      obs.observe(bar);
    });

    scope.querySelectorAll('.progress-fill[data-width]').forEach((fill) => {
      const obs = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
          requestAnimationFrame(() => fill.style.width = fill.dataset.width + '%');
          obs.disconnect();
        }
      }, { threshold: 0.3 });
      obs.observe(fill);
    });
  }

  /* ==========================================================================
     PAGE ROUTER — sidebar links use #hash + data-page.
     Each content section is <section class="dash-page" id="page-XYZ">.
     Clicking a link just swaps which section has the "active" class —
     sidebar & topbar never reload.
     ========================================================================== */
  const pages = document.querySelectorAll('.dash-page');
  const navLinks = document.querySelectorAll('.dash-nav a[data-page], .dash-link-inline[data-page]');

  function showPage(pageName) {
    if (!pageName) return;
    const target = document.getElementById('page-' + pageName);
    if (!target) return; // hash doesn't match a page on this dashboard (e.g. external link) — ignore

    pages.forEach(p => p.classList.remove('active'));
    target.classList.add('active');

    // highlight matching sidebar item (skip inline "View all" style links)
    document.querySelectorAll('.dash-nav a[data-page]').forEach(a => {
      a.classList.toggle('active', a.dataset.page === pageName);
    });

    // re-run count-up / bar / progress animations for whatever is now visible
    animateCounters(target);

    // close mobile sidebar after navigating
    if (sidebar) sidebar.classList.remove('open');
    if (overlay) overlay.classList.remove('show');

    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  }

  function routeFromHash() {
    const pageName = (location.hash || '#dashboard').replace('#', '');
    showPage(pageName);
  }

  if (pages.length) {
    navLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        const pageName = link.dataset.page;
        if (!pageName) return;
        e.preventDefault();
        if (location.hash === '#' + pageName) {
          showPage(pageName);
        } else {
          location.hash = pageName;
        }
      });
    });

    window.addEventListener('hashchange', routeFromHash);
    routeFromHash(); // handle initial load (deep link or plain page load)
  } else {
    // fallback: old-style single-page dashboard without .dash-page sections
    animateCounters(document);
  }
})();

/* ==========================================================================
   FORM SUBMIT CHECK — used by Profile Settings (and similar) forms.
   If the user actually filled/changed at least one editable field, redirect
   to the 404 page (no backend yet to save to). If nothing was filled in,
   block submit and show an error toast instead.
   ========================================================================== */
function checkFormAndProceed(form) {
  const fields = form.querySelectorAll('input:not([readonly]), textarea, select');
  let hasChange = false;

  fields.forEach((field) => {
    if (field.dataset.originalValue === undefined) {
      field.dataset.originalValue = field.tagName === 'SELECT' ? field.selectedIndex : field.value;
    }

    if (field.tagName === 'SELECT') {
      if (String(field.selectedIndex) !== field.dataset.originalValue) hasChange = true;
    } else {
      if (field.value !== field.dataset.originalValue) hasChange = true;
    }
  });

  if (hasChange) {
    window.location.href = '../pages/404.html';
    return false;
  } else {
    if (window.BagStore && typeof BagStore.toast === 'function') {
      BagStore.toast('Please update at least one field before saving');
    } else {
      alert('Please update at least one field before saving');
    }
    return false;
  }
}