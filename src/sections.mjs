/**
 * Sections that appear on more than one page.
 */
import { readFileSync } from 'node:fs';
import { business, links } from './site.mjs';
import { button, eyebrow, icon, join, link, section } from './html.mjs';

/* ---------- Service area map ----------
 * Victor's service area outline (call on December 20, 2026), with
 * highways and lakes from Natural Earth (public domain). Towns placed by
 * their real coordinates. The frame covers latitude 33.64 to 34.42 and
 * longitude -84.84 to about -83.635, drawn at 640 by 500 with the
 * longitude scaled for this latitude, so the shapes aren't stretched.
 */

const mapBase = readFileSync(new URL('./content/map-base.svg', import.meta.url), 'utf8');
const frame = { west: -84.84, east: -83.63529, south: 33.64, north: 34.42 };
const towns = [
  // [name, latitude, longitude, label side, label side on small screens (null hides the pin there)]
  ['Canton', 34.2368, -84.4908, 'right', 'right'],
  ['Woodstock', 34.1015, -84.5194, 'left', null],
  ['Marietta', 33.9526, -84.5499, 'left', 'left'],
  ['Smyrna', 33.884, -84.5144, 'left', null],
  ['Roswell', 34.0232, -84.3616, 'left', null],
  ['Alpharetta', 34.0754, -84.2941, 'right', 'right'],
  ['Johns Creek', 34.0289, -84.1986, 'right', null],
  ['Sandy Springs', 33.9304, -84.3733, 'right', null],
  ['Cumming', 34.2073, -84.1402, 'right', 'right'],
  ['Buford', 34.1207, -84.0044, 'right', null],
  ['Gainesville', 34.2979, -83.8241, 'left', 'left'],
  ['Lawrenceville', 33.9562, -83.988, 'right', 'left'],
  ['Snellville', 33.8573, -84.0199, 'right', null],
  ['Decatur', 33.7748, -84.2963, 'right', null],
  ['Atlanta', 33.749, -84.388, 'left', 'left'],
];
const pct = (n) => `${n.toFixed(2)}%`;
const x = (lon) => ((lon - frame.west) / (frame.east - frame.west)) * 100;
const y = (lat) => ((frame.north - lat) / (frame.north - frame.south)) * 100;

const pin =
  '<svg class="aha-map__pin" viewBox="0 0 24 32" aria-hidden="true" focusable="false"><path d="M12 0C5.4 0 0 5.2 0 11.7 0 20.5 12 32 12 32s12-11.5 12-20.3C24 5.2 18.6 0 12 0z"/><circle cx="12" cy="11.5" r="4.2"/></svg>';

function townClass(side, small) {
  if (small === null) return `aha-map__town aha-map__town--${side} aha-map__town--hide-small`;
  return `aha-map__town aha-map__town--${side}${small !== side ? ` aha-map__town--${small}-small` : ''}`;
}

function serviceAreaMap() {
  const pins = towns
    .map(([name, lat, lon, side, small]) => `<li class="${townClass(side, small)}" style="left:${pct(x(lon))};top:${pct(y(lat))}">${pin}<span>${name}</span></li>`)
    .join('');
  // [label, key, left %, top %, angle in degrees, shown on small screens]
  const roads = [
    ['Lake Lanier', 'lake', 64, 3.6, 0, false],
    ['Lake Allatoona', 'lake', 13, 23, 0, false],
    ['I-75', 'road', 15, 45, 25, true],
    ['GA 400', 'road', 53, 32.2, -55, false],
    ['I-85', 'road', 91, 37.5, -16, true],
    ['I-985', 'road', 83, 20, -60, false],
    ['I-20', 'road', 13, 86, -21, false],
  ]
    .map(([label, key, left, top, angle, small]) =>
      `<span class="aha-map__label aha-map__label--${key}${small ? '' : ' aha-map__label--hide-small'}" style="--x:${left}%;--y:${top}%;--angle:${angle}deg">${label}</span>`)
    .join('');
  return join(
    '<figure class="aha-map" aria-label="Service area map">',
    `<svg class="aha-map__base" viewBox="0 0 640 500" preserveAspectRatio="none" aria-hidden="true" focusable="false">${mapBase}</svg>`,
    `<div class="aha-map__labels" aria-hidden="true">${roads}</div>`,
    `<ul class="aha-map__towns" aria-label="Towns on the map">${pins}</ul>`,
    `<figcaption>Map data: ${link('Natural Earth', links.naturalEarth, { external: true })}</figcaption>`,
    '</figure>',
  );
}

export const serviceArea = () =>
  section(
    `<div class="aha-area"><div>${eyebrow('Where we work')}<h2>North metro Atlanta, and nearby</h2><p class="aha-muted">Based in ${business.address.city}. We cover most of ${business.serviceCounties}, plus south Hall and the city of Atlanta. Not sure if we reach you? Call and ask.</p><p class="aha-area__towns">Including ${business.serviceArea.slice(0, -1).join(', ')} and ${business.serviceArea.at(-1)}.</p></div>${serviceAreaMap()}</div>`,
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

/**
 * One featured review and the rest beside it, on navy (design E5).
 * The Reviews page shows all of them; Home and About show the first four.
 */
export function reviewWall({ label = 'More reviews', heading = 'In their words', count = reviews.length } = {}) {
  const [[leadName, leadQuote], ...rest] = reviews.slice(0, count);
  return section(
    join(
      '<div class="aha-reviews__top">',
      `<div>${eyebrow(label)}<h2>${heading}</h2></div>`,
      `<p class="aha-rating"><b>${business.rating.score}</b>${stars(`Rated ${business.rating.score} out of 5`)}<span>on ${business.rating.source}, from more than 300 reviews</span></p>`,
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
  ['credit-card', '10% off repair service calls', 'Doesn&rsquo;t apply to new system installs or to your plan&rsquo;s own tune-up visits.'],
  ['clock', 'Priority service', 'Plan members move up the list.'],
];

/** Navy by default. The home page uses the light version so it doesn't sit navy against the navy reviews band. */
export const planBand = ({ tone = 'dark' } = {}) =>
  section(
    join(
      eyebrow('Maintenance plan'),
      '<h2>Small checkups beat big repairs</h2>',
      '<p class="aha-lead">One plan, three things you&rsquo;ll actually use.</p>',
      `<div class="aha-grid aha-grid--3 aha-perks">${planPerks
        .map(([iconName, title, text]) => `<div><span class="aha-tile">${icon(iconName)}</span><h3>${title}</h3><p>${text}</p></div>`)
        .join('')}</div>`,
      button('See the maintenance plan', 'maintenance-plan.html'),
    ),
    { tone, className: tone === 'dark' ? 'aha-plan' : 'aha-plan aha-plan--light', id: 'plan' },
  );

