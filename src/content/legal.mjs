/**
 * Plain-language policy pages, draft 2 (December 19, 2026), with Clarity added December 30.
 * Only what the site really does at launch. Not reviewed by a lawyer yet:
 * see claude/policy-pages-draft-2026-12-19.md in the AHA project.
 *
 * Each page is a lead paragraph followed by titled sections. Links are
 * written [label](address) and open in a new tab with the external-link icon.
 * When a tracking tool is added or removed, update the Privacy Policy and
 * that page's date in the same change.
 */

/** Clarity went live December 31, 2026 (clarityId in site.js). Turn both off together. */
const clarityOn = true;

export const legalPages = [
  {
    slug: 'privacy-policy',
    updated: 'December 31, 2026',
    title: 'Privacy Policy',
    lead: 'Alternative Heating & Air, Inc. runs this website. This page explains what we collect when you use the site or get in touch, why we collect it, and who else sees it. The short version: we use your information to take care of your heating and cooling, and we never sell it.',
    sections: [
      ['What you tell us', 'When you request service on this site, we get your answers: what\u2019s going on, which system, whether it\u2019s running, your ZIP code, and when you\u2019d like us out. We also get your first name and phone number, plus your email and notes if you add them. Your answers aren\u2019t sent until you press Request service. When you call, text or email us, we get what you share.'],
      ['How we use it', 'To call or text you back, set up a visit, do the work, send your invoice, and follow up on work we did. We don\u2019t sell or rent your information, and we don\u2019t share what you tell us with anyone for their own marketing.'],
      ['Text messages', 'If you choose text, we text you about your request and your service, like setting up a time. How often depends on your service. Message and data rates may apply. Reply STOP to stop, or HELP for help. We never share your mobile number or your permission to text with anyone for their marketing.'],
      ['Who else sees it', 'Only the companies that help us run the business, and only for that. Google runs our business email and keeps your requests. Squarespace hosts this website. Our office software helps us schedule visits and send invoices. If you apply for financing, you share your information with the financing company directly, under their own privacy policy. We also share information when the law requires it.'],
      ['Website visits and cookies', 'Like most websites, ours keeps basic visit data: the pages viewed, the type of device and browser, and how the visit started, like a Google search. We use Google Analytics to see which pages help people. We also count taps, like on the phone number or a problem on our home page, and how many people start and finish the request form, without your answers. Squarespace keeps similar visit counts. These tools use cookies, small files your browser saves.'],
      ...(clarityOn ? [['Microsoft Clarity', 'We also use Microsoft Clarity to see how people use this site, like where they tap, how far they scroll, and replays of visits. It helps us find what\u2019s confusing and fix it. What you type in the request form is hidden, so it isn\u2019t in those replays. Clarity uses cookies and similar tools, and Microsoft gets that visit data too. Microsoft may use it for its own purposes, including advertising. The [Microsoft Privacy Statement](https://www.microsoft.com/privacy/privacystatement) explains how.']] : []),
      ['Google Ads', 'We run Google Ads. A Google tag on this site tells us when an ad leads to a call or a request, and Google may use cookies to show our ads to people who have visited the site. You can turn off ad personalization in [My Ad Center](https://myadcenter.google.com), stop Google Analytics with Google\u2019s [opt-out add-on](https://tools.google.com/dlpage/gaoptout), and block or clear cookies in your browser.'],
      ['Children', 'This site isn\u2019t meant for children under 13, and we don\u2019t knowingly collect their information.'],
      ['How long we keep it, and keeping it safe', 'We keep service records as long as we need them for your service history and our business records, or as long as the law requires. We only use well-known services to store your information, and only the people who need it can see it.'],
      ['Your choices', 'You can ask what we have about you, and ask us to correct or delete it. Call or text 404.732.6500, or email service@alternativeheatingair.com. We may need to keep some records, like invoices, when the law requires it.'],
      ['Changes', 'If we change how we handle information, we\u2019ll update this page and the date at the top.'],
    ],
  },
  {
    slug: 'terms-of-use',
    updated: 'December 19, 2026',
    title: 'Terms of Use',
    lead: 'These terms cover using this website. By using it, you agree to them. Work we do at your home is covered by your estimate or invoice, not by this page.',
    sections: [
      ['What this site is for', 'General information about heating and cooling, and about us. It can help you decide what to check and when to call. It doesn\u2019t replace a technician looking at your system.'],
      ['Requests and appointments', 'Sending a request isn\u2019t a booked appointment. We call or text to confirm a time that works for you.'],
      ['Prices and offers', 'Nothing on this site is a quote. We give you the price and your options after we see your system.'],
      ['Safety', 'If you smell gas, leave the house first, then call 911 or your gas company. If a carbon monoxide alarm goes off, get everyone outside and call 911. The tips on this site are basic checks, and they don\u2019t replace a technician.'],
      ['Text messages', 'If you choose text, we text you about your request and your service. How often depends on your service. Message and data rates may apply. Reply STOP to stop, or HELP for help. Carriers aren\u2019t responsible for late or missing messages. Our Privacy Policy explains how we handle your number.'],
      ['Links to other sites', 'Some links go to other companies, like Google, Facebook or our financing partner. We don\u2019t control those sites, and their own terms apply.'],
      ['Our content', 'The logo, text and photos on this site belong to Alternative Heating & Air, Inc., or are used with permission. Please don\u2019t copy them without asking.'],
      ['Using the site fairly', 'Please don\u2019t misuse the site, like sending spam through the form or trying to break it.'],
      ['No guarantees about the site', 'We work to keep this site accurate and running, but we can\u2019t promise it will always be error free or available. As far as the law allows, we\u2019re not responsible for losses from using the site or relying on its general information.'],
      ['Georgia law', 'These terms follow the laws of the State of Georgia.'],
      ['Changes', 'We may update these terms. The date at the top shows the latest version.'],
      ['Questions', 'Call or text 404.732.6500, or email service@alternativeheatingair.com.'],
    ],
  },
  {
    slug: 'accessibility',
    updated: 'December 19, 2026',
    title: 'Accessibility',
    lead: 'We want everyone to be able to use this website, including people who use a screen reader, a keyboard, voice control or zoom.',
    sections: [
      ['Our goal', 'We work to meet the Web Content Accessibility Guidelines (WCAG) 2.1 at level AA, the widely used standard for accessible websites.'],
      ['What we did', 'Text has strong contrast. The site is built to work with a keyboard, and you can always see where you are on the page. Form fields have clear labels, and the request form says what\u2019s missing right next to the field. Pages work on small phones and at high zoom without scrolling sideways. Links that open a new tab say so. Animations turn off if your device asks for less motion.'],
      ['How we check it', 'Every page gets automated accessibility tests at computer and phone sizes each time the site changes, along with keyboard and zoom checks.'],
      ['Known limits', 'Some links go to other companies, like our financing partner, Google and Facebook. We can\u2019t control how accessible those sites are. If one gets in your way, call us and we\u2019ll help.'],
      ['Need help?', 'If anything on this site doesn\u2019t work for you, call or text 404.732.6500, or email service@alternativeheatingair.com. If you use a relay service, dial 711 first. Tell us the page and what happened. We\u2019ll help you get what you need, and we\u2019ll fix the page.'],
    ],
  },
];
