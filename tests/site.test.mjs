/**
 * Checks every page of the built site in docs/.
 *
 *   npm run build && npm test
 *
 * Uses the system Chrome if CHROME_PATH is set, otherwise Playwright's own.
 */
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';
import { startServer } from './serve.mjs';

const docs = new URL('../docs/', import.meta.url);
const pages = readdirSync(docs).filter((f) => f.endsWith('.html'));
const html = Object.fromEntries(pages.map((p) => [p, readFileSync(new URL(p, docs), 'utf8')]));
const PORT = 4199;
const base = `http://localhost:${PORT}/`;

let server;
let browser;
before(async () => {
  server = await startServer(PORT);
  browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || undefined,
    // Tests must never reach the real request script.
    args: ['--no-sandbox', '--host-resolver-rules=MAP script.google.com ~NOTFOUND'],
  });
});
after(async () => {
  await browser?.close();
  server?.close();
});

const ids = (source) => [...source.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);

describe('page facts', () => {
  for (const page of pages) {
    test(page, () => {
      const source = html[page];
      assert.match(source, /<html lang="en">/);
      assert.equal((source.match(/<h1[\s>]/g) || []).length, 1, 'one h1');
      assert.match(source, /<meta name="robots" content="noindex, nofollow">/, 'preview stays out of search');
      const description = source.match(/<meta name="description" content="([^"]*)">/)?.[1] ?? '';
      const length = description.replace(/&[a-z#0-9]+;/g, '.').length;
      assert.ok(length >= 110 && length <= 160, `description length ${length}`);
      const dupes = ids(source).filter((id, i, all) => all.indexOf(id) !== i);
      assert.deepEqual(dupes, [], 'no duplicate ids');
      assert.doesNotMatch(source, /\{i:|undefined|\[object Object\]/, 'no template leftovers');
      assert.doesNotMatch(source.replace(/<script[\s\S]*?<\/script>/g, ''), /\u2014/, 'no em dashes');
      assert.doesNotMatch(source, /\bVic\b/, 'Victor, never Vic');
    });
  }

  test('titles are unique', () => {
    const titles = pages.map((p) => html[p].match(/<title>([^<]*)<\/title>/)[1]);
    assert.equal(new Set(titles).size, titles.length);
  });
});

describe('links', () => {
  for (const page of pages) {
    test(page, () => {
      const source = html[page].replace(/<script[\s\S]*?<\/script>/g, '');
      for (const [, href] of source.matchAll(/\shref="([^"]+)"/g)) {
        if (/^(https?:|mailto:|tel:)/.test(href)) continue;
        assert.ok(!href.startsWith('/'), `relative link: ${href}`);
        const [file, hash] = href.split('#');
        const target = file || page;
        assert.ok(existsSync(new URL(target, docs)), `${page} links to missing ${target}`);
        if (hash && target.endsWith('.html')) {
          assert.ok(ids(html[target]).includes(hash), `${page} links to missing #${hash} on ${target}`);
        }
      }
      for (const [tag] of source.matchAll(/<a [^>]*target="_blank"[^>]*>[\s\S]*?<\/a>/g)) {
        assert.match(tag, /rel="noopener"/, 'new tabs use noopener');
        assert.match(tag, /\(opens in a new tab\)/, 'new tabs say so');
      }
      for (const [, href] of source.matchAll(/<a (?![^>]*target="_blank")[^>]*href="(https?:[^"]+)"/g)) {
        assert.fail(`outside link without a new tab: ${href}`);
      }
    });
  }
});

describe('accessibility (axe, WCAG 2.1 AA)', () => {
  for (const width of [1440, 390]) {
    for (const page of pages) {
      test(`${page} at ${width}px`, async () => {
        const context = await browser.newContext({ viewport: { width, height: 900 } });
        const tab = await context.newPage();
        await tab.goto(base + page);
        const { violations } = await new AxeBuilder({ page: tab })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
          .analyze();
        await context.close();
        assert.deepEqual(
          violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`),
          [],
        );
      });
    }
  }

  for (const width of [1440, 390]) {
    test(`request pop-up, first and last step, at ${width}px`, async () => {
      const context = await browser.newContext({ viewport: { width, height: 900 } });
      const tab = await context.newPage();
      await tab.goto(base + 'index.html');
      if (width > 1100) await tab.locator('.aha-header__request').click();
      else {
        await tab.locator('.aha-contact-menu summary').click();
        await tab.locator('.aha-contact-menu [data-aha-request]').click();
      }
      const scan = async () =>
        (await new AxeBuilder({ page: tab }).include('#aha-request').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()).violations.map(
          (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
        );
      assert.deepEqual(await scan(), [], 'step 1');
      await tab.locator('label:has(input[value="noise"])').click();
      await tab.locator('.aha-request__next').click();
      await tab.locator('label:has(input[value="unsure"])').click();
      await tab.locator('.aha-request__next').click();
      await tab.fill('#rq-zip', '30024');
      await tab.locator('.aha-request__next').click();
      await tab.locator('label:has(input[value="text"])').click();
      assert.deepEqual(await scan(), [], 'step 4');
      await context.close();
    });
  }
});

describe('behavior', () => {
  const open = async (page, width = 1440) => {
    const context = await browser.newContext({ viewport: { width, height: 900 } });
    const tab = await context.newPage();
    const errors = [];
    tab.on('pageerror', (e) => errors.push(e.message));
    tab.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    await tab.goto(base + page);
    return { tab, context, errors };
  };

  test('no script errors on any page', async () => {
    for (const page of pages) {
      const { context, errors } = await open(page);
      await context.close();
      assert.deepEqual(errors, [], page);
    }
  });

  test('services menu opens, and Escape closes it and returns focus', async () => {
    const { tab, context } = await open('index.html');
    const toggle = tab.locator('.aha-nav__toggle');
    await toggle.click();
    assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
    assert.ok(await tab.locator('.aha-menu').isVisible());
    await tab.keyboard.press('Escape');
    assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
    assert.ok(await toggle.evaluate((el) => el === document.activeElement));
    await context.close();
  });

  test('phone menu opens and closes', async () => {
    const { tab, context } = await open('index.html', 390);
    const button = tab.locator('.aha-header__menu');
    assert.ok(!(await tab.locator('#site-nav').isVisible()));
    await button.click();
    assert.equal(await button.getAttribute('aria-expanded'), 'true');
    assert.ok(await tab.locator('#site-nav').isVisible());
    await button.click();
    assert.ok(!(await tab.locator('#site-nav').isVisible()));
    await context.close();
  });

  test('phone menu fits on a small screen, closes on Escape, and the Contact menu says the number', async () => {
    const context = await browser.newContext({ viewport: { width: 375, height: 667 } });
    const tab = await context.newPage();
    await tab.goto(base + 'index.html');
    assert.ok(!(await tab.locator('.aha-header__call').isVisible()), 'phones call through the Contact menu');
    assert.match(await tab.locator('.aha-contact-menu__panel a[href^="tel:"]').textContent(), /Call or text 404\.732\.6500/);
    await tab.locator('.aha-header__menu').click();
    await tab.locator('.aha-nav__toggle').click();
    const contact = tab.locator('#site-nav a[href="contact.html"]');
    await contact.scrollIntoViewIfNeeded();
    assert.ok(await contact.isVisible());
    const box = await contact.boundingBox();
    assert.ok(box.y + box.height <= 667, 'Contact can be reached inside the screen');
    await tab.keyboard.press('Escape');
    await tab.keyboard.press('Escape');
    assert.equal(await tab.locator('.aha-header__menu').getAttribute('aria-expanded'), 'false');
    await context.close();
  });

  test('the 404 page keeps its styles at a deep address', async () => {
    const context = await browser.newContext();
    const tab = await context.newPage();
    await tab.goto(`${base}aha-website/some/old/page/`);
    const font = await tab.evaluate(() => getComputedStyle(document.querySelector('h1')).fontFamily);
    assert.match(font, /Archivo/);
    await context.close();
  });

  test('each symptom shows its own answer', async () => {
    const { tab, context } = await open('index.html');
    const options = tab.locator('.aha-picker__option');
    for (let i = 0; i < (await options.count()); i++) {
      await options.nth(i).click();
      const id = await options.nth(i).getAttribute('data-answer');
      assert.equal(await tab.locator('.aha-answer__body:not([hidden])').count(), 1);
      assert.ok(await tab.locator(`#answer-${id}`).isVisible());
      assert.equal(await tab.locator('.aha-picker__option[aria-pressed="true"]').count(), 1);
    }
    await context.close();
  });

  test('services tabs sit right under the header and follow the page', async () => {
    const { tab, context } = await open('services.html');
    await tab.evaluate(() => document.getElementById('cooling').scrollIntoView({ behavior: 'instant' }));
    await tab.waitForTimeout(300);
    const gap = await tab.evaluate(
      () => document.querySelector('.aha-tabs').getBoundingClientRect().top - document.querySelector('.aha-header').getBoundingClientRect().bottom,
    );
    assert.ok(gap <= 0 && gap > -2, `gap ${gap}`);
    assert.equal(await tab.locator('.aha-tabs a[aria-current]').getAttribute('href'), '#cooling');
    await context.close();
  });

  test('contact page: the request steps are on the page, and Request service goes to them', async () => {
    const { tab, context, errors } = await open('contact.html');
    assert.equal(await tab.locator('dialog#aha-request').count(), 0, 'no pop-up on Contact');
    assert.equal(await tab.locator('#request.aha-request--inline').count(), 1);
    assert.ok(await tab.locator('#rq-title-1').isVisible());
    assert.ok(!(await tab.locator('#rq-title-1').evaluate((el) => el === document.activeElement)), 'no focus grab on load');
    await tab.locator('.aha-request__next').click();
    assert.equal(await tab.locator('fieldset[aria-describedby="rq-problem-error"]').getAttribute('aria-invalid'), 'true');
    assert.ok(await tab.locator('#rq-problem-error').isVisible());
    await tab.locator('label:has(input[value="stopped"])').click();
    await tab.locator('.aha-request__next').click();
    assert.match(await tab.locator('#rq-count').textContent(), /Step 2 of 4/);
    assert.ok(await tab.locator('#rq-title-2').evaluate((el) => el === document.activeElement), 'focus on the new step');
    await tab.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await tab.locator('.aha-header__request').click();
    await tab.waitForTimeout(900);
    const top = await tab.locator('#request').evaluate((el) => el.getBoundingClientRect().top);
    assert.ok(top >= 0 && top < 300, `card scrolled into view (${top})`);
    assert.ok(await tab.locator('#rq-title-2').evaluate((el) => el === document.activeElement), 'answers kept, focus on the current step');
    await context.close();
    assert.deepEqual(errors, []);
  });

  test('Analytics: counts the phone number, problems and links, never form answers', async () => {
    const { tab, context } = await open('index.html');
    await tab.evaluate(() => {
      window.__events = [];
      window.gtag = (...args) => window.__events.push(args);
      document.addEventListener('click', (e) => { if (e.target.closest('a')) e.preventDefault(); }, true);
      for (const s of ['a[href^="tel:"]', '.aha-picker__option[data-answer="leak"]', 'a[href*="maintenance-plan"]', 'a[href*="financing"]']) document.querySelector(s).click();
    });
    const events = await tab.evaluate(() => window.__events.map((e) => [e[1], e[2].problem || '']));
    assert.deepEqual(events, [['phone_tap', ''], ['problem_pick', 'leak'], ['plan_tap', ''], ['financing_tap', '']]);
    await context.close();
  });

  test('request pop-up: the latest tap on Home wins, and errors clear once fixed', async () => {
    const { tab, context } = await open('index.html');
    const ask = tab.locator('.aha-answer-band [data-aha-request]:visible').first();
    await tab.locator('.aha-picker__option[data-answer="stopped"]').click();
    await ask.click();
    await tab.locator('.aha-request__next').click();
    await tab.keyboard.press('Escape');
    await tab.locator('.aha-picker__option[data-answer="leak"]').click();
    await ask.click();
    assert.equal(await tab.locator('input[name="problem"]:checked').getAttribute('value'), 'leak');
    assert.equal(await tab.locator('#rq-count').textContent(), 'Step 1 of 4');
    await tab.locator('.aha-request__next').dblclick();
    assert.ok(!(await tab.locator('#rq-system-error').isVisible()), 'a double click moves one step only');
    await tab.locator('input[name="system"][value="cooling"]').check({ force: true });
    await tab.locator('.aha-request__next').click();
    await tab.fill('#rq-zip', '30040');
    await tab.locator('.aha-request__next').click();
    await tab.fill('input[name="phone"]', '123');
    await tab.locator('.aha-request__next').click();
    assert.ok(await tab.locator('#rq-phone-error').isVisible());
    await tab.fill('input[name="phone"]', '4045550123');
    assert.ok(!(await tab.locator('#rq-phone-error').isVisible()));
    await context.close();
  });

  test('request pop-up: opens from the header, checks each step, and ends on request sent', async () => {
    const { tab, context, errors } = await open('index.html');
    await tab.evaluate(() => { document.getElementById('aha-request').dataset.endpoint = ''; });
    const opener = tab.locator('.aha-header__request');
    await opener.click();
    assert.ok(await tab.locator('#aha-request[open]').isVisible());
    assert.ok(await tab.evaluate(() => document.getElementById('aha-request').contains(document.activeElement)), 'focus moves in');
    assert.ok(!(await tab.locator('.aha-request__talk').isVisible()), 'step 1 gives the number once, in the yellow note');
    const next = tab.locator('.aha-request__next');
    await next.click();
    assert.ok(await tab.locator('#rq-problem-error').isVisible(), 'step 1 says what is missing');
    await tab.locator('label:has(input[value="stopped"])').click();
    assert.ok(!(await tab.locator('#rq-problem-error').isVisible()), 'the error clears once fixed');
    await next.click();
    assert.match(await tab.locator('#rq-count').textContent(), /Step 2 of 4/);
    assert.ok(await tab.locator('.aha-request__talk').isVisible(), 'later steps keep "Rather talk?"');
    await tab.locator('label:has(input[value="cooling"])').click();
    await next.click();
    await next.click();
    assert.ok(await tab.locator('#rq-zip-error').isVisible(), 'ZIP is required');
    await tab.fill('#rq-zip', '30041');
    assert.match(await tab.locator('#rq-zip-note').textContent(), /Cumming is in our area/);
    await tab.fill('#rq-zip', '30114');
    assert.match(await tab.locator('#rq-zip-note').textContent(), /Canton is in our area/, 'ZIPs inside Victor\'s outline');
    await tab.fill('#rq-zip', '30120');
    assert.match(await tab.locator('#rq-zip-note').textContent(), /near the edge of our area/, 'ZIPs just outside the outline get "we\'ll confirm"');
    await tab.fill('#rq-zip', '30601');
    assert.match(await tab.locator('#rq-zip-note').textContent(), /looks outside our service area. You can still send this/, 'ZIPs farther out get a heads-up, never a no');
    assert.ok(await tab.locator('#rq-zip.is-warn').count(), 'the ZIP field turns amber');
    assert.ok(await tab.locator('#rq-zip-note .aha-zip-note__icon').isVisible(), 'the heads-up has a warning icon');
    await tab.fill('#rq-zip', '30114');
    assert.equal(await tab.locator('#rq-zip.is-warn').count(), 0, 'amber clears for a ZIP in the area');
    await tab.fill('#rq-zip', '30601');
    await next.click();
    await next.click();
    assert.ok(await tab.locator('#rq-name-error').isVisible());
    assert.ok(await tab.locator('#rq-name').evaluate((el) => el === document.activeElement), 'focus goes to the first problem');
    await tab.fill('#rq-name', 'Maria');
    await tab.fill('#rq-phone', '404 555 0123');
    assert.ok(!(await tab.locator('#rq-consent').isVisible()), 'no texting consent unless text is picked');
    await tab.locator('label:has(input[value="text"])').click();
    assert.ok(await tab.locator('#rq-consent').isVisible());
    await tab.locator('.aha-request__back').click();
    assert.match(await tab.locator('#rq-count').textContent(), /Step 3 of 4/, 'Back goes one step back');
    await next.click();
    assert.equal(await tab.inputValue('#rq-name'), 'Maria', 'answers are kept');
    await next.click();
    assert.match(await tab.locator('#rq-title-sent').textContent(), /Thanks, Maria\. Your request is in\./);
    assert.ok(await tab.locator('[data-rq-preview]').isVisible(), 'with no script address, the form says it sent nothing');
    assert.match(await tab.locator('[data-rq-recap]').textContent(), /Text me at 404 555 0123/);
    await tab.keyboard.press('Escape');
    assert.ok(!(await tab.locator('#aha-request').isVisible()));
    assert.ok(await opener.evaluate((el) => el === document.activeElement), 'focus returns to the button');
    await opener.click();
    assert.match(await tab.locator('#rq-count').textContent(), /Step 1 of 4/, 'a sent request starts fresh');
    await context.close();
    assert.deepEqual(errors, []);
  });

  test('request form: sends to the Google script, and asks people to call if it fails', async () => {
    const { tab, context } = await open('ac-repair.html');
    const sent = [];
    let answer = { ok: false };
    await tab.route('https://script.example/exec', (route) => {
      sent.push(JSON.parse(route.request().postData()));
      return route.fulfill({ headers: { 'access-control-allow-origin': '*' }, contentType: 'application/json', body: JSON.stringify(answer) });
    });
    await tab.evaluate(() => { document.getElementById('aha-request').dataset.endpoint = 'https://script.example/exec'; });
    await tab.locator('.aha-header__request').click();
    const next = tab.locator('.aha-request__next');
    await tab.locator('label:has(input[value="stopped"])').click();
    await next.click();
    await next.click();
    await tab.fill('#rq-zip', '30114');
    await next.click();
    assert.equal(await tab.locator('#rq-extra').getAttribute('tabindex'), '-1', 'nobody tabs into the spam trap');
    await tab.fill('#rq-name', 'Maria');
    await tab.fill('#rq-phone', '404 555 0123');
    await next.click();
    await tab.locator('.aha-request__failed', { hasText: 'go through' }).waitFor();
    assert.match(await tab.locator('#rq-count').textContent(), /Step 4 of 4/, 'a failed send never says it was sent');
    assert.match(await tab.locator('.aha-request__failed').textContent(), /404\.732\.6500/);
    answer = { ok: true };
    await next.click();
    await tab.locator('#rq-title-sent').waitFor();
    assert.ok(!(await tab.locator('[data-rq-preview]').isVisible()), 'no preview note once it sends');
    assert.equal(sent.length, 2);
    assert.equal(sent[0].id, sent[1].id, 'a retry keeps the same ID');
    assert.equal(sent[1].town, 'Canton');
    assert.equal(sent[1].area, 'in our area');
    assert.equal(sent[1].extra, '');
    await context.close();
  });

  test('request form: old iPhones can send, and nothing gets lost along the way', async () => {
    const { tab, context } = await open('ac-repair.html');
    await tab.evaluate(() => { delete AbortSignal.timeout; });
    const sent = [];
    let answer = '{"ok":false}';
    await tab.route('https://script.google.com/**', async (route) => {
      sent.push(JSON.parse(route.request().postData()));
      await new Promise((r) => setTimeout(r, 300));
      return route.fulfill({ headers: { 'access-control-allow-origin': '*' }, contentType: 'application/json', body: answer });
    });
    await tab.locator('.aha-header__request').click();
    const next = tab.locator('.aha-request__next');
    await tab.locator('label:has(input[value="stopped"])').click();
    await next.click();
    await next.click();
    await tab.locator('#rq-zip').evaluate((el) => { el.value = 'GA 30041-1234'; el.dispatchEvent(new Event('input', { bubbles: true })); });
    assert.equal(await tab.inputValue('#rq-zip'), '30041', 'a pasted ZIP keeps its digits');
    await next.click();
    await tab.fill('#rq-name', 'Maria');
    for (const phone of ['0000000000', '123 456 7890']) {
      await tab.fill('#rq-phone', phone);
      await next.click();
      assert.ok(await tab.locator('#rq-phone-error').isVisible(), phone);
    }
    await tab.fill('#rq-phone', '404 555 0123');
    await tab.fill('#rq-email', 'me@gmail.com;');
    await next.click();
    assert.ok(await tab.locator('#rq-email-error').isVisible(), 'no email that would never get a copy');
    await tab.fill('#rq-email', '');
    const box = await tab.locator('#rq-notes').boundingBox();
    await tab.mouse.move(box.x + 50, box.y + 15);
    await tab.mouse.down();
    await tab.mouse.move(10, box.y + 15);
    await tab.mouse.up();
    assert.ok(await tab.locator('#aha-request').isVisible(), 'letting go outside after selecting text keeps it open');
    await next.click();
    await tab.locator('.aha-request__failed').waitFor();
    await tab.fill('#rq-phone', '770 555 0199');
    answer = '{"ok":true}';
    await next.click();
    assert.ok(await tab.locator('.aha-request__back').isDisabled(), 'no going back mid send');
    await tab.keyboard.press('Escape');
    await tab.waitForTimeout(600);
    await tab.locator('.aha-header__request').click();
    assert.ok(await tab.locator('#rq-title-sent').isVisible(), 'closed while sending, still told it went through');
    assert.equal(sent.length, 2);
    assert.notEqual(sent[0].id, sent[1].id, 'a corrected answer is not taken for a repeat');
    await context.close();
  });

  test('request form: promises an hour only when the office is open, holidays included', async () => {
    const { tab, context } = await open('ac-repair.html');
    await tab.evaluate(() => { document.getElementById('aha-request').dataset.endpoint = ''; });
    const next = tab.locator('.aha-request__next');
    // 11 AM in Georgia, winter or summer.
    const days = {
      'open 2026-12-30': 1, 'open 2027-01-04': 1, 'open 2027-05-24': 1, 'open 2027-07-06': 1, 'open 2027-09-13': 1, 'open 2027-11-18': 1, 'open 2027-11-26': 1, 'open 2027-12-23': 1,
      'New Year 2027-01-01': 0, 'Memorial 2027-05-31': 0, 'July 4 on a Sunday 2027-07-05': 0, 'Labor 2027-09-06': 0, 'Thanksgiving 2027-11-25': 0,
      'Christmas on a Saturday 2027-12-24': 0, 'New Year on a Saturday 2027-12-31': 0, 'July 4 2028-07-04': 0, 'Christmas 2028-12-25': 0, 'Sunday 2027-01-03': 0,
    };
    for (const [name, isOpen] of Object.entries(days)) {
      await tab.clock.setFixedTime(new Date(`${name.slice(-10)}T16:00:00Z`));
      await tab.locator('.aha-header__request').click();
      await tab.locator('label:has(input[value="stopped"])').click();
      await next.click();
      await next.click();
      await tab.fill('#rq-zip', '30041');
      await next.click();
      await tab.fill('#rq-name', 'Maria');
      await tab.fill('#rq-phone', '404 555 0123');
      await next.click();
      await tab.locator('#rq-title-sent').waitFor();
      assert.equal(await tab.locator('[data-rq-when]').textContent(), isOpen ? 'within an hour' : 'as soon as we open', name);
      await tab.keyboard.press('Escape');
    }
    await context.close();
  });

  test('phones: the Contact menu offers call or request, and a service page picks its system', async () => {
    const { tab, context } = await open('ac-repair.html', 390);
    const summary = tab.locator('.aha-contact-menu summary');
    assert.ok(await summary.isVisible(), 'Contact button in the header');
    assert.ok(!(await tab.locator('.aha-header__call').isVisible()), 'no separate call icon');
    assert.ok(!(await tab.locator('.aha-header__request').isVisible()));
    assert.equal(await tab.locator('.aha-actionbar').count(), 0, 'no bar at the bottom');
    await summary.click();
    const call = tab.locator('.aha-contact-menu__panel a').first();
    assert.ok(await call.isVisible());
    assert.match(await call.getAttribute('href'), /^tel:/);
    const scan = (await new AxeBuilder({ page: tab }).include('.aha-header').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()).violations.map(
      (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
    );
    assert.deepEqual(scan, [], 'menu open');
    await tab.keyboard.press('Escape');
    assert.ok(!(await call.isVisible()), 'Escape closes it');
    assert.ok(await summary.evaluate((el) => el === document.activeElement), 'focus back on Contact');
    await summary.click();
    await tab.mouse.click(200, 600);
    assert.ok(!(await call.isVisible()), 'a tap on the dimmed page closes it');
    await summary.click();
    await tab.locator('.aha-contact-menu [data-aha-request]').click();
    assert.ok(!(await call.isVisible()), 'the menu closes behind the pop-up');
    const box = await tab.locator('#aha-request').boundingBox();
    assert.ok(box.width >= 389 && box.height >= 899, 'fills the screen on a phone');
    await tab.locator('label:has(input[value="leak"])').click();
    await tab.locator('.aha-request__next').click();
    assert.ok(await tab.locator('input[name="system"][value="cooling"]').isChecked(), 'AC repair starts on Cooling');
    await tab.locator('[data-rq-close]').click();
    assert.ok(!(await tab.locator('#aha-request').isVisible()));
    assert.ok(await summary.evaluate((el) => el === document.activeElement), 'focus back on Contact after the pop-up');
    await context.close();
    const wide = await open('index.html', 1440);
    assert.ok(!(await wide.tab.locator('.aha-contact-menu').isVisible()), 'computers keep both header buttons');
    assert.ok(await wide.tab.locator('.aha-header__call').isVisible());
    await wide.context.close();
  });

  test('licensed and insured, with the state license number, near the top and in the footer', async () => {
    for (const [page, width] of [['index.html', 1440], ['ac-repair.html', 390]]) {
      const { tab, context } = await open(page, width);
      const top = tab.locator('main .aha-trust').first();
      assert.ok(await top.isVisible(), `${page}: under the hero buttons`);
      assert.match(await top.textContent(), /Licensed and insured\. Georgia license CR109339/);
      assert.match(await tab.locator('.aha-footer .aha-trust').textContent(), /CR109339/);
      const check = tab.locator('.aha-footer__check a');
      assert.equal(await check.getAttribute('target'), '_blank');
      assert.match(await check.getAttribute('href'), /^https:\/\/goals\.sos\.ga\.gov\//);
      await context.close();
    }
  });

  test('service area: Victor\'s outline, the towns we name, and fewer pins on a phone', async () => {
    for (const page of ['services.html', 'about.html', 'reviews.html', 'contact.html']) {
      assert.match(html[page], /North metro Atlanta, and nearby/, page);
      assert.match(html[page], /Cherokee, Cobb, Forsyth, north Fulton, Gwinnett and DeKalb/, page);
      assert.match(html[page], /Including Canton, .* Tucker and Decatur\./, page);
    }
    for (const page of ['furnace-repair.html', 'ac-repair.html', 'maintenance-plan.html']) {
      assert.match(html[page], /<h1>[^<]* in Cumming and north metro Atlanta<\/h1>/, `${page} heading names the town and the region`);
      assert.match(html[page], /<title>[^<]* in Cumming, GA \| Alternative Heating &amp; Air<\/title>/, `${page} tab title`);
    }
    assert.doesNotMatch(Object.values(html).join(''), /Cumming and Suwanee/);
    assert.match(html['index.html'], /Serving north metro Atlanta, from Canton and Marietta to Gainesville, Lawrenceville and Decatur\./);
    const schema = JSON.parse(html['index.html'].match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    const served = JSON.stringify(schema).match(/"areaServed":(\[[^\]]*\])/)[1];
    for (const town of ['Canton, GA', 'Marietta, GA', 'Gainesville, GA', 'Decatur, GA']) assert.ok(served.includes(town), town);
    for (const [width, pins] of [[1440, 15], [390, 7]]) {
      const { tab, context } = await open('services.html', width);
      const shown = await tab.locator('.aha-map__town').evaluateAll((els) => els.filter((el) => getComputedStyle(el).display !== 'none').length);
      assert.equal(shown, pins, `${width}px shows ${pins} towns`);
      const credit = tab.locator('.aha-map figcaption a');
      assert.equal(await credit.getAttribute('target'), '_blank');
      await context.close();
    }
  });

  test('no page scrolls sideways', async () => {
    for (const width of [320, 390, 768, 1024, 1440]) {
      for (const page of pages) {
        const { tab, context } = await open(page, width);
        const over = await tab.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        await context.close();
        assert.ok(over <= 0, `${page} at ${width}px scrolls sideways by ${over}px`);
      }
    }
  });
});
