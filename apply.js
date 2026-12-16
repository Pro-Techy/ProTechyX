document.addEventListener('DOMContentLoaded', () => {
  // ==================== SUPABASE & COMPANY GMAIL CONFIGURATION ====================

  const SUPABASE_URL = 'https://zpsqpnddovfqtbxmraqu.supabase.co';
  const SUPABASE_ANON_KEY = 'sb_publishable_xc0ZFkYbaQ_THvUVvc0sjQ_EcFNiTd2';
  const WEB3FORMS_ACCESS_KEY = '8eb9b543-1477-42f7-80c4-ccffb57bdce7';

  const supabaseClient =
    window.supabase && SUPABASE_URL.startsWith('https://')
      ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
      : null;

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

  if (navbar) {
    window.addEventListener('scroll', () => {
      navbar.classList.toggle('scrolled', window.scrollY > 15);
    });
  }

  // ==================== SAFE SCROLL REVEAL ANIMATIONS ====================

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

  // ==================== PROGRAMME PILL SELECTION ====================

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

  const params = new URLSearchParams(window.location.search);
  const paramKey = (params.get('programme') || params.get('id') || '').toLowerCase();
  if (URL_MAP[paramKey]) {
    selectProgramme(URL_MAP[paramKey]);
  }

  // ==================== HELP: SEND EMAIL TO COMPANY GMAIL ====================

  async function sendCompanyGmailAlert(payload) {
    if (!WEB3FORMS_ACCESS_KEY || WEB3FORMS_ACCESS_KEY.startsWith('PASTE_')) {
      return { ok: false, skipped: true };
    }

    const response = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        access_key: WEB3FORMS_ACCESS_KEY,
        subject: `New ${payload.programme} Application — ${payload.full_name}`,
        from_name: 'PROTECHY TECHNOLOGY Admissions',
        replyto: payload.email,
        Programme: payload.programme,
        'Full Name': payload.full_name,
        'Applicant Email': payload.email,
        'Phone Number': payload.phone,
        'Applicant Role': payload.applicant_role,
        Consent: payload.consent_given ? 'Agreed' : 'No',
      }),
    });

    const result = await response.json();
    return { ok: response.ok && result.success, result };
  }

  // ==================== LIVE SUPABASE + GMAIL FORM SUBMISSION ====================

  const form = document.getElementById('applicationForm');
  const statusBox = document.getElementById('formStatus');

  if (form && statusBox) {
    const submitBtn = form.querySelector('button[type="submit"]');
    const defaultBtnText = submitBtn ? submitBtn.textContent : 'Submit application';

    form.addEventListener('submit', async (e) => {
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
        const badEmail =
          field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim());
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
        statusBox.textContent =
          'Please confirm that you agree to be contacted and have read the Privacy Policy.';
        return;
      }

      const chosenProgramme = (selectedInput && selectedInput.value) || 'FIN KIDS';
      const applicantName = fullName.value.trim();

      const payload = {
        programme: chosenProgramme,
        full_name: applicantName,
        email: email.value.trim().toLowerCase(),
        phone: phone.value.trim(),
        applicant_role: role.value.trim(),
        consent_given: consent.checked,
      };

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Submitting...';
      }
      statusBox.className = 'form-status';
      statusBox.textContent = '';

      try {
        // 1. Save record to Supabase PostgreSQL
        let savedToDb = false;
        if (supabaseClient && !SUPABASE_ANON_KEY.startsWith('PASTE_')) {
          const { error } = await supabaseClient.from('applications').insert([payload]);
          if (error) throw error;
          savedToDb = true;
        }

        // 2. Forward formatted application alert to the company's Gmail

        const emailResult = await sendCompanyGmailAlert(payload);

        if (!savedToDb && !emailResult.ok) {
          throw new Error('Neither Supabase nor Web3Forms is configured yet.');
        }

        statusBox.className = 'form-status success';
        statusBox.textContent = `Thank you, ${applicantName}! Your application for ${chosenProgramme} has been received. Our team will reach out via email shortly.`;

        form.reset();
        selectProgramme(chosenProgramme);
      } catch (err) {
        console.error('Application submission error:', err);
        statusBox.className = 'form-status error';
        statusBox.textContent =
          'Unable to submit your application right now. Please check your connection and try again.';
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = defaultBtnText;
        }
      }
    });

    // Clear error highlight as the user types

    form.querySelectorAll('input, select').forEach((el) => {
      el.addEventListener('input', () => el.classList.remove('input-error'));
      el.addEventListener('change', () => el.classList.remove('input-error'));
    });
  }

  // ==================== SIDEBAR "QUESTIONS?" INLINE FORM ====================
  const questionForm = document.getElementById('sidebarQuestionForm');
  const questionStatus = document.getElementById('questionStatus');

  if (questionForm && questionStatus) {
    const qSubmitBtn = questionForm.querySelector('button[type="submit"]');
    const defaultQBtnText = qSubmitBtn ? qSubmitBtn.textContent : 'Send Question';

    questionForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const qEmail = document.getElementById('questionEmail');
      const qMessage = document.getElementById('questionMessage');

      const emailVal = qEmail.value.trim();
      const msgVal = qMessage.value.trim();
      const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal);

      qEmail.classList.toggle('input-error', !validEmail);
      qMessage.classList.toggle('input-error', !msgVal);

      if (!validEmail || !msgVal) {
        questionStatus.className = 'question-status error';
        questionStatus.textContent = 'Please enter a valid email and your question.';
        return;
      }

      if (!WEB3FORMS_ACCESS_KEY || WEB3FORMS_ACCESS_KEY.startsWith('PASTE_')) {
        questionStatus.className = 'question-status error';
        questionStatus.textContent = 'Email service is not configured yet.';
        return;
      }

      if (qSubmitBtn) {
        qSubmitBtn.disabled = true;
        qSubmitBtn.textContent = 'Sending...';
      }
      questionStatus.className = 'question-status';
      questionStatus.textContent = '';

      try {
        const response = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            access_key: WEB3FORMS_ACCESS_KEY,
            subject: 'New Programme Enquiry — PROTECHY TECHNOLOGY',
            from_name: 'PROTECHY TECHNOLOGY Enquiries',
            replyto: emailVal.toLowerCase(),
            'Sender Email': emailVal.toLowerCase(),
            Question: msgVal,
          }),
        });

        const result = await response.json();
        if (!response.ok || !result.success) {
          throw new Error(result.message || 'Failed to send question');
        }

        questionStatus.className = 'question-status success';
        questionStatus.textContent = 'Question sent! We will reply to your email shortly.';
        questionForm.reset();
      } catch (err) {
        console.error('Sidebar question error:', err);
        questionStatus.className = 'question-status error';
        questionStatus.textContent = 'Could not send right now. Please try again.';
      } finally {
        if (qSubmitBtn) {
          qSubmitBtn.disabled = false;
          qSubmitBtn.textContent = defaultQBtnText;
        }
      }
    });

    questionForm.querySelectorAll('input, textarea').forEach((el) => {
      el.addEventListener('input', () => el.classList.remove('input-error'));
    });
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