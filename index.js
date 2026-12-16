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

// ==================== FOOTER SUPPORT MODAL (WEB3FORMS) ====================
  const WEB3FORMS_ACCESS_KEY = '8eb9b543-1477-42f7-80c4-ccffb57bdce7';

  const supportModal = document.getElementById('supportContactModal');
  const openSupportBtns = document.querySelectorAll('[data-open-support-modal]');
  const closeSupportBtn = document.getElementById('closeSupportModal');
  const supportForm = document.getElementById('footerSupportForm');
  const supportStatus = document.getElementById('supportFormStatus');

  function openSupportModal() {
    if (!supportModal) return;
    supportModal.classList.add('open');
    supportModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    const firstInput = supportModal.querySelector('input');
    if (firstInput) firstInput.focus();
  }

  function closeSupportModal() {
    if (!supportModal) return;
    supportModal.classList.remove('open');
    supportModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  openSupportBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openSupportModal();
    });
  });

  if (closeSupportBtn) {
    closeSupportBtn.addEventListener('click', closeSupportModal);
  }

  if (supportModal) {
    supportModal.addEventListener('click', (e) => {
      if (e.target === supportModal) closeSupportModal();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && supportModal && supportModal.classList.contains('open')) {
      closeSupportModal();
    }
  });

  if (supportForm && supportStatus) {
    const sSubmitBtn = supportForm.querySelector('button[type="submit"]');
    const defaultSBtnText = sSubmitBtn ? sSubmitBtn.textContent : 'Send Message';

    supportForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const sName = document.getElementById('supportName');
      const sEmail = document.getElementById('supportEmail');
      const sMessage = document.getElementById('supportMessage');

      const nameVal = sName.value.trim();
      const emailVal = sEmail.value.trim();
      const msgVal = sMessage.value.trim();
      const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal);

      sName.classList.toggle('input-error', !nameVal);
      sEmail.classList.toggle('input-error', !validEmail);
      sMessage.classList.toggle('input-error', !msgVal);

      if (!nameVal || !validEmail || !msgVal) {
        supportStatus.className = 'support-form-status error';
        supportStatus.textContent = 'Please fill in your name, a valid email, and your message.';
        return;
      }

      if (sSubmitBtn) {
        sSubmitBtn.disabled = true;
        sSubmitBtn.textContent = 'Sending...';
      }
      supportStatus.className = 'support-form-status';
      supportStatus.textContent = '';

      try {
        const response = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            access_key: WEB3FORMS_ACCESS_KEY,
            subject: `New Support Message from ${nameVal} — PROTECHY TECHNOLOGY`,
            from_name: 'PROTECHY TECHNOLOGY Support',
            replyto: emailVal.toLowerCase(),
            Name: nameVal,
            'Sender Email': emailVal.toLowerCase(),
            Message: msgVal,
          }),
        });

        const result = await response.json();
        if (!response.ok || !result.success) {
          throw new Error(result.message || 'Submission failed');
        }

        supportStatus.className = 'support-form-status success';
        supportStatus.textContent = 'Message sent! Our support team will reply to your email shortly.';
        supportForm.reset();

        setTimeout(() => {
          supportStatus.textContent = '';
          supportStatus.className = 'support-form-status';
          closeSupportModal();
        }, 1800);
      } catch (err) {
        console.error('Footer support form error:', err);
        supportStatus.className = 'support-form-status error';
        supportStatus.textContent = 'Unable to send right now. Please check your connection and try again.';
      } finally {
        if (sSubmitBtn) {
          sSubmitBtn.disabled = false;
          sSubmitBtn.textContent = defaultSBtnText;
        }
      }
    });

    supportForm.querySelectorAll('input, textarea').forEach((el) => {
      el.addEventListener('input', () => el.classList.remove('input-error'));
    });
  }