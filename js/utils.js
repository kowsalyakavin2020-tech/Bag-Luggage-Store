/* ==========================================================================
   UTILITIES — toast notifications, mini cart badge, shared helpers
   ========================================================================== */
window.BagStore = (function () {

  /* ---- Toast ---- */
  let toastTimer = null;
  function toast(message, type = 'success') {
    let host = document.getElementById('toast-host');
    if (!host) {
      host = document.createElement('div');
      host.id = 'toast-host';
      host.className = 'toast-host';
      document.body.appendChild(host);
    }
    const el = document.createElement('div');
    el.className = `toast toast-${type}`;
    const icon = type === 'success' ? 'fa-circle-check' : type === 'error' ? 'fa-circle-exclamation' : 'fa-circle-info';
    el.innerHTML = `<i class="fa-solid ${icon}"></i><span>${message}</span>`;
    host.appendChild(el);
    requestAnimationFrame(() => el.classList.add('toast-show'));
    setTimeout(() => {
      el.classList.remove('toast-show');
      setTimeout(() => el.remove(), 400);
    }, 3200);
  }

  /* ---- Cart (localStorage-backed count only, demo-scope) ---- */
  const CART_KEY = 'bagstore_cart_count';

  function getCartCount() {
    return Number(localStorage.getItem(CART_KEY) || 0);
  }

  function setCartCount(n) {
    localStorage.setItem(CART_KEY, String(n));
    document.querySelectorAll('.cart-badge').forEach(b => b.textContent = n);
  }

  function addToCart(name) {
    setCartCount(getCartCount() + 1);
    toast(`${name} added to bag`, 'success');
  }

  function initCartBadge() {
    setCartCount(getCartCount());
  }

  /* ---- Wishlist toggle (visual only) ---- */
  function initWishlistButtons() {
    document.querySelectorAll('.wishlist-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        btn.classList.toggle('active');
        const active = btn.classList.contains('active');
        toast(active ? 'Added to wishlist' : 'Removed from wishlist', 'info');
      });
    });
  }

  function initAddToCartButtons() {
    document.querySelectorAll('.add-to-cart-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const name = btn.dataset.product || 'Item';
        addToCart(name);
      });
    });
  }

  /* ---- Header search (was unwired) ---- */
  function initHeaderSearch() {
    const trigger = document.getElementById('search-trigger');
    if (!trigger) return;

    let panel = document.getElementById('site-search-panel');
    if (!panel) {
      panel = document.createElement('div');
      panel.id = 'site-search-panel';
      panel.className = 'site-search-panel';
      panel.innerHTML = `
        <div class="site-search-inner">
          <form id="site-search-form">
            <i class="fa-solid fa-magnifying-glass"></i>
            <input type="text" placeholder="Search bags, backpacks, luggage..." autocomplete="off">
            <button type="button" class="site-search-close" aria-label="Close search"><i class="fa-solid fa-xmark"></i></button>
          </form>
        </div>`;
      document.body.appendChild(panel);
    }

    const isRootPage = !location.pathname.includes('/pages/') && !location.pathname.includes('/dashboard/');
    const shopHref = isRootPage ? 'pages/shop.html' : 'shop.html';

    const form = panel.querySelector('#site-search-form');
    const input = panel.querySelector('input');
    const closeBtn = panel.querySelector('.site-search-close');

    function openSearch() {
      panel.classList.add('open');
      document.body.classList.add('no-scroll');
      setTimeout(() => input.focus(), 300);
    }
    function closeSearch() {
      panel.classList.remove('open');
      document.body.classList.remove('no-scroll');
    }

    trigger.addEventListener('click', openSearch);
    closeBtn.addEventListener('click', closeSearch);
    panel.addEventListener('click', (e) => { if (e.target === panel) closeSearch(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSearch(); });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = input.value.trim();
      if (q) window.location.href = `${shopHref}?search=${encodeURIComponent(q)}`;
    });
  }

  /* ---- Header wishlist toggle (was unwired) ---- */
  function initHeaderWishlist() {
    document.querySelectorAll('.wishlist-header').forEach((btn) => {
      btn.addEventListener('click', () => {
        btn.classList.toggle('active');
        const icon = btn.querySelector('i');
        const active = btn.classList.contains('active');
        icon.className = active ? 'fa-solid fa-heart' : 'fa-regular fa-heart';
        toast(active ? 'Wishlist opened — items saved here' : 'Wishlist closed', 'info');
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initCartBadge();
    initWishlistButtons();
    initAddToCartButtons();

    initHeaderWishlist();
  });

  return { toast, addToCart, getCartCount, setCartCount };
})();
