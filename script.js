/* ══════════════════════════════════════════════
   Aafrii's Flower & Bokeh Shop — JavaScript
   ══════════════════════════════════════════════ */

'use strict';

// ── DOM Ready ────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initLoader();
  initNavbar();
  initHamburger();
  initSmoothScroll();
  initFilters();
  initScrollReveal();
  initCartSidebar();
  initContactForm();
  initCardAnimations();
  initActiveNav();
});

// ── Loader ───────────────────────────────────
function initLoader() {
  const loader = document.getElementById('loader');
  window.addEventListener('load', () => {
    setTimeout(() => loader.classList.add('hidden'), 800);
  });
  // Fallback
  setTimeout(() => loader.classList.add('hidden'), 2500);
}

// ── Navbar Scroll Effect ──────────────────────
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const onScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

// ── Active Nav Link on Scroll ─────────────────
function initActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(link => link.classList.remove('active'));
        const link = document.querySelector(`.nav-link[href="#${entry.target.id}"]`);
        if (link) link.classList.add('active');
      }
    });
  }, { rootMargin: '-40% 0px -40% 0px' });

  sections.forEach(s => observer.observe(s));
}

// ── Hamburger Menu ────────────────────────────
function initHamburger() {
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    navLinks.classList.toggle('open');
  });

  // Close on nav link click (mobile)
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
    });
  });

  // Close on outside click
  document.addEventListener('click', e => {
    if (!hamburger.contains(e.target) && !navLinks.contains(e.target)) {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
    }
  });
}

// ── Smooth Scroll ─────────────────────────────
function initSmoothScroll() {
  document.querySelectorAll('[data-scroll]').forEach(link => {
    link.addEventListener('click', e => {
      const href = link.getAttribute('href');
      if (href && href.startsWith('#')) {
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) {
          const offset = 80; // navbar height
          const top = target.getBoundingClientRect().top + window.scrollY - offset;
          window.scrollTo({ top, behavior: 'smooth' });
        }
      }
    });
  });
}

// ── Product Filters ───────────────────────────
function initFilters() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('.product-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Update active button
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.dataset.filter;

      cards.forEach((card, i) => {
        const category = card.dataset.category;
        const matches = filter === 'all' || category === filter;

        if (matches) {
          card.classList.remove('hidden');
          // Stagger re-animation
          card.style.animation = 'none';
          card.offsetHeight; // reflow
          card.style.animation = `cardReveal 0.5s ease ${i * 0.06}s forwards`;
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });
}

// ── Scroll Reveal ─────────────────────────────
function initScrollReveal() {
  const revealEls = document.querySelectorAll(
    '.section-header, .testimonial-card, .about-content, .about-visual, .info-card, .contact-form-wrap, .pillar'
  );

  revealEls.forEach(el => el.classList.add('reveal'));

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -80px 0px', threshold: 0.1 });

  revealEls.forEach(el => observer.observe(el));
}

// ── Card animations stagger on load ──────────
function initCardAnimations() {
  const cards = document.querySelectorAll('.product-card');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const cards2 = entry.target.closest('.products-grid')?.querySelectorAll('.product-card');
        if (cards2) {
          cards2.forEach((c, i) => {
            c.style.animationDelay = `${i * 0.08}s`;
          });
        }
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  const grid = document.getElementById('productsGrid');
  if (grid) observer.observe(grid);
}

// ── Cart State ────────────────────────────────
let cartItems = [];

function addToCart(name, price) {
  const existing = cartItems.find(i => i.name === name);
  if (existing) {
    existing.qty++;
  } else {
    cartItems.push({ name, price, qty: 1 });
  }
  updateCartUI();
  showToast(`🌸 ${name} added to your basket!`);
  bumpCartIcon();
}

window.addToCart = addToCart;

function orderNow(name) {
  showToast(`✉ Placing order for ${name}…`);
  setTimeout(() => showToast(`✅ Order for ${name} confirmed! We'll call you shortly.`), 1500);
}

window.orderNow = orderNow;

function updateCartUI() {
  const count = cartItems.reduce((s, i) => s + i.qty, 0);
  const total = cartItems.reduce((s, i) => s + i.price * i.qty, 0);

  document.getElementById('cartCount').textContent = count;
  document.getElementById('cartTotal').textContent = `₹${total.toLocaleString('en-IN')}`;

  const itemsEl = document.getElementById('cartItems');
  const footer = document.getElementById('cartFooter');

  if (cartItems.length === 0) {
    itemsEl.innerHTML = '<div class="cart-empty">🌸 Your basket is empty.<br/>Add some blooms!</div>';
    footer.style.display = 'none';
  } else {
    footer.style.display = 'block';
    itemsEl.innerHTML = cartItems.map((item, idx) => `
      <div class="cart-item">
        <div class="cart-item-icon">🌸</div>
        <div class="cart-item-info">
          <strong>${item.name}</strong>
          <span>₹${item.price.toLocaleString('en-IN')} × ${item.qty}</span>
        </div>
        <button class="cart-item-remove" onclick="removeFromCart(${idx})">✕</button>
      </div>
    `).join('');
  }
}

function removeFromCart(idx) {
  cartItems.splice(idx, 1);
  updateCartUI();
}

window.removeFromCart = removeFromCart;

function checkout() {
  showToast('✅ Redirecting to checkout…');
  setTimeout(() => { cartItems = []; updateCartUI(); closeCart(); }, 1500);
}

window.checkout = checkout;

// ── Cart Sidebar ──────────────────────────────
function initCartSidebar() {
  const cartBtn     = document.getElementById('cartBtn');
  const cartSidebar = document.getElementById('cartSidebar');
  const cartOverlay = document.getElementById('cartOverlay');
  const cartClose   = document.getElementById('cartClose');

  cartBtn.addEventListener('click', e => {
    e.preventDefault();
    openCart();
  });

  cartClose.addEventListener('click', closeCart);
  cartOverlay.addEventListener('click', closeCart);
}

function openCart() {
  document.getElementById('cartSidebar').classList.add('open');
  document.getElementById('cartOverlay').classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  document.getElementById('cartSidebar').classList.remove('open');
  document.getElementById('cartOverlay').classList.remove('active');
  document.body.style.overflow = '';
}

// ── Toast ─────────────────────────────────────
let toastTimeout;

function showToast(msg) {
  const toast = document.getElementById('cartToast');
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove('show'), 3200);
}

// ── Cart Icon Bump ─────────────────────────────
function bumpCartIcon() {
  const count = document.getElementById('cartCount');
  count.classList.add('bump');
  setTimeout(() => count.classList.remove('bump'), 400);
}

// ── Contact Form ──────────────────────────────
function initContactForm() {
  const form = document.getElementById('contactForm');
  const success = document.getElementById('formSuccess');

  form.addEventListener('submit', e => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    btn.textContent = 'Sending…';
    btn.disabled = true;

    setTimeout(() => {
      success.style.display = 'block';
      form.reset();
      btn.textContent = 'Send Message ✉';
      btn.disabled = false;
      setTimeout(() => success.style.display = 'none', 5000);
    }, 1200);
  });
}

// ── Parallax Bokeh ────────────────────────────
document.addEventListener('mousemove', e => {
  const bokeh = document.querySelectorAll('.bokeh');
  const mx = (e.clientX / window.innerWidth - 0.5) * 20;
  const my = (e.clientY / window.innerHeight - 0.5) * 20;

  bokeh.forEach((b, i) => {
    const depth = (i % 3 + 1) * 0.4;
    b.style.transform = `translate(${mx * depth}px, ${my * depth}px)`;
  });
});
