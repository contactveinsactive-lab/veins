/* ═══════════════════════════════════════════
   VEINS — Shared JavaScript
   Cart, Navigation, Scroll Animations, Cursor
   ═══════════════════════════════════════════ */

// ── CART STATE ──────────────────────────────
const VEINS = {
  cart: JSON.parse(localStorage.getItem('veins_cart') || '[]'),

  saveCart() {
    localStorage.setItem('veins_cart', JSON.stringify(this.cart));
  },

  addItem(product) {
    const existing = this.cart.find(i => i.id === product.id);
    if (existing) {
      existing.qty++;
    } else {
      this.cart.push({ ...product, qty: 1 });
    }
    this.saveCart();
    this.updateCartBadge();
    this.showNotification(`${product.name} added to cart`);
  },

  removeItem(id) {
    this.cart = this.cart.filter(i => i.id !== id);
    this.saveCart();
    this.updateCartBadge();
  },

  updateQty(id, qty) {
    if (qty < 1) { this.removeItem(id); return; }
    const item = this.cart.find(i => i.id === id);
    if (item) { item.qty = qty; this.saveCart(); }
    this.updateCartBadge();
  },

  getTotal() {
    return this.cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  },

  getCount() {
    return this.cart.reduce((sum, i) => sum + i.qty, 0);
  },

  updateCartBadge() {
    document.querySelectorAll('.cart-count').forEach(el => {
      el.textContent = this.getCount();
    });
  },

  showNotification(msg) {
    const n = document.createElement('div');
    n.className = 'cart-notification';
    n.innerHTML = `<span>✓</span> ${msg}`;
    n.style.cssText = `
      position:fixed;bottom:32px;right:32px;z-index:9000;
      background:var(--bamboo);color:var(--cream);
      font-family:var(--font-display);font-size:13px;
      font-weight:600;letter-spacing:0.1em;
      padding:14px 24px;border-radius:2px;
      display:flex;align-items:center;gap:10px;
      transform:translateY(20px);opacity:0;
      transition:all 0.35s cubic-bezier(0.4,0,0.2,1);
      box-shadow:0 8px 32px rgba(0,0,0,0.4);
    `;
    document.body.appendChild(n);
    requestAnimationFrame(() => {
      n.style.transform = 'translateY(0)';
      n.style.opacity = '1';
    });
    setTimeout(() => {
      n.style.transform = 'translateY(20px)';
      n.style.opacity = '0';
      setTimeout(() => n.remove(), 350);
    }, 2800);
  }
};

// ── NAVIGATION ──────────────────────────────
function initNav() {
  const nav = document.querySelector('nav');
  if (!nav) return;

  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 40);
  });

  // Mark active link
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a => {
    if (a.getAttribute('href') === path) a.classList.add('active');
  });

  // Mobile toggle
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', () => {
      const open = links.style.display === 'flex';
      links.style.cssText = open
        ? ''
        : 'display:flex;flex-direction:column;position:fixed;top:72px;left:0;right:0;background:rgba(10,10,8,0.97);backdrop-filter:blur(20px);padding:32px 24px;gap:24px;border-bottom:0.5px solid rgba(74,103,65,0.2);z-index:999;';
    });
  }

  VEINS.updateCartBadge();
}

// ── SCROLL REVEAL ──────────────────────────
function initScrollReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) e.target.classList.add('visible');
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

// ── CUSTOM CURSOR ──────────────────────────
function initCursor() {
  if (window.matchMedia('(pointer: coarse)').matches) return;

  const cursor = document.createElement('div');
  cursor.className = 'cursor';
  const ring = document.createElement('div');
  ring.className = 'cursor-ring';
  document.body.append(cursor, ring);

  let mx = 0, my = 0, rx = 0, ry = 0;

  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    cursor.style.left = mx + 'px';
    cursor.style.top = my + 'px';
  });

  function animateRing() {
    rx += (mx - rx) * 0.12;
    ry += (my - ry) * 0.12;
    ring.style.left = rx + 'px';
    ring.style.top = ry + 'px';
    requestAnimationFrame(animateRing);
  }
  animateRing();

  document.querySelectorAll('a, button, .product-card').forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursor.style.width = '18px';
      cursor.style.height = '18px';
      ring.style.width = '54px';
      ring.style.height = '54px';
    });
    el.addEventListener('mouseleave', () => {
      cursor.style.width = '10px';
      cursor.style.height = '10px';
      ring.style.width = '36px';
      ring.style.height = '36px';
    });
  });
}

// ── PARALLAX ──────────────────────────────
function initParallax() {
  const heroes = document.querySelectorAll('[data-parallax]');
  if (!heroes.length) return;

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    heroes.forEach(el => {
      const speed = parseFloat(el.dataset.parallax) || 0.4;
      el.style.transform = `translateY(${y * speed}px)`;
    });
  }, { passive: true });
}

// ── ADD TO CART BUTTONS ────────────────────
function initAddToCart() {
  document.querySelectorAll('[data-product]').forEach(btn => {
    btn.addEventListener('click', function () {
      const product = JSON.parse(this.dataset.product);
      VEINS.addItem(product);
      const orig = this.textContent;
      this.textContent = 'Added!';
      this.classList.add('added');
      setTimeout(() => {
        this.textContent = orig;
        this.classList.remove('added');
      }, 2000);
    });
  });
}

// ── NAV HTML GENERATOR ────────────────────
function renderNav(activePage) {
  return `
<nav>
  <a href="index.html" class="nav-logo">VEINS</a>
  <ul class="nav-links">
    <li><a href="index.html" ${activePage==='home'?'class="active"':''}>Home</a></li>
    <li><a href="about.html" ${activePage==='about'?'class="active"':''}>About</a></li>
    <li><a href="purpose.html" ${activePage==='purpose'?'class="active"':''}>Purpose</a></li>
    <li><a href="men.html" ${activePage==='men'?'class="active"':''}>Men</a></li>
    <li><a href="women.html" ${activePage==='women'?'class="active"':''}>Women</a></li>
    <li><a href="fabric.html" ${activePage==='fabric'?'class="active"':''}>Fabric</a></li>
  </ul>
  <a href="cart.html" class="nav-cart">
    Cart <span class="cart-count">0</span>
  </a>
  <div class="nav-toggle" onclick="this.nextElementSibling && document.querySelector('.nav-links').click()">
    <span></span><span></span><span></span>
  </div>
</nav>`;
}

// ── FOOTER HTML GENERATOR ─────────────────
function renderFooter() {
  return `
<footer>
  <div class="footer-grid">
    <div class="footer-brand">
      <span class="logo">VEINS</span>
      <p>Activewear forged from the earth. Made for those who move with intention. Every thread carries a commitment to performance and planet.</p>
    </div>
    <div class="footer-col">
      <h4>Shop</h4>
      <ul>
        <li><a href="men.html">Men's Collection</a></li>
        <li><a href="women.html">Women's Collection</a></li>
        <li><a href="fabric.html">Our Fabric</a></li>
      </ul>
    </div>
    <div class="footer-col">
      <h4>Brand</h4>
      <ul>
        <li><a href="about.html">About VEINS</a></li>
        <li><a href="purpose.html">Our Purpose</a></li>
        <li><a href="#">Sustainability</a></li>
      </ul>
    </div>
    <div class="footer-col">
      <h4>Support</h4>
      <ul>
        <li><a href="cart.html">Cart</a></li>
        <li><a href="checkout.html">Checkout</a></li>
        <li><a href="#">Contact Us</a></li>
        <li><a href="#">Returns</a></li>
      </ul>
    </div>
  </div>
  <div class="footer-bottom">
    <p>© 2025 VEINS Activewear. All rights reserved.</p>
    <p>Strength. Sustainability. Conscious Living.</p>
  </div>
</footer>`;
}

// ── INIT ──────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initScrollReveal();
  initCursor();
  initParallax();
  initAddToCart();
});
