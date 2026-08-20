/* ==========================================================================
   CART STORE — shared localStorage cart used across every page.
   Include this ONE script (before header.js / home.js / shop.js / cart.js)
   on every page: index.html, pages/shop.html, pages/cart.html, etc.
   ========================================================================== */
window.CartStore = (function () {
  const KEY = 'bagstore_cart';

  function getCart() {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || [];
    } catch (e) {
      return [];
    }
  }

  function saveCart(cart) {
    localStorage.setItem(KEY, JSON.stringify(cart));
    updateBadge();
    document.dispatchEvent(new CustomEvent('cartUpdated', { detail: cart }));
  }

  /* item: { id, name, price, img, color, qty } */
  function addItem(item) {
    const cart = getCart();
    const existing = cart.find((i) => i.id === item.id);
    if (existing) {
      existing.qty += item.qty || 1;
    } else {
      cart.push({ ...item, qty: item.qty || 1 });
    }
    saveCart(cart);
  }

  function removeItem(id) {
    saveCart(getCart().filter((i) => i.id !== id));
  }

  function updateQty(id, qty) {
    const cart = getCart();
    const item = cart.find((i) => i.id === id);
    if (item) {
      item.qty = Math.max(1, qty);
      saveCart(cart);
    }
  }

  function clearCart() {
    saveCart([]);
  }

  function getCount() {
    return getCart().reduce((n, i) => n + i.qty, 0);
  }

  /* Update every .cart-badge element on the current page (header icon) */
  function updateBadge() {
    const count = getCount();
    document.querySelectorAll('.cart-badge').forEach((badge) => {
      badge.textContent = count;
      badge.style.display = count > 0 ? '' : 'none';
    });
  }

  /* Scripts sit at the bottom of <body>, so 'DOMContentLoaded' may already
     have fired by the time this file runs — call updateBadge() right away
     AND wire every lifecycle hook as a backup, so a stale cache or odd
     timing on any page can never leave the badge showing a wrong count. */
  updateBadge();
  document.addEventListener('DOMContentLoaded', updateBadge);
  window.addEventListener('load', updateBadge);
  document.addEventListener('cartUpdated', updateBadge);

  return { getCart, addItem, removeItem, updateQty, clearCart, getCount, updateBadge };
})();