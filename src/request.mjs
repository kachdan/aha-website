/**
 * The "Request service" pop-up (Figma exploration R1).
 *
 * Any link with data-aha-request opens the pop-up. Without the script,
 * those links still go to the contact form, so nothing is lost.
 *
 * Four short steps: easy taps first, contact details last. Then a
 * "request sent" screen that says what happens next.
 */
import { business, preview, request } from './site.mjs';
import { escape, icon, join } from './html.mjs';

const tile = (name, { id, icon: iconName, label }, required) =>
  `<label class="aha-choice-tile"><input type="radio" name="${name}" value="${id}"${required ? ' required' : ''}>${icon(iconName, 'aha-choice-tile__icon')}<span>${label}</span>${icon('circle-check', 'aha-choice-tile__check')}</label>`;

const radios = (name, items) =>
  `<div class="aha-request__radios">${items
    .map((label, i) => `<label><input type="radio" name="${name}" value="${escape(label.replace(/&rsquo;/g, '\u2019'))}" id="rq-${name}-${i}"><span>${label}</span></label>`)
    .join('')}</div>`;

const error = (id, text) => `<p class="aha-field__error" id="${id}" hidden>${text}</p>`;

const step = (n, content) =>
  `<div class="aha-request__step" data-step="${n}"${n === 1 ? '' : ' hidden'}>${content}</div>`;

const title = (h, n, text, sub) =>
  join(`<${h} class="aha-request__title" id="rq-title-${n}" tabindex="-1">${text}</${h}>`, sub && `<p class="aha-request__sub">${sub}</p>`);

function stepOne(h) {
  return step(
    1,
    join(
      `<fieldset class="aha-request__group" aria-describedby="rq-problem-error"><legend>${title(h, 1, 'What&rsquo;s going on?', 'Pick the closest one. You can add details later.')}</legend>`,
      `<div class="aha-request__tiles">${request.problems.map((p) => tile('problem', p, true)).join('')}</div>`,
      error('rq-problem-error', 'Pick the closest one, or Something else.'),
      '</fieldset>',
      `<div class="aha-request__urgent">${icon('circle-alert')}<p><b>No heat or no cooling right now?</b> Calling is fastest. Call or text <a href="${business.phone.href}">${business.phone.display}</a>.</p></div>`,
    ),
  );
}

function stepTwo(h) {
  return step(
    2,
    join(
      `<fieldset class="aha-request__group" aria-describedby="rq-system-error"><legend>${title(h, 2, 'Which system is it?', 'If you&rsquo;re not sure, that&rsquo;s fine. We&rsquo;ll figure it out.')}</legend>`,
      `<div class="aha-request__tiles aha-request__tiles--2">${request.systems.map((s) => tile('system', s, true)).join('')}</div>`,
      error('rq-system-error', 'Pick one, or Not sure.'),
      '</fieldset>',
      `<fieldset class="aha-request__group"><legend class="aha-request__legend">Is it running at all?</legend>${radios('running', request.running)}</fieldset>`,
    ),
  );
}

function stepThree(h) {
  return step(
    3,
    join(
      title(h, 3, 'Where is the home, and when works?'),
      '<div class="aha-field"><label for="rq-zip">ZIP code of the home</label>',
      '<input id="rq-zip" name="zip" type="text" inputmode="numeric" autocomplete="postal-code" required aria-describedby="rq-zip-note rq-zip-error">',
      `<p class="aha-field__help aha-zip-note" id="rq-zip-note" aria-live="polite">${icon('triangle-alert', 'aha-zip-note__icon')}<span data-zip-text></span></p>`,
      error('rq-zip-error', 'Please enter the 5 digit ZIP code of the home.'),
      '</div>',
      '<div class="aha-request__pair">',
      `<fieldset class="aha-request__group"><legend class="aha-request__legend">When would you like us out?</legend>${radios('when', request.when)}</fieldset>`,
      `<fieldset class="aha-request__group"><legend class="aha-request__legend">Best time of day</legend>${radios('time', request.timeOfDay)}</fieldset>`,
      '</div>',
      '<p class="aha-request__note">This is a request, not a booked time. We&rsquo;ll confirm the time with you.</p>',
    ),
  );
}

function stepFour(h) {
  const field = (id, label, input, help) =>
    join(
      `<div class="aha-field"><label for="rq-${id}">${label}</label>${input}`,
      help && `<p class="aha-field__help" id="rq-${id}-help">${help}</p>`,
      error(`rq-${id}-error`, {
        name: 'Please enter your first name.',
        phone: 'Please enter a 10 digit phone number we can call or text.',
        email: 'That email doesn&rsquo;t look right. Check it, or leave it empty.',
      }[id] || ''),
      '</div>',
    );
  return step(
    4,
    join(
      title(h, 4, 'How should we reach you?'),
      '<div class="aha-request__pair">',
      field('name', 'First name', '<input id="rq-name" name="name" type="text" autocomplete="given-name" maxlength="60" required aria-describedby="rq-name-error">'),
      field('phone', 'Phone number', '<input id="rq-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="30" required aria-describedby="rq-phone-help rq-phone-error">', 'So we can set up your visit.'),
      '</div>',
      field('email', 'Email <span class="aha-field__req">(optional)</span>', '<input id="rq-email" name="email" type="email" autocomplete="email" maxlength="120" aria-describedby="rq-email-help rq-email-error">', 'For a copy of your request.'),
      '<fieldset class="aha-request__group"><legend class="aha-request__legend">Best way to reach you</legend>',
      `<div class="aha-request__tiles aha-request__tiles--2">${tile('method', { id: 'call', icon: 'phone', label: 'Call me' })}${tile('method', { id: 'text', icon: 'message-square', label: 'Text me' })}</div>`,
      '<p class="aha-request__consent" id="rq-consent" hidden>By choosing text, you agree Alternative Heating &amp; Air can text you about this request and your service. How often depends on your service. Message and data rates may apply. Reply STOP to opt out, or HELP for help.</p>',
      '</fieldset>',
      '<div class="aha-field"><label for="rq-notes">Anything else we should know? <span class="aha-field__req">(optional)</span></label><textarea id="rq-notes" name="notes" rows="3" maxlength="1500" aria-describedby="rq-notes-help"></textarea><p class="aha-field__help" id="rq-notes-help">A gate code, pets, or when it started.</p></div>',
      // Spam trap: people never see it or tab to it.
      '<div class="aha-sr-only" aria-hidden="true"><label for="rq-extra">Leave this empty</label><input id="rq-extra" name="extra" type="text" tabindex="-1" autocomplete="off"></div>',
      `<p class="aha-request__trust">${icon('users')}<span>Locally owned since ${business.since}. We only use this to take care of your request and your service.</span></p>`,
    ),
  );
}

function sent(h) {
  const next = [
    ['We call or text you <span data-rq-when>' + request.promise + '</span>', `During business hours, ${business.hours.weekdays}. After hours, weekends and holidays, as soon as we open. Emergency on a Saturday? Call us. The Saturday visit is $200.`],
    ['We set a time together', 'We confirm an arrival window that works for you.'],
    ['A tech comes out', 'One of our crew, in the arrival window we set together.'],
  ];
  return `<div class="aha-request__step aha-request__sent" data-step="sent" hidden>${join(
    icon('circle-check', 'aha-request__sent-icon'),
    `<${h} class="aha-request__title" id="rq-title-sent" tabindex="-1">Thanks<span data-rq-name></span>. Your request is in.</${h}>`,
    '<p class="aha-request__sub">Here&rsquo;s what happens next.</p>',
    `<ol class="aha-request__after">${next.map(([t, d]) => `<li><b>${t}</b><span>${d}</span></li>`).join('')}</ol>`,
    '<div class="aha-request__recap"><p><b>Your request</b></p><ul data-rq-recap></ul></div>',
    `<p class="aha-request__preview" data-rq-preview hidden>${escape(preview.formNote)}</p>`,
    `<a class="aha-btn aha-btn--secondary aha-btn--small aha-glow aha-request__save" href="assets/alternative-heating-air.vcf" download>${icon('contact')}<span>Save our number</span></a>`,
  )}</div>`;
}

const data = () =>
  `data-endpoint="${escape(request.endpoint)}" data-promise="${escape(request.promise)}" data-defaults="${escape(JSON.stringify(request.pageDefaults))}" data-zips="${escape(JSON.stringify(request.areaZips))}" data-near="${escape(JSON.stringify(request.nearZips))}"`;

/** The steps, the "Rather talk?" line and the buttons, shared by both versions. */
function form(h, top) {
  const phone = `<a href="${business.phone.href}">${business.phone.display}</a>`;
  return join(
    '<form class="aha-request__form" novalidate>',
    top,
    '<div class="aha-request__bar" aria-hidden="true"><span></span></div>',
    stepOne(h),
    stepTwo(h),
    stepThree(h),
    stepFour(h),
    sent(h),
    `<p class="aha-request__talk" hidden>${icon('phone')}<span data-rq-talk>Rather talk? Call or text ${phone}.</span></p>`,
    '<div class="aha-request__footer"><button class="aha-request__back" type="button" data-rq-back hidden>Back</button>',
    '<button class="aha-btn aha-btn--primary aha-glow aha-request__next" type="submit"><span data-rq-next>Next: your system</span></button></div>',
    '</form>',
  );
}

const count = '<p class="aha-request__count" id="rq-count" aria-live="polite">Step 1 of 4</p>';

/** The pop-up. One per page, after the footer, except on Contact. */
export function requestDialog() {
  return join(
    `<dialog class="aha-request" id="aha-request" aria-labelledby="rq-title-1" ${data()}>`,
    form('h2', `<div class="aha-request__top">${count}<button class="aha-request__close" type="button" data-rq-close>${icon('x')}<span class="aha-sr-only">Close</span></button></div>`),
    '</dialog>',
  );
}

/**
 * The same steps right on the Contact page (Figma R2). Every
 * "Request service" link on that page scrolls here instead of opening
 * the pop-up. id="request" keeps old contact.html#request links working.
 */
export function requestInline() {
  return join(
    `<section class="aha-request aha-request--inline" id="request" aria-labelledby="rq-heading" ${data()}>`,
    form('h3', `<div class="aha-request__top"><h2 class="aha-request__heading" id="rq-heading">Request service</h2>${count}</div>`),
    '</section>',
  );
}
