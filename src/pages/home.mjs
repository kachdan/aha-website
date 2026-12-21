/**
 * Home: "What's your system doing?" with quick checks for each answer,
 * then services, reviews, the maintenance plan and the service area.
 */
import { business } from '../site.mjs';
import { button, callButton, checklist, eyebrow, icon, join, requestButton, section, trustLine } from '../html.mjs';
import { planBand, reviewWall } from '../sections.mjs';

/**
 * Quick checks for each symptom. Drafts in the AHA voice: a technician
 * should read them before launch (see README, "Waiting on Victor").
 */
const symptoms = [
  {
    id: 'stopped',
    icon: 'thermometer',
    label: 'Stopped working',
    checks: [
      'The thermostat is on, and set to heat or cool for the season.',
      'The air filter isn&rsquo;t clogged. If it&rsquo;s gray and fuzzy, swap it.',
      'The breaker hasn&rsquo;t tripped. If it trips again, leave it off and call us.',
    ],
    warning: 'Smell gas, or a carbon monoxide alarm is going off? Get everyone out first, then call 911 or your gas company.',
    next: 'More help: <a href="furnace-repair.html">furnace repair</a>, <a href="ac-repair.html">AC repair</a> and <a href="heat-pump-repair.html">heat pump repair</a>.',
  },
  {
    id: 'uneven',
    icon: 'house',
    label: 'Uneven rooms',
    checks: [
      'The vents in that room are open, and not covered by furniture or rugs.',
      'The air filter isn&rsquo;t clogged. A dirty filter starves the far rooms first.',
      'The thermostat fan is set to auto, not on.',
    ],
    next: 'If one room never feels right, the ductwork may need a look, or a <a href="ductless-mini-splits.html">ductless mini split</a> may be the fix.',
  },
  {
    id: 'noise',
    icon: 'triangle-alert',
    label: 'Strange noise',
    checks: [
      'Notice when it happens: when it starts, while it runs, or when it shuts off.',
      'Look at the outdoor unit for sticks or leaves caught in it.',
      'Grinding, screeching or a burning smell? Turn the system off at the thermostat.',
    ],
    next: 'A new noise usually means a part is wearing out. It&rsquo;s cheaper to fix before it quits. More on <a href="furnace-repair.html">furnace repair</a> and <a href="ac-repair.html">AC repair</a>.',
  },
  {
    id: 'leak',
    icon: 'droplets',
    label: 'Leaking water',
    checks: [
      'Turn the system off at the thermostat, so it doesn&rsquo;t make more water.',
      'Check for ice on the copper lines. A clogged filter can freeze them.',
      'Wipe up the water, and keep it away from outlets and the unit&rsquo;s wiring.',
    ],
    next: 'Most leaks come from a clogged drain line or a frozen coil. Both are easier to fix when caught early. More on <a href="ac-repair.html">AC repair</a>.',
  },
  {
    id: 'bill',
    icon: 'credit-card',
    label: 'High power bill',
    checks: [
      'The air filter isn&rsquo;t clogged. It makes the system work harder.',
      'The thermostat schedule still fits when you&rsquo;re home.',
      'The outdoor unit isn&rsquo;t blocked by leaves, grass or bushes.',
    ],
    next: 'Same settings, higher bill, year after year? A tune-up can catch a dirty coil or a worn part that makes the system work harder.',
  },
  {
    id: 'tuneup',
    icon: 'calendar-check',
    label: 'Tune-up time',
    checks: [
      'Two tune-ups a year: one before summer, one before winter.',
      'Change the filter in between. If it&rsquo;s gray and fuzzy, it&rsquo;s time.',
      'Keep the outdoor unit clear of leaves and grass.',
    ],
    next: 'The <a href="maintenance-plan.html">maintenance plan</a> covers both tune-ups, plus 10% off repair service calls.',
  },
];

const picker = () =>
  `<div class="aha-picker" role="group" aria-label="What&rsquo;s your system doing?">${symptoms
    .map(
      ({ id, icon: iconName, label }, n) =>
        `<button class="aha-picker__option aha-glow" type="button" aria-pressed="${n === 0}" aria-controls="answer" data-answer="${id}">${icon(iconName)}<span>${label}</span></button>`,
    )
    .join('')}</div>`;

const answers = () =>
  symptoms
    .map(
      ({ id, label, checks, warning, next }, n) =>
        `<div class="aha-answer__body" id="answer-${id}"${n === 0 ? '' : ' hidden'}><h2>${label}</h2><p class="aha-answer__intro">Three quick things to check first</p>${checklist(checks)}${
          warning ? `<p class="aha-answer__warning">${icon('triangle-alert')}<span>${warning}</span></p>` : ''
        }${next ? `<p class="aha-answer__next">${next}</p>` : ''}</div>`,
    )
    .join('');

const services = [
  ['Repair', 'Heat pumps, furnaces and air conditioners. Our crew finds the problem, explains it, and gives you the price before any work starts.', 'See repairs', 'services.html#heating', 'wrench'],
  ['New systems', 'Replacements, ductless mini splits and dual fuel setups, sized for your house.', 'See new systems', 'services.html#new-systems', 'air-vent'],
  ['Maintenance', 'Two tune-ups a year to keep things running and catch small problems early.', 'See maintenance', 'maintenance-plan.html', 'calendar-check'],
];

export function home() {
  const body = join(
    // Hero with the symptom picker
    `<section class="aha-section aha-section--dark aha-home-hero"><div class="aha-home-hero__photo" aria-hidden="true"></div><div class="aha-container">`,
    `<div class="aha-home-hero__intro">${eyebrow('Heating and cooling in north metro Atlanta')}<h1>What&rsquo;s your system doing?</h1><p class="aha-lead">Tap what sounds right. We&rsquo;ll tell you what to check first, and when to call.</p>${callButton()}${trustLine()}</div>`,
    picker(),
    '</div></section>',
    // The answer
    section(
      `<div class="aha-answer aha-card"><div id="answer" aria-live="polite">${answers()}</div><div class="aha-answer__actions"><p>Still not right? Call or text us. We&rsquo;ll find a time that works.</p>${callButton()}${requestButton()}</div></div>`,
      { tone: 'blue', className: 'aha-answer-band', id: 'answer-band' },
    ),
    // Services
    section(
      join(
        eyebrow('What we do'),
        '<h2>Fix it, replace it, or keep it running</h2>',
        `<div class="aha-grid aha-grid--3">${services
          .map(
            ([title, text, cta, href, iconName]) =>
              `<a class="aha-service-card aha-glow" href="${href}"><h3>${title}</h3><p>${text}</p><span class="aha-service-card__cta">${cta}</span>${icon(iconName, 'aha-service-card__art')}</a>`,
          )
          .join('')}</div>`,
      ),
      { id: 'services', className: 'aha-section--fade' },
    ),
    reviewWall({ label: 'Reviews', heading: 'What customers say', count: 4 }),
    planBand({ tone: 'light' }),
    section(
      `<p class="aha-area-line"><b>Serving north metro Atlanta, from Canton and Marietta to Gainesville, Lawrenceville and Decatur.</b> <span class="aha-muted">Not sure if we reach you? <a href="services.html#area">See the map</a>, or call and ask.</span></p>`,
      { tone: 'wash', className: 'aha-section--slim' },
    ),
  );
  return {
    href: 'index.html',
    title: 'Home',
    description: 'Heating and cooling repair, new systems and maintenance in north metro Atlanta since 2002. Tell us what your system is doing and we\u2019ll help.',
    section: 'Home',
    body,
  };
}
