/**
 * Alternative Heating & Air: takes the website's "Request service" form.
 *
 * For each request it:
 *   1. adds a row to the "Requests" tab of the Google Sheet this script lives in
 *   2. emails the office
 *   3. emails the customer a copy, if they left an email
 *
 * Lives in service@alternativeheatingair.com: Sheet, Extensions, Apps Script.
 * Setup steps are in README.md next to this file.
 *
 * @OnlyCurrentDoc
 */

var OFFICE = 'service@alternativeheatingair.com';
var COMPANY = 'Alternative Heating & Air';
var PHONE = '404.732.6500';
var PHONE_HREF = 'tel:4047326500';
var LOGO = 'https://kachdan.com/aha-website/assets/img/email/aha-logo.png';
var ZONE = 'America/New_York';
var TAB = 'Requests';
/** Customer copies stop here for the day, so office alerts never run out of Gmail's daily limit. */
var KEEP_FOR_OFFICE = 40;

/** Longest answer we keep for each field. */
var FIELDS = {
  id: 60, problem: 60, system: 60, running: 60, zip: 5, town: 40, area: 30, when: 40, time: 40,
  name: 60, phone: 30, email: 120, method: 20, notes: 1500, page: 120, extra: 200
};
var COLUMNS = ['Received', 'Status', 'Name', 'Phone', 'Best way', 'Email', 'Problem', 'System', 'Running', 'ZIP', 'Town', 'Area', 'When', 'Best time', 'Notes', 'Came from', 'Request ID'];

/** The answers the form offers. Anything else didn't come from our form. Keep in step with src/site.mjs. */
var ANSWERS = {
  problem: ['Stopped working', 'Uneven rooms', 'Strange noise', 'Leaking water', 'High power bill', 'Tune-up time', 'Something else'],
  system: ['Heating', 'Cooling', 'Ductless mini split', 'Not sure'],
  running: ['Yes, but not working right', 'No, it won\u2019t turn on', 'Not sure'],
  when: ['As soon as possible', 'This week', 'I\u2019m flexible'],
  time: ['Morning', 'Afternoon', 'Any time'],
  method: ['Call me', 'Text me'],
  area: ['in our area', 'near the edge', 'outside our area']
};
/** Most customer copies we send in an hour, all addresses together. Office alerts have no limit. */
var COPIES_PER_HOUR = 30;

/** The website sends requests here. */
function doPost(e) {
  try {
    var raw = JSON.parse(e.postData.contents);
    return reply(oneAtATime(function () { return handle(raw); }));
  } catch (err) {
    console.error(err);
    return reply({ ok: false });
  }
}

/** Opening the web address in a browser shows this, so you can tell it's on. */
function doGet() {
  return reply({ ok: true, service: 'AHA request form' });
}

/** Two copies of the same request can land together, so the second waits to see the first. */
function oneAtATime(work) {
  var lock = LockService.getScriptLock();
  // If the wait runs out, take the request anyway. Twice is better than never.
  lock.tryLock(20000);
  try {
    return work();
  } finally {
    lock.releaseLock();
  }
}

function reply(result) {
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
}

function handle(raw) {
  var r = clean(raw);
  if (!r.name || !/^1?[2-9]\d{2}[2-9]\d{6}$/.test(digits(r.phone)) || !/^\d{5}$/.test(r.zip)) return { ok: false };

  // The same request sent twice (a retry on a slow phone) counts once.
  var cache = CacheService.getScriptCache();
  if (r.id && cache.get('id-' + r.id)) return { ok: true };

  var now = new Date();
  var spam = looksLikeSpam(r);
  var saved = attempt(function () { save(r, now, spam); });
  var alerted = attempt(function () { emailOffice(r, now, spam); });
  // If neither worked, the website tells the customer to call.
  if (!saved && !alerted) return { ok: false };
  // Saved but no alert means nobody would know, so ask the customer to call then too.
  if (!alerted) return { ok: false };

  if (r.id) attempt(function () { cache.put('id-' + r.id, '1', 21600); });
  if (!spam && isEmail(r.email)) attempt(function () { emailCustomer(r); });
  return { ok: true };
}

function attempt(work) {
  try {
    work();
    return true;
  } catch (err) {
    console.error(err);
    return false;
  }
}

/* ---------- Reading the request ---------- */

function clean(raw) {
  var r = {};
  Object.keys(FIELDS).forEach(function (key) {
    var text = raw && typeof raw[key] === 'string' ? raw[key] : '';
    text = text.replace(/\r\n?/g, '\n').replace(key === 'notes' ? /[\u0000-\u0009\u000b-\u001f\u007f]/g : /[\u0000-\u001f\u007f]/g, ' ');
    r[key] = text.trim().slice(0, FIELDS[key]);
  });
  return r;
}

/** The number itself, without an extension. */
function digits(text) {
  return String(text).replace(/\s*(?:extension|ext\.?|x|#)\s*\d+\s*$/i, '').replace(/\D/g, '');
}

/** One address only: no commas or semicolons, so it can't become a mailing list. */
function isEmail(text) {
  return text.indexOf('..') < 0 && /^[^\s@,;<>"()]+@[^\s@,;<>"()]+\.[^\s@,;<>"()]+$/.test(text);
}

/** The trap field is hidden from people. Links in the name or notes are how pitches look. */
function looksLikeSpam(r) {
  var notOurs = Object.keys(ANSWERS).some(function (key) { return r[key] && ANSWERS[key].indexOf(r[key]) < 0; });
  return notOurs || r.extra !== '' || /[^A-Za-z .'-]/.test(r.town) ||
    /https?:|www\.|\[url/i.test(r.name + ' ' + r.notes) || /@|\w\.\w{2,}/.test(r.name);
}

/* ---------- The Sheet ---------- */

function save(r, now, spam) {
  var sheet = requestsTab();
  var row = [now, spam ? 'Possible spam' : 'New', r.name, r.phone, r.method, r.email, r.problem, r.system, r.running, r.zip, r.town, r.area, r.when, r.time, r.notes, r.page, r.id];
  sheet.appendRow(row.map(plain));
  // Written out before the next request gets its turn.
  SpreadsheetApp.flush();
}

/** Text starting with = + - or @ would run as a formula in the Sheet, so it's marked as text. */
function plain(value) {
  return typeof value === 'string' && /^[=+\-@0]/.test(value) ? "'" + value : value;
}

function requestsTab() {
  var book = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = book.getSheetByName(TAB);
  if (!sheet) {
    sheet = book.insertSheet(TAB, 0);
    sheet.appendRow(COLUMNS);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, COLUMNS.length).setFontWeight('bold');
  }
  return sheet;
}

/* ---------- Office email (Figma E2) ---------- */

function emailOffice(r, now, spam) {
  var text = wantsText(r);
  // The name comes first, so a phone notification shows who it is without opening it.
  var subject = (spam ? 'Possible spam: ' : 'New request: ') + r.name + ', ' +
    [r.problem, r.system, r.zip, text ? 'wants a text' : 'wants a call'].filter(String).join(', ').toLowerCase();
  var message = {
    to: OFFICE,
    subject: subject,
    name: 'Website request form',
    body: officeText(r, now),
    htmlBody: officeHtml(r, now, spam)
  };
  message.replyTo = isEmail(r.email) ? r.email : OFFICE;
  // Mail from service@ to itself skips the inbox, so put the alert there directly.
  // If that fails, a normal email is better than nothing.
  if (!attempt(function () { putInInbox(message); })) MailApp.sendEmail(message);
}

function putInInbox(message) {
  var parts = [['text/plain', message.body], ['text/html', message.htmlBody]].map(function (part) {
    return '--aha-part\r\nContent-Type: ' + part[0] + '; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n' +
      Utilities.base64Encode(part[1], Utilities.Charset.UTF_8).replace(/.{76}/g, '$&\r\n') + '\r\n';
  });
  var raw = [
    'From: "' + message.name + '" <' + OFFICE.replace(/^[^@]+/, 'website') + '>',
    'To: ' + message.to,
    'Reply-To: ' + message.replyTo,
    'Subject: =?UTF-8?B?' + Utilities.base64Encode(message.subject, Utilities.Charset.UTF_8) + '?=',
    'MIME-Version: 1.0',
    'Content-Type: multipart/alternative; boundary="aha-part"'
  ].join('\r\n') + '\r\n\r\n' + parts.join('') + '--aha-part--';
  Gmail.Users.Messages.insert({
    raw: Utilities.base64EncodeWebSafe(raw, Utilities.Charset.UTF_8),
    labelIds: ['INBOX', 'UNREAD', 'IMPORTANT', 'CATEGORY_PERSONAL']
  }, 'me');
}

function wantsText(r) {
  return /text/i.test(r.method);
}

function officeRows(r) {
  return [
    ['Problem', r.problem], ['System', r.system], ['Running', r.running],
    ['ZIP', [r.zip, r.town].filter(String).join(', ')], ['When', r.when], ['Best time', r.time],
    ['Notes', r.notes], ['Email', r.email], ['Came from', pageName(r.page)]
  ].filter(function (row) { return row[1]; });
}

function officeText(r, now) {
  var lines = [r.name + ', ' + r.phone + ', ' + (wantsText(r) ? 'prefers text' : 'prefers a call'), 'Sent ' + sentAt(now), ''];
  officeRows(r).forEach(function (row) {
    lines.push(row[0] + ': ' + row[1] + (row[0] === 'ZIP' && r.area ? ' (' + r.area + ')' : ''));
  });
  return lines.join('\n');
}

function officeHtml(r, now, spam) {
  var number = '+1' + digits(r.phone).slice(-10);
  var text = wantsText(r);
  // No "Text" button: Gmail removes text message links, so it would do nothing.
  var callButton = button('tel:' + number, 'Call ' + r.name, !text);
  var tags = {
    'in our area': ['In our area', '#eaf6ef', '#1f6538'],
    'near the edge': ['Near the edge', '#eef1f3', '#474e53'],
    'outside our area': ['Outside our area', '#fff7e8', '#735100']
  };
  var tag = tags[r.area];
  var rows = officeRows(r).map(function (row) {
    var value = esc(row[1]).replace(/\n/g, '<br>');
    if (row[0] === 'ZIP' && tag) value += ' &nbsp;' + pill(tag[0], tag[1], tag[2]);
    return '<tr><td style="' + CELL + 'width:88px;font-weight:bold;font-size:15px;color:#2d5b76;">' + row[0] + '</td>' +
      '<td style="' + CELL + 'font-size:17px;color:#181e22;word-break:break-word;">' + value + '</td></tr>';
  }).join('');

  return frame(r.name + ', ' + r.phone + ', ' + (text ? 'prefers text' : 'prefers a call') + '.',
    '<tr><td style="height:4px;line-height:4px;font-size:0;background:#c94512;">&nbsp;</td></tr>' +
    '<tr><td style="padding:24px 28px 28px;">' +
      (spam ? '<p style="margin:0 0 16px;padding:12px 14px;background:#fff7e8;border-radius:8px;font-size:15px;line-height:21px;color:#735100;"><b>This might be spam.</b> It has a link in it, or it didn&rsquo;t come through our form the normal way. No copy went to the sender.</p>' : '') +
      '<p style="margin:0 0 14px;font-size:14px;line-height:20px;color:#474e53;"><b style="letter-spacing:1px;">NEW WEBSITE REQUEST</b><br>Sent ' + esc(sentAt(now)) + '</p>' +
      '<p style="margin:0;font-size:24px;line-height:30px;font-weight:bold;color:#2d5b76;">' + esc(r.name) + '</p>' +
      '<p style="margin:6px 0 16px;font-size:17px;line-height:26px;"><a href="tel:' + number + '" style="color:#a9370a;font-weight:bold;">' + esc(r.phone) + '</a> &nbsp;' +
        pill(text ? 'Prefers text' : 'Prefers a call', '#eff6fb', '#2d5b76') + '</p>' +
      '<div style="margin:0 0 12px;">' + callButton + '</div>' +
      '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">' + rows + '</table>' +
      '<p style="margin:16px 0 0;font-size:13px;line-height:19px;color:#474e53;">' +
        (isEmail(r.email) ? 'Replying to this email goes to ' + esc(r.name) + '.' : esc(r.name) + ' didn&rsquo;t leave an email, so call or text instead of replying.') + '</p>' +
    '</td></tr>');
}

/* ---------- Customer email (Figma E1) ---------- */

function emailCustomer(r) {
  // One address gets at most three copies in six hours, so the form can't be used to flood someone.
  var cache = CacheService.getScriptCache();
  var key = 'to-' + Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, r.email.toLowerCase()));
  var count = Number(cache.get(key) || 0);
  if (count >= 3 || MailApp.getRemainingDailyQuota() <= KEEP_FOR_OFFICE) return;
  var hour = 'copies-' + Math.floor(Date.now() / 3600000);
  var sent = Number(cache.get(hour) || 0);
  if (sent >= COPIES_PER_HOUR) return;
  cache.put(key, String(count + 1), 21600);
  cache.put(hour, String(sent + 1), 3600);

  MailApp.sendEmail({
    to: r.email,
    replyTo: OFFICE,
    subject: 'We got your request',
    name: COMPANY,
    body: customerText(r),
    htmlBody: customerHtml(r)
  });
}

function customerSteps(r) {
  return [
    ['We call or text you', 'At ' + r.phone + ', within an hour during business hours, Monday to Friday 8 to 5. After hours, weekends and holidays, as soon as we open.'],
    ['We set an arrival window together', 'We agree on it with you when we reach out.'],
    ['A tech comes out', 'Finds the problem and gives you the price before any work starts.']
  ];
}

function customerRows(r) {
  return [
    ['Problem', r.problem], ['System', r.system], ['Running', r.running], ['ZIP', r.zip],
    ['When', r.when && r.time ? r.when + ', ' + r.time.toLowerCase() : r.when || r.time],
    ['Reach you', (wantsText(r) ? 'Text at ' : 'Call at ') + r.phone], ['Notes', r.notes]
  ].filter(function (row) { return row[1]; });
}

var CUSTOMER_FOOT = [
  'Alternative Heating & Air. Serving north metro Atlanta since 2002. Licensed and insured, Georgia license CR109339.',
  'You\u2019re getting this because you sent a request at alternativeheatingair.com. We only use your details to take care of your request and your service.'
];

function customerText(r) {
  return ['Thanks, ' + r.name + '. We got your request.', '', 'What happens next']
    .concat(customerSteps(r).map(function (s, i) { return (i + 1) + '. ' + s[0] + '. ' + s[1]; }))
    .concat(['', 'Your request'])
    .concat(customerRows(r).map(function (row) { return row[0] + ': ' + row[1]; }))
    .concat(['', 'Need to add something or change a detail? Just reply to this email.', 'Need us sooner? Call or text ' + PHONE + '.', '', 'The crew', COMPANY, ''])
    .concat(CUSTOMER_FOOT)
    .join('\n');
}

function customerHtml(r) {
  var steps = customerSteps(r).map(function (s, i) {
    return '<tr><td valign="top" style="width:40px;padding:0 0 14px;"><div style="width:28px;height:28px;line-height:28px;border-radius:14px;background:#dcebf4;color:#2d5b76;font-size:15px;font-weight:bold;text-align:center;">' + (i + 1) + '</div></td>' +
      '<td valign="top" style="padding:0 0 14px;"><p style="margin:0;font-size:17px;line-height:26px;font-weight:bold;color:#2d5b76;">' + s[0] + '</p>' +
      '<p style="margin:0;font-size:15px;line-height:22px;color:#181e22;">' + esc(s[1]) + '</p></td></tr>';
  }).join('');
  var rows = customerRows(r).map(function (row) {
    return '<tr><td valign="top" style="width:88px;padding:5px 12px 5px 0;font-size:15px;line-height:22px;font-weight:bold;color:#2d5b76;">' + row[0] + '</td>' +
      '<td valign="top" style="padding:5px 0;font-size:15px;line-height:22px;color:#181e22;word-break:break-word;">' + esc(row[1]).replace(/\n/g, '<br>') + '</td></tr>';
  }).join('');
  var label = 'margin:0 0 12px;font-size:14px;line-height:20px;font-weight:bold;letter-spacing:1px;color:#474e53;';
  var table = '<table role="presentation" width="100%" cellpadding="0" cellspacing="0">';

  return frame('We\u2019ll call or text you within an hour during business hours.',
    '<tr><td style="padding:24px 28px;"><img src="' + LOGO + '" width="210" height="40" alt="Alternative Heating &amp; Air" style="display:block;border:0;font-size:18px;font-weight:bold;color:#2d5b76;"></td></tr>' +
    '<tr><td style="height:4px;line-height:4px;font-size:0;background:#c94512;">&nbsp;</td></tr>' +
    '<tr><td style="padding:28px;">' +
      '<h1 style="margin:0 0 18px;font-size:24px;line-height:31px;color:#2d5b76;">Thanks, ' + esc(r.name) + '. We got your request.</h1>' +
      '<p style="' + label + '">WHAT HAPPENS NEXT</p>' + table + steps + '</table>' +
      '<div style="margin:6px 0 18px;padding:18px 20px;background:#f6f9fb;border-radius:8px;"><p style="' + label + 'margin-bottom:6px;">YOUR REQUEST</p>' + table + rows + '</table></div>' +
      '<p style="margin:0 0 22px;font-size:15px;line-height:22px;color:#181e22;">Need to add something or change a detail? Just reply to this email.</p>' +
      '<p style="margin:0 0 10px;font-size:17px;line-height:25px;font-weight:bold;color:#2d5b76;">Need us sooner?</p>' +
      '<div>' + button(PHONE_HREF, 'Call ' + PHONE, true) + '</div>' +
      '<p style="margin:2px 0 22px;font-size:15px;line-height:22px;color:#474e53;">Or text us at the same number.</p>' +
      '<p style="margin:0;font-size:17px;line-height:25px;font-weight:bold;color:#2d5b76;">The crew</p>' +
      '<p style="margin:0;font-size:15px;line-height:22px;color:#474e53;">Alternative Heating &amp; Air</p>' +
    '</td></tr>' +
    '<tr><td style="padding:18px 28px 22px;background:#f6f9fb;">' + CUSTOMER_FOOT.map(function (line) {
      return '<p style="margin:0 0 6px;font-size:13px;line-height:19px;color:#474e53;">' + esc(line) + '</p>';
    }).join('') + '</td></tr>');
}

/* ---------- Shared pieces ---------- */

var CELL = 'padding:10px 12px 10px 0;border-top:1px solid #d5dfe6;line-height:24px;vertical-align:top;';

/** The page around both emails. The preview line shows in the inbox next to the subject. */
function frame(previewLine, rows) {
  return '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>' +
    '<body style="margin:0;padding:0;background:#f6f9fb;">' +
    '<div style="display:none;max-height:0;overflow:hidden;">' + esc(previewLine) + '</div>' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6f9fb;"><tr><td align="center" style="padding:20px 10px;">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border:1px solid #d5dfe6;border-radius:8px;overflow:hidden;text-align:left;font-family:\'Source Sans 3\',\'Source Sans Pro\',Arial,sans-serif;">' +
    rows + '</table></td></tr></table></body></html>';
}

function button(href, label, main) {
  return '<a href="' + href + '" style="display:inline-block;margin:0 8px 8px 0;padding:11px 20px;border-radius:12px;font-size:17px;line-height:24px;font-weight:bold;text-decoration:none;border:2px solid ' +
    (main ? '#c94512;background:#c94512;color:#ffffff;' : '#3b6c89;background:#ffffff;color:#25566f;') + '">' + esc(label) + '</a>';
}

function pill(label, background, color) {
  return '<span style="display:inline-block;padding:2px 12px;border-radius:14px;font-size:15px;line-height:22px;font-weight:bold;background:' + background + ';color:' + color + ';">' + label + '</span>';
}

function esc(text) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function sentAt(date) {
  return Utilities.formatDate(date, ZONE, 'h:mm a EEEE, MMMM d');
}

/** "/aha-website/ac-repair.html" becomes "AC repair page". */
function pageName(path) {
  var slug = String(path).split('/').filter(String).pop() || '';
  slug = slug.replace(/\.html$/, '').replace(/-/g, ' ').trim();
  if (!slug || slug === 'index' || slug === 'aha website') return 'Home page';
  if (slug.indexOf('ac ') === 0) slug = 'AC' + slug.slice(2);
  return slug.charAt(0).toUpperCase() + slug.slice(1) + ' page';
}

/* ---------- Run this by hand ---------- */

/**
 * Pick "testRequest" at the top and press Run. The first run asks for permission.
 * It adds a row and sends both emails to the service inbox.
 */
function testRequest() {
  var auth = ScriptApp.getAuthorizationInfo(ScriptApp.AuthMode.FULL);
  if (auth.getAuthorizationStatus() === ScriptApp.AuthorizationStatus.REQUIRED) {
    console.log('Open this link, allow access, then run the test again: ' + auth.getAuthorizationUrl());
    return;
  }
  var result = handle({
    id: 'test-' + Date.now(), problem: 'Stopped working', system: 'Cooling', running: 'No, it won\u2019t turn on',
    zip: '30041', town: 'Cumming', area: 'in our area', when: 'As soon as possible', time: 'Morning',
    name: 'Test', phone: '404 555 0123', email: OFFICE, method: 'Text me',
    notes: 'This is a test from the website setup. Nothing to do.', page: '/ac-repair', extra: ''
  });
  console.log(JSON.stringify(result));
  if (!result.ok) throw new Error('The test did not go through. See the log above.');
}
