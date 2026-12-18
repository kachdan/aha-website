/*
 * Alternative Heating & Air: page behavior.
 * Every page works without this file. It adds the phone menu, the
 * services menu, the sticky tabs, the symptom picker and the glow.
 */
(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  // Matches the 1100px header breakpoint in aha.css.
  const wide = window.matchMedia('(hover: hover) and (min-width: 1101px)');
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Header height, for the sticky tabs ---------- */

  const header = $('.aha-header');
  const menuButton = $('.aha-header__menu');
  const nav = $('#site-nav');
  if (header) {
    const setHeaderHeight = () => {
      if (nav && nav.classList.contains('is-open')) return;
      const height = `${header.getBoundingClientRect().height}px`;
      document.documentElement.style.setProperty('--aha-header-h', height);
      document.documentElement.style.setProperty('--aha-header-closed-h', height);
    };
    setHeaderHeight();
    window.addEventListener('resize', setHeaderHeight);
  }

  /* ---------- Phone menu ---------- */

  if (menuButton && nav) {
    const setMenu = (open) => {
      nav.classList.toggle('is-open', open);
      menuButton.setAttribute('aria-expanded', String(open));
    };
    menuButton.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && nav.classList.contains('is-open') && !$('.aha-nav__services.is-open')) {
        setMenu(false);
        menuButton.focus();
      }
    });
    // A tap outside closes the menu, and only closes it: the tap doesn't
    // also press whatever was underneath.
    document.addEventListener(
      'click',
      (event) => {
        if (nav.classList.contains('is-open') && !header.contains(event.target)) {
          event.preventDefault();
          event.stopPropagation();
          setMenu(false);
        }
      },
      true,
    );
    // Widening the window to the full menu closes the phone menu.
    window.matchMedia('(min-width: 1101px)').addEventListener('change', (event) => {
      if (event.matches) setMenu(false);
    });
  }

  /* ---------- Services menu ----------
   * The arrow button opens it. On a computer it also opens on hover,
   * with a short delay so it doesn't flicker. Escape and a click
   * outside close it. */

  const services = $('.aha-nav__services');
  const toggle = services && $('.aha-nav__toggle', services);
  if (services && toggle) setUpServicesMenu();

  function setUpServicesMenu() {
    let timer;
    let hoverOpenedAt = 0;

    const setOpen = (open) => {
      services.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
    };
    const isOpen = () => services.classList.contains('is-open');

    toggle.addEventListener('click', (event) => {
      event.stopPropagation();
      clearTimeout(timer);
      // Hovering opened it a moment ago: this click means "open", not "close".
      if (isOpen() && Date.now() - hoverOpenedAt < 600) return;
      setOpen(!isOpen());
    });
    services.addEventListener('pointerenter', () => {
      if (!wide.matches) return;
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (!isOpen()) hoverOpenedAt = Date.now();
        setOpen(true);
      }, 120);
    });
    services.addEventListener('pointerleave', () => {
      if (!wide.matches) return;
      clearTimeout(timer);
      timer = setTimeout(() => setOpen(false), 220);
    });
    services.addEventListener('focusout', (event) => {
      if (wide.matches && !services.contains(event.relatedTarget)) setOpen(false);
    });
    document.addEventListener('click', (event) => {
      if (!services.contains(event.target)) setOpen(false);
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && isOpen()) {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  /* ---------- Glow under the pointer ---------- */

  for (const el of $$('.aha-glow')) {
    const follow = (event) => {
      const box = el.getBoundingClientRect();
      el.style.setProperty('--aha-mx', `${event.clientX - box.left}px`);
      el.style.setProperty('--aha-my', `${event.clientY - box.top}px`);
    };
    el.addEventListener('pointerenter', follow);
    el.addEventListener('pointermove', follow);
  }

  /* ---------- Sticky tabs on Services ----------
   * The current tab follows the section on screen. */

  const tabs = $('.aha-tabs');
  if (tabs) {
    const links = $$('a', tabs);
    const sections = links.map((a) => document.getElementById(a.hash.slice(1)));
    const list = $('.aha-tabs__list', tabs);

    const update = () => {
      const headerHeight = header ? header.offsetHeight : 0;
      const line = headerHeight + tabs.offsetHeight + 60;
      let current = 0;
      sections.forEach((section, i) => {
        if (section && section.getBoundingClientRect().top <= line) current = i;
      });
      if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) current = sections.length - 1;
      links.forEach((a, i) => {
        if (i === current) {
          if (!a.hasAttribute('aria-current')) {
            a.setAttribute('aria-current', 'true');
            list.scrollTo({ left: a.offsetLeft - 24, behavior: calm.matches ? 'auto' : 'smooth' });
          }
        } else {
          a.removeAttribute('aria-current');
        }
      });
      tabs.classList.toggle('is-stuck', tabs.getBoundingClientRect().top <= headerHeight + 1);
    };
    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  /* ---------- Symptom picker on Home ---------- */

  const options = $$('.aha-picker__option');
  options.forEach((option) => {
    option.addEventListener('click', () => {
      options.forEach((o) => o.setAttribute('aria-pressed', String(o === option)));
      $$('.aha-answer__body').forEach((body) => {
        body.hidden = body.id !== `answer-${option.dataset.answer}`;
      });
    });
  });

  /* ---------- Contact form ----------
   * Checks the two required fields and says what's missing, next to
   * the field. The preview doesn't send anything. */

  const form = $('#request');
  if (form) {
    const required = $$('[required]', form);
    const valid = (field) =>
      field.type === 'tel' ? /^1?\d{10}$/.test(field.value.replace(/\D/g, '')) : field.value.trim() !== '';
    const check = (field) => {
      const error = document.getElementById(`${field.id}-error`);
      const ok = valid(field);
      field.setAttribute('aria-invalid', String(!ok));
      if (error) error.hidden = ok;
      return ok;
    };
    required.forEach((field) => field.addEventListener('blur', () => field.value && check(field)));
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const bad = required.filter((field) => !check(field));
      const status = $('#request-status');
      if (bad.length) {
        bad[0].focus();
        status.textContent = 'Please check the fields marked required.';
        return;
      }
      status.textContent = form.dataset.previewNote;
    });
  }
})();
