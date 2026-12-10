document.addEventListener('DOMContentLoaded', () => {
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

  // Click toggle for dropdown buttons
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

  // Mobile Navigation Toggle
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

  // Scroll Reveal Animations (safe fallback so elements never stay invisible)
  const revealNodes = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');
  if ('IntersectionObserver' in window && revealNodes.length > 0) {
    document.body.classList.add('js-animate');
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01 }
    );
    revealNodes.forEach((node) => revealObserver.observe(node));
  } else {
    revealNodes.forEach((node) => node.classList.add('revealed'));
  }

  // Interactive FAQ Accordion
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach((item) => {
    const trigger = item.querySelector('.faq-trigger');
    if (!trigger) return;
    trigger.addEventListener('click', () => {
      const isOpen = item.classList.toggle('active');
      trigger.setAttribute('aria-expanded', String(isOpen));
    });
  });
});