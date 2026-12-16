document.addEventListener('DOMContentLoaded', () => {
  // Programme Data Store (Protech Build, Protech Upskill, TEKkids, FIN KIDS)
  const PROGRAMMES = {
    'protech-build': {
      category: 'Professional Development',
      title: 'Protech Build',
      description:
        'Supporting learners in developing professional skills, building confidence and preparing for career opportunities.',
      audience: 'Aspiring professionals and career-focused learners.',
      image: 'images/image 4.png',
      alt: 'Protech Build learners collaborating on laptops',
      mediaStyle: 'is-photo',
    },
    'protech-upskill': {
      category: 'Technology Skills',
      title: 'Protech Upskill',
      description:
        'Equipping students with relevant technology skills and practical experience to prepare them for future opportunities.',
      audience: 'Students and young learners.',
      image: 'images/image.png',
      alt: 'Protech Upskill student',
      mediaStyle: 'is-cutout',
    },
    tekkids: {
      category: 'Technology Education',
      title: 'TEKkids',
      description:
        'Introducing children to technology through engaging, practical and age-appropriate learning experiences.',
      audience: 'Children.',
      image: 'images/image 6.png',
      alt: 'TEKkids student',
      mediaStyle: 'is-cutout',
    },
    'fin-kids': {
      category: 'Financial Education',
      title: 'FIN KIDS',
      description:
        'Helping children develop financial literacy and understand money management from an early age.',
      audience: 'Children.',
      image: 'images/image 6.png',
      alt: 'FIN KIDS student',
      mediaStyle: 'is-cutout',
    },
  };

  function setText(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  }

  // Populate page based on ?id= query parameter (defaults to protech-build)
  function loadProgramme() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    const data = PROGRAMMES[id] || PROGRAMMES['protech-build'];

    document.title = `${data.title} — PROTECHY TECHNOLOGY`;
    setText('progCategory', data.category);
    setText('progTitle', data.title);
    setText('progHeroDesc', data.description);
    setText('progOverviewDesc', data.description);
    setText('progAudience', data.audience);

    const imgEl = document.getElementById('progHeroImg');
    const cardEl = document.getElementById('heroMediaCard');

    if (imgEl) {
      imgEl.src = data.image;
      imgEl.alt = data.alt;
    }

    if (cardEl) {
      cardEl.classList.remove('is-photo', 'is-cutout');
      cardEl.classList.add(data.mediaStyle);
    }
  }

  loadProgramme();

  // ==================== NAVBAR & JS-CONTROLLED DROPDOWN ====================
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

  // Close dropdowns / mobile drawer when clicking outside or pressing Escape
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

  // Scroll Reveal Animations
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