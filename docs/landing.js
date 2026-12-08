const heroPhoneTrack = document.getElementById('hero-phone-track');
const heroPhoneFrame = document.getElementById('hero-phone-frame');
const heroShowcase = document.querySelector('.hero-showcase');
const switcherButtons = Array.from(document.querySelectorAll('.switcher-btn'));
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let activeIndex = 0;
let autoCycleTimer = null;
let userInteracted = false;

function selectScreen(index) {
  const total = switcherButtons.length;
  if (!total) return;
  const normalized = ((index % total) + total) % total;
  const btn = switcherButtons[normalized];
  if (!btn) return;
  activeIndex = normalized;

  switcherButtons.forEach((other, idx) => {
    const isCurrent = idx === normalized;
    other.classList.toggle('is-active', isCurrent);
    other.setAttribute('aria-selected', isCurrent ? 'true' : 'false');
  });

  if (heroPhoneTrack) {
    heroPhoneTrack.setAttribute('data-slide', String(normalized));
  }
}

function stopAutoCycle() {
  if (autoCycleTimer !== null) {
    window.clearInterval(autoCycleTimer);
    autoCycleTimer = null;
  }
}

function startAutoCycle() {
  if (prefersReducedMotion || userInteracted || switcherButtons.length < 2) return;
  stopAutoCycle();
  autoCycleTimer = window.setInterval(() => {
    selectScreen(activeIndex + 1);
  }, 5000);
}

switcherButtons.forEach((btn, idx) => {
  btn.addEventListener('click', () => {
    userInteracted = true;
    stopAutoCycle();
    selectScreen(idx);
  });
});

if (heroShowcase) {
  heroShowcase.addEventListener('mouseenter', stopAutoCycle);
  heroShowcase.addEventListener('mouseleave', startAutoCycle);
}

if (heroPhoneFrame) {
  let touchStartX = 0;
  let touchStartY = 0;

  heroPhoneFrame.addEventListener(
    'touchstart',
    (event) => {
      if (event.touches.length !== 1) return;
      touchStartX = event.touches[0].clientX;
      touchStartY = event.touches[0].clientY;
    },
    { passive: true },
  );

  heroPhoneFrame.addEventListener(
    'touchend',
    (event) => {
      if (!event.changedTouches.length) return;
      const dx = event.changedTouches[0].clientX - touchStartX;
      const dy = event.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
      userInteracted = true;
      stopAutoCycle();
      selectScreen(dx < 0 ? activeIndex + 1 : activeIndex - 1);
    },
    { passive: true },
  );
}

startAutoCycle();

const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const mobileNav = document.getElementById('mobile-nav');

function setMobileMenuOpen(isOpen) {
  if (!mobileMenuBtn || !mobileNav) return;
  mobileMenuBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  mobileMenuBtn.setAttribute('aria-label', isOpen ? 'סגור תפריט ניווט' : 'פתח תפריט ניווט');
  mobileNav.hidden = !isOpen;
}

if (mobileMenuBtn && mobileNav) {
  mobileMenuBtn.addEventListener('click', () => {
    const isCurrentlyOpen = mobileMenuBtn.getAttribute('aria-expanded') === 'true';
    setMobileMenuOpen(!isCurrentlyOpen);
  });

  mobileNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setMobileMenuOpen(false));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && mobileMenuBtn.getAttribute('aria-expanded') === 'true') {
      setMobileMenuOpen(false);
      mobileMenuBtn.focus();
    }
  });
}

const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxCaption = document.getElementById('lightbox-caption');
const lightboxCounter = document.getElementById('lightbox-counter');
const lightboxClose = document.getElementById('lightbox-close');
const lightboxPrev = document.getElementById('lightbox-prev');
const lightboxNext = document.getElementById('lightbox-next');
const galleryTriggers = Array.from(document.querySelectorAll('.gallery-trigger'));

const galleryItems = galleryTriggers.map((trigger) => {
  const img = trigger.querySelector('img');
  const figure = trigger.closest('.gallery-item');
  const figcaption = figure ? figure.querySelector('figcaption') : null;
  return {
    src: img ? img.getAttribute('src') || '' : '',
    alt: img ? img.getAttribute('alt') || '' : '',
    caption: figcaption ? figcaption.textContent || '' : '',
  };
});

let lightboxIndex = 0;

function renderLightbox(index) {
  const total = galleryItems.length;
  if (!total || !lightboxImg) return;
  lightboxIndex = ((index % total) + total) % total;
  const item = galleryItems[lightboxIndex];
  lightboxImg.src = item.src;
  lightboxImg.alt = item.alt;
  if (lightboxCaption) lightboxCaption.textContent = item.caption;
  if (lightboxCounter) lightboxCounter.textContent = `${lightboxIndex + 1} / ${total}`;
}

function openLightbox(index) {
  if (!lightbox || typeof lightbox.showModal !== 'function') return;
  renderLightbox(index);
  if (!lightbox.open) {
    lightbox.showModal();
  }
}

if (lightbox && galleryTriggers.length) {
  galleryTriggers.forEach((trigger, idx) => {
    trigger.addEventListener('click', () => openLightbox(idx));
  });

  lightboxClose?.addEventListener('click', () => lightbox.close());
  lightboxPrev?.addEventListener('click', () => renderLightbox(lightboxIndex - 1));
  lightboxNext?.addEventListener('click', () => renderLightbox(lightboxIndex + 1));

  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) {
      lightbox.close();
    }
  });

  lightbox.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      renderLightbox(lightboxIndex + 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      renderLightbox(lightboxIndex - 1);
    }
  });
}

const faqButtons = Array.from(document.querySelectorAll('.faq-question'));

faqButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const item = btn.closest('.faq-item');
    if (!item) return;
    const willOpen = !item.classList.contains('is-open');
    item.classList.toggle('is-open', willOpen);
    btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
  });
});

const revealTargets = document.querySelectorAll(
  '.feature-card, .gallery-item, .faq-item, .install-card, .section-head',
);

if (!prefersReducedMotion && 'IntersectionObserver' in window) {
  revealTargets.forEach((el, index) => {
    el.classList.add('reveal-target');
    const step = index % 4;
    if (step > 0) {
      el.classList.add(`reveal-delay-${step}`);
    }
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14, rootMargin: '0px 0px -30px 0px' },
  );

  revealTargets.forEach((el) => observer.observe(el));
}
