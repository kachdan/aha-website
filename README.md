# Alternative Heating & Air website

The new website for [Alternative Heating & Air](https://alternativeheatingair.com), a heating and cooling company north of Atlanta since 2002.

This repo holds three things:

1. **A preview of the whole site**, served by GitHub Pages from `docs/`, for review before launch. It is hidden from search engines.
2. **One shared stylesheet**, `docs/assets/aha.css`, that the live Squarespace site will load.
3. **Squarespace code blocks** (coming next), one file per section, pasted into Squarespace.

The design lives in Figma: *AHA | Brand Book & Design System*, page *Website*. Figma is the source of truth. When a design changes there, it changes here.

## Pages

| Page | File |
|---|---|
| Home | `index.html` |
| Services | `services.html` |
| Furnace repair, Heat pump repair, AC repair | `furnace-repair.html`, `heat-pump-repair.html`, `ac-repair.html` |
| New systems, Ductless mini splits, Maintenance plan | `new-systems.html`, `ductless-mini-splits.html`, `maintenance-plan.html` |
| About, Reviews, Financing, Contact | `about.html`, `reviews.html`, `financing.html`, `contact.html` |
| Privacy Policy, Terms of Use, Accessibility | `privacy-policy.html`, `terms-of-use.html`, `accessibility.html` |

## Working on it

You need Node 20 or newer.

```sh
npm install                      # once
npx playwright install chromium  # once, for the tests
npm run build                    # writes the site into docs/ and squarespace/blocks/
npm run serve                    # preview at http://localhost:4173
npm test                         # links, page facts, accessibility and behavior checks
```

To test with a Chrome you already have, set `CHROME_PATH`, for example `CHROME_PATH=/usr/bin/google-chrome npm test`.

The footer year comes from the build date, so a build in January shows the new year without a source change.

Edit files in `src/`, never in `docs/`. The build replaces `docs/` every time.

```
src/
  site.mjs              Business facts: phone, hours, address, menus. Change them here only.
  html.mjs              Building blocks: buttons, links, sections, checklists, questions.
  sections.mjs          Sections used on several pages: map, reviews, maintenance plan.
  layout.mjs            The page shell: head, header, menu, footer, structured data.
  request.mjs           The "Request service" pop-up.
  pages/                One module per page or page type.
  content/              Words for the service pages, policies, and the map's road shapes.
  styles/aha.css        The stylesheet. Every class starts with "aha-".
  scripts/site.js       Menu, services menu, tabs, symptom picker, glow, form check, request pop-up.
  assets/               Fonts, the hero photo and the logo.
tests/                  Automated checks, run with npm test.
squarespace/            Built code blocks for Squarespace (see below).
```

## Request service pop-up

Figma exploration R1. A "Request service" button sits next to the call button in the header (wide screens) and in a bar pinned to the bottom of the screen (phones and tablets). Every "Request service" button on the site opens the same pop-up, in four short steps: what's going on, which system, ZIP and timing, then name and phone. It ends on a "request sent" screen that says what happens next.

- It's a request, not a booking. Nobody picks a time slot, so the words never say "Book" or "Schedule".
- The callback promise lives in `site.mjs` (`request.promise`, now "within an hour"). After hours, on weekends and on six holidays (`isHoliday` in `src/scripts/site.js`) the last screen says "as soon as we open".
- Service pages start on their own system (AC repair starts on Cooling), and the home page passes the problem picked in the hero.
- ZIP codes of the service area cities say "Good news". Any other ZIP is never turned away.
- **The form sends for real, from the preview too.** `request.endpoint` in `site.mjs` is the Google script address. The script alerts the office, emails the customer a copy and logs the request. Name your tests "Test". Empty the address and the form sends nothing and says so.
- Without the script, every "Request service" link still goes to the contact form.

## Squarespace

`npm run build` also writes every section as its own code block in `squarespace/blocks/<page>/`, numbered in page order, plus `squarespace/header.html` and `squarespace/footer.html`. Each block is wrapped in `<div class="aha-sqs">` and draws its icons in place, so it needs nothing but the shared stylesheet:

```html
<link rel="stylesheet" href="https://kachdan.com/aha-website/assets/aha.css">
```

The stylesheet only styles our own markup (`.aha-page` and `.aha-sqs`), so loading it never changes Squarespace's own content. The fine tuning for Squarespace's type scale and spacing happens on the first live page.

## Rules this code follows

- **One source of truth per layer.** Figma decides, `site.mjs` holds the facts, `aha.css` holds the look.
- **Every class starts with `aha-`**, so nothing collides with Squarespace's own styles.
- **WCAG 2.1 AA.** Every page has one `h1`, a skip link, labeled landmarks, visible focus, and text that meets contrast.
- **Links that open a new tab say so**, with an icon you can see and words a screen reader reads.
- **Buttons say what they do.** Never a bare "Send" or "Submit".
- **One orange button per section.**
- **Light shows only under the pointer.** Nothing lifts or looks raised.
- **No invented facts.** Questions still waiting on Victor show "Answer coming soon."

## Credits

- Map: highways and Lake Lanier traced from © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors.
- Icons: [Lucide](https://lucide.dev), ISC license.
- Fonts: Archivo and Source Sans 3, SIL Open Font License.
- Home page photo: Joel Muniz on Unsplash, Unsplash License. It is a stock photo, not Alternative Heating & Air's crew.

## Waiting on Victor

These are left out or marked until Victor confirms them at the walkthrough:

The site shows the approved wording for these, so the preview can be reviewed as a whole. Confirm each one before launch:

- Payzer account still active, the official logo, and the financing details (credit levels, "reviewed in seconds")
- Maintenance plan price, and the plan details (two tune-ups, 10% off service calls, priority service)
- Install time ("most replacements are done in a day") and "full crew on install day"
- The quick checks on the home page and service pages, read by a technician
- Which address to show online. Older listings still show the Suwanee address.
- Whether the six review quotes can show Google stars. The 5.0 rating and the review count are from Google.
- The policy pages, read by a qualified person, and their "Last updated" date at launch

Confirmed: licensed and insured, Saturday hours, since 2002.

---

Built by Dan Kachula.
