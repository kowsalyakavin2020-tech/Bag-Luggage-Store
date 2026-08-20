/* ==========================================================================
   HOME PAGE INTERACTIONS
   ========================================================================== */
(function () {

  /* ---- 1. Product carousel: drag-to-scroll + prev/next buttons ---- */
  const carousel = document.getElementById('productCarousel');
  const prevBtn = document.getElementById('carPrev');
  const nextBtn = document.getElementById('carNext');

  if (carousel) {
    let isDown = false, startX, scrollStart;

    carousel.addEventListener('mousedown', (e) => {
      isDown = true;
      carousel.classList.add('dragging');
      startX = e.pageX;
      scrollStart = carousel.scrollLeft;
    });
    ['mouseup', 'mouseleave'].forEach(evt =>
      carousel.addEventListener(evt, () => { isDown = false; carousel.classList.remove('dragging'); })
    );
    carousel.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      e.preventDefault();
      carousel.scrollLeft = scrollStart - (e.pageX - startX);
    });

    function scrollByCard(dir) {
      const card = carousel.querySelector('.product-card');
      const gap = 24;
      const distance = card ? (card.offsetWidth + gap) * dir : 300 * dir;
      carousel.scrollBy({ left: distance, behavior: 'smooth' });
    }
    prevBtn?.addEventListener('click', () => scrollByCard(-1));
    nextBtn?.addEventListener('click', () => scrollByCard(1));
  }

  /* ---- 2. Wishlist toggle ---- */
  document.querySelectorAll('.pc-wishlist').forEach((btn) => {
    btn.addEventListener('click', () => {
      btn.classList.toggle('active');
      const icon = btn.querySelector('i');
      icon.classList.toggle('fa-regular');
      icon.classList.toggle('fa-solid');
    });
  });

  /* ---- 3. Craftsmanship sticky image swap on step scroll ---- */
  const craftImg = document.getElementById('craftImg');
  const craftSteps = document.querySelectorAll('.craft-step');
  if (craftImg && craftSteps.length) {
    const stepObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const newSrc = entry.target.dataset.craftImg;
          if (newSrc && craftImg.getAttribute('src') !== newSrc) {
            craftImg.style.opacity = 0;
            setTimeout(() => {
              craftImg.setAttribute('src', newSrc);
              craftImg.style.opacity = 1;
            }, 250);
          }
        }
      });
    }, { threshold: 0.6 });
    craftSteps.forEach(step => stepObserver.observe(step));
  }

  /* ---- 4. Testimonial deck cycling ---- */
  const deck = document.getElementById('testiDeck');
  const testiPrev = document.getElementById('testiPrev');
  const testiNext = document.getElementById('testiNext');

  function cycleTesti(reverse) {
    if (!deck) return;
    const cards = Array.from(deck.children);
    if (cards.length < 2) return;
    if (reverse) {
      const last = cards[cards.length - 1];
      deck.prepend(last);
    } else {
      const first = cards[0];
      first.classList.add('cycling-out');
      setTimeout(() => {
        first.classList.remove('cycling-out');
        deck.appendChild(first);
      }, 400);
    }
  }
  testiNext?.addEventListener('click', () => cycleTesti(false));
  testiPrev?.addEventListener('click', () => cycleTesti(true));

  /* ---- 5. Lookbook gallery is now a plain CSS scroll-snap strip
     (see css/sections/08-gallery.css) — no JS needed for it anymore. ---- */

  /* ---- 6. Countdown timer (promo section) ---- */
  const cdDays = document.getElementById('cdDays');
  const cdHours = document.getElementById('cdHours');
  const cdMins = document.getElementById('cdMins');
  const cdSecs = document.getElementById('cdSecs');

  if (cdDays) {
    const target = new Date();
    target.setDate(target.getDate() + 2);
    target.setHours(target.getHours() + 14);

    function pad(n) { return String(n).padStart(2, '0'); }

    function updateCountdown() {
      const diff = Math.max(0, target - new Date());
      const d = Math.floor(diff / (1000 * 60 * 60 * 24));
      const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const m = Math.floor((diff / (1000 * 60)) % 60);
      const s = Math.floor((diff / 1000) % 60);
      cdDays.textContent = pad(d);
      cdHours.textContent = pad(h);
      cdMins.textContent = pad(m);
      cdSecs.textContent = pad(s);
    }
    updateCountdown();
    setInterval(updateCountdown, 1000);
  }

})();

/* ==========================================================================
   HERO — stat count-up (fires once, right when hero-ready starts) + magnetic button
   ========================================================================== */
(function () {
  const hero = document.querySelector('.hero');
  if (!hero) return;

  function runCountUps() {
    document.querySelectorAll('.hero-stats [data-count-to]').forEach((el) => {
      const target = Number(el.dataset.countTo);
      const suffix = el.dataset.suffix || '';
      const dur = 1100;
      const start = performance.now();
      function tick(now) {
        const p = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased) + suffix;
        if (p < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }

  if (hero.classList.contains('hero-ready')) {
    setTimeout(runCountUps, 950);
  } else {
    const obs = new MutationObserver(() => {
      if (hero.classList.contains('hero-ready')) {
        setTimeout(runCountUps, 950);
        obs.disconnect();
      }
    });
    obs.observe(hero, { attributes: true, attributeFilter: ['class'] });
  }

  /* Magnetic pull effect on the primary hero CTA */
  const magneticBtn = document.querySelector('.magnetic-btn');
  if (magneticBtn && window.matchMedia('(pointer: fine)').matches) {
    magneticBtn.addEventListener('mousemove', (e) => {
      const rect = magneticBtn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      magneticBtn.style.transform = `translate(${x * 0.25}px, ${y * 0.35}px)`;
    });
    magneticBtn.addEventListener('mouseleave', () => {
      magneticBtn.style.transform = 'translate(0, 0)';
    });
  }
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