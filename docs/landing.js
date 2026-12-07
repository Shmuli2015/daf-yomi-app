const heroImg = document.getElementById('hero-phone-img');
const heroShowcase = document.querySelector('.hero-showcase');
const switcherButtons = Array.from(document.querySelectorAll('.switcher-btn'));
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let activeIndex = 0;
let autoCycleTimer = null;
let userInteracted = false;

function selectScreen(index) {
  const btn = switcherButtons[index];
  if (!btn) return;
  activeIndex = index;

  const nextSrc = btn.getAttribute('data-src');
  const nextAlt = btn.getAttribute('data-alt');

  switcherButtons.forEach((other, idx) => {
    const isCurrent = idx === index;
    other.classList.toggle('is-active', isCurrent);
    other.setAttribute('aria-selected', isCurrent ? 'true' : 'false');
  });

  if (!heroImg || !nextSrc || heroImg.getAttribute('src') === nextSrc) return;

  if (prefersReducedMotion) {
    heroImg.src = nextSrc;
    if (nextAlt) heroImg.alt = nextAlt;
    return;
  }

  heroImg.classList.add('is-switching');
  window.setTimeout(() => {
    heroImg.src = nextSrc;
    if (nextAlt) heroImg.alt = nextAlt;
    heroImg.classList.remove('is-switching');
  }, 150);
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
    selectScreen((activeIndex + 1) % switcherButtons.length);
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

startAutoCycle();

const revealTargets = document.querySelectorAll(
  '.feature-card, .gallery-item, .install-card, .section-head',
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
