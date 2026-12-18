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
