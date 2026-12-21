/**
 * Small building blocks shared by every page.
 * Each function returns an HTML string. Text passed in is already
 * written as HTML (it may contain entities or a link), so callers escape
 * anything that comes from outside with `escape()`.
 */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { business } from './site.mjs';

const require = createRequire(import.meta.url);
const lucideDir = require.resolve('lucide-static/package.json').replace('package.json', 'icons/');

/* ---------- Text ---------- */

export const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** Join template pieces, dropping empty ones. */
export const join = (...parts) => parts.flat(Infinity).filter(Boolean).join('');

/* ---------- Icons ----------
 * Pages use icons by name. The build records every name used on a page
 * and puts only those in a hidden sprite at the top of that page.
 */

const used = new Set();

export const resetIcons = () => used.clear();

export function icon(name, extraClass = '') {
  used.add(name);
  const cls = extraClass ? `aha-icon ${extraClass}` : 'aha-icon';
  return `<svg class="${cls}" aria-hidden="true" focusable="false"><use href="#i-${name}"/></svg>`;
}

const iconAttrs = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';

/** The drawing inside a Lucide icon, without its <svg> wrapper. */
const iconShapes = (name) => {
  const svg = readFileSync(`${lucideDir}${name}.svg`, 'utf8');
  return svg.match(/<svg[^>]*>([\s\S]*)<\/svg>/)[1].replace(/\s+/g, ' ').trim();
};

export function iconSprite() {
  const symbols = [...used].sort().map((name) => `<symbol id="i-${name}" ${iconAttrs}>${iconShapes(name)}</symbol>`);
  return `<svg class="aha-sprite" aria-hidden="true" focusable="false">${symbols.join('')}</svg>`;
}

/**
 * Squarespace code blocks can't share a sprite, so each icon is drawn
 * in place: <use href="#i-phone"/> becomes the phone's own shapes.
 */
export const inlineIcons = (markup) =>
  markup.replace(/<svg class="([^"]*)" aria-hidden="true" focusable="false"><use href="#i-([\w-]+)"\/><\/svg>/g,
    (_, cls, name) => `<svg class="${cls}" aria-hidden="true" focusable="false" ${iconAttrs} width="24" height="24">${iconShapes(name)}</svg>`);

/* ---------- Links and buttons ---------- */

const newTabNote = () => `${icon('external-link', 'aha-icon--ext')}<span class="aha-sr-only"> (opens in a new tab)</span>`;

/**
 * A link. Outside links open in a new tab and say so, for everyone:
 * an icon you can see and words a screen reader reads.
 */
export function link(label, href, { className = '', external = false, current = false, extra = '' } = {}) {
  const attrs = [
    className && `class="${className}"`,
    `href="${href}"`,
    external && 'target="_blank" rel="noopener"',
    current && 'aria-current="page"',
    extra,
  ].filter(Boolean).join(' ');
  return `<a ${attrs}>${label}${external ? newTabNote() : ''}</a>`;
}

/**
 * A button-styled link. One primary (orange) button per section.
 * variant: 'primary' | 'secondary'.
 */
export function button(label, href, { variant = 'primary', iconName, external = false, size, extra } = {}) {
  const classes = ['aha-btn', `aha-btn--${variant}`, size && `aha-btn--${size}`, 'aha-glow'].filter(Boolean).join(' ');
  const inner = join(iconName && icon(iconName), `<span>${label}</span>`);
  return link(inner, href, { className: classes, external, extra });
}

export const callButton = (variant = 'primary') =>
  button(`Call&nbsp;${business.phone.display}`, business.phone.href, { variant, iconName: 'phone' });

/**
 * Opens the "Request service" pop-up. Without the script it goes to the
 * contact form. It's a request, not a booking, so it never says "Book" or "Schedule".
 */
export const requestButton = () =>
  button('Request service', 'contact.html#request', { variant: 'secondary', extra: 'data-aha-request' });

/* ---------- Layout pieces ---------- */

/**
 * A full-width band. tone: 'light' | 'wash' (near white) | 'blue' (light blue) | 'dark'.
 * The id lets the services tabs and in-page links jump to it.
 */
export function section(content, { tone = 'light', id, className = '' } = {}) {
  const classes = ['aha-section', `aha-section--${tone}`, className].filter(Boolean).join(' ');
  const attrs = [`class="${classes}"`, id && `id="${id}"`].filter(Boolean).join(' ');
  return `<section ${attrs}><div class="aha-container">${content}</div></section>`;
}

export const eyebrow = (text) => `<p class="aha-eyebrow">${text}</p>`;

/** Page hero: eyebrow or breadcrumb, the one h1, a lead line and actions. */
/** Licensed and insured, with the state license number (Figma trust/licensed). */
export const trustLine = (text = `Licensed and insured. Georgia license ${business.license.number}`) =>
  `<p class="aha-trust">${icon('shield-check')}<span>${text}</span></p>`;

export function hero({ eyebrow: eye, crumb, title, lead, actions, photo }) {
  const top = crumb
    ? `<nav class="aha-crumb" aria-label="Breadcrumb"><a href="${crumb.href}">${crumb.label}</a><span aria-hidden="true">/</span><span aria-current="page">${crumb.current}</span></nav>`
    : eyebrow(eye);
  const html = section(
    join(top, `<h1>${title}</h1>`, lead && `<p class="aha-lead">${lead}</p>`, actions && `<div class="aha-actions">${actions}</div>`, actions && trustLine()),
    { tone: 'dark', className: photo ? 'aha-hero aha-hero--photo' : 'aha-hero' },
  );
  // Photo behind the text (Figma: Hero photo + Hero fade). It's decoration, so screen readers skip it.
  return photo ? html.replace('><div class="aha-container">', `><div class="aha-hero__photo aha-hero__photo--${photo}" aria-hidden="true"></div><div class="aha-container">`) : html;
}

/** A checklist with green checks. */
export const checklist = (items) =>
  `<ul class="aha-checklist">${items.map((item) => `<li>${icon('check')}<span>${item}</span></li>`).join('')}</ul>`;

/** A row of feature cards: [icon, title, text]. */
export const featureCards = (items, { columns = 4 } = {}) =>
  `<div class="aha-grid aha-grid--${columns}">${items
    .map(([iconName, title, text]) => `<div class="aha-card">${icon(iconName, 'aha-card__icon')}<h3>${title}</h3><p>${text}</p></div>`)
    .join('')}</div>`;

/** A highlighted note. kind: 'warning' | 'info'. */
export const callout = ({ kind = 'warning', iconName, title, text }) =>
  `<div class="aha-callout aha-callout--${kind}"><p class="aha-callout__title">${icon(iconName || (kind === 'warning' ? 'triangle-alert' : 'info'))}${title}</p><p>${text}</p></div>`;

/** Three numbered steps. */
export const steps = (items) =>
  `<ol class="aha-steps">${items.map(([title, text]) => `<li><h3>${title}</h3><p>${text}</p></li>`).join('')}</ol>`;

/**
 * Questions and answers. The first one starts open.
 * An empty answer shows a clear placeholder instead of a guess.
 */
export const faq = (items) =>
  `<div class="aha-faq">${items
    .map(([question, answer], n) => {
      const body = answer ? `<p>${answer}</p>` : '<p class="aha-faq__todo">Answer coming soon.</p>';
      return `<details class="aha-faq__item"${n === 0 ? ' open' : ''}><summary>${question}${icon('plus', 'aha-faq__open')}${icon('minus', 'aha-faq__close')}</summary>${body}</details>`;
    })
    .join('')}</div>`;

/** "Related" links at the bottom of a service page. */
export const related = (items) =>
  section(`<p class="aha-related__title">Related</p><ul class="aha-link-list">${items.map(([label, href]) => `<li><a href="${href}">${label}</a></li>`).join('')}</ul>`, {
    tone: 'wash',
    className: 'aha-related',
  });

/** The call band that closes most pages. */
export const ctaBand = () =>
  section(
    `<div class="aha-cta"><div><h2>Not cooling? Not heating? Let&rsquo;s fix it.</h2><p>Call or text and talk to a real person. ${business.hours.short}.</p></div><div class="aha-actions">${callButton()}${requestButton()}</div></div>`,
    { tone: 'dark', className: 'aha-cta-band' },
  );
