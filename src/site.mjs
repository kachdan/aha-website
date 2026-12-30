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
    // Opens Victor's own license record on the state's GOALS lookup (Dan, December 21, 2026).
    // The same record id came up on December 20 and 21, so it holds across visits.
    // If the state ever breaks it, fall back to the plain search page:
    // https://goals.sos.ga.gov/GASOSOneStop/s/licensee-search
    lookup: 'https://goals.sos.ga.gov/GASOSOneStop/s/licensee-search?selectedlicenseId=srZqBA6rt4hyo%252FgaMnZPngRzcTYMwde0sHRfZVeEusj4%252Fz5TQe4R5K6QfhV9sRRd&searchType=Individual',
  },
  phone: {
    display: '404.732.6500',
    href: 'tel:4047326500',
  },
  email: 'service@alternativeheatingair.com',
  // No street address on the site (Dan, December 22, 2026). The shop is in Cumming, but the business
  // stays on its UPS mailbox address for now, and the Google listing shows only the service area.
  // The Facebook page shows no address either.
  address: {
    city: 'Cumming',
    region: 'GA',
  },
  hours: {
    // Saturday is for emergencies only, with a $200 visit (Victor, via Dan, December 21, 2026; OK to show).
    // The structured data below keeps Saturday 10 to 2 so it matches the Google listing.
    short: 'Monday to Friday 8 to 5. Saturday, emergencies only, 10 to 2, with a $200 visit',
    weekdays: 'Monday to Friday 8 to 5',
    compact: 'Mon to Fri 8 to 5, Sat emergencies only',
    sentence: 'Monday to Friday, 8 to 5. Saturday, emergencies only, 10 to 2, with a $200 visit.',
    lines: ['Mon to Fri, 8 AM to 5 PM', 'Sat, emergencies only', '10 AM to 2 PM, $200 visit'],
  },
  /** Victor's service area (call on December 20, 2026). Towns in the order the site lists them. */
  serviceCounties: 'Cherokee, Cobb, Forsyth, north Fulton, Gwinnett and DeKalb',
  serviceArea: [
    'Canton', 'Woodstock', 'Kennesaw', 'Marietta', 'Smyrna', 'Roswell', 'Milton',
    'Alpharetta', 'Johns Creek', 'Sandy Springs', 'Dunwoody', 'Cumming', 'Suwanee',
    'Duluth', 'Buford', 'Flowery Branch', 'Gainesville', 'Lawrenceville', 'Snellville',
    'Tucker', 'Decatur',
  ],
  rating: { score: '5.0', source: 'Google' },
};

/** Turns { Town: [zip, ...] } into { zip: Town }. */
const zipsByTown = (towns) => Object.fromEntries(Object.entries(towns).flatMap(([town, zips]) => zips.map((zip) => [zip, town])));

/**
 * The "Request service" pop-up (Figma exploration R1).
 * A request, not a booking: nobody picks a time slot, so the pop-up
 * promises a call or text back and says so plainly.
 */
export const request = {
  /**
   * Where requests go: the Google script in service@ (see google-script/README.md).
   * This sends for real, from the preview too. Empty it and the form sends nothing and says so.
   */
  endpoint: 'https://script.google.com/macros/s/AKfycbw4vq-q37lq-cBzyeb8Oj-tGjqDEo1eU-gzv_Trb78P8pjm7T_14pZoAxfvVWKk3gaq/exec',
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
  timeOfDay: ['Morning', 'Afternoon', 'Any time'],
  /**
   * ZIP codes inside Victor's service area outline, so the pop-up can say
   * "Good news". Built from the ZIP centroids inside the outline, plus a few
   * set by hand (Johns Creek, Sugar Hill, Sandy Springs, Dunwoody, Gainesville).
   * A ZIP that isn't listed is never turned away: we just confirm it when we call.
   */
  /**
   * ZIP codes just outside Victor's outline, within about 15 miles, plus a few inside it that
   * aren't in the list above (PO boxes). These get "we'll confirm". Any other ZIP gets a
   * friendly heads-up that it looks outside the area (Dan, December 21, 2026). Built from
   * the same zipcodes data as areaZips; the script isn't in the repo.
   */
  nearZips: {
    '30012': 'Conyers', '30013': 'Conyers', '30018': 'Jersey', '30034': 'Decatur', '30035': 'Decatur',
    '30038': 'Lithonia', '30054': 'Oxford', '30058': 'Lithonia', '30073': 'Decatur', '30074': 'Redan',
    '30081': 'Smyrna', '30094': 'Conyers', '30106': 'Austell', '30107': 'Ball Ground', '30120': 'Cartersville',
    '30121': 'Cartersville', '30122': 'Lithia Springs', '30123': 'Cassville', '30126': 'Mableton', '30127': 'Powder Springs',
    '30132': 'Dallas', '30133': 'Douglasville', '30134': 'Douglasville', '30135': 'Douglasville', '30137': 'Emerson',
    '30141': 'Hiram', '30143': 'Jasper', '30148': 'Marble Hill', '30151': 'Nelson', '30154': 'Douglasville',
    '30157': 'Dallas', '30168': 'Austell', '30171': 'Rydal', '30177': 'Tate', '30178': 'Taylorsville',
    '30183': 'Waleska', '30184': 'White', '30213': 'Fairburn', '30236': 'Jonesboro', '30260': 'Morrow',
    '30272': 'Red Oak', '30273': 'Rex', '30274': 'Riverdale', '30281': 'Stockbridge', '30288': 'Conley',
    '30291': 'Union City', '30294': 'Ellenwood', '30296': 'Riverdale', '30297': 'Forest Park', '30315': 'Atlanta',
    '30316': 'Atlanta', '30320': 'Atlanta', '30330': 'Atlanta', '30331': 'Atlanta', '30336': 'Atlanta',
    '30337': 'Atlanta', '30344': 'Atlanta', '30349': 'Atlanta', '30354': 'Atlanta', '30386': 'Atlanta',
    '30506': 'Gainesville', '30510': 'Alto', '30527': 'Clermont', '30533': 'Dahlonega', '30534': 'Dawsonville',
    '30543': 'Gillsville', '30547': 'Homer', '30549': 'Jefferson', '30554': 'Lula', '30558': 'Maysville',
    '30564': 'Murrayville', '30567': 'Pendergrass', '30575': 'Talmo', '30596': 'Alto', '30597': 'Dahlonega',
    '30620': 'Bethlehem', '30622': 'Bogart', '30641': 'Good Hope', '30645': 'High Shoals', '30655': 'Monroe',
    '30656': 'Monroe', '30666': 'Statham', '30680': 'Winder', '39901': 'Atlanta',
  },
  areaZips: zipsByTown({
    Acworth: [30101, 30102],
    Alpharetta: [30004, 30005, 30009, 30023],
    Atlanta: [
      30301, 30302, 30303, 30304, 30305, 30306, 30307, 30308, 30309, 30310,
      30311, 30312, 30313, 30314, 30317, 30318, 30319, 30321, 30322, 30324,
      30325, 30326, 30327, 30329, 30332, 30333, 30334, 30339, 30340, 30341,
      30342, 30343, 30345, 30346, 30347, 30348, 30353, 30355, 30356, 30357,
      30358, 30359, 30360, 30361, 30362, 30363, 30364, 30366, 30368, 30369,
      30370, 30371, 30374, 30375, 30376, 30377, 30378, 30379, 30380, 30384,
      30385, 30387, 30388, 30389, 30390, 30392, 30394, 30396, 30398, 30399,
      31106, 31107, 31119, 31120, 31126, 31131, 31136, 31139, 31141, 31145,
      31146, 31150, 31156, 31191, 31192, 31193, 31195, 31196, 31197, 31198,
      31199,
    ],
    Auburn: [30011],
    'Avondale Estates': [30002],
    Braselton: [30517],
    Buford: [30515, 30519],
    Canton: [30114, 30115, 30169],
    'Chestnut Mountain': [30502],
    Clarkdale: [30111],
    Clarkston: [30021],
    Cumming: [30028, 30040, 30041],
    Dacula: [30019],
    Decatur: [30030, 30031, 30032, 30033, 30036, 30037],
    Duluth: [30026, 30029, 30095, 30096, 30098, 30099],
    Dunwoody: [30338],
    'Flowery Branch': [30542],
    Gainesville: [30501, 30503, 30504, 30507],
    Grayson: [30017],
    'Holly Springs': [30142],
    Hoschton: [30548],
    'Johns Creek': [30022, 30097],
    Kennesaw: [30144, 30152, 30156, 30160, 31144],
    Lawrenceville: [30042, 30043, 30044, 30045, 30046, 30049],
    Lebanon: [30146],
    Lilburn: [30047, 30048],
    Loganville: [30052],
    Marietta: [
      30006, 30007, 30008, 30060, 30061, 30062, 30063, 30064, 30065, 30066,
      30067, 30068, 30069, 30090,
    ],
    Norcross: [30003, 30010, 30071, 30091, 30092, 30093],
    Oakwood: [30566],
    'Pine Lake': [30072],
    Roswell: [30075, 30076, 30077],
    'Sandy Springs': [30328, 30350],
    Scottdale: [30079],
    Smyrna: [30080, 30082],
    Snellville: [30039, 30078],
    'Stone Mountain': [30083, 30086, 30087, 30088],
    'Sugar Hill': [30518],
    Suwanee: [30024],
    Tucker: [30084, 30085],
    Woodstock: [30188, 30189],
  }),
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
  googleReviews: 'https://www.google.com/maps?cid=13488072117371241787',
  leaveReview: 'https://g.page/r/CTuFw7wgQi-7EBM/review',
  wisetackTerms: 'https://www.wisetack.com/faqs',
  naturalEarth: 'https://www.naturalearthdata.com/',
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
