/**
 * Privacy Policy, Terms of Use, Accessibility, and the 404 page.
 */
import { escape, hero, join, link, section } from '../html.mjs';
import { legalPages } from '../content/legal.mjs';
import { business } from '../site.mjs';

/** Plain text to HTML: [label](address) links, and the phone and email tap to call or write. */
const prose = (text) =>
  escape(text)
    .replace(/\[([^\]]+)\]\((https:[^)]+)\)/g, (_, label, href) => link(label, href, { external: true }))
    .replace(business.phone.display, `<a href="${business.phone.href}">${business.phone.display}</a>`)
    .replace(business.email, `<a href="mailto:${business.email}">${business.email}</a>`);

const descriptions = {
  'privacy-policy': 'What Alternative Heating & Air collects when you call, text, email or use this website, how we use it, and how to ask us to change or delete it.',
  'terms-of-use': 'The terms for using the Alternative Heating & Air website: what the site is for, prices and quotes, safety, outside links and Georgia law.',
  accessibility: 'How we built this website for everyone, including people who use a screen reader, a keyboard or zoom, and how to reach us if something doesn\u2019t work.',
};

/** One builder per policy page, so the build can render each one on its own. */
export const legal = legalPages.map(({ slug, updated, title, lead, sections }) => () => ({
    href: `${slug}.html`,
    title,
    description: descriptions[slug],
    section: null,
    body: join(
      hero({ eyebrow: 'Policies', title, lead: `Last updated: ${updated}` }),
      section(
        `<div class="aha-prose"><p class="aha-prose__lead">${prose(lead)}</p>${sections
          .map(([heading, text]) => `<h2>${escape(heading)}</h2><p>${prose(text)}</p>`)
          .join('')}</div>`,
      ),
    ),
  }));

export const notFound = () => ({
  href: '404.html',
  title: 'Page not found',
  description: 'This page isn\u2019t here. It may have moved when the site was updated. Head to the home page, or call or text us at 404.732.6500.',
  section: null,
  body: hero({
    eyebrow: 'Page not found',
    title: 'We couldn&rsquo;t find that page',
    lead: 'It may have moved when the site was updated. Try the <a href="index.html">home page</a> or <a href="services.html">services</a>, or just call or text <a href="tel:4047326500">404.732.6500</a>.',
  }),
});
