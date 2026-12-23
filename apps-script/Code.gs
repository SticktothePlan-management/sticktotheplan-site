/**
 * Stick to the Plan — nieuwsbrief
 * CODEVERSIE: 7 (23-12-2026)
 *   v7: versienummer zichtbaar (bovenaan en in de testmelding)
 *   v6: foto's als inline bijlage in de mail, Drive-link voor het archief
 *   v5: links naar de site krijgen ?ref=nieuwsbrief
 *   v4: {{nummer}} en {{datum}}, contactregel in de voettekst
 * Let op: de "versie" bij Implementeren in Apps Script is een eigen teller en loopt niet gelijk met dit nummer.
 * Hoort bij de Google Sheet "Nieuwsbrief STTP" in het bandaccount (Extensies → Apps Script).
 *
 * Doet:
 *  - aanmelden vanaf de site (met bevestigingsmail = dubbele opt-in) en afmelden;
 *  - leden bijhouden in tab "Leden", bevestigde leden in Google Contacten met label "Nieuwsbrief";
 *  - een Gmail-concept met "[Nieuwsbrief]" in het onderwerp in de huisstijl versturen, per lid apart;
 *    {{naam}} in het concept wordt per lid de opgegeven voornaam (of CFG.FAN),
 *    {{nummer}} het nummer van de nieuwsbrief en {{datum}} de verzenddatum;
 *  - verstuurde nieuwsbrieven bewaren (tab "Archief" + map in Drive) en als lijst leveren aan de site.
 *
 * Menu in de Sheet: Nieuwsbrief → Opzetten / Testmail naar mezelf / Versturen naar alle leden.
 */

const VERSIE = '7 (23-12-2026)';

const CFG = {
  SITE: 'https://www.sticktotheplan.band',
  LOGO: 'https://www.sticktotheplan.band/assets/img/logo.png',
  NAME: 'Stick to the Plan',
  LABEL: 'Nieuwsbrief',            // label in Google Contacten
  TAG: '[Nieuwsbrief]',            // begin van het onderwerp van het Gmail-concept
  FOLDER: 'Nieuwsbrief-archief',   // map in Drive voor archief en afbeeldingen
  FAN: 'Stick to the Plan-fan',     // invulling van {{naam}} als iemand geen naam opgaf (en in het archief)
  TEST_NAME: 'Michiel',             // invulling van {{naam}} in de testmail
  CONTACT: 'sticktotheplan.management@gmail.com', // contactregel in de voettekst
  REF: 'nieuwsbrief',               // ?ref=… op links naar de site (zichtbaar in Cloudflare Web Analytics)
  SOCIAL: [
    ['Spotify', 'https://open.spotify.com/artist/4fH2cRnUnoJHysLrXB2Mzv'],
    ['Instagram', 'https://www.instagram.com/sticktotheplan.band/'],
    ['YouTube', 'https://www.youtube.com/@sticktotheplanband'],
    ['TikTok', 'https://www.tiktok.com/@sticktotheplan.band']
  ]
};
const LEDEN = ['email', 'naam', 'status', 'token', 'aangemeld', 'bevestigd', 'uitgeschreven', 'taal', 'contact', 'laatste_nr'];
const ARCHIEF = ['nr', 'datum', 'onderwerp', 'bestand', 'ontvangers', 'status'];

/* ---------------- menu & opzetten ---------------- */

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Nieuwsbrief')
    .addItem('1. Opzetten (eenmalig)', 'setup')
    .addSeparator()
    .addItem('2. Testmail naar mezelf', 'sendTest')
    .addItem('3. Versturen naar alle leden', 'sendAll')
    .addToUi();
}

function setup() {
  tab_('Leden', LEDEN);
  tab_('Archief', ARCHIEF);
  folder_();
  try { groupResource_(); } catch (e) { /* Contacten later */ }
  const url = ScriptApp.getService().getUrl();
  SpreadsheetApp.getUi().alert('Klaar.\n\nWebapp-adres: ' + (url || '(nog niet geïmplementeerd — zie de handleiding, stap 5)') +
    '\n\nZet dit adres in Pages CMS bij de blokken Nieuwsbrief en Nieuwsbrief-archief.');
}

function tab_(name, head) {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  if (sh.getLastRow() === 0) { sh.appendRow(head); sh.setFrozenRows(1); sh.getRange(1, 1, 1, head.length).setFontWeight('bold'); }
  return sh;
}
function folder_() {
  const it = DriveApp.getFoldersByName(CFG.FOLDER);
  return it.hasNext() ? it.next() : DriveApp.createFolder(CFG.FOLDER);
}

/* ---------------- web: aanmelden, bevestigen, afmelden, archief ---------------- */

function doPost(e) {
  const p = (e && e.parameter) || {};
  if (p.website) return json_({ ok: true });                 // honeypot: bots vullen dit veld
  const email = String(p.email || '').trim().toLowerCase();
  const lang = p.lang === 'en' ? 'en' : 'nl';
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || email.length > 200) return json_({ ok: false, error: 'email' });
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    if (p.action === 'unsubscribe') { requestUnsubscribe_(email, lang); return json_({ ok: true }); }
    return json_(subscribe_(email, String(p.name || '').trim().slice(0, 80), lang));
  } finally { lock.releaseLock(); }
}

function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.action === 'archive') return archiveJson_(parseInt(p.limit, 10) || 20, p.callback);
  if (p.action === 'view') return viewIssue_(parseInt(p.nr, 10));
  if (p.action === 'confirm' || p.action === 'unsubscribe') {
    const lock = LockService.getScriptLock(); lock.waitLock(20000);
    try { return p.action === 'confirm' ? confirm_(p.t) : unsubscribe_(p.t); } finally { lock.releaseLock(); }
  }
  return page_('Stick to the Plan', '<p><a href="' + CFG.SITE + '">' + CFG.SITE.replace('https://', '') + '</a></p>');
}

function subscribe_(email, name, lang) {
  const sh = tab_('Leden', LEDEN);
  const row = find_(sh, email);
  const now = new Date();
  if (row && row.v[2] === 'actief') return { ok: true, state: 'already' };
  const token = Utilities.getUuid();
  if (row) {
    sh.getRange(row.r, 2, 1, 7).setValues([[name || row.v[1], 'wacht', token, now, '', '', lang]]);
  } else {
    sh.appendRow([email, name, 'wacht', token, now, '', '', lang, '', '']);
  }
  const link = ScriptApp.getService().getUrl() + '?action=confirm&t=' + token;
  const nl = lang === 'nl';
  const body = nl
    ? '<p>Hoi' + (name ? ' ' + esc_(name) : '') + ',</p><p>Bevestig met één klik dat je de nieuwsbrief van Stick to the Plan wilt ontvangen:</p>' + button_(link, 'Ja, schrijf me in') + '<p style="color:#666;font-size:13px">Heb jij je niet aangemeld? Negeer deze mail dan; je ontvangt verder niets.</p>'
    : '<p>Hi' + (name ? ' ' + esc_(name) : '') + ',</p><p>Confirm with one click that you want to receive the Stick to the Plan newsletter:</p>' + button_(link, 'Yes, sign me up') + '<p style="color:#666;font-size:13px">Didn\'t sign up? Just ignore this e-mail; you won\'t hear from us.</p>';
  const subject = nl ? 'Bevestig je inschrijving · Stick to the Plan' : 'Confirm your subscription · Stick to the Plan';
  GmailApp.sendEmail(email, subject, (nl ? 'Bevestig je inschrijving: ' : 'Confirm your subscription: ') + link,
    { htmlBody: wrap_(subject, body, null, lang), name: CFG.NAME });
  return { ok: true, state: 'pending' };
}

function confirm_(token) {
  const sh = tab_('Leden', LEDEN);
  const row = findToken_(sh, token);
  if (!row) return page_('Link verlopen', '<p>Deze link werkt niet (meer). Schrijf je opnieuw in op <a href="' + CFG.SITE + '/#newsletter">de site</a>.</p>');
  const nl = row.v[7] !== 'en';
  if (row.v[2] !== 'actief') {
    let res = row.v[8];
    try { res = addContact_(row.v[0], row.v[1], res); } catch (e) { console.warn('Contacten: ' + e); }
    sh.getRange(row.r, 3).setValue('actief');
    sh.getRange(row.r, 6).setValue(new Date());
    sh.getRange(row.r, 7).setValue('');
    sh.getRange(row.r, 9).setValue(res || '');
  }
  return page_(nl ? 'Je bent ingeschreven!' : 'You\'re in!',
    nl ? '<p>Top, je staat op de lijst. Tot in je inbox.</p>' : '<p>Great, you\'re on the list. See you in your inbox.</p>');
}

function requestUnsubscribe_(email, lang) {
  const sh = tab_('Leden', LEDEN);
  const row = find_(sh, email);
  if (!row || row.v[2] !== 'actief') return;                   // geen melding: niemand kan zo testen wie er op de lijst staat
  const link = unsubLink_(row.v[3]);
  const nl = (row.v[7] || lang) !== 'en';
  const subject = nl ? 'Uitschrijven · Stick to the Plan' : 'Unsubscribe · Stick to the Plan';
  const body = nl ? '<p>Klik hieronder om je uit te schrijven voor de nieuwsbrief.</p>' + button_(link, 'Uitschrijven')
                  : '<p>Click below to unsubscribe from the newsletter.</p>' + button_(link, 'Unsubscribe');
  GmailApp.sendEmail(email, subject, link, { htmlBody: wrap_(subject, body, null, nl ? 'nl' : 'en'), name: CFG.NAME });
}

function unsubscribe_(token) {
  const sh = tab_('Leden', LEDEN);
  const row = findToken_(sh, token);
  if (!row) return page_('Uitgeschreven', '<p>Je staat niet (meer) op de lijst.</p>');
  const nl = row.v[7] !== 'en';
  if (row.v[2] !== 'uitgeschreven') {
    try { removeContact_(row.v[8]); } catch (e) { console.warn('Contacten: ' + e); }
    sh.getRange(row.r, 3).setValue('uitgeschreven');
    sh.getRange(row.r, 7).setValue(new Date());
  }
  return page_(nl ? 'Uitgeschreven' : 'Unsubscribed',
    nl ? '<p>Je bent uitgeschreven en krijgt geen nieuwsbrieven meer. Jammer, maar je bent altijd welkom bij een show.</p>'
       : '<p>You\'re unsubscribed and won\'t get newsletters anymore. Still welcome at any show.</p>');
}

function archiveJson_(limit, callback) {
  const sh = tab_('Archief', ARCHIEF);
  const v = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, ARCHIEF.length).getValues() : [];
  const base = ScriptApp.getService().getUrl();
  const list = v.filter(function (r) { return r[5] === 'verstuurd' || r[5] === 'bezig'; })
    .map(function (r) { return { nr: r[0], date: Utilities.formatDate(new Date(r[1]), 'Europe/Amsterdam', 'yyyy-MM-dd'), subject: r[2], url: base + '?action=view&nr=' + r[0] }; })
    .reverse().slice(0, limit);
  const out = JSON.stringify({ ok: true, items: list });
  if (callback && /^[\w.]+$/.test(callback)) return ContentService.createTextOutput(callback + '(' + out + ')').setMimeType(ContentService.MimeType.JAVASCRIPT);
  return ContentService.createTextOutput(out).setMimeType(ContentService.MimeType.JSON);
}

function viewIssue_(nr) {
  const sh = tab_('Archief', ARCHIEF);
  const v = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, ARCHIEF.length).getValues() : [];
  const r = v.filter(function (x) { return x[0] === nr && (x[5] === 'verstuurd' || x[5] === 'bezig'); })[0];
  if (!r) return page_('Niet gevonden', '<p>Deze nieuwsbrief bestaat niet.</p>');
  const html = DriveApp.getFileById(r[3]).getBlob().getDataAsString('UTF-8');
  return HtmlService.createHtmlOutput(html).setTitle(r[2] + ' · Stick to the Plan')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1').setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/* ---------------- versturen ---------------- */

function sendTest() {
  let issue = buildFromDraft_();
  if (!issue) return;
  issue = applyVars_(issue, nextNr_());
  const me = Session.getEffectiveUser().getEmail();
  GmailApp.sendEmail(me, '[TEST] ' + personal_(issue.subject, CFG.TEST_NAME), personal_(issue.text, CFG.TEST_NAME), { htmlBody: wrap_(personal_(issue.subject, CFG.TEST_NAME), personal_(issue.html, CFG.TEST_NAME, true), '#', 'nl'), inlineImages: issue.images, name: CFG.NAME });
  SpreadsheetApp.getUi().alert('Testmail verstuurd naar ' + me + ' (codeversie ' + VERSIE + ').\nZiet hij er goed uit? Kies dan "Versturen naar alle leden".');
}

function sendAll() {
  const ui = SpreadsheetApp.getUi();
  let issue = buildFromDraft_();
  if (!issue) return;
  const leden = tab_('Leden', LEDEN), arch = tab_('Archief', ARCHIEF);
  const lv = leden.getLastRow() > 1 ? leden.getRange(2, 1, leden.getLastRow() - 1, LEDEN.length).getValues() : [];
  const actief = lv.map(function (r, i) { return { r: i + 2, v: r }; }).filter(function (x) { return x.v[2] === 'actief'; });
  if (!actief.length) { ui.alert('Er zijn nog geen bevestigde leden.'); return; }

  // bestaand nummer voor hetzelfde onderwerp (doorgaan na een onderbreking) of een nieuw nummer
  const av = arch.getLastRow() > 1 ? arch.getRange(2, 1, arch.getLastRow() - 1, ARCHIEF.length).getValues() : [];
  let entry = av.map(function (r, i) { return { r: i + 2, v: r }; }).filter(function (x) { return x.v[2] === personal_(applyVars_(issue, Number(x.v[0])).subject, ''); }).pop();
  if (entry && entry.v[5] === 'verstuurd') { ui.alert('"' + entry.v[2] + '" is al verstuurd. Verwijder het concept of geef het een nieuw onderwerp.'); return; }
  const todo = actief.filter(function (x) { return !entry || Number(x.v[9]) !== Number(entry.v[0]); });
  if (ui.alert('Versturen', '"' + issue.subject + '" gaat naar ' + todo.length + ' leden. Doorgaan?', ui.ButtonSet.YES_NO) !== ui.Button.YES) return;

  if (!entry) {
    const nr = av.reduce(function (m, r) { return Math.max(m, Number(r[0]) || 0); }, 0) + 1;
    const v1 = applyVars_(issue, nr);
    const file = folder_().createFile('Nieuwsbrief ' + nr + ' - ' + v1.subject + '.html', wrap_(personal_(v1.subject, ''), personal_(v1.web, '', true), null, 'nl'), MimeType.HTML);
    arch.appendRow([nr, new Date(), personal_(v1.subject, ''), file.getId(), 0, 'bezig']);
    entry = { r: arch.getLastRow(), v: [nr, new Date(), personal_(v1.subject, ''), file.getId(), 0, 'bezig'] };
  }
  const nr = Number(entry.v[0]);
  const raw = issue;
  issue = applyVars_(raw, nr);
  let sent = Number(entry.v[4]) || 0, stopped = false;
  for (let i = 0; i < todo.length; i++) {
    if (MailApp.getRemainingDailyQuota() < 2) { stopped = true; break; }
    const m = todo[i];
    const nl = m.v[7] !== 'en';
    try {
      const subj = personal_(issue.subject, m.v[1]);
      GmailApp.sendEmail(m.v[0], subj, personal_(issue.text, m.v[1]) + '\n\n' + (nl ? 'Uitschrijven: ' : 'Unsubscribe: ') + unsubLink_(m.v[3]),
        { htmlBody: wrap_(subj, personal_(issue.html, m.v[1], true), unsubLink_(m.v[3]), nl ? 'nl' : 'en'), inlineImages: issue.images, name: CFG.NAME });
      leden.getRange(m.r, 10).setValue(nr);
      sent++;
    } catch (e) { console.warn(m.v[0] + ': ' + e); }
  }
  arch.getRange(entry.r, 5).setValue(sent);
  arch.getRange(entry.r, 6).setValue(stopped ? 'bezig' : 'verstuurd');
  ui.alert(stopped
    ? 'Daglimiet van Gmail bereikt. ' + sent + ' verstuurd. Kies morgen opnieuw "Versturen"; het script gaat dan verder waar het stopte.'
    : 'Verstuurd naar ' + sent + ' leden. De nieuwsbrief staat in het archief op de site. Je kunt het concept in Gmail nu verwijderen.');
}

/** Pakt het nieuwste Gmail-concept met [Nieuwsbrief] in het onderwerp en maakt er HTML van. */
function buildFromDraft_() {
  const drafts = GmailApp.getDrafts().filter(function (d) { return d.getMessage().getSubject().indexOf(CFG.TAG) === 0; });
  if (!drafts.length) { SpreadsheetApp.getUi().alert('Geen concept gevonden. Maak in Gmail een concept met een onderwerp dat begint met ' + CFG.TAG + '.'); return null; }
  const msg = drafts[0].getMessage();
  const subject = msg.getSubject().slice(CFG.TAG.length).trim() || 'Nieuwsbrief';
  let html = stripSignature_(msg.getBody());
  // Afbeeldingen in het concept: in de mail zelf meesturen (cid), voor het archief op Drive zetten.
  const img = images_(html, msg.getAttachments({ includeInlineImages: true, includeAttachments: false }));
  return { subject: subject, html: img.mail, web: img.web, images: img.blobs, text: stripSignatureText_(msg.getPlainBody()) };
}

/**
 * Zoekt <img>-tags uit het concept die niet naar een openbaar adres wijzen
 * (cid:, data: of een Gmail-bijlage-adres) en koppelt ze op volgorde aan de inline bijlagen.
 * mail: HTML met src="cid:sttpN" (meegestuurd als inlineImages, werkt in elke mailapp)
 * web:  HTML met een openbare Drive-link (voor het archief op de site)
 */
function images_(html, inline) {
  const blobs = {}; let n = 0, k = 0, mail = html, web = html;
  const tags = html.match(/<img\b[^>]*>/gi) || [];
  const dir = tags.length ? folder_() : null;
  tags.forEach(function (tag) {
    const m = tag.match(/\bsrc=(["'])([^"']*)\1/i); if (!m) return;
    const src = m[2].replace(/&amp;/g, '&');
    let blob = null;
    if (/^data:image\//i.test(src)) {
      const d = src.match(/^data:(image\/[\w.+-]+);base64,(.*)$/i);
      if (d) blob = Utilities.newBlob(Utilities.base64Decode(d[2]), d[1], 'beeld');
    } else if (/^cid:/i.test(src) || /mail\.google\.com|googleusercontent\.com\/mail|[?&]attid=/i.test(src)) {
      const att = inline[k++]; if (att) blob = att.copyBlob();
    } else return; // gewone openbare afbeelding: laten staan
    n++;
    if (!blob) return;
    const key = 'sttp' + n;
    const name = Utilities.formatDate(new Date(), 'Europe/Amsterdam', 'yyyyMMdd-HHmmss') + '-' + (blob.getName() || 'beeld');
    const f = dir.createFile(blob.setName(name));
    f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    blobs[key] = blob;
    const clean = tag.replace(/\s(width|height|style)=(["'])[^"']*\2/gi, '').replace(/\s*\/?>$/, '');
    const st = ' style="display:block;max-width:100%;height:auto;margin:12px 0"';
    mail = mail.replace(tag, clean.replace(m[0], 'src="cid:' + key + '"') + st + '>');
    web = web.replace(tag, clean.replace(m[0], 'src="https://drive.google.com/thumbnail?id=' + f.getId() + '&amp;sz=w1600"') + st + '>');
  });
  return { mail: mail, web: web, blobs: blobs };
}

/** Haalt de automatische Gmail-handtekening uit het concept (Gmail markeert die met gmail_signature). */
function stripSignature_(html) {
  const m = html.search(/<div[^>]*(class="[^"]*gmail_signature|data-smartmail="gmail_signature")/i);
  if (m < 0) return html;
  let cut = html.slice(0, m);
  cut = cut.replace(/(<div>\s*<br\s*\/?>\s*<\/div>\s*)?(--|&#8212;|—)(\s|&nbsp;)*(<br\s*\/?>)?\s*$/i, '');
  return cut;
}
function stripSignatureText_(text) {
  const i = String(text).search(/\n-- ?\n/);
  return i < 0 ? text : String(text).slice(0, i);
}

/* ---------------- Contacten (People API) ---------------- */

function groupResource_() {
  const list = (People.ContactGroups.list({ pageSize: 200 }).contactGroups) || [];
  const g = list.filter(function (x) { return x.name === CFG.LABEL || x.formattedName === CFG.LABEL; })[0];
  return g ? g.resourceName : People.ContactGroups.create({ contactGroup: { name: CFG.LABEL } }).resourceName;
}
function addContact_(email, name, known) {
  let res = known;
  if (!res) {
    const c = People.People.createContact({ names: name ? [{ givenName: name }] : [], emailAddresses: [{ value: email }] });
    res = c.resourceName;
  }
  People.ContactGroups.Members.modify({ resourceNamesToAdd: [res] }, groupResource_());
  return res;
}
function removeContact_(res) {
  if (!res) return;
  People.ContactGroups.Members.modify({ resourceNamesToRemove: [res] }, groupResource_());
}

/* ---------------- hulpfuncties ---------------- */

function find_(sh, email) {
  if (sh.getLastRow() < 2) return null;
  const v = sh.getRange(2, 1, sh.getLastRow() - 1, LEDEN.length).getValues();
  for (let i = 0; i < v.length; i++) if (String(v[i][0]).toLowerCase() === email) return { r: i + 2, v: v[i] };
  return null;
}
function findToken_(sh, token) {
  if (!token || sh.getLastRow() < 2) return null;
  const v = sh.getRange(2, 1, sh.getLastRow() - 1, LEDEN.length).getValues();
  for (let i = 0; i < v.length; i++) if (v[i][3] === token) return { r: i + 2, v: v[i] };
  return null;
}
function personal_(str, name, isHtml) {
  const n = String(name || '').trim() || CFG.FAN;
  return String(str).replace(/\{\{\s*(naam|name)\s*\}\}/gi, isHtml ? esc_(n) : n);
}
/** Vult {{nummer}} en {{datum}} in (voor iedereen gelijk). */
function issueVars_(str, nr, date) {
  const months = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
  const d = date || new Date();
  const datum = d.getDate() + ' ' + months[d.getMonth()] + ' ' + d.getFullYear();
  return String(str).replace(/\{\{\s*(nummer|number|nr)\s*\}\}/gi, String(nr)).replace(/\{\{\s*(datum|date)\s*\}\}/gi, datum);
}
function nextNr_() {
  const arch = tab_('Archief', ARCHIEF);
  const av = arch.getLastRow() > 1 ? arch.getRange(2, 1, arch.getLastRow() - 1, 1).getValues() : [];
  return av.reduce(function (m, r) { return Math.max(m, Number(r[0]) || 0); }, 0) + 1;
}
function applyVars_(issue, nr) {
  return { subject: issueVars_(issue.subject, nr), html: issueVars_(issue.html, nr), web: issueVars_(issue.web || issue.html, nr), images: issue.images || {}, text: issueVars_(issue.text, nr) };
}
/** Zet ?ref=nieuwsbrief achter een link naar de eigen site (als die er nog niet staat). */
function ref_(url) {
  url = String(url);
  if (!/^https?:\/\/(www\.)?sticktotheplan\.band/i.test(url) || /[?&]ref=/.test(url)) return url;
  const hash = url.indexOf('#'), base = hash < 0 ? url : url.slice(0, hash), frag = hash < 0 ? '' : url.slice(hash);
  return base + (base.indexOf('?') < 0 ? '?' : '&') + 'ref=' + CFG.REF + frag;
}
/** Ook links naar de site die je zelf in het concept zet, krijgen ?ref=nieuwsbrief. */
function refLinks_(html) {
  return String(html).replace(/href=(["'])(https?:\/\/(?:www\.)?sticktotheplan\.band[^"']*)\1/gi, function (m, q, u) {
    return 'href=' + q + ref_(u.replace(/&amp;/g, '&')).replace(/&/g, '&amp;') + q;
  });
}
function unsubLink_(token) { return ScriptApp.getService().getUrl() + '?action=unsubscribe&t=' + token; }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function esc_(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function button_(href, label) {
  return '<p style="margin:24px 0"><a href="' + href + '" style="display:inline-block;background:#FFE600;color:#0A0A0A;font-family:Impact,\'Arial Black\',Arial,sans-serif;font-size:18px;letter-spacing:.04em;text-transform:uppercase;text-decoration:none;padding:14px 24px;border:3px solid #0A0A0A;box-shadow:4px 4px 0 #00E5FF">' + esc_(label) + '</a></p>';
}
function page_(title, inner) {
  return HtmlService.createHtmlOutput(wrap_(title, '<h1 style="font-family:Impact,\'Arial Black\',Arial,sans-serif;text-transform:uppercase;margin:0 0 12px">' + esc_(title) + '</h1>' + inner +
    button_(CFG.SITE, 'Naar de site'), null, 'nl', true)).setTitle(title + ' · Stick to the Plan').addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/** Huisstijl voor e-mail: zwarte achtergrond, logo, wit kader met gele schaduw, voettekst met links. */
function wrap_(title, inner, unsub, lang, isPage) {
  const nl = lang !== 'en';
  const social = CFG.SOCIAL.map(function (s) { return '<a href="' + s[1] + '" style="color:#FFE600;text-decoration:none;margin:0 8px">' + s[0] + '</a>'; }).join('·');
  const foot = (unsub
    ? (nl ? 'Je krijgt deze mail omdat je je hebt ingeschreven op sticktotheplan.band. ' : 'You get this e-mail because you signed up at sticktotheplan.band. ') +
      '<a href="' + unsub + '" style="color:#F2F2F2">' + (nl ? 'Uitschrijven' : 'Unsubscribe') + '</a>'
    : '');
  return '<!doctype html><html lang="' + (nl ? 'nl' : 'en') + '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + esc_(title) + '</title></head>' +
    '<body style="margin:0;padding:0;background:#0A0A0A">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#0A0A0A"><tr><td align="center" style="padding:28px 12px">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:620px">' +
    '<tr><td align="center" style="padding:0 0 22px"><a href="' + ref_(CFG.SITE + '/') + '"><img src="' + CFG.LOGO + '" alt="Stick to the Plan" width="260" style="display:block;width:260px;max-width:70%;height:auto;border:0"></a></td></tr>' +
    '<tr><td style="background:#F2F2F2;border:3px solid #0A0A0A;box-shadow:8px 8px 0 #FFE600;padding:30px 28px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.55;color:#0A0A0A">' +
    (isPage ? '' : '<div style="font-family:Impact,\'Arial Black\',Arial,sans-serif;font-size:30px;line-height:1.05;text-transform:uppercase;margin:0 0 18px">' + esc_(title) + '</div>') +
    refLinks_(inner) + '</td></tr>' +
    '<tr><td align="center" style="padding:26px 10px 6px;font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#F2F2F2">' + social + '</td></tr>' +
    '<tr><td align="center" style="padding:2px 10px 6px;font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#F2F2F2">' + (nl ? 'Boekingen en vragen: ' : 'Bookings and questions: ') + '<a href="mailto:' + CFG.CONTACT + '" style="color:#00E5FF;text-decoration:none">' + CFG.CONTACT + '</a></td></tr>' +
    '<tr><td align="center" style="padding:8px 10px;font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#9A9A9A">' + foot +
    '<br><a href="' + ref_(CFG.SITE + '/') + '" style="color:#9A9A9A">sticktotheplan.band</a></td></tr>' +
    '</table></td></tr></table></body></html>';
}
