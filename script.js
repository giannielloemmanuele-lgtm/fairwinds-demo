/* =========================================================
   Fairwinds B&B: concept scripts (vanilla JS, no libraries)
   1. JS flag       4. Fade-in on scroll
   2. Mobile menu   5. Image fallback
   3. Header shadow 6. Booking form (demo only, sends nothing)
   ========================================================= */
(function () {
  'use strict';

  // 1. Tell CSS that JS is running, so .reveal elements start hidden.
  //    Without JS everything stays visible.
  document.documentElement.classList.add('js');

  /* ---------- 2. Mobile navigation ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');

  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
  }

  toggle.addEventListener('click', function () {
    setMenu(toggle.getAttribute('aria-expanded') !== 'true');
  });

  // Close after choosing a link
  nav.addEventListener('click', function (e) {
    if (e.target.closest('a')) setMenu(false);
  });

  // Close with Escape and return focus to the button
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) {
      setMenu(false);
      toggle.focus();
    }
  });

  /* ---------- 3. Header shadow once the page scrolls ---------- */
  var header = document.querySelector('.site-header');
  function onScroll() {
    header.classList.toggle('is-scrolled', window.scrollY > 8);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 4. Subtle fade-in on scroll ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target); // animate once only
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
    revealEls.forEach(function (el) { observer.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- 5. Image fallback ----------
     If a placeholder photo fails to load, hide it and let the
     gradient behind it (.media background) show instead. */
  document.querySelectorAll('.media img').forEach(function (img) {
    function fail() { img.parentElement.classList.add('img-failed'); }
    if (img.complete && img.naturalWidth === 0) fail();
    else img.addEventListener('error', fail);
  });
  var heroImg = document.querySelector('.hero-img');
  heroImg.addEventListener('error', function () { heroImg.style.display = 'none'; });

  /* ---------- 6. Booking request form ---------- */
  var form = document.getElementById('booking-form');
  var errorBox = document.getElementById('form-error');
  var confirmation = document.getElementById('confirmation');
  var checkin = document.getElementById('checkin');
  var checkout = document.getElementById('checkout');
  var roomSelect = document.getElementById('room');

  // Dates: no past check-in; check-out at least one night later
  function isoDate(d) {
    var off = d.getTimezoneOffset() * 60000;
    return new Date(d - off).toISOString().slice(0, 10);
  }
  var today = new Date();
  checkin.min = isoDate(today);
  checkout.min = isoDate(new Date(today.getTime() + 86400000));

  checkin.addEventListener('change', function () {
    if (!checkin.value) return;
    var next = new Date(checkin.value + 'T12:00:00');
    next.setDate(next.getDate() + 1);
    checkout.min = isoDate(next);
    if (checkout.value && checkout.value <= checkin.value) checkout.value = '';
  });

  // "Request this room" buttons pre-select the room in the form
  document.querySelectorAll('[data-room]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      roomSelect.value = btn.getAttribute('data-room');
    });
  });

  // Validate on submit. Nothing is sent: we only show a confirmation.
  form.addEventListener('submit', function (e) {
    e.preventDefault();

    var firstInvalid = null;
    form.querySelectorAll('input, select, textarea').forEach(function (field) {
      var valid = field.checkValidity();
      field.setAttribute('aria-invalid', valid ? 'false' : 'true');
      if (!valid && !firstInvalid) firstInvalid = field;
    });

    var datesOk = !checkin.value || !checkout.value || checkout.value > checkin.value;
    if (!datesOk) {
      checkout.setAttribute('aria-invalid', 'true');
      firstInvalid = firstInvalid || checkout;
    }

    if (firstInvalid) {
      errorBox.textContent = datesOk
        ? 'Please fill in the highlighted fields.'
        : 'Check-out must be after check-in.';
      errorBox.hidden = false;
      firstInvalid.focus();
      return;
    }

    // Success: hide the form, show the message, move focus to it
    errorBox.hidden = true;
    form.hidden = true;
    confirmation.hidden = false;
    confirmation.focus();
  });

  // Clear a field's error state as soon as it's corrected
  form.addEventListener('input', function (e) {
    if (e.target.getAttribute('aria-invalid') === 'true' && e.target.checkValidity()) {
      e.target.setAttribute('aria-invalid', 'false');
    }
  });

  // Let the reviewer try the form again
  document.getElementById('new-request').addEventListener('click', function () {
    form.reset();
    form.querySelectorAll('[aria-invalid]').forEach(function (f) { f.removeAttribute('aria-invalid'); });
    confirmation.hidden = true;
    form.hidden = false;
    checkin.focus();
  });
})();
