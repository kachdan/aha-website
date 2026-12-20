/**
 * Business facts. One source of truth: every page reads from here,
 * so a new phone number or new hours change in one place.
 *
 * Only confirmed facts belong in this file. Anything still waiting on
 * Victor is listed in README.md under "Waiting on Victor".
 */

export const business = {
  name: 'Alternative Heating & Air',
  legalName: 'Alternative Heating & Air, Inc.',
  since: 2002,
  // Checked December 20, 2026 on the state lookup: Victor Shvets, Conditioned Air
  // Contractor, Restricted (Class I), active through November 30, 2027.
  // Georgia law (O.C.G.A. 43-14-9) asks for the number on advertising.
  license: {
    number: 'CR109339',
    lookup: 'https://goals.sos.ga.gov/GASOSOneStop/s/licensee-search',
  },
  phone: {
    display: '404.732.6500',
    href: 'tel:4047326500',
  },
  email: 'service@alternativeheatingair.com',
  address: {
    street: '1040 Haw Creek Drive',
    city: 'Cumming',
    region: 'GA',
    postalCode: '30041',
  },
  hours: {
    short: 'Monday to Friday 8 to 5, Saturday 10 to 2',
    compact: 'Mon to Fri 8 to 5, Sat 10 to 2',
    sentence: 'Monday to Friday 8 to 5, and Saturday 10 to 2.',
    lines: ['Mon to Fri, 8 AM to 5 PM', 'Sat, 10 AM to 2 PM'],
  },
  serviceArea: [
    'Cumming',
    'Suwanee',
    'Johns Creek',
    'Alpharetta',
    'Duluth',
    'Sugar Hill',
    'Buford',
    'Lawrenceville',
  ],
  rating: { score: '5.0', source: 'Google' },
};

/**
 * The "Request service" pop-up (Figma exploration R1).
 * A request, not a booking: nobody picks a time slot, so the pop-up
 * promises a call or text back and says so plainly.
 */
export const request = {
  /** Where requests go. Empty on the preview, so nothing is sent. */
  endpoint: '',
  /** What we promise during business hours (Dan, December 19, 2026). */
  promise: 'within an hour',
  /** Same problems as the home page picker, plus a way out. */
  problems: [
    { id: 'stopped', icon: 'thermometer', label: 'Stopped working' },
    { id: 'uneven', icon: 'house', label: 'Uneven rooms' },
    { id: 'noise', icon: 'triangle-alert', label: 'Strange noise' },
    { id: 'leak', icon: 'droplets', label: 'Leaking water' },
    { id: 'bill', icon: 'credit-card', label: 'High power bill' },
    { id: 'tuneup', icon: 'calendar-check', label: 'Tune-up time' },
    { id: 'other', icon: 'wrench', label: 'Something else' },
  ],
  systems: [
    { id: 'heating', icon: 'flame', label: 'Heating' },
    { id: 'cooling', icon: 'snowflake', label: 'Cooling' },
    { id: 'ductless', icon: 'air-vent', label: 'Ductless mini split' },
    { id: 'unsure', icon: 'info', label: 'Not sure' },
  ],
  running: ['Yes, but not working right', 'No, it won&rsquo;t turn on', 'Not sure'],
  when: ['As soon as possible', 'This week', 'I&rsquo;m flexible'],
  timeOfDay: ['Morning', 'Afternoon', 'Saturday'],
  /**
   * ZIP codes of the service area cities, so the pop-up can say "Good news".
   * A ZIP that isn't listed is never turned away: we just confirm it when we call.
   */
  areaZips: {
    30028: 'Cumming', 30040: 'Cumming', 30041: 'Cumming',
    30024: 'Suwanee',
    30022: 'Johns Creek', 30097: 'Johns Creek',
    30004: 'Alpharetta', 30005: 'Alpharetta', 30009: 'Alpharetta',
    30096: 'Duluth',
    30518: 'Sugar Hill',
    30519: 'Buford',
    30043: 'Lawrenceville', 30044: 'Lawrenceville', 30045: 'Lawrenceville', 30046: 'Lawrenceville',
  },
  /** Which answer comes in already picked, by page. */
  pageDefaults: {
    'furnace-repair': { system: 'heating' },
    'heat-pump-repair': { system: 'heating' },
    'ac-repair': { system: 'cooling' },
    'ductless-mini-splits': { system: 'ductless' },
    'maintenance-plan': { problem: 'tuneup' },
  },
};

/** Outside links. Each one opens in a new tab and gets the external-link icon. */
export const links = {
  googleReviews: 'https://www.google.com/search?q=Alternative+Heating+%26+Air+Cumming+GA+reviews',
  leaveReview: 'https://g.page/r/CTuFw7wgQi-7EBM/review',
  financing: 'https://www.payzer.com/index.php/Account/FinancingOptions/b/5870',
  map: 'https://www.google.com/maps/search/?api=1&query=1040+Haw+Creek+Drive+Cumming+GA+30041',
  openStreetMap: 'https://www.openstreetmap.org/copyright',
  facebook: 'https://www.facebook.com/alternativeheatingairga',
};

/** The six top-level menu items. Services also opens the services menu. */
export const mainNav = [
  { label: 'Home', href: 'index.html' },
  { label: 'About', href: 'about.html' },
  { label: 'Services', href: 'services.html' },
  { label: 'Reviews', href: 'reviews.html' },
  { label: 'Financing', href: 'financing.html' },
  { label: 'Contact', href: 'contact.html' },
];

/** Groups inside the Services menu. */
export const servicesMenu = [
  {
    heading: 'Repair',
    items: [
      { icon: 'flame', label: 'Furnace repair', href: 'furnace-repair.html' },
      { icon: 'thermometer', label: 'Heat pump repair', href: 'heat-pump-repair.html' },
      { icon: 'snowflake', label: 'AC repair', href: 'ac-repair.html' },
    ],
  },
  {
    heading: 'New systems and more',
    items: [
      { icon: 'air-vent', label: 'New heating and cooling systems', href: 'new-systems.html' },
      { icon: 'wind', label: 'Ductless mini splits', href: 'ductless-mini-splits.html' },
      { icon: 'droplets', label: 'Air and controls', href: 'services.html#air' },
      { icon: 'calendar-check', label: 'Maintenance plan', href: 'maintenance-plan.html' },
    ],
  },
];

export const footerNav = {
  company: mainNav,
  policies: [
    { label: 'Privacy Policy', href: 'privacy-policy.html' },
    { label: 'Terms of Use', href: 'terms-of-use.html' },
    { label: 'Accessibility', href: 'accessibility.html' },
  ],
};

/**
 * The GitHub Pages copy is a preview for review only. It must stay out of
 * search results so it never competes with the real site.
 */
export const preview = {
  noindex: true,
  /** GitHub Pages serves the repo under this folder. */
  basePath: '/aha-website/',
  formNote: "This preview doesn't send messages. On the real site, this goes straight to the office.",
};
