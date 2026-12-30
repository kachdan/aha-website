/**
 * The page shell: head, header with the main menu, footer.
 */
import { readFileSync } from 'node:fs';
import { business, footerNav, links, mainNav, preview, request, servicesMenu } from './site.mjs';
import { button, escape, icon, iconSprite, join, link, trustLine } from './html.mjs';
import { requestDialog } from './request.mjs';

/** The logo as a symbol. Its two colors follow CSS, so the footer can show it in white. */
const logoSvg = readFileSync(new URL('./assets/img/logo.svg', import.meta.url), 'utf8');
const logoSymbol = logoSvg
  .replace(/<svg[^>]*>/, '<symbol id="aha-logo" viewBox="0 0 398 77">')
  .replace('</svg>', '</symbol>')
  .replace(/fill="#F15A24"/gi, 'fill="var(--aha-logo-heat)"')
  .replace(/fill="#3B6C89"/gi, 'fill="var(--aha-logo-cool)"')
  .replace(/\s*\n\s*/g, '');

const logo = (className, labelled) =>
  labelled
    ? `<svg class="${className}" role="img" aria-label="${escape(business.name)}"><use href="#aha-logo"/></svg>`
    : `<svg class="${className}" aria-hidden="true" focusable="false"><use href="#aha-logo"/></svg>`;

/* ---------- Header ---------- */

function servicesDropdown(currentHref) {
  const groups = servicesMenu
    .map(
      ({ heading, items }) =>
        `<div class="aha-menu__group"><p class="aha-menu__heading">${heading}</p><ul>${items
          .map(({ icon: iconName, label, href }) => {
            const current = href === currentHref ? ' aria-current="page"' : '';
            return `<li><a href="${href}"${current}>${icon(iconName)}<span>${label}</span></a></li>`;
          })
          .join('')}</ul></div>`,
    )
    .join('');
  return `<div class="aha-menu" id="services-menu"><div class="aha-menu__groups">${groups}</div><p class="aha-menu__footer"><a href="services.html">See all services${icon('arrow-right')}</a></p></div>`;
}

/**
 * Phones and tablets: one orange "Contact" button opens two choices,
 * call or text, or request service (Figma R3, December 19, 2026).
 * A <details> element, so it opens and closes without the script too.
 */
const contactMenu = () =>
  join(
    '<details class="aha-contact-menu">',
    `<summary class="aha-btn aha-btn--primary aha-btn--small aha-glow">Contact${icon('chevron-down')}</summary>`,
    '<div class="aha-contact-menu__panel">',
    `<a class="aha-contact-menu__item" href="${business.phone.href}"><span class="aha-tile aha-tile--soft">${icon('phone')}</span><span><b>Call or text ${business.phone.display}</b><span>${business.hours.compact}</span></span></a>`,
    `<a class="aha-contact-menu__item" href="contact.html#request" data-aha-request><span class="aha-tile aha-tile--soft">${icon('file-text')}</span><span><b>Request service</b><span>4 quick steps. We call or text ${request.promise} during business hours.</span></span></a>`,
    '</div>',
    '</details>',
  );

export function siteHeader({ section, href }) {
  const items = mainNav
    .map(({ label, href: to }) => {
      const current = label !== section ? '' : to === href ? ' aria-current="page"' : ' aria-current="true"';
      if (label !== 'Services') return `<li><a href="${to}"${current}>${label}</a></li>`;
      return `<li class="aha-nav__services"><a href="${to}"${current}>${label}</a><button class="aha-nav__toggle" type="button" aria-expanded="false" aria-controls="services-menu" aria-label="Show all services">${icon('chevron-down')}</button>${servicesDropdown(href)}</li>`;
    })
    .join('');
  return join(
    '<header class="aha-header"><div class="aha-header__inner">',
    `<a class="aha-header__home" href="index.html">${logo('aha-logo', true)}</a>`,
    `<button class="aha-header__menu" type="button" aria-expanded="false" aria-controls="site-nav">${icon('menu', 'aha-header__menu-open')}${icon('x', 'aha-header__menu-close')}<span class="aha-sr-only">Menu</span></button>`,
    `<nav class="aha-nav" id="site-nav" aria-label="Main"><ul>${items}</ul></nav>`,
    '<a class="aha-btn aha-btn--secondary aha-btn--small aha-glow aha-header__request" href="contact.html#request" data-aha-request><span>Request service</span></a>',
    `<a class="aha-btn aha-btn--primary aha-btn--small aha-glow aha-header__call" href="${business.phone.href}">${icon('phone')}<span class="aha-sr-only">Call </span><span class="aha-header__call-number">${business.phone.display}</span></a>`,
    contactMenu(),
    '</div></header>',
  );
}

/* ---------- Footer ---------- */

/** Facebook's own filled "f", so the mark reads as Facebook at a glance. */
const facebookMark =
  '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.33-.04-1.56-.14-2.86-.14C11.93 2 10 3.66 10 6.7v2.8H7v4h3V22h4v-8.5z"/></svg>';

/** The one social link on the site: a small card under the footer tagline (Figma F1b). */
const facebookCard = () =>
  link(
    `<span class="aha-social__mark">${facebookMark}</span><span class="aha-social__text"><b>Follow us on Facebook</b><span>News and tips from our crew</span></span>`,
    links.facebook,
    { className: 'aha-social aha-glow', external: true },
  );

export function siteFooter({ href } = {}) {
  const list = (items) =>
    `<ul>${items.map(({ label, href: to }) => `<li><a href="${to}"${to === href ? ' aria-current="page"' : ''}>${label}</a></li>`).join('')}</ul>`;
  const { address, phone, email, hours } = business;
  return join(
    '<footer class="aha-footer"><div class="aha-container">',
    '<div class="aha-footer__grid">',
    `<div>${logo('aha-footer__logo', true)}<p>Heating and cooling repair, installs and maintenance. Founded by Victor Shvets in ${business.since}, and serving the Atlanta area ever since.</p>${trustLine(`Licensed and insured. Georgia conditioned air license ${business.license.number}.`)}<p class="aha-footer__check">${link('Check it with the state', business.license.lookup, { external: true })}</p>${facebookCard()}</div>`,
    `<nav aria-labelledby="footer-company"><h2 id="footer-company">Company</h2>${list(footerNav.company)}</nav>`,
    '<div><h2>Contact</h2><ul>',
    `<li><a href="${phone.href}">${phone.display}</a></li>`,
    `<li><a href="mailto:${email}">${email.replace('@', '@<wbr>')}</a></li>`,
    `<li>Based in ${address.city}, ${address.region}</li>`,
    `<li>${hours.lines.join('<br>')}</li>`,
    '</ul></div>',
    `<nav aria-labelledby="footer-policies"><h2 id="footer-policies">Policies</h2>${list(footerNav.policies)}</nav>`,
    '</div>',
    `<p class="aha-footer__legal">&copy; ${new Date().getFullYear()} ${escape(business.legalName)} All rights reserved.</p>`,
    '</div></footer>',
  );
}

/* ---------- Structured data ----------
 * Tells search engines and AI tools the business facts.
 */

export function localBusiness() {
  const { address } = business;
  const data = {
    '@context': 'https://schema.org',
    '@type': 'HVACBusiness',
    name: business.name,
    legalName: business.legalName,
    url: 'https://alternativeheatingair.com',
    telephone: '+1-404-732-6500',
    email: business.email,
    foundingDate: String(business.since),
    address: {
      '@type': 'PostalAddress',
      addressLocality: address.city,
      addressRegion: address.region,
      addressCountry: 'US',
    },
    sameAs: [links.facebook],
    areaServed: business.serviceArea.map((city) => ({ '@type': 'City', name: `${city}, GA` })),
    openingHoursSpecification: [
      { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '08:00', closes: '17:00' },
      { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Saturday', opens: '10:00', closes: '14:00' },
    ],
  };
  return `<script type="application/ld+json">${JSON.stringify(data)}</script>`;
}

/**
 * GitHub Pages shows 404.html for any missing address, even a deep one
 * like /aha-website/a/b/. Point its relative links back at the site folder.
 */
const notFoundBase = () =>
  `<script>(function(){var b=${JSON.stringify(preview.basePath)},p=location.pathname,i=p.indexOf(b);document.write('<base href="'+(i>-1?p.slice(0,i+b.length):'/')+'">')})()</script>\n`;

/* ---------- Whole page ---------- */

/** The title search engines show. */
const pageTitle = ({ title, href }) =>
  href === 'index.html' ? `${business.name} | Heating and cooling in Cumming and north metro Atlanta` : `${title} | ${business.name}`;

/** Header, content, footer and the request pop-up, the same here and on Squarespace. */
const pageShell = ({ section, href, body }, mainTag = 'main') =>
  siteHeader({ section, href }) +
  `<${mainTag} id="main">${body}</${mainTag}>` +
  siteFooter({ href }) +
  (body.includes('aha-request--inline') ? '' : requestDialog());

/** Our file links as Squarespace addresses: ac-repair.html is /ac-repair, and index.html is /. */
const liveLinks = (markup) =>
  markup
    .replace(/href="assets\/alternative-heating-air\.vcf"/g, 'href="/s/Alternative-Heating-Air.vcf"')
    .replace(/href="index\.html/g, 'href="/')
    .replace(/href="([a-z0-9-]+)\.html/g, 'href="/$1');

/**
 * One Squarespace page as a single paste: everything between Squarespace's own
 * top and bottom, which squarespace/page-header.html hides.
 */
export function squarespacePage(page) {
  const shell = pageShell(page);
  return {
    title: pageTitle(page),
    description: page.description,
    html: liveLinks(
      join(
        '<div class="aha-sqs aha-live">\n',
        '<a class="aha-skip" href="#main">Skip to main content</a>\n',
        `<svg class="aha-sprite" aria-hidden="true" focusable="false">${logoSymbol}</svg>\n`,
        iconSprite(),
        '\n',
        shell,
        '\n</div>\n<script src="https://kachdan.com/aha-website/assets/site.js" defer></script>\n',
      ),
    ),
  };
}

/**
 * @param {object} page
 * @param {string} page.title        Shown in the tab, before the business name.
 * @param {string} page.description  The search snippet, 120 to 160 characters.
 * @param {string} page.section      Which main menu item is current.
 * @param {string} page.href         This page's file, so the services menu can mark it.
 * @param {string} page.body         The page content.
 * @param {string} [page.bodyClass]
 */
export function renderPage({ title, description, section, href, body, bodyClass = '' }) {
  const classes = ['aha-page', bodyClass].filter(Boolean).join(' ');
  const docTitle = pageTitle({ title, href });
  const shell = pageShell({ section, href, body });
  // The sprite is built last, once every icon on the page has been used.
  return join(
    '<!DOCTYPE html>\n<html lang="en">\n<head>\n',
    '<meta charset="utf-8">\n',
    href === '404.html' && notFoundBase(),
    '<meta name="viewport" content="width=device-width,initial-scale=1">\n',
    `<title>${escape(docTitle)}</title>\n`,
    `<meta name="description" content="${escape(description)}">\n`,
    preview.noindex && '<meta name="robots" content="noindex, nofollow">\n',
    '<meta name="theme-color" content="#11374c">\n',
    '<link rel="icon" href="assets/img/favicon.svg" type="image/svg+xml">\n',
    '<link rel="preload" href="assets/fonts/archivo-variable.woff2" as="font" type="font/woff2" crossorigin>\n',
    '<link rel="preload" href="assets/fonts/source-sans-3-variable.woff2" as="font" type="font/woff2" crossorigin>\n',
    '<link rel="stylesheet" href="assets/aha.css">\n',
    localBusiness(),
    '\n</head>\n',
    `<body class="${classes}">\n`,
    `<a class="aha-skip" href="#main">Skip to main content</a>\n`,
    `<svg class="aha-sprite" aria-hidden="true" focusable="false">${logoSymbol}</svg>\n`,
    iconSprite(),
    '\n',
    shell,
    '\n<script src="assets/site.js" defer></script>\n</body>\n</html>\n',
  );
}
