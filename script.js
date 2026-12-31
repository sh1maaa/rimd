/* ============================================================
   Барбершоп «Рим» — интерактив
   ============================================================ */

(function () {
  'use strict';

  // ====== НАСТРОЙКА TELEGRAM ======
  // Бот для приёма заявок: https://t.me/aayrr_bot
  // 1) Вставьте токен бота от @BotFather (для бота @aayrr_bot).
  // 2) Укажите chat_id получателя (ваш личный/групповой ID).
  // 3) Без этих значений форма покажет понятное сообщение и предложит позвонить.
  const TELEGRAM_BOT_USERNAME = 'aayrr_bot';
  const TELEGRAM_BOT_TOKEN = '7836048693:AAHtC-W0fPi9GrcXHkLZxMLd00x4irKCzwM';
  const TELEGRAM_CHAT_ID = '995844906';
  const TELEGRAM_API = 'https://api.telegram.org/bot' + TELEGRAM_BOT_TOKEN + '/sendMessage';

  /* ---------- Header scroll state & mobile CTA ---------- */
  var header = document.getElementById('header');
  var mobileCta = document.getElementById('mobileCta');

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle('is-scrolled', y > 40);
    if (mobileCta) mobileCta.classList.toggle('is-visible', y > 620);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile navigation ---------- */
  var navToggle = document.getElementById('navToggle');
  var nav = document.getElementById('nav');
  var navLinks = document.querySelectorAll('.nav__link');

  function setNavOpen(open) {
    if (!navToggle || !nav) return;
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    nav.classList.toggle('is-open', open);
    document.body.classList.toggle('nav-open', open);
  }

  if (navToggle && nav) {
    navToggle.addEventListener('click', function () {
      setNavOpen(navToggle.getAttribute('aria-expanded') !== 'true');
    });
    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () { setNavOpen(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setNavOpen(false);
    });
  }

  /* ---------- Active section link ---------- */
  var sections = Array.prototype.slice.call(document.querySelectorAll('main section[id]'));
  if ('IntersectionObserver' in window && navLinks.length) {
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (link) {
          link.classList.toggle('is-active', link.getAttribute('href') === '#' + entry.target.id);
        });
      });
    }, { rootMargin: '-35% 0px -55% 0px' });
    sections.forEach(function (s) { navObserver.observe(s); });
  }

  /* ---------- Reveal on scroll ---------- */
  var revealEls = document.querySelectorAll(
    '.section-title, .section-lead, .section-head, .service-card, .review-card, .about__content, .about__media, .booking__intro, .booking__form-wrap, .contact-block, .contact__map, .gallery__item, .motto__inner'
  );
  revealEls.forEach(function (el) { el.classList.add('reveal'); });

  if ('IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- Phone input mask ---------- */
  var phoneInput = document.getElementById('phone');
  function formatPhone(value) {
    var digits = value.replace(/\D/g, '');
    if (digits.indexOf('8') === 0) digits = '7' + digits.slice(1);
    if (digits.indexOf('7') !== 0) digits = '7' + digits;
    digits = digits.slice(0, 11);
    var out = '+7';
    if (digits.length > 1) out += ' (' + digits.slice(1, 4);
    if (digits.length >= 4) out += ')';
    if (digits.length > 4) out += ' ' + digits.slice(4, 7);
    if (digits.length > 7) out += '-' + digits.slice(7, 9);
    if (digits.length > 9) out += '-' + digits.slice(9, 11);
    return out;
  }
  if (phoneInput) {
    phoneInput.addEventListener('input', function () {
      phoneInput.value = formatPhone(phoneInput.value);
      phoneInput.classList.remove('is-invalid');
      var err = document.getElementById('err-phone');
      if (err) err.textContent = '';
    });
    phoneInput.addEventListener('focus', function () {
      if (!phoneInput.value) phoneInput.value = '+7 (';
    });
    phoneInput.addEventListener('blur', function () {
      if (phoneInput.value === '+7 (' || phoneInput.value === '+7') phoneInput.value = '';
    });
  }

  /* ---------- Booking form -> Telegram ---------- */
  var form = document.getElementById('bookingForm');
  var success = document.getElementById('formSuccess');
  var feedback = document.getElementById('formFeedback');
  var submitBtn = document.getElementById('submitBtn');
  var newBookingBtn = document.getElementById('newBookingBtn');

  function setError(fieldId, message) {
    var input = document.getElementById(fieldId);
    var err = document.getElementById('err-' + fieldId);
    if (input) input.classList.toggle('is-invalid', Boolean(message));
    if (err) err.textContent = message || '';
  }

  function showFeedback(message, type) {
    if (!feedback) return;
    feedback.textContent = message || '';
    feedback.className = 'form__feedback' + (type ? ' is-' + type : '');
  }

  function setLoading(loading) {
    if (!submitBtn) return;
    submitBtn.disabled = loading;
    submitBtn.classList.toggle('is-loading', loading);
    submitBtn.setAttribute('aria-busy', String(loading));
    var label = submitBtn.querySelector('.btn__label');
    if (label) label.textContent = loading ? 'Отправляем...' : 'Отправить заявку';
  }

  function validate() {
    var nameInput = document.getElementById('name');
    var name = nameInput ? nameInput.value.trim() : '';
    var phoneDigits = phoneInput ? phoneInput.value.replace(/\D/g, '') : '';
    var valid = true;

    if (name.length < 2) {
      setError('name', 'Укажите имя (минимум 2 символа)');
      valid = false;
    } else if (name.length > 60) {
      setError('name', 'Имя слишком длинное');
      valid = false;
    } else {
      setError('name', '');
    }

    if (phoneDigits.length < 11) {
      setError('phone', 'Введите корректный номер телефона');
      valid = false;
    } else {
      setError('phone', '');
    }

    return valid;
  }

  function buildMessage() {
    var name = (document.getElementById('name').value || '').trim();
    var phone = (document.getElementById('phone').value || '').trim();
    var service = document.getElementById('service') ? document.getElementById('service').value : '';
    var time = document.getElementById('time') ? document.getElementById('time').value.trim() : '';
    var comment = document.getElementById('comment') ? document.getElementById('comment').value.trim() : '';

    return [
      '✂️ Новая заявка с сайта «Рим»',
      '',
      'Имя: ' + name,
      'Телефон: ' + phone,
      'Услуга: ' + service,
      'Желаемое время: ' + (time || 'уточнить'),
      'Комментарий: ' + (comment || '—'),
      '',
      'Страница: ' + window.location.href
    ].join('\n');
  }

  async function sendToTelegram(text) {
    if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
      throw new Error('CONFIG_MISSING');
    }

    var response = await fetch(TELEGRAM_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: TELEGRAM_CHAT_ID,
        text: text
      })
    });

    var data = null;
    try { data = await response.json(); } catch (e) { /* ignore */ }

    if (!response.ok || !data || data.ok !== true) {
      var reason = (data && data.description) ? data.description : ('HTTP ' + response.status);
      throw new Error(reason);
    }
    return data;
  }

  if (form) {
    var nameInput = document.getElementById('name');
    if (nameInput) {
      nameInput.addEventListener('input', function () {
        nameInput.classList.remove('is-invalid');
        setError('name', '');
        showFeedback('', '');
      });
    }
    if (phoneInput) {
      phoneInput.addEventListener('input', function () { showFeedback('', ''); });
    }

    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      showFeedback('', '');

      if (!validate()) {
        var firstInvalid = form.querySelector('.is-invalid');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      setLoading(true);
      try {
        await sendToTelegram(buildMessage());
        form.reset();
        if (phoneInput) phoneInput.value = '';
        form.hidden = true;
        if (success) success.hidden = false;
        showFeedback('', '');
      } catch (err) {
        if (err && err.message === 'CONFIG_MISSING') {
          showFeedback('Форма подключена к боту @' + TELEGRAM_BOT_USERNAME + ', но нужно указать TOKEN и CHAT_ID в script.js. Пока можно записаться по телефону.', 'error');
        } else {
          showFeedback('Не удалось отправить заявку. Попробуйте ещё раз или позвоните нам по телефону.', 'error');
        }
        console.error('Booking form error:', err);
      } finally {
        setLoading(false);
      }
    });
  }

  if (newBookingBtn && form && success) {
    newBookingBtn.addEventListener('click', function () {
      form.reset();
      if (phoneInput) phoneInput.value = '';
      showFeedback('', '');
      setError('name', '');
      setError('phone', '');
      success.hidden = true;
      form.hidden = false;
      var nameEl = document.getElementById('name');
      if (nameEl) nameEl.focus();
    });
  }

  /* ---------- Current year ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
