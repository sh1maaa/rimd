/**
 * Чистопро — interactions
 * - mobile nav
 * - sticky header state
 * - smooth in-page scroll with header offset
 * - preselect service from pricing/footer buttons
 * - simple form validation + mailto handoff
 * - back-to-top button
 */
(() => {
  'use strict';

  const header = document.getElementById('header');
  const nav = document.getElementById('nav');
  const navToggle = document.getElementById('navToggle');
  const navLinks = Array.from(document.querySelectorAll('.nav__link'));
  const planLinks = Array.from(document.querySelectorAll('[data-plan]'));
  const orderForm = document.getElementById('orderForm');
  const serviceSelect = document.getElementById('service');
  const phoneInput = document.getElementById('phone');
  const nameInput = document.getElementById('name');
  const feedback = document.getElementById('formFeedback');
  const toTop = document.getElementById('toTop');
  const yearEl = document.getElementById('year');

  // Year
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Header scroll state
  const onScroll = () => {
    if (!header) return;
    const scrolled = window.scrollY > 10;
    header.classList.toggle('is-scrolled', scrolled);
    if (toTop) toTop.classList.toggle('is-visible', window.scrollY > 600);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile nav
  const closeNav = () => {
    if (!nav || !navToggle) return;
    nav.classList.remove('is-open');
    navToggle.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Открыть меню');
    document.body.classList.remove('nav-open');
  };

  const openNav = () => {
    if (!nav || !navToggle) return;
    nav.classList.add('is-open');
    navToggle.classList.add('is-open');
    navToggle.setAttribute('aria-expanded', 'true');
    navToggle.setAttribute('aria-label', 'Закрыть меню');
    document.body.classList.add('nav-open');
  };

  if (navToggle) {
    navToggle.addEventListener('click', () => {
      const isOpen = nav && nav.classList.contains('is-open');
      if (isOpen) closeNav();
      else openNav();
    });
  }

  // Close nav on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeNav();
  });

  // Close nav when clicking outside
  document.addEventListener('click', (e) => {
    if (!nav || !navToggle) return;
    if (!nav.classList.contains('is-open')) return;
    const target = e.target;
    if (target instanceof Node && !nav.contains(target) && !navToggle.contains(target)) {
      closeNav();
    }
  });

  // Smooth scroll with header offset
  const getHeaderOffset = () => (header ? header.offsetHeight + 20 : 90);

  const smoothScrollTo = (target) => {
    const el = typeof target === 'string' ? document.querySelector(target) : target;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - getHeaderOffset();
    window.scrollTo({ top: Math.max(top, 0), behavior: 'smooth' });
  };

  // Handle in-page anchor links
  document.addEventListener('click', (e) => {
    const link = e.target instanceof Element ? e.target.closest('a[href^="#"]') : null;
    if (!link) return;
    const href = link.getAttribute('href');
    if (!href || href === '#') return;
    const target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();
    closeNav();
    smoothScrollTo(target);
    // update hash without jump
    history.pushState(null, '', href);
  });

  // Preselect plan when clicking pricing/footer service buttons
  planLinks.forEach((link) => {
    link.addEventListener('click', () => {
      const plan = link.getAttribute('data-plan');
      if (!plan || !serviceSelect) return;
      const options = Array.from(serviceSelect.options);
      const match = options.find((o) => o.value === plan || o.textContent.trim() === plan);
      if (match) {
        serviceSelect.value = match.value;
      } else {
        // fallback: add temp option
        const opt = document.createElement('option');
        opt.value = plan;
        opt.textContent = plan;
        serviceSelect.appendChild(opt);
        serviceSelect.value = plan;
      }
    });
  });

  // Phone formatting (RU-friendly, lightweight)
  const formatPhone = (value) => {
    const digits = value.replace(/\D/g, '');
    if (!digits) return '';
    let d = digits;
    // normalize leading 8/7
    if (d.startsWith('8')) d = '7' + d.slice(1);
    if (!d.startsWith('7')) d = '7' + d;
    d = d.slice(0, 11);

    let out = '+7';
    if (d.length > 1) out += ' (' + d.slice(1, 4);
    if (d.length >= 4) out += ') ' + d.slice(4, 7);
    if (d.length >= 7) out += '-' + d.slice(7, 9);
    if (d.length >= 9) out += '-' + d.slice(9, 11);
    return out;
  };

  if (phoneInput) {
    phoneInput.addEventListener('input', (e) => {
      const input = e.target;
      if (!(input instanceof HTMLInputElement)) return;
      const old = input.value;
      const formatted = formatPhone(old);
      input.value = formatted;
    });

    phoneInput.addEventListener('focus', () => {
      if (phoneInput.value.trim() === '') phoneInput.value = '+7 ';
    });

    phoneInput.addEventListener('blur', () => {
      if (phoneInput.value.trim() === '+7') phoneInput.value = '';
    });
  }

  // Validation helpers
  const getErrorEl = (id) => document.getElementById(id);
  const showError = (input, message) => {
    if (!input) return;
    input.classList.toggle('has-error', !!message);
    const err = getErrorEl('err-' + input.id);
    if (err) err.textContent = message || '';
  };

  const clearFeedback = () => {
    if (!feedback) return;
    feedback.className = 'form__feedback';
    feedback.textContent = '';
  };

  const validateName = () => {
    if (!nameInput) return true;
    const value = nameInput.value.trim();
    if (!value) { showError(nameInput, 'Пожалуйста, укажите ваше имя.'); return false; }
    if (value.length < 2) { showError(nameInput, 'Имя слишком короткое.'); return false; }
    showError(nameInput, '');
    return true;
  };

  const validatePhone = () => {
    if (!phoneInput) return true;
    const digits = phoneInput.value.replace(/\D/g, '');
    if (!digits) { showError(phoneInput, 'Пожалуйста, укажите номер телефона.'); return false; }
    const normalized = digits.startsWith('8') ? '7' + digits.slice(1) : (digits.startsWith('7') ? digits : '7' + digits);
    if (normalized.length < 11) { showError(phoneInput, 'Введите корректный номер телефона.'); return false; }
    showError(phoneInput, '');
    return true;
  };

  if (nameInput) nameInput.addEventListener('blur', validateName);
  if (phoneInput) phoneInput.addEventListener('blur', validatePhone);
  if (nameInput) nameInput.addEventListener('input', () => { if (nameInput.classList.contains('has-error')) validateName(); });
  if (phoneInput) phoneInput.addEventListener('input', () => { if (phoneInput.classList.contains('has-error')) validatePhone(); });

  // Form submit -> mailto
  if (orderForm) {
    orderForm.addEventListener('submit', (e) => {
      e.preventDefault();
      clearFeedback();

      const okName = validateName();
      const okPhone = validatePhone();
      if (!okName || !okPhone) {
        if (feedback) {
          feedback.className = 'form__feedback is-error';
          feedback.textContent = 'Проверьте, пожалуйста, имя и телефон.';
        }
        return;
      }

      const name = nameInput ? nameInput.value.trim() : '';
      const phone = phoneInput ? phoneInput.value.trim() : '';
      const service = serviceSelect ? serviceSelect.value : '';
      const messageEl = document.getElementById('message');
      const message = messageEl && 'value' in messageEl ? messageEl.value.trim() : '';

      const subject = 'Заявка на уборку — Чистопро';
      const bodyLines = [
        'Здравствуйте! Хочу оставить заявку на уборку.',
        '',
        'Имя: ' + name,
        'Телефон: ' + phone,
        'Тип уборки: ' + service,
        'Комментарий: ' + (message || '—'),
        '',
        'Отправлено с сайта Чистопро.'
      ];
      const body = bodyLines.join('\n');
      const mailto = 'mailto:info@chistopro.ru?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);

      if (feedback) {
        feedback.className = 'form__feedback is-success';
        feedback.textContent = 'Готово! Сейчас откроется письмо с вашей заявкой. Если почтовая программа не открылась, позвоните нам по телефону +7 (999) 123-45-67.';
      }

      // Open mail client
      window.location.href = mailto;

      // Light reset (keep service selection)
      orderForm.reset();
      if (serviceSelect) serviceSelect.value = service;
      showError(nameInput, '');
      showError(phoneInput, '');
    });
  }

  // Back to top
  if (toTop) {
    toTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
})();
