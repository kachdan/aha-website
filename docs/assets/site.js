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

  /* ---------- Contact menu on phones and tablets ----------
   * A <details> element opens and closes on its own. This adds Escape,
   * a tap outside to close, and closing after a choice. */

  const contact = $('.aha-contact-menu');
  if (contact) {
    const summary = $('summary', contact);
    contact.addEventListener('toggle', () => {
      // One menu at a time.
      if (contact.open && nav && nav.classList.contains('is-open')) {
        nav.classList.remove('is-open');
        if (menuButton) menuButton.setAttribute('aria-expanded', 'false');
      }
    });
    if (menuButton) menuButton.addEventListener('click', () => { contact.open = false; });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && contact.open) {
        contact.open = false;
        summary.focus();
      }
    });
    // A tap outside, the dimmed page included, only closes it.
    document.addEventListener(
      'click',
      (event) => {
        if (contact.open && !contact.contains(event.target)) {
          event.preventDefault();
          event.stopPropagation();
          contact.open = false;
        }
      },
      true,
    );
    contact.addEventListener('click', (event) => {
      if (event.target.closest('.aha-contact-menu__panel a')) contact.open = false;
    });
    window.matchMedia('(min-width: 1101px)').addEventListener('change', (event) => {
      if (event.matches) contact.open = false;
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
      // On a phone the answer is below the screen, so bring it up. Otherwise the tap looks like it did nothing.
      const band = $('#answer-band');
      if (band && $('#answer').getBoundingClientRect().top > window.innerHeight * 0.7) {
        const top = band.getBoundingClientRect().top + window.scrollY - (header ? header.offsetHeight : 0);
        window.scrollTo({ top, behavior: calm.matches ? 'auto' : 'smooth' });
      }
    });
  });

  /* ---------- This year in the footer, so nobody has to change it each January ---------- */

  $$('.aha-footer').forEach((footer) => {
    const line = $$('p, small, span', footer).find((el) => !el.children.length && el.textContent.trim().startsWith('\u00a9'));
    if (line) line.textContent = line.textContent.replace(/\d{4}/, String(new Date().getFullYear()));
  });

  /* ---------- What people tap, for Google Analytics ----------
   * phone_tap and generate_lead (a sent request) are the two leads, marked as key events in
   * Analytics. The Privacy Policy says we count taps, never form answers: change both together. */

  const countTap = (name, params) => {
    if (typeof window.gtag === 'function') window.gtag('event', name, { page_path: location.pathname, ...params });
  };
  const counted = [
    ['phone_tap', 'a[href^="tel:"]'],
    ['email_tap', 'a[href^="mailto:"]'],
    ['reviews_tap', 'a[href*="google.com/maps?cid"], a[href*="g.page/r/"]'],
    ['plan_tap', 'a[href*="maintenance-plan"]'],
    ['financing_tap', 'a[href*="financing"], a[href*="wisetack.com"]'],
  ];
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href]');
    const found = link && counted.find(([, selector]) => link.matches(selector));
    if (found) countTap(found[0]);
    const problem = event.target.closest('.aha-picker__option');
    if (problem) countTap('problem_pick', { problem: problem.dataset.answer });
  });

  /* ---------- Request service pop-up ----------
   * Any link with data-aha-request opens it. Four steps, then "request
   * sent". Answers are kept if it's closed and opened again. The preview
   * has no endpoint, so it sends nothing and says so. On the Contact page
   * the same steps sit right on the page, and those links scroll to them. */

  const root = $('.aha-request');
  const inline = !!root && root.tagName !== 'DIALOG';
  if (root && (inline || typeof root.showModal === 'function')) setUpRequest();

  function setUpRequest() {
    const dialog = root;
    const form = $('form', dialog);
    const steps = $$('.aha-request__step', dialog);
    const count = $('#rq-count', dialog);
    const bar = $('.aha-request__bar span', dialog);
    const back = $('[data-rq-back]', dialog);
    const footer = $('.aha-request__footer', dialog);
    const nextLabel = $('[data-rq-next]', dialog);
    const talk = $('[data-rq-talk]', dialog);
    // Sits right over the buttons, so it's seen on a phone too.
    const failed = document.createElement('p');
    failed.className = 'aha-request__failed';
    failed.setAttribute('role', 'alert');
    failed.hidden = true;
    footer.prepend(failed);
    const zips = JSON.parse(dialog.dataset.zips || '{}');
    const nearZips = JSON.parse(dialog.dataset.near || '{}');
    const defaults = JSON.parse(dialog.dataset.defaults || '{}');
    const nextLabels = { 1: 'Next: your system', 2: 'Next: your home', 3: 'Next: how to reach you', 4: 'Request service' };
    let current = 1;
    let opener = null;
    // Stays the same when someone tries again, so the script counts the request once.
    const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    let requestId = newId();
    let lastTry = '';
    let sending = false;
    // True when it finished sending after someone closed it, so they still get to see it went through.
    let sentUnseen = false;

    const field = (name) => form.elements[name];
    const value = (name) => {
      const el = field(name);
      return el ? (el.value || '').trim() : '';
    };
    const labelOf = (name) => {
      const checked = $(`input[name="${name}"]:checked`, form);
      return checked ? checked.closest('label').textContent.trim() : '';
    };
    const track = (event, params) => {
      if (typeof window.gtag === 'function') window.gtag('event', event, params);
    };

    // mode: 'open' when it was just opened, otherwise a step change.
    function show(step, mode) {
      current = step;
      failed.hidden = true;
      steps.forEach((el) => {
        el.hidden = el.dataset.step !== String(step);
      });
      const sent = step === 'sent';
      count.textContent = sent ? 'Request sent' : `Step ${step} of 4`;
      bar.parentElement.hidden = sent;
      bar.style.setProperty('--aha-progress', `${(step / 4) * 100}%`);
      footer.hidden = sent;
      back.hidden = sent || step === 1;
      if (!sent) nextLabel.textContent = nextLabels[step];
      // Only these words change. The number is left alone, because Google Ads may have swapped it for call tracking.
      talk.firstChild.data = sent ? 'Need us sooner? Call or text ' : 'Rather talk? Call or text ';
      // Step 1's yellow note already gives the number, so it isn't said twice.
      talk.parentElement.hidden = step === 1;
      const title = $(`#rq-title-${step}`, dialog);
      if (!inline) {
        dialog.setAttribute('aria-labelledby', title.id);
        dialog.scrollTop = 0;
      }
      // On the page, the scroll to the card already happened.
      title.focus({ preventScroll: inline && mode === 'open' });
      track('request_step', { step: String(step) });
    }

    /* Errors sit next to what's missing. */
    function mark(el, errorId, ok) {
      el.setAttribute('aria-invalid', String(!ok));
      const error = document.getElementById(errorId);
      if (error) error.hidden = ok;
      return ok;
    }
    const pickedOrMark = (name, errorId) => {
      const group = $(`input[name="${name}"]`, form).closest('fieldset');
      return mark(group, errorId, !!$(`input[name="${name}"]:checked`, form));
    };
    // Same rules as the Google script, so what passes here passes there.
    const isPhone = (text) => /^1?[2-9]\d{2}[2-9]\d{6}$/.test(text.replace(/\s*(?:extension|ext\.?|x|#)\s*\d+\s*$/i, '').replace(/\D/g, ''));
    const isEmail = (text) => text.length <= 120 && !text.includes('..') && /^[^\s@,;<>"()]+@[^\s@,;<>"()]+\.[^\s@,;<>"().]{2,}$/.test(text);
    const checks = {
      1: () => pickedOrMark('problem', 'rq-problem-error'),
      2: () => pickedOrMark('system', 'rq-system-error'),
      3: () => mark(field('zip'), 'rq-zip-error', /^\d{5}$/.test(value('zip'))),
      4: () => [
        mark(field('name'), 'rq-name-error', value('name') !== ''),
        mark(field('phone'), 'rq-phone-error', isPhone(value('phone'))),
        mark(field('email'), 'rq-email-error', value('email') === '' || isEmail(value('email'))),
      ],
    };
    function valid(step) {
      const result = [].concat(checks[step]());
      if (result.every(Boolean)) return true;
      const first = $('[aria-invalid="true"]', $(`[data-step="${step}"]`, dialog));
      const target = first && first.matches('fieldset') ? $('input', first) : first;
      // Focus must not scroll too, or the two scrolls fight and the message ends up below the screen.
      const error = $('.aha-field__error:not([hidden])', $(`[data-step="${step}"]`, dialog));
      if (target) target.focus({ preventScroll: !!error });
      if (error) error.scrollIntoView({ block: 'nearest' });
      return false;
    }

    /* Clear an error as soon as it's fixed. */
    form.addEventListener('change', (event) => {
      const group = event.target.closest('fieldset[aria-invalid="true"]');
      if (group && event.target.checked) mark(group, group.getAttribute('aria-describedby'), true);
      if (event.target.name === 'method') syncConsent();
    });
    form.addEventListener('input', (event) => {
      const el = event.target;
      if (el.getAttribute('aria-invalid') !== 'true') return;
      const fixed = { name: () => value('name') !== '', phone: () => isPhone(value('phone')), email: () => value('email') === '' || isEmail(value('email')) }[el.name];
      if (fixed && fixed()) mark(el, `rq-${el.name}-error`, true);
    });
    function syncConsent() {
      const method = $('input[name="method"]:checked', form);
      $('#rq-consent', dialog).hidden = !method || method.value !== 'text';
    }

    /*
     * Three answers for the ZIP (Dan, December 21): "Good news" in the area, "we'll confirm"
     * near the edge, and an amber heads-up farther out. Nobody is turned away.
     */
    const zipNote = $('#rq-zip-note', dialog);
    const zipText = $('[data-zip-text]', zipNote);
    const zipArea = (zip) => (zips[zip] ? 'in' : nearZips[zip] ? 'near' : 'out');
    const setZipNote = (text, kind) => {
      zipText.textContent = text;
      zipNote.classList.toggle('is-good', kind === 'in');
      zipNote.classList.toggle('is-warn', kind === 'out');
      field('zip').classList.toggle('is-warn', kind === 'out');
    };
    field('zip').addEventListener('input', (event) => {
      // Takes a pasted "GA 30041" or "30041-1234" too, so the box has no maxlength.
      const zip = event.target.value.replace(/\D/g, '').slice(0, 5);
      event.target.value = zip;
      if (zip.length < 5) {
        setZipNote('', null);
        return;
      }
      mark(event.target, 'rq-zip-error', true);
      const kind = zipArea(zip);
      setZipNote(
        {
          in: `Good news, ${zips[zip]} is in our area.`,
          near: 'Thanks. That\u2019s near the edge of our area, so we\u2019ll confirm when we reach out.',
          out: 'Heads up, that ZIP looks outside our service area. You can still send this, and we\u2019ll call or text to talk it through.',
        }[kind],
        kind,
      );
    });

    /*
     * The six holidays the office is closed (Dan, December 30, 2026): New Year's Day, Memorial Day,
     * July 4th, Labor Day, Thanksgiving and Christmas. One that lands on a weekend counts on the
     * Friday before or the Monday after. Worked out each year, so there's no list to keep up.
     */
    function isHoliday(year, month, date) {
      const day = new Date(Date.UTC(year, month - 1, date)).getUTCDay();
      const fixed = (shift) => {
        const d = new Date(Date.UTC(year, month - 1, date + shift));
        return ['1/1', '7/4', '12/25'].includes(`${d.getUTCMonth() + 1}/${d.getUTCDate()}`);
      };
      return (
        fixed(0) ||
        (day === 5 && fixed(1)) ||
        (day === 1 && fixed(-1)) ||
        (month === 5 && day === 1 && date > 24) ||
        (month === 9 && day === 1 && date < 8) ||
        (month === 11 && day === 4 && date > 21 && date < 29)
      );
    }

    function isOpenNow() {
      const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
      const day = parts.find((p) => p.type === 'weekday').value;
      const number = (type) => Number(parts.find((p) => p.type === type).value);
      const hour = number('hour');
      if (isHoliday(number('year'), number('month'), number('day'))) return false;
      if (day === 'Sun') return false;
      // Saturday is emergencies only, so a request sent then gets "as soon as we open".
      if (day === 'Sat') return false;
      return hour >= 8 && hour < 17;
    }

    async function send() {
      const data = {
        id: requestId,
        problem: labelOf('problem'),
        system: labelOf('system'),
        running: labelOf('running'),
        zip: value('zip'),
        town: zips[value('zip')] || nearZips[value('zip')] || '',
        area: { in: 'in our area', near: 'near the edge', out: 'outside our area' }[zipArea(value('zip'))],
        when: labelOf('when'),
        time: labelOf('time'),
        name: value('name'),
        phone: value('phone'),
        email: value('email'),
        method: labelOf('method') || 'Call me',
        notes: value('notes'),
        page: location.pathname,
        // Hidden from people. The script marks a request that fills it as possible spam.
        extra: value('extra'),
      };
      // Something was fixed since the last try, so it counts as new and the fix gets through.
      const answers = JSON.stringify({ ...data, id: '' });
      if (lastTry && lastTry !== answers) data.id = requestId = newId();
      lastTry = answers;
      const endpoint = dialog.dataset.endpoint;
      if (endpoint) {
        // Plain text keeps it a simple request a Google script can take.
        // It answers { ok: true } once the office has the request. Anything else asks people to call.
        // AbortController, not AbortSignal.timeout: iPhones on iOS 15 don't have that one.
        const giveUp = new AbortController();
        const timer = setTimeout(() => giveUp.abort(), 30000);
        try {
          const response = await fetch(endpoint, { method: 'POST', body: JSON.stringify(data), signal: giveUp.signal });
          const result = await response.json();
          if (!result.ok) throw new Error('The request was not taken');
        } finally {
          clearTimeout(timer);
        }
      }
      requestId = newId();
      lastTry = '';
      $('[data-rq-name]', dialog).textContent = data.name ? `, ${data.name}` : '';
      $('[data-rq-when]', dialog).textContent = isOpenNow() ? dialog.dataset.promise : 'as soon as we open';
      const recap = $('[data-rq-recap]', dialog);
      recap.replaceChildren(
        ...[
          [data.problem, data.system, data.running].filter(Boolean).join(', '),
          [`ZIP ${data.zip}`, data.when, data.time].filter(Boolean).join(', '),
          `${data.method} at ${data.phone}`,
        ].map((text) => Object.assign(document.createElement('li'), { textContent: text })),
      );
      $('[data-rq-preview]', dialog).hidden = !!endpoint;
      track('generate_lead', { form: 'request service' });
      sentUnseen = !inline && !dialog.open;
      show('sent');
    }

    // A double click on Next shouldn't also press Next on the step that just appeared.
    $('.aha-request__next', dialog).addEventListener('click', (event) => {
      if (event.detail > 1) event.preventDefault();
    });
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (sending || current === 'sent' || !valid(current)) return;
      if (current < 4) return show(current + 1);
      const button = $('.aha-request__next', dialog);
      sending = true;
      button.disabled = true;
      failed.hidden = true;
      back.disabled = true;
      nextLabel.textContent = 'Sending your request';
      try {
        await send();
      } catch {
        nextLabel.textContent = 'Try again';
        failed.innerHTML = `That didn\u2019t go through. Try again, or ${talk.innerHTML.replace('Rather talk? C', 'c')}`;
        failed.hidden = false;
      } finally {
        sending = false;
        button.disabled = false;
        back.disabled = false;
      }
    });
    back.addEventListener('click', () => current > 1 && show(current - 1));

    /* Opening: a fresh form after a sent request, and the page's own answer picked. */
    function open(trigger) {
      // From the Contact menu, focus goes back to its button, since the menu closes.
      const menu = trigger && trigger.closest('.aha-contact-menu');
      opener = menu ? $('summary', menu) : trigger;
      if (current === 'sent' && !sentUnseen) {
        form.reset();
        $('#rq-consent', dialog).hidden = true;
        setZipNote('', null);
        current = 1;
      }
      sentUnseen = false;
      // The browser can put old answers back after someone leaves the page and returns.
      syncConsent();
      if (value('zip')) field('zip').dispatchEvent(new Event('input'));
      const page = (location.pathname.split('/').pop() || 'index').replace('.html', '');
      const preset = Object.assign({}, defaults[page]);
      const picked = $('.aha-picker__option[aria-pressed="true"]');
      if (picked && trigger && trigger.closest('.aha-answer-band')) {
        // The latest tap on Home wins over an answer from an earlier try.
        const wanted = $(`input[name="problem"][value="${picked.dataset.answer}"]`, form);
        if (wanted && !wanted.checked) {
          wanted.checked = true;
          current = 1;
        }
      }
      for (const [name, id] of Object.entries(preset)) {
        const input = $(`input[name="${name}"][value="${id}"]`, form);
        if (input && !$(`input[name="${name}"]:checked`, form)) input.checked = true;
      }
      if (inline) {
        root.scrollIntoView({ block: 'start', behavior: calm.matches ? 'auto' : 'smooth' });
        show(current, 'open');
        return;
      }
      document.documentElement.classList.add('aha-request-open');
      dialog.showModal();
      show(current, 'open');
    }
    if (!inline) {
      dialog.addEventListener('close', () => {
        document.documentElement.classList.remove('aha-request-open');
        if (opener && opener.isConnected) opener.focus();
      });
      $('[data-rq-close]', dialog).addEventListener('click', () => dialog.close());
      // A click on the dimmed page around it closes it too.
      // The press has to start out there too, so selecting text and letting go outside doesn't.
      let pressedOutside = false;
      dialog.addEventListener('pointerdown', (event) => {
        pressedOutside = event.target === dialog;
      });
      dialog.addEventListener('click', (event) => {
        if (event.target === dialog && pressedOutside) dialog.close();
      });
    }
    document.addEventListener('click', (event) => {
      const trigger = event.target.closest('[data-aha-request]');
      if (!trigger) return;
      event.preventDefault();
      open(trigger);
    });
  }

  /* ---------- Microsoft Clarity ----------
   * Heatmaps and replays, on the live site only. It loads from here, not from
   * Squarespace's code injection, so the request form is always hidden before
   * recording starts. The Privacy Policy describes it: change both together.
   */

  const clarityId = '101qdw7wh32'; // The project ID from clarity.microsoft.com. Empty means off.
  const clarityHosts = ['www.alternativeheatingair.com', 'alternativeheatingair.com'];
  if (clarityId && clarityHosts.includes(location.hostname)) {
    $$('.aha-request').forEach((form) => form.setAttribute('data-clarity-mask', 'true'));
    window.clarity = window.clarity || function clarity(...args) { (window.clarity.q = window.clarity.q || []).push(args); };
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = `https://www.clarity.ms/tag/${clarityId}`;
    document.head.append(tag);
  }
})();
