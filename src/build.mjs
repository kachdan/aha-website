/**
 * Builds the preview site into docs/ (served by GitHub Pages).
 *
 *   npm run build
 *
 * Every page is plain HTML with one shared stylesheet and one small script.
 */
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { resetIcons } from './html.mjs';
import { strongCss } from './strong-css.mjs';
import { localBusiness, renderPage, squarespacePage } from './layout.mjs';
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

// One ready-to-paste file per Squarespace page.
const live = new URL('../squarespace/pages/', import.meta.url);
rmSync(live, { recursive: true, force: true });
mkdirSync(live, { recursive: true });
const settings = [];

const built = [];
for (const make of pages) {
  resetIcons();
  const page = make();
  writeFileSync(new URL(page.href, out), renderPage(page));
  built.push(page.href);

  // On Squarespace the 404 is a page of its own, picked under System Pages.
  const name = page.href === '404.html' ? 'page-not-found' : page.href.replace('.html', '');
  resetIcons();
  const { title, description, html } = squarespacePage(make());
  writeFileSync(new URL(`${name}.html`, live), html);
  settings.push({ page: name, address: name === 'index' ? '/' : `/${name}`, title, description });
}
// Site-wide Code Injection, Header: business facts for search engines, and sizes for the icons and logo
// in case the stylesheet can't load. Without them the icons would fill the screen.
writeFileSync(new URL('../site-header.html', live), `<style>.aha-icon { width: 24px; height: 24px; } .aha-logo { width: 220px; height: 43px; } .aha-sprite { position: absolute; width: 0; height: 0; }</style>\n${localBusiness()}\n`);
writeFileSync(new URL('../settings.json', live), `${JSON.stringify(settings, null, 2)}\n`);

// Assets
cpSync(src('./assets/fonts'), new URL('assets/fonts', out), { recursive: true });
cpSync(src('./assets/img'), new URL('assets/img', out), { recursive: true });
writeFileSync(new URL('assets/aha.css', out), strongCss(readFileSync(src('./styles/aha.css'), 'utf8')));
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
    `ADR;TYPE=WORK:;;;${address.city};${address.region};;USA`,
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
