/**
 * Builds the preview site into docs/ (served by GitHub Pages).
 *
 *   npm run build
 *
 * Every page is plain HTML with one shared stylesheet and one small script.
 */
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { resetIcons } from './html.mjs';
import { renderPage } from './layout.mjs';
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
  ...legal().map((page) => () => page),
  notFound,
];

rmSync(out, { recursive: true, force: true });
mkdirSync(new URL('assets/', out), { recursive: true });

const built = [];
for (const make of pages) {
  resetIcons();
  const page = make();
  writeFileSync(new URL(page.href, out), renderPage(page));
  built.push(page.href);
}

// Assets
cpSync(src('./assets/fonts'), new URL('assets/fonts', out), { recursive: true });
cpSync(src('./assets/img'), new URL('assets/img', out), { recursive: true });
cpSync(src('./styles/aha.css'), new URL('assets/aha.css', out));
cpSync(src('./scripts/site.js'), new URL('assets/site.js', out));

// Favicon: the logo's house mark on its own.
const logo = readFileSync(src('./assets/img/logo.svg'), 'utf8');
const mark = [...logo.matchAll(/<path[^>]*\/>/g)].slice(0, 2).map((m) => m[0]).join('');
writeFileSync(new URL('assets/img/favicon.svg', out), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -4 90 85">${mark}</svg>\n`);

// The preview stays out of search engines. The real site lives on Squarespace.
writeFileSync(new URL('robots.txt', out), 'User-agent: *\nDisallow: /\n');
// Serve files as they are, without Jekyll.
writeFileSync(new URL('.nojekyll', out), '');

console.log(`Built ${built.length} pages into docs/`);
