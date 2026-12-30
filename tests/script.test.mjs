/** Runs google-script/Code.gs with stand-ins for Google's services. Sends nothing. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import vm from 'node:vm';

const code = readFileSync(new URL('../google-script/Code.gs', import.meta.url), 'utf8');

function setup({ mailFails = false, inboxFails = false, sheetFails = false, quota = 1500 } = {}) {
  const rows = [];
  const mail = [];
  const cache = new Map();
  const locks = [];
  let sheet = null;
  const range = { setFontWeight() {} };
  const context = {
    console: { log() {}, error() {} },
    ContentService: { MimeType: { JSON: 'json' }, createTextOutput: (text) => ({ text, setMimeType() { return this; } }) },
    CacheService: { getScriptCache: () => ({ get: (k) => cache.get(k) ?? null, put: (k, v) => cache.set(k, v) }) },
    LockService: { getScriptLock: () => ({ tryLock() { locks.push('lock'); return true; }, releaseLock() { locks.push('unlock'); } }) },
    SpreadsheetApp: { flush() {}, getActiveSpreadsheet: () => ({
      getSheetByName: () => { if (sheetFails) throw new Error('sheet'); return sheet; },
      insertSheet: () => (sheet = { appendRow: (r) => rows.push(r), setFrozenRows() {}, getRange: () => range }),
    }) },
    MailApp: { sendEmail: (m) => { if (mailFails) throw new Error('mail'); mail.push(m); }, getRemainingDailyQuota: () => quota },
    Gmail: { Users: { Messages: { insert: (m, who) => {
      if (inboxFails || mailFails) throw new Error('insert');
      const raw = Buffer.from(m.raw, 'base64url').toString();
      const head = (k) => raw.match(new RegExp(`^${k}: (.*)\\r$`, 'm'))?.[1];
      const part = (t) => Buffer.from(raw.split(`Content-Type: ${t}`)[1].split('\r\n\r\n')[1].split('--aha-part')[0], 'base64').toString();
      mail.push({ inbox: m.labelIds, who, to: head('To'), replyTo: head('Reply-To'), subject: Buffer.from(head('Subject').slice(10, -2), 'base64').toString(), body: part('text/plain'), htmlBody: part('text/html') });
    } } } },
    Utilities: {
      Charset: { UTF_8: 1 }, base64Encode: (t) => Buffer.from(t).toString('base64'),
      formatDate: () => '7:42 PM Friday, January 8', DigestAlgorithm: { SHA_256: 1 },
      computeDigest: (_, t) => createHash('sha256').update(t).digest(), base64EncodeWebSafe: (b) => Buffer.from(b).toString('base64url'),
    },
  };
  vm.runInNewContext(code, context);
  const post = (data) => JSON.parse(context.doPost({ postData: { contents: typeof data === 'string' ? data : JSON.stringify(data) } }).text);
  return { post, rows, mail, context, locks };
}
const maria = {
  id: 'a1', problem: 'Stopped working', system: 'Cooling', running: 'No, it won\u2019t turn on', zip: '30041', town: 'Cumming', area: 'in our area',
  when: 'As soon as possible', time: 'Morning', name: 'Maria', phone: '404 555 0123', email: 'maria@example.com', method: 'Text me',
  notes: 'Gate code 12\nTwo dogs', page: '/aha-website/ac-repair.html', extra: '',
};

test('script: a request is saved, the office is alerted, the customer gets a copy', () => {
  const s = setup();
  assert.deepEqual(s.post(maria), { ok: true });
  assert.equal(s.rows.length, 2, 'headings and one row');
  assert.equal(s.rows[0].length, s.rows[1].length);
  assert.deepEqual(s.mail.map((m) => m.to), ['service@alternativeheatingair.com', 'maria@example.com']);
  const [office, customer] = s.mail;
  assert.equal(office.subject, 'New request: Maria, stopped working, cooling, 30041, wants a text');
  assert.equal(office.replyTo, 'maria@example.com');
  assert.match(office.htmlBody, /AC repair page/);
  assert.match(office.htmlBody, /tel:\+14045550123/);
  assert.doesNotMatch(office.htmlBody, /sms:/, 'Gmail strips text message links');
  assert.deepEqual([...office.inbox], ['INBOX', 'UNREAD', 'IMPORTANT', 'CATEGORY_PERSONAL']);
  assert.doesNotMatch(office.htmlBody + office.body, /Judea/);
  assert.equal(customer.replyTo, 'service@alternativeheatingair.com');
  assert.match(customer.htmlBody, /Thanks, Maria\. We got your request\./);
  assert.match(customer.htmlBody, /As soon as possible, morning/);
  assert.doesNotMatch(customer.htmlBody + customer.body, /\u2014|undefined/);
  if (process.env.EMAIL_OUT) s.mail.forEach((m, i) => writeFileSync(`${process.env.EMAIL_OUT}/email-${i}.html`, m.htmlBody));
});

test('script: the same request twice counts once', () => {
  const s = setup();
  s.post(maria);
  assert.deepEqual(s.post(maria), { ok: true });
  assert.equal(s.mail.length, 2);
  assert.equal(s.rows.length, 2);
  assert.deepEqual(s.locks, ['lock', 'unlock', 'lock', 'unlock'], 'one request at a time');
});

test('script: no email means one alert and no copy', () => {
  const s = setup();
  s.post({ ...maria, email: '' });
  assert.equal(s.mail.length, 1);
  assert.equal(s.mail[0].replyTo, 'service@alternativeheatingair.com');
  assert.match(s.mail[0].htmlBody, /didn&rsquo;t leave an email/);
});

test('script: spam still reaches the office, marked, with no copy to the sender', () => {
  for (const bad of [{ extra: 'x' }, { notes: 'Rank #1 https://seo.example' }, { name: 'www.seo.example' }]) {
    const s = setup();
    assert.deepEqual(s.post({ ...maria, ...bad }), { ok: true });
    assert.equal(s.mail.length, 1);
    assert.match(s.mail[0].subject, /^Possible spam:/);
    assert.equal(s.rows[1][1], 'Possible spam');
  }
});

test('script: if the inbox route fails, the alert goes as a normal email', () => {
  const s = setup({ inboxFails: true });
  assert.deepEqual(s.post(maria), { ok: true });
  assert.equal(s.mail[0].to, 'service@alternativeheatingair.com');
  assert.equal(s.mail[0].inbox, undefined);
  assert.equal(s.mail.length, 2);
});

test('script: it knows every answer the form offers', async () => {
  const { request } = await import('../src/site.mjs');
  const plain = (t) => t.replace(/&rsquo;/g, '\u2019');
  const { ANSWERS } = setup().context;
  assert.deepEqual([...ANSWERS.problem], request.problems.map((p) => plain(p.label)));
  assert.deepEqual([...ANSWERS.system], request.systems.map((p) => plain(p.label)));
  assert.deepEqual([...ANSWERS.running], request.running.map(plain));
  assert.deepEqual([...ANSWERS.when], request.when.map(plain));
  assert.deepEqual([...ANSWERS.time], request.timeOfDay.map(plain));
  for (const town of new Set([...Object.values(request.areaZips), ...Object.values(request.nearZips)])) {
    const s = setup();
    s.post({ ...maria, town });
    assert.match(s.mail[0].subject, /^New request/, town);
  }
});

test('script: text that is not from our form never goes to a stranger', () => {
  const s = setup();
  s.post({ ...maria, problem: 'Buy cheap pills' });
  assert.equal(s.mail.length, 1);
  assert.match(s.mail[0].subject, /^Possible spam/);
  assert.deepEqual(setup().post({ ...maria, name: { a: 1 } }), { ok: false });
  const flood = setup();
  for (let i = 0; i < 100; i++) flood.post({ ...maria, id: `f${i}`, email: `u${i}@example.com` });
  assert.equal(flood.mail.filter((m) => m.to.startsWith('service@')).length, 100, 'the office hears about every one');
  assert.equal(flood.mail.filter((m) => !m.to.startsWith('service@')).length, 30);
});

test('script: real names and phone styles are fine, made up numbers are not', () => {
  for (const name of ["O'Brien", 'Bob/Sue', 'J. R. Smith', '\u0412\u0438\u043a\u0442\u043e\u0440']) {
    const s = setup();
    s.post({ ...maria, name });
    assert.match(s.mail[0].subject, /^New request/, name);
  }
  const s = setup();
  assert.deepEqual(s.post({ ...maria, phone: '404-555-0123 ext 12' }), { ok: true });
  assert.match(s.mail[0].htmlBody, /tel:\+14045550123"/);
  for (const phone of ['0000000000', '123-456-7890', '404 555 012']) assert.deepEqual(setup().post({ ...maria, phone }), { ok: false }, phone);
});

test('script: failures tell the website, so it asks people to call', () => {
  assert.deepEqual(setup({ mailFails: true }).post(maria), { ok: false });
  assert.deepEqual(setup({ sheetFails: true }).post(maria), { ok: true }, 'the office still got it');
  assert.deepEqual(setup().post('not json'), { ok: false });
  assert.deepEqual(setup().post({ ...maria, phone: '12' }), { ok: false });
});

test('script: answers cannot run as code, formulas or mailing lists', () => {
  const s = setup();
  s.post({ ...maria, name: '<img src=x onerror=1>', notes: '=IMPORTXML("a")', email: 'a@b.co,c@d.co' });
  assert.equal(s.mail.length, 1);
  assert.doesNotMatch(s.mail[0].htmlBody, /<img src=x/);
  assert.equal(s.rows[1][14], '\'=IMPORTXML("a")');
});

test('script: customer copies stop at three per address, and leave room for office alerts', () => {
  const s = setup();
  for (let i = 0; i < 5; i++) s.post({ ...maria, id: `r${i}` });
  assert.equal(s.mail.filter((m) => m.to === 'maria@example.com').length, 3);
  assert.equal(s.mail.filter((m) => m.to !== 'maria@example.com').length, 5);
  const low = setup({ quota: 10 });
  low.post(maria);
  assert.equal(low.mail.length, 1);
});
