/**
 * Sections that appear on more than one page.
 */
import { readFileSync } from 'node:fs';
import { business, links } from './site.mjs';
import { button, eyebrow, icon, join, link, section } from './html.mjs';

/* ---------- Service area map ----------
 * Highways and Lake Lanier traced from OpenStreetMap, towns placed by
 * their real coordinates. The map frame covers
 * longitude -84.32 to -83.90 and latitude 33.92 to 34.26.
 */

const mapBase = readFileSync(new URL('./content/map-base.svg', import.meta.url), 'utf8');
const frame = { west: -84.32, east: -83.9, south: 33.92, north: 34.26 };
const towns = [
  // [name, latitude, longitude, label side, label side on small screens]
  ['Cumming', 34.20694, -84.13917, 'right'],
  ['Alpharetta', 34.0725, -84.25833, 'right'],
  ['Johns Creek', 34.03333, -84.20278, 'right'],
  ['Duluth', 34.00528, -84.14917, 'right'],
  ['Suwanee', 34.05083, -84.06861, 'left', 'right'],
  ['Sugar Hill', 34.085962, -84.03397, 'right'],
  ['Buford', 34.13639, -84.03306, 'right'],
  ['Lawrenceville', 33.95222, -83.99333, 'left'],
];
const pct = (n) => `${n.toFixed(2)}%`;
const x = (lon) => ((lon - frame.west) / (frame.east - frame.west)) * 100;
const y = (lat) => ((frame.north - lat) / (frame.north - frame.south)) * 100;

const pin =
  '<svg class="aha-map__pin" viewBox="0 0 24 32" aria-hidden="true" focusable="false"><path d="M12 0C5.4 0 0 5.2 0 11.7 0 20.5 12 32 12 32s12-11.5 12-20.3C24 5.2 18.6 0 12 0z"/><circle cx="12" cy="11.5" r="4.2"/></svg>';

function serviceAreaMap() {
  const pins = towns
    .map(([name, lat, lon, side, small = side]) => `<li class="aha-map__town aha-map__town--${side}${small !== side ? ` aha-map__town--${small}-small` : ''}" style="left:${pct(x(lon))};top:${pct(y(lat))}">${pin}<span>${name}</span></li>`)
    .join('');
  // [label, key, left %, top %, and on small screens where the big spot is crowded: left %, top %]
  const roads = [
    ['Lake Lanier', 'lake', 77, 7.5],
    ['GA 400', 'ga400', 25, 43.7, 30.7, 32],
    ['I-85', 'i85', 53, 76.5, 32, 95],
    ['I-985', 'i985', 93, 27.3],
  ]
    .map(([label, key, left, top, smallLeft = left, smallTop = top]) =>
      `<span class="aha-map__label aha-map__label--${key}" style="--x:${left}%;--y:${top}%;--x-small:${smallLeft}%;--y-small:${smallTop}%">${label}</span>`)
    .join('');
  return join(
    '<figure class="aha-map" aria-label="Service area map">',
    `<svg class="aha-map__base" viewBox="0 0 620 520" preserveAspectRatio="none" aria-hidden="true" focusable="false">${mapBase}</svg>`,
    `<div class="aha-map__labels" aria-hidden="true">${roads}</div>`,
    `<ul class="aha-map__towns" aria-label="Towns we serve">${pins}</ul>`,
    `<figcaption>&copy; ${link('OpenStreetMap', links.openStreetMap, { external: true })} contributors</figcaption>`,
    '</figure>',
  );
}

export const serviceArea = () =>
  section(
    `<div class="aha-area"><div>${eyebrow('Where we work')}<h2>North of Atlanta, and nearby</h2><p class="aha-muted">Based in ${business.address.city}. Not sure if we reach you? Call and ask.</p></div>${serviceAreaMap()}</div>`,
    { id: 'area', tone: 'blue' },
  );

/* ---------- Reviews ----------
 * Opening lines from reviews on the current site. First name and last
 * initial only.
 */

export const reviews = [
  ['Robert P.', 'I love that this company shows up when they say they will be there.'],
  ['Eric H.', 'I have been using Alternative exclusively since 2012.'],
  ['Sofia S.', 'They are extremely professional, timely, and well-priced.'],
  ['Eric P.', 'It would be crazy to not work with this company! Super nice people and quick to solve.'],
  ['Junction at Vinings', 'Alternative Heating &amp; Air deserves nothing under 5-star review.'],
  ['Vadim P.', 'For the money, you can&rsquo;t beat these guys.'],
];

const initials = (name) => (name.startsWith('Junction') ? 'JV' : name.split(' ').map((w) => w[0]).join('').slice(0, 2));

const starPath = 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z';
const stars = (label = '5 out of 5 stars') =>
  `<span class="aha-stars" role="img" aria-label="${label}">${`<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${starPath}"/></svg>`.repeat(5)}</span>`;

const avatar = (name) => `<span class="aha-avatar" aria-hidden="true">${initials(name)}</span>`;

/** Short version for the home page: three cards. */
export const reviewCards = () =>
  section(
    join(
      eyebrow('Reviews'),
      '<h2>What customers say</h2>',
      '<div class="aha-grid aha-grid--3">',
      reviews.slice(0, 3).map(([name, quote]) => `<figure class="aha-card aha-quote"><blockquote><p>&ldquo;${quote}&rdquo;</p></blockquote><figcaption><b>${name}</b><span>Customer</span></figcaption></figure>`),
      '</div>',
      `<div class="aha-actions aha-actions--after">${button('See all reviews on Google', links.googleReviews, { variant: 'secondary', external: true })}</div>`,
    ),
    { tone: 'blue', id: 'reviews', className: 'aha-review-cards' },
  );

/** Full version: one featured review and the rest beside it, on navy. */
export function reviewWall() {
  const [[leadName, leadQuote], ...rest] = reviews;
  return section(
    join(
      '<div class="aha-reviews__top">',
      `<div>${eyebrow('More reviews')}<h2>In their words</h2></div>`,
      `<p class="aha-rating"><b>${business.rating.score}</b>${stars(`Rated ${business.rating.score} out of 5`)}<span>on ${business.rating.source}</span></p>`,
      '</div>',
      '<div class="aha-reviews__grid">',
      `<figure class="aha-review-feature"><span class="aha-review-feature__mark" aria-hidden="true">&ldquo;</span><blockquote><p>${leadQuote}</p></blockquote><figcaption>${avatar(leadName)}<span><b>${leadName}</b>${stars()}</span></figcaption></figure>`,
      '<div class="aha-review-list">',
      rest.map(([name, quote]) => `<figure class="aha-review">${avatar(name)}<blockquote><p>&ldquo;${quote}&rdquo;</p></blockquote><figcaption><b>${name}</b>${stars()}</figcaption></figure>`),
      '</div></div>',
      '<div class="aha-actions aha-actions--after">',
      button('Worked with us? Leave a review', links.leaveReview, { variant: 'secondary', external: true }),
      link('See all reviews on Google', links.googleReviews, { className: 'aha-text-link', external: true }),
      '</div>',
    ),
    { tone: 'dark', className: 'aha-reviews', id: 'reviews' },
  );
}

/* ---------- Maintenance plan band ---------- */

const planPerks = [
  ['calendar-check', 'Two tune-ups', 'We check the system before the weather turns, hot or cold.'],
  ['credit-card', '10% off service calls', 'On future service calls while you&rsquo;re on the plan.'],
  ['clock', 'Priority service', 'Plan members move up the list.'],
];

export const planBand = () =>
  section(
    join(
      eyebrow('Maintenance plan'),
      '<h2>Small checkups beat big repairs</h2>',
      '<p class="aha-lead">One plan, three things you&rsquo;ll actually use.</p>',
      `<div class="aha-grid aha-grid--3 aha-perks">${planPerks
        .map(([iconName, title, text]) => `<div><span class="aha-tile">${icon(iconName)}</span><h3>${title}</h3><p>${text}</p></div>`)
        .join('')}</div>`,
      button('Ask about a plan', 'maintenance-plan.html'),
    ),
    { tone: 'dark', className: 'aha-plan', id: 'plan' },
  );

