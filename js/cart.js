/* ==========================================================================
   CART PAGE — renders items from CartStore (localStorage), quantity
   steppers, remove item, live totals. Requires cart-store.js loaded first.
   ========================================================================== */
(function () {
  const itemsWrap = document.getElementById('cart-items');
  const populated = document.getElementById('cart-populated');
  const emptyState = document.getElementById('cart-empty');
  const subtotalEl = document.getElementById('sum-subtotal');
  const taxEl = document.getElementById('sum-tax');
  const totalEl = document.getElementById('sum-total');
  const TAX_RATE = 0.08;

  if (!itemsWrap || !window.CartStore) return;

  function renderCart() {
    const cart = CartStore.getCart();
    itemsWrap.innerHTML = '';

    if (!cart.length) {
      populated.style.display = 'none';
      emptyState.style.display = 'block';
      return;
    }

    populated.style.display = 'grid';
    emptyState.style.display = 'none';

    cart.forEach((item) => {
      const row = document.createElement('div');
      row.className = 'cart-row';
      row.dataset.id = item.id;
      row.dataset.price = item.price;
      row.innerHTML = `
        <img src="${item.img}" alt="${item.name}">
        <div class="cart-row-info">
          <h4>${item.name}</h4>
          <span>${item.color ? 'Color: ' + item.color : ''}</span>
        </div>
        <div class="qty-stepper">
          <button class="qty-minus" aria-label="Decrease quantity">−</button>
          <span class="qty-val">${item.qty}</span>
          <button class="qty-plus" aria-label="Increase quantity">+</button>
        </div>
        <div style="display:flex;flex-direction:column;align-items:flex-end;gap:8px;">
          <span class="cart-row-price">$${(item.price * item.qty).toFixed(2)}</span>
          <button class="cart-remove" aria-label="Remove item"><i class="fa-regular fa-trash-can"></i></button>
        </div>`;
      itemsWrap.appendChild(row);
    });

    recalc();
  }

  function recalc() {
    let subtotal = 0;
    itemsWrap.querySelectorAll('.cart-row').forEach((row) => {
      const price = Number(row.dataset.price);
      const qty = Number(row.querySelector('.qty-val').textContent);
      subtotal += price * qty;
      const priceEl = row.querySelector('.cart-row-price');
      if (priceEl) priceEl.textContent = `$${(price * qty).toFixed(2)}`;
    });
    const tax = subtotal * TAX_RATE;
    subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
    taxEl.textContent = `$${tax.toFixed(2)}`;
    totalEl.textContent = `$${(subtotal + tax).toFixed(2)}`;
  }

  itemsWrap.addEventListener('click', (e) => {
    const row = e.target.closest('.cart-row');
    if (!row) return;
    const id = row.dataset.id;

    if (e.target.closest('.qty-plus')) {
      const el = row.querySelector('.qty-val');
      const newQty = Number(el.textContent) + 1;
      el.textContent = newQty;
      CartStore.updateQty(id, newQty);
      recalc();
    }
    if (e.target.closest('.qty-minus')) {
      const el = row.querySelector('.qty-val');
      const val = Number(el.textContent);
      if (val > 1) {
        el.textContent = val - 1;
        CartStore.updateQty(id, val - 1);
        recalc();
      }
    }
    if (e.target.closest('.cart-remove')) {
      row.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
      row.style.opacity = '0';
      row.style.transform = 'translateX(24px)';
      setTimeout(() => {
        CartStore.removeItem(id);
        renderCart();
      }, 300);
      window.BagStore?.toast('Item removed', 'info');
    }
  });

  renderCart();

  /* ---- Promo code: empty -> inline error, filled -> go to 404 page ---- */
  const promoInput = document.getElementById('promoInput');
  const promoBtn = document.getElementById('promoApplyBtn');
  const promoError = document.getElementById('promoError');

  promoBtn?.addEventListener('click', () => {
    const code = promoInput.value.trim();
    if (!code) {
      promoError.textContent = 'Please enter a promo code.';
      promoError.style.display = 'block';
      promoInput.focus();
      return;
    }
    window.location.href = '404.html';
  });

  promoInput?.addEventListener('input', () => {
    if (promoError.style.display !== 'none') promoError.style.display = 'none';
  });
})();