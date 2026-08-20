/* ==========================================================================
   SHOP PAGE INTERACTIONS
   ========================================================================== */
(function () {

  /* ---- Mobile filter panel ---- */
  const filterToggle = document.getElementById('filterToggle');
  const filterPanel = document.getElementById('filterPanel');
  const filterOverlay = document.getElementById('filterOverlay');

  function closeFilters() {
    filterPanel?.classList.remove('open');
    filterOverlay?.classList.remove('show');
    document.body.classList.remove('no-scroll');
  }
  filterToggle?.addEventListener('click', () => {
    filterPanel.classList.add('open');
    filterOverlay.classList.add('show');
    document.body.classList.add('no-scroll');
  });
  filterOverlay?.addEventListener('click', closeFilters);

  /* ---- Top category chips (All / Backpacks / Luggage / ...) — the ONLY
     category filter now; the sidebar's duplicate Category group was removed. ---- */
  const chips = document.querySelectorAll('.chip');
  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      chips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');

      // FIX: clicking "All" (or any chip) should not carry over a stale
      // price-slider ceiling from a previous interaction. Reset price to
      // max whenever the category changes, so "All" really shows everything.
      if (priceRange) {
        priceRange.value = priceRange.max;
        priceMax.textContent = '$' + priceRange.max;
      }

      applyFilters();
    });
  });

  /* ---- Price range slider — live label + filtering ---- */
  const priceRange = document.getElementById('priceRange');
  const priceMax = document.getElementById('priceMax');
  priceRange?.addEventListener('input', () => {
    priceMax.textContent = '$' + priceRange.value;
    applyFilters();
  });

  /* ---- Shared price reader. Some cards show a struck-through "was" price
     next to the current price, e.g. <span class="pc-price"><span class="was">
     $180</span>$144</span>. Reading priceEl.textContent directly concatenates
     both numbers into garbage ("$180$144" -> 180144), which pushed those
     cards' "price" past the $500 slider max and hid them permanently. Strip
     out the .was element first so we only read the actual current price. ---- */
  function getCardPrice(card) {
    const priceEl = card.querySelector('.pc-price');
    if (!priceEl) return 0;
    const clone = priceEl.cloneNode(true);
    clone.querySelector('.was')?.remove();
    const priceText = clone.textContent.replace(/[^0-9.]/g, '');
    return Number(priceText.match(/\d+(\.\d+)?/)?.[0] || 0);
  }

  /* ---- Core filter engine: reads the active top chip + price ceiling,
     shows/hides matching .product-card elements, updates the
     "Showing X of Y" count, and shows a message if nothing matches. ---- */
  function applyFilters() {
    const cards = document.querySelectorAll('#shopGrid .product-card');
    const maxPrice = priceRange ? Number(priceRange.value) : Infinity;

    const activeChip = document.querySelector('.chip.active');
    const chipCat = activeChip && activeChip.textContent.trim().toLowerCase() !== 'all'
      ? activeChip.textContent.trim().toLowerCase()
      : null;

    let visibleCount = 0;

    cards.forEach((card) => {
      const catEl = card.querySelector('.pc-cat');
      const cardCat = catEl ? catEl.textContent.trim().toLowerCase() : '';
      const cardPrice = getCardPrice(card);

      const matchesCat = !chipCat || cardCat === chipCat;
      const matchesPrice = cardPrice <= maxPrice;

      const visible = matchesCat && matchesPrice;
      card.style.display = visible ? '' : 'none';
      if (visible) visibleCount++;
    });

    const countEl = document.querySelector('.result-count');
    const gridEl = document.getElementById('shopGrid');
    if (countEl) {
      countEl.textContent = `Showing ${visibleCount} of ${cards.length} results`;
    }

    let emptyMsg = document.getElementById('shopEmptyMsg');
    if (visibleCount === 0) {
      if (!emptyMsg) {
        emptyMsg = document.createElement('p');
        emptyMsg.id = 'shopEmptyMsg';
        emptyMsg.style.cssText = 'grid-column:1/-1;text-align:center;padding:3rem 1rem;color:var(--color-text-muted);';
        emptyMsg.textContent = 'No products match your filters. Try adjusting your selection.';
        gridEl?.appendChild(emptyMsg);
      }
    } else if (emptyMsg) {
      emptyMsg.remove();
    }

    // keep current sort order applied after any filter change
    applySort();
  }

  /* ---- Color dots — visual selection only, no filtering ---- */
  const colorDots = document.querySelectorAll('.color-dot');
  colorDots.forEach((dot) => {
    dot.addEventListener('click', () => {
      colorDots.forEach(d => d.classList.remove('active'));
      dot.classList.add('active');
    });
  });

  /* ---- Material checkboxes — visual selection only, no filtering ---- */
  const materialChecks = document.querySelectorAll('.filter-group input[type="checkbox"]');

  /* ---- Clear Filters — resets every filter control back to its default
     state: "All" chip active, price slider to max, color back to Black,
     material checkboxes back to their original checked state. ---- */
  const clearBtn = document.querySelector('.filter-panel .btn-outline');
  clearBtn?.addEventListener('click', () => {
    chips.forEach(c => c.classList.remove('active'));
    document.querySelector('.chip')?.classList.add('active'); // "All"

    if (priceRange) {
      priceRange.value = priceRange.max;
      priceMax.textContent = '$' + priceRange.max;
    }

    colorDots.forEach(d => d.classList.remove('active'));
    colorDots[0]?.classList.add('active'); // Black, the original default

    materialChecks.forEach((cb, i) => { cb.checked = i === 0; }); // only 1st was checked by default

    if (sortSelect) sortSelect.selectedIndex = 0;

    applyFilters();
  });

  /* ---- Wishlist toggle ---- */
  document.querySelectorAll('.pc-wishlist').forEach((btn) => {
    btn.addEventListener('click', () => {
      btn.classList.toggle('active');
      const icon = btn.querySelector('i');
      icon.classList.toggle('fa-regular');
      icon.classList.toggle('fa-solid');
    });
  });

  /* ---- Grid / List view toggle ---- */
  const gridBtn = document.getElementById('gridViewBtn');
  const listBtn = document.getElementById('listViewBtn');
  const shopGrid = document.getElementById('shopGrid');

  gridBtn?.addEventListener('click', () => {
    shopGrid.classList.remove('list-view');
    gridBtn.classList.add('active');
    listBtn.classList.remove('active');
  });
  listBtn?.addEventListener('click', () => {
    shopGrid.classList.add('list-view');
    listBtn.classList.add('active');
    gridBtn.classList.remove('active');
  });

  /* ---- Sort dropdown (FIX: this was never wired up before) ---- */
  const sortSelect = document.getElementById('sortSelect');

  function getCardRating(card) {
    const ratingEl = card.querySelector('.pc-rating');
    return Number(ratingEl ? ratingEl.textContent.replace(/[^0-9.]/g, '') : 0);
  }
  function getCardIsNew(card) {
    return card.querySelector('.pc-tag')?.textContent.trim().toLowerCase() === 'new';
  }

  function applySort() {
    if (!sortSelect || !shopGrid) return;
    const mode = sortSelect.value;
    const cards = Array.from(shopGrid.querySelectorAll('.product-card'));

    let sorted = cards;
    switch (mode) {
      case 'Price: Low to High':
        sorted = cards.slice().sort((a, b) => getCardPrice(a) - getCardPrice(b));
        break;
      case 'Price: High to Low':
        sorted = cards.slice().sort((a, b) => getCardPrice(b) - getCardPrice(a));
        break;
      case 'Top Rated':
        sorted = cards.slice().sort((a, b) => getCardRating(b) - getCardRating(a));
        break;
      case 'Newest First':
        sorted = cards.slice().sort((a, b) => (getCardIsNew(b) ? 1 : 0) - (getCardIsNew(a) ? 1 : 0));
        break;
      default:
        // "Sort: Featured" — keep original DOM order
        sorted = cards;
    }

    // Re-append in the new order. Hidden cards (display:none from filtering)
    // stay hidden — we're only reordering, not touching visibility.
    sorted.forEach(card => shopGrid.appendChild(card));

    // re-append the empty-state message last, if present, so it stays at the bottom
    const emptyMsg = document.getElementById('shopEmptyMsg');
    if (emptyMsg) shopGrid.appendChild(emptyMsg);
  }

  sortSelect?.addEventListener('change', applySort);

  /* ---- Load more (simulated) ---- */
  const loadMoreBtn = document.getElementById('loadMoreBtn');
  loadMoreBtn?.addEventListener('click', () => {
    loadMoreBtn.textContent = 'Loading...';
    setTimeout(() => {
      loadMoreBtn.innerHTML = 'All Products Loaded <i class="fa-solid fa-check"></i>';
      loadMoreBtn.disabled = true;
      loadMoreBtn.style.opacity = '0.6';
    }, 800);
  });

  /* ---- FAQ accordion ---- */
  document.querySelectorAll('.faq-question').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const wasOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(i => i.classList.remove('open'));
      if (!wasOpen) item.classList.add('open');
    });
  });

})();

/* ==========================================================================
   QUICK ADD → CART — wires every .pc-quick-add button on this page to
   CartStore. Add this block to the END of home.js AND shop.js.
   Requires cart-store.js to be loaded before this file.
   ========================================================================== */
(function () {
  if (!window.CartStore) return;

  document.querySelectorAll('.pc-quick-add').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const card = btn.closest('.product-card');
      if (!card) return;

      const name = card.querySelector('.pc-name')?.textContent.trim() || 'Product';
      /* Use the resolved .src (absolute URL), not getAttribute('src') —
         the raw attribute is relative to THIS page and breaks once shown
         on cart.html, which lives one folder deeper (/pages/). */
      const img = card.querySelector('img')?.src || '';
      const priceEl = card.querySelector('.pc-price');
      let price = 0;
      if (priceEl) {
        const clone = priceEl.cloneNode(true);
        clone.querySelector('.was')?.remove();
        price = Number(clone.textContent.replace(/[^0-9.]/g, '')) || 0;
      }
      const color = card.querySelector('.pc-cat')?.textContent.trim() || '';
      const id = name.toLowerCase().replace(/\s+/g, '-');

      CartStore.addItem({ id, name, price, img, color });
      window.BagStore?.toast ? window.BagStore.toast(`${name} added to bag`) : null;
    });
  });
})();