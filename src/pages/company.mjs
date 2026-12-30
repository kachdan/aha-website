/**
 * About, Reviews, Financing and Contact.
 */
import { business, links, request } from '../site.mjs';
import { requestInline } from '../request.mjs';
import { callButton, checklist, ctaBand, eyebrow, faq, featureCards, hero, icon, join, link, related, requestButton, section, steps } from '../html.mjs';
import { reviewWall, serviceArea } from '../sections.mjs';

/* ---------- About ---------- */

export function about() {
  const proof = [
    ['house', `Local since ${business.since}`, 'Serving the Atlanta area'],
    ['shield-check', 'Licensed and insured', `Georgia license ${business.license.number}`],
    ['message-square', 'Call or text', `A real person, ${business.hours.compact}`],
  ];
  const body = join(
    hero({
      eyebrow: 'About',
      title: `Locally owned since ${business.since}`,
      lead: 'Our crew takes care of homes across north metro Atlanta. Honest diagnosis, fair pricing, and we won&rsquo;t talk you into equipment you don&rsquo;t need.',
      actions: callButton(),
    }),
    section(
      join(
        '<div class="aha-about">',
        `<div>${eyebrow('Who we are')}<h2>A crew you&rsquo;ll get to know</h2><p class="aha-muted">Victor Shvets started Alternative Heating &amp; Air in ${business.since}, and he still owns it. Today it&rsquo;s a crew and an office, and we&rsquo;re still small enough to know your name.</p></div>`,
        checklist(['One number to call or text', 'Locally owned and operated', 'We tell you what can wait']),
        '</div>',
        `<ul class="aha-proof">${proof.map(([iconName, title, text]) => `<li>${icon(iconName)}<p><b>${title}</b><span>${text}</span></p></li>`).join('')}</ul>`,
      ),
    ),
    section(
      `<h2>How we work</h2>${featureCards([
        ['badge-check', 'Honest diagnosis', 'We find the real cause and show you what we found.'],
        ['credit-card', 'Fair pricing', 'You get the price and your options before we fix anything.'],
        ['file-text', 'Second opinions welcome', 'Got a big quote from somebody else? Text us a photo of it. It&rsquo;s free in our service area.'],
        ['shield-check', 'No upselling', 'We won&rsquo;t talk you into equipment you don&rsquo;t need.'],
      ])}`,
      { className: 'aha-section--flush-top' },
    ),
    reviewWall({ label: 'Reviews', heading: 'What customers say', count: 4 }),
    serviceArea(),
    ctaBand(),
  );
  return {
    href: 'about.html',
    title: 'About',
    description: 'Locally owned since 2002, founded by Victor Shvets. Our crew gives you an honest diagnosis and fair pricing, and won\u2019t talk you into equipment you don\u2019t need.',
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
      lead: `Rated ${business.rating.score} on Google, from more than 300 reviews by homeowners and property managers across north metro Atlanta.`,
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
    description: 'Rated 5.0 on Google, from more than 300 reviews by homeowners and property managers in north metro Atlanta. Read what they say.',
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
      lead: 'Pay over time with Wisetack. Get your price from us first, then apply from your phone.',
      actions: callButton() + requestButton(),
    }),
    section(
      `<h2>What to know</h2>${featureCards([
        ['badge-check', 'Check with no credit hit', 'Checking your options won&rsquo;t affect your credit score.'],
        ['file-text', 'Apply from your phone', 'You get a text from Wisetack with a secure link. The application takes about a minute.'],
        ['clock', 'Fix it now', 'Don&rsquo;t wait out a broken system because of the timing.'],
        ['wrench', 'Repairs count too', 'Jobs from $500 to $65,000 can qualify, from a repair to a whole new system.'],
      ])}`,
      { tone: 'wash' },
    ),
    section(
      `<h2>How it works</h2>${steps([
        ['Call or text', 'Tell us what&rsquo;s going on. We&rsquo;ll find a time.'],
        ['Get your price', 'We look at the system and give you the options and the price before any work starts. You decide if financing makes sense.'],
        ['Apply from your phone, if you want', 'You get a text from Wisetack with a secure link. Pick the option that fits, and we schedule the work.'],
      ])}`,
      { tone: 'blue' },
    ),
    section(
      join(
        '<h2>Questions about financing</h2>',
        // Wisetack asks merchants to stick to its approved wording: no rates, terms or monthly amounts here.
        faq([
          ['Who is the financing company?', 'Wisetack. It&rsquo;s built into the system we use for estimates and invoices. Your application goes to Wisetack and its lending partners, not to us.'],
          ['Can I finance a repair, or only a new system?', 'Both. Jobs from $500 to $65,000 can qualify.'],
          ['Does checking my options affect my credit?', 'No. Wisetack uses a soft credit check, so checking your options won&rsquo;t affect your credit score. If you accept a loan, it can show on your credit like any loan.'],
          ['Am I locked in once I check?', 'No. Looking at your options doesn&rsquo;t commit you to anything. You can still pay another way, or decide not to do the work.'],
          // Neutral on purpose, agreed by Victor and Dan on December 21, 2026: Victor goes over the total in person.
          // Don't add a financing fee line; Wisetack's merchant rules don't allow a surcharge for choosing financing.
          ['What does it cost?', 'We&rsquo;ll go over your total and your options before you agree to anything. Wisetack&rsquo;s own terms depend on the price, the plan you pick and your credit, and Wisetack shows you the full terms before you accept anything. Wisetack charges no origination fees, no late fees and no fee for paying early.'],
          ['How do I apply?', 'Ask when we give you the price. You&rsquo;ll get a text from Wisetack with a secure link. The option also shows on your estimate and invoice.'],
          ['How do I know the text is real?', 'It comes from Wisetack, and only after you ask us for it. If you get one you didn&rsquo;t expect, call us before you tap it.'],
          ['Can someone other than the homeowner apply?', 'Yes. Anyone tied to the job can apply, not only the homeowner.'],
        ]),
        // Wisetack's required disclosure, word for word.
        `<p class="aha-fine-print">All financing is subject to credit approval. Your terms may vary. Payment options through Wisetack are provided by our lending partners. See additional terms at ${link('wisetack.com/faqs', links.wisetackTerms, { external: true })}.</p>`,
      ),
    ),
    related([['Maintenance plan', 'maintenance-plan.html'], ['AC repair', 'ac-repair.html'], ['New heating and cooling systems', 'new-systems.html']]),
    ctaBand(),
  );
  return {
    href: 'financing.html',
    title: 'Financing',
    description: 'Pay for heating and cooling repairs or a new system over time with Wisetack. Get your price from us first, then apply from your phone.',
    section: 'Financing',
    body,
  };
}

/* ---------- Contact ---------- */

export function contact() {
  const { phone, email, address, hours } = business;
  const way = (iconName, label, value) => `<li><span class="aha-tile aha-tile--soft">${icon(iconName)}</span><p><span>${label}</span>${value}</p></li>`;
  const body = join(
    hero({
      eyebrow: 'Contact',
      title: 'Call or text, and talk to a real person',
      lead: `${hours.short}. Or request service below, and we&rsquo;ll call or text you ${request.promise} during business hours, or as soon as we open.`,
      actions: callButton(),
    }),
    section(
      join(
        '<div class="aha-contact">',
        '<div><h2>Get in touch</h2><ul class="aha-ways">',
        way('phone', 'Call or text', `<a href="${phone.href}">${phone.display}</a>`),
        way('mail', 'Email', `<a href="mailto:${email}">${email}</a>`),
        way('map-pin', 'Based in', `<b>${address.city}, ${address.region}, serving north metro Atlanta</b>`),
        way('clock', 'Hours', `<b>${hours.lines.join('<br>')}</b>`),
        '</ul></div>',
        requestInline(),
        '</div>',
      ),
    ),
    section(
      join(
        eyebrow('Good to know'),
        '<h2>Questions we hear a lot</h2>',
        faq([
          ['What areas do you cover?', `Most of north metro Atlanta. That&rsquo;s ${business.serviceCounties}, plus south Hall and the city of Atlanta, from Canton and Marietta to Gainesville, Lawrenceville and Decatur. We&rsquo;re based in ${business.address.city}. If you&rsquo;re close, call and ask.`],
          ['What&rsquo;s in the maintenance plan?', 'Two tune-ups every 12 months, 10% off repair service calls, a 60 day no breakdown guarantee after each visit, and priority service. The 10% doesn&rsquo;t apply to new system installs or to the plan&rsquo;s own tune-up visits. <a href="maintenance-plan.html">More on the plan</a>'],
          ['Do you offer financing?', 'Yes, for repairs and new systems from $500. <a href="financing.html">More on financing</a>'],
          ['When are you open?', business.hours.sentence],
          // Victor's answers via Dan, December 21, 2026.
          ['What about after hours and Sundays?', 'We don&rsquo;t take emergency calls after 5 on weekdays or on Sundays. Call or text, and we&rsquo;ll get you on the schedule for the next business day. Saturday 10 to 2 is for emergencies, with a $200 visit.'],
          ['How soon can you come out?', 'Usually the same day or the next day. Call or text, and we&rsquo;ll give you the first opening.'],
          ['Is there a charge for the visit?', 'Yes, $100 for us to come out and find the problem, or $200 for a Saturday emergency visit. We tell you what we found and the price before any work starts. If you go ahead with the repair, the visit fee goes toward it, on Saturdays too. If not, you just pay for the visit. Quotes for a new system and second opinions are free in our service area.'],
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
    description: 'Call or text 404.732.6500 and talk to a real person, Monday to Friday 8 to 5, Saturday for emergencies. Or request service online in 4 quick steps.',
    section: 'Contact',
    body,
  };
}
