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

  // Safe Scroll Reveal Animations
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

  // Programme Pill Selection + URL Pre-selection (?programme= or ?id=)
  const pills = document.querySelectorAll('.prog-pill');
  const selectedInput = document.getElementById('selectedProgramme');

  const URL_MAP = {
    'fin-kids': 'FIN KIDS',
    tekkids: 'TEKkids',
    'protech-upskill': 'Protech Upskill',
    'protech-build': 'Protech Build',
  };

  function selectProgramme(name) {
    pills.forEach((pill) => {
      const isMatch = pill.dataset.programme === name;
      pill.classList.toggle('active', isMatch);
      pill.setAttribute('aria-pressed', String(isMatch));
    });
    if (selectedInput) {
      selectedInput.value = name;
    }
  }

  pills.forEach((pill) => {
    pill.addEventListener('click', () => {
      selectProgramme(pill.dataset.programme);
    });
  });

  // Auto-select programme if passed in URL (e.g., apply.html?id=protech-build)
  const params = new URLSearchParams(window.location.search);
  const paramKey = (params.get('programme') || params.get('id') || '').toLowerCase();
  if (URL_MAP[paramKey]) {
    selectProgramme(URL_MAP[paramKey]);
  }

  // Prototype Form Validation & Confirmation Feedback
  const form = document.getElementById('applicationForm');
  const statusBox = document.getElementById('formStatus');

  if (form && statusBox) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const fullName = document.getElementById('fullName');
      const email = document.getElementById('email');
      const phone = document.getElementById('phone');
      const role = document.getElementById('applicantRole');
      const consent = document.getElementById('consent');

      const requiredFields = [fullName, email, phone, role];
      let hasError = false;

      requiredFields.forEach((field) => {
        const empty = !field.value.trim();
        const badEmail = field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim());
        const invalid = empty || badEmail;
        field.classList.toggle('input-error', invalid);
        if (invalid) hasError = true;
      });

      if (hasError) {
        statusBox.className = 'form-status error';
        statusBox.textContent = 'Please complete all required fields marked with *.';
        return;
      }

      if (!consent.checked) {
        statusBox.className = 'form-status error';
        statusBox.textContent = 'Please confirm that you agree to be contacted and have read the Privacy Policy.';
        return;
      }

      statusBox.className = 'form-status success';
      statusBox.textContent = `Thanks, ${fullName.value.trim()}! Your prototype application for ${selectedInput.value} has been recorded locally. (No personal information was sent or stored.)`;
      form.reset();
      selectProgramme(selectedInput.value || 'FIN KIDS');
    });

    // Clear error highlight as the user types
    form.querySelectorAll('input, select').forEach((el) => {
      el.addEventListener('input', () => el.classList.remove('input-error'));
      el.addEventListener('change', () => el.classList.remove('input-error'));
    });
  }
});