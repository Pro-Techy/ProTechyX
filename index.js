// ==================== NAVBAR ====================

const navbar = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');
const dropdowns = document.querySelectorAll('.dropdown');

function closeAllDropdowns() {
  dropdowns.forEach((drop) => {
    drop.classList.remove('open');
    const btn = drop.querySelector('.drop-btn');
    if (btn) btn.setAttribute('aria-expanded', 'false');
  });
}

function closeMobileMenu() {
  if (navLinks) navLinks.classList.remove('open');
  if (hamburger) {
    hamburger.classList.remove('active');
    hamburger.setAttribute('aria-expanded', 'false');
  }
  closeAllDropdowns();
}

// Click toggle 

dropdowns.forEach((drop) => {
  const btn = drop.querySelector('.drop-btn');
  if (!btn) return;

  btn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    const isAlreadyOpen = drop.classList.contains('open');
    closeAllDropdowns();

    if (!isAlreadyOpen) {
      drop.classList.add('open');
      btn.setAttribute('aria-expanded', 'true');
    }
  });
});

// Mobile Menu Toggle

if (hamburger && navLinks) {
  hamburger.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = navLinks.classList.toggle('open');
    hamburger.classList.toggle('active', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
    if (!isOpen) closeAllDropdowns();
  });

  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      closeMobileMenu();
    });
  });
}

// Close dropdowns

document.addEventListener('click', (e) => {
  if (navbar && !navbar.contains(e.target)) {
    closeMobileMenu();
  } else if (!e.target.closest('.dropdown')) {
    closeAllDropdowns();
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeMobileMenu();
  }
});

// Navbar elevation on scroll
if (navbar) {
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 15);
  });
}

// Scroll Reveal

const animatedNodes = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15 }
);
animatedNodes.forEach((node) => observer.observe(node));

// Desktop Founders Carousel

const founderCards = document.querySelectorAll('.founder-card');
const indicators = document.querySelectorAll('.indicator');
const prevBtn = document.getElementById('prevSlide');
const nextBtn = document.getElementById('nextSlide');
let activeSlide = 0;

function updateCarousel(index) {
  founderCards.forEach((card, i) => {
    card.classList.toggle('active', i === index);
  });
  indicators.forEach((dot, i) => {
    dot.classList.toggle('active', i === index);
  });
  activeSlide = index;
}

nextBtn.addEventListener('click', () => {
  const nextIndex = (activeSlide + 1) % founderCards.length;
  updateCarousel(nextIndex);
});

prevBtn.addEventListener('click', () => {
  const prevIndex = (activeSlide - 1 + founderCards.length) % founderCards.length;
  updateCarousel(prevIndex);
});

indicators.forEach((dot) => {
  dot.addEventListener('click', () => {
    updateCarousel(Number(dot.dataset.slide));
  });
});