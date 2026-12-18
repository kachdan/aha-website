/**
 * About, Reviews, Financing and Contact.
 */
import { business, links, preview } from '../site.mjs';
import { button, callButton, callout, checklist, ctaBand, escape, eyebrow, faq, featureCards, hero, icon, join, link, related, section, steps } from '../html.mjs';
import { reviewWall, serviceArea } from '../sections.mjs';

/* ---------- About ---------- */

export function about() {
  const proof = [
    ['house', `Local since ${business.since}`, 'Serving the Atlanta area'],
    ['shield-check', 'Licensed and insured', 'Ask for proof any time'],
    ['message-square', 'Call or text', `A real person, ${business.hours.compact}`],
  ];
  const body = join(
    hero({
      eyebrow: 'About',
      title: `Locally owned since ${business.since}`,
      lead: 'Victor and the crew take care of homes north of Atlanta. Honest diagnosis, fair pricing, and we won&rsquo;t talk you into equipment you don&rsquo;t need.',
      actions: callButton(),
    }),
    section(
      join(
        '<div class="aha-about">',
        `<div>${eyebrow('Who we are')}<h2>Victor and a crew you&rsquo;ll get to know</h2><p class="aha-muted">Small enough to know your name, big enough to show up with a full crew on install day. We&rsquo;ve served the Atlanta area since ${business.since}.</p></div>`,
        checklist(['Same crew, same phone number', 'Locally owned and operated', 'We tell you what can wait']),
        '</div>',
        `<ul class="aha-proof">${proof.map(([iconName, title, text]) => `<li>${icon(iconName)}<p><b>${title}</b><span>${text}</span></p></li>`).join('')}</ul>`,
      ),
    ),
    section(
      `<h2>How we work</h2>${featureCards([
        ['badge-check', 'Honest diagnosis', 'We find the real cause and show you what we found.'],
        ['credit-card', 'Fair pricing', 'You get the price and your options before we fix anything.'],
        ['file-text', 'Second opinions welcome', 'Got a big quote from somebody else? Send it over.'],
        ['shield-check', 'No upselling', 'We won&rsquo;t talk you into equipment you don&rsquo;t need.'],
      ])}`,
      { className: 'aha-section--flush-top' },
    ),
    reviewWall({ label: 'Reviews', heading: 'What customers say', count: 3 }),
    serviceArea(),
    ctaBand(),
  );
  return {
    href: 'about.html',
    title: 'About',
    description: 'Locally owned since 2002. Victor and the crew give honest diagnosis and fair pricing, and won\u2019t talk you into equipment you don\u2019t need.',
    section: 'About',
    body,
  };
}

/* ---------- Reviews ---------- */

export function reviews() {
  const body = join(
    hero({
      eyebrow: 'Reviews',
      title: 'What customers say',
      lead: `Rated ${business.rating.score} on Google, from more than 300 reviews by homeowners and property managers around Atlanta.`,
      actions: callButton(),
    }),
    section(
      '<figure class="aha-pull-quote"><blockquote><p>&ldquo;&hellip;didn&rsquo;t try to sell me a new unit when I didn&rsquo;t need it yet.&rdquo;</p></blockquote><figcaption>Realty 1st</figcaption></figure>',
    ),
    reviewWall(),
    serviceArea(),
    ctaBand(),
  );
  return {
    href: 'reviews.html',
    title: 'Reviews',
    description: 'Rated 5.0 on Google by homeowners and property managers around Atlanta. Read what customers say about Alternative Heating & Air.',
    section: 'Reviews',
    body,
  };
}

/* ---------- Financing ---------- */

export function financing() {
  const body = join(
    hero({
      eyebrow: 'Financing',
      title: 'Financing for repairs and new systems',
      lead: 'Pay over time through an outside financing company. Get your price from us first, then apply online.',
      actions: button('Apply for financing', links.financing, { external: true }) + callButton('secondary'),
    }),
    section(
      `<h2>Why people use it</h2>${featureCards([
        ['badge-check', 'Most credit levels', 'Plans are available for most levels of credit.'],
        ['file-text', 'Different loan types', 'So you can find a payment that fits.'],
        ['clock', 'Quick answers', 'In most cases, applications are reviewed in seconds.'],
        ['wrench', 'Fix it now', 'Don&rsquo;t wait out a broken system because of the timing.'],
      ])}`,
      { tone: 'wash' },
    ),
    section(
      `<div class="aha-split aha-split--center"><div><h2>Before you apply</h2>${checklist([
        'We look at the system and find the problem',
        'You get the options and the price',
        'You decide if financing makes sense',
        'Then you apply online with our partner',
      ])}</div>${callout({ kind: 'info', title: 'No surprises', text: 'You know the price before you apply, so you know exactly what you&rsquo;re financing.' })}</div>`,
    ),
    section(
      `<h2>What happens when you call</h2>${steps([
        ['Call or text', 'Tell us what&rsquo;s going on. We&rsquo;ll find a time.'],
        ['Get your price', 'We look at the system and give you the options and the price.'],
        ['Apply and pick a plan', 'Apply online, choose a monthly payment, and we schedule the work.'],
      ])}`,
      { tone: 'blue' },
    ),
    section(
      join(
        '<h2>Questions about financing</h2>',
        faq([
          ['Who is the financing company?', 'We work with Payzer, an outside financing company. The application goes straight to them.'],
          ['Can I finance a repair, or only a new system?', ''],
          ['Does applying affect my credit?', ''],
          ['Can I pay it off early?', ''],
        ]),
        '<p class="aha-fine-print">Financing is offered through a third party and is subject to credit approval. Terms vary.</p>',
      ),
    ),
    related([['Maintenance plan', 'maintenance-plan.html'], ['AC repair', 'ac-repair.html'], ['New heating and cooling systems', 'new-systems.html']]),
    ctaBand(),
  );
  return {
    href: 'financing.html',
    title: 'Financing',
    description: 'Pay for heating and cooling repairs or a new system over time. Get your price from us first, then apply online with our financing partner.',
    section: 'Financing',
    body,
  };
}

/* ---------- Contact ---------- */

export function contact() {
  const { phone, email, address, hours } = business;
  const way = (iconName, label, value) => `<li><span class="aha-tile aha-tile--soft">${icon(iconName)}</span><p><span>${label}</span>${value}</p></li>`;
  const form = join(
    `<form class="aha-form" id="request" novalidate data-preview-note="${escape(preview.formNote)}">`,
    '<h2 class="aha-form__title">Send us a note</h2>',
    '<p class="aha-form__hint">All fields marked required must be filled in.</p>',
    '<div class="aha-field"><label for="f-name">Name <span class="aha-field__req">(required)</span></label><input id="f-name" name="name" type="text" autocomplete="name" required aria-describedby="f-name-error"><p class="aha-field__error" id="f-name-error" hidden>Please enter your name.</p></div>',
    '<div class="aha-field"><label for="f-phone">Phone number <span class="aha-field__req">(required)</span></label><input id="f-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" required aria-describedby="f-phone-help f-phone-error"><p class="aha-field__help" id="f-phone-help">We only use this to call you back.</p><p class="aha-field__error" id="f-phone-error" hidden>Please enter a 10 digit phone number we can call.</p></div>',
    '<div class="aha-field"><label for="f-service">Service</label><select id="f-service" name="service"><option value="">Choose a service</option><option>Repair</option><option>New system</option><option>Ductless mini split</option><option>Maintenance plan</option><option>Something else</option></select></div>',
    '<div class="aha-field"><label for="f-details">Details</label><textarea id="f-details" name="details" rows="4" aria-describedby="f-details-help"></textarea><p class="aha-field__help" id="f-details-help">What is the system doing?</p></div>',
    '<button class="aha-btn aha-btn--primary aha-glow" type="submit"><span>Request a call back</span></button>',
    `<p class="aha-form__status" id="request-status" role="status">We&rsquo;ll call or text you back during business hours.</p>`,
    '</form>',
  );
  const body = join(
    hero({
      eyebrow: 'Contact',
      title: 'Call or text, and talk to a real person',
      lead: `${hours.short}. Or send a note and we&rsquo;ll get back to you.`,
      actions: callButton(),
    }),
    section(
      join(
        '<div class="aha-contact">',
        '<div><h2>Get in touch</h2><ul class="aha-ways">',
        way('phone', 'Call or text', `<a href="${phone.href}">${phone.display}</a>`),
        way('mail', 'Email', `<a href="mailto:${email}">${email}</a>`),
        way('map-pin', 'Shop', link(`${address.street}, ${address.city}, ${address.region} ${address.postalCode}`, links.map, { external: true })),
        way('clock', 'Hours', `<b>${hours.lines.join('<br>')}</b>`),
        '</ul></div>',
        form,
        '</div>',
      ),
    ),
    section(
      join(
        eyebrow('Good to know'),
        '<h2>Questions we hear a lot</h2>',
        faq([
          ['What areas do you cover?', `${business.serviceArea.slice(0, -1).join(', ')}, ${business.serviceArea.at(-1)} and nearby. If you&rsquo;re close, call and ask.`],
          ['What&rsquo;s in the maintenance plan?', 'Two tune-ups a year, 10% off future service calls, and priority service. <a href="maintenance-plan.html">More on the plan</a>'],
          ['Do you offer financing?', 'Yes, through an outside financing company. <a href="financing.html">More on financing</a>'],
          ['When are you open?', business.hours.sentence],
          ['Do you work on heat pumps and furnaces?', 'Yes, both. <a href="heat-pump-repair.html">Heat pump repair</a> and <a href="furnace-repair.html">furnace repair</a>.'],
        ]),
      ),
      { tone: 'wash' },
    ),
    serviceArea(),
  );
  return {
    href: 'contact.html',
    title: 'Contact',
    description: 'Call or text 404.732.6500 and talk to a real person, Monday to Friday 8 to 5 and Saturday 10 to 2. Or send a note and we\u2019ll call you back.',
    section: 'Contact',
    body,
  };
}
