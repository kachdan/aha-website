/**
 * Builds the preview site into docs/ (served by GitHub Pages).
 *
 *   npm run build
 *
 * Every page is plain HTML with one shared stylesheet and one small script.
 */
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { inlineIcons, resetIcons } from './html.mjs';
import { renderPage, siteFooter, siteHeader } from './layout.mjs';
import { actionBar, requestDialog } from './request.mjs';
import { business } from './site.mjs';
import { servicePages } from './content/service-pages.mjs';
import { home } from './pages/home.mjs';
import { services } from './pages/services.mjs';
import { servicePage } from './pages/service-page.mjs';
import { about, contact, financing, reviews } from './pages/company.mjs';
import { legal, notFound } from './pages/legal.mjs';

const out = new URL('../docs/', import.meta.url);
const src = (path) => new URL(path, import.meta.url);

// Each page is a function, so icons are counted per page.
const pages = [
  home,
  services,
  ...servicePages.map((page) => () => servicePage(page)),
  about,
  reviews,
  financing,
  contact,
  ...legal,
  notFound,
];

rmSync(out, { recursive: true, force: true });
mkdirSync(new URL('assets/', out), { recursive: true });

const blocks = new URL('../squarespace/blocks/', import.meta.url);
rmSync(blocks, { recursive: true, force: true });

/** A short file name for a section: its id, or the words of its first heading. */
const slug = (markup) => {
  const id = markup.match(/^<(?:section|nav)[^>]*\sid="([^"]+)"/)?.[1];
  if (id) return id;
  if (markup.includes('aha-related')) return 'related';
  if (markup.startsWith('<nav class="aha-tabs"')) return 'tabs';
  if (markup.includes('aha-pull-quote')) return 'pull-quote';
  if (markup.includes('aha-area-line')) return 'service-area-line';
  const heading = markup.match(/<h[12][^>]*>([\s\S]*?)<\/h[12]>/)?.[1] ?? 'section';
  return heading.replace(/<[^>]+>|&[a-z]+;/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
};

const built = [];
for (const make of pages) {
  resetIcons();
  const page = make();
  writeFileSync(new URL(page.href, out), renderPage(page));
  built.push(page.href);

  // One Squarespace code block per section, icons drawn in place.
  // Squarespace has its own 404 page, so that one has no blocks.
  if (page.href === '404.html') continue;
  const name = page.href.replace('.html', '');
  const dir = new URL(`${name}/`, blocks);
  mkdirSync(dir, { recursive: true });
  page.body
    .split(/(?=<section |<nav class="aha-tabs")/)
    .filter(Boolean)
    .forEach((markup, i) => {
      const file = `${String(i + 1).padStart(2, '0')}-${slug(markup)}.html`;
      writeFileSync(new URL(file, dir), `<div class="aha-sqs">\n${inlineIcons(markup)}\n</div>\n`);
    });
}

// The shared header and footer, for Squarespace too.
resetIcons();
writeFileSync(new URL('../header.html', blocks), `<div class="aha-sqs">\n${inlineIcons(siteHeader({ section: null, href: null }))}\n</div>\n`);
writeFileSync(new URL('../footer.html', blocks), `<div class="aha-sqs">\n${inlineIcons(siteFooter())}\n</div>\n`);
// The "Request service" pop-up and the phone action bar, once per page, after the footer.
// On Squarespace the contact card is the one the live site already serves.
resetIcons();
writeFileSync(
  new URL('../request.html', blocks),
  `<div class="aha-sqs">\n${inlineIcons(actionBar() + requestDialog()).replace('href="assets/alternative-heating-air.vcf"', 'href="/s/Alternative-Heating-Air.vcf"')}\n</div>\n`,
);

// Assets
cpSync(src('./assets/fonts'), new URL('assets/fonts', out), { recursive: true });
cpSync(src('./assets/img'), new URL('assets/img', out), { recursive: true });
cpSync(src('./styles/aha.css'), new URL('assets/aha.css', out));
cpSync(src('./scripts/site.js'), new URL('assets/site.js', out));

// Favicon: the logo's house mark on its own.
const logo = readFileSync(src('./assets/img/logo.svg'), 'utf8');
const mark = [...logo.matchAll(/<path[^>]*\/>/g)].slice(0, 2).map((m) => m[0]).join('');
writeFileSync(new URL('assets/img/favicon.svg', out), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -4 90 85">${mark}</svg>\n`);

// "Save our number" on the request pop-up: a contact card built from the business facts.
const { address, phone, email } = business;
writeFileSync(
  new URL('assets/alternative-heating-air.vcf', out),
  [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:;${business.name};;;`,
    `FN:${business.name}`,
    `ORG:${business.legalName}`,
    `TEL;TYPE=WORK,VOICE:+1${phone.href.replace(/\D/g, '')}`,
    `EMAIL;TYPE=WORK:${email}`,
    `ADR;TYPE=WORK:;;${address.street};${address.city};${address.region};${address.postalCode};USA`,
    'URL:https://alternativeheatingair.com',
    'END:VCARD',
    '',
  ].join('\r\n'),
);

// The preview stays out of search engines. The real site lives on Squarespace.
writeFileSync(new URL('robots.txt', out), 'User-agent: *\nDisallow: /\n');
// Serve files as they are, without Jekyll.
writeFileSync(new URL('.nojekyll', out), '');

console.log(`Built ${built.length} pages into docs/`);
