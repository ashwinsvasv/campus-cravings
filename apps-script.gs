/**
 * Campus Cravings — Google Sheets receiver
 * Paste into the Sheet's Extensions > Apps Script, then Deploy > New deployment > Web app
 * (Execute as: Me, Who has access: Anyone). Copy the /exec URL into CONFIG.ENDPOINT in index.html.
 *
 * Tabs it creates:
 *   Responses / Test Responses   one row per completed survey (new question keys become new columns)
 *   Voice / Test Voice           one row per voice note, with a link to the audio file in Drive
 *   Guide / Analysis plan        what every column means + suggested data cuts (sent by the survey itself)
 * Voice notes are saved in the Drive folders "Campus Cravings voice notes" (and "... (test)").
 */
const VOICE_FOLDER = 'Campus Cravings voice notes';

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    const data = JSON.parse(e.postData.contents);
    const test = String(data.test) === '1';
    if (data.type === 'audio') return ok_(saveAudio_(data, test));
    if (data.type === 'guide') { writeGuide_(data); return ok_(); }
    delete data.type;
    data.ts_server = new Date();
    appendRow_(test ? 'Test Responses' : 'Responses', data);
    return ok_();
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: String(err) })).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

function appendRow_(sheetName, data) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(sheetName) || ss.insertSheet(sheetName);
  const headers = sh.getLastColumn() ? sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0] : [];
  let changed = false;
  Object.keys(data).forEach(k => { if (headers.indexOf(k) === -1) { headers.push(k); changed = true; } });
  if (changed) sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
  sh.appendRow(headers.map(h => {
    const v = data[h];
    if (v === undefined || v === null) return '';
    return typeof v === 'object' && !(v instanceof Date) ? JSON.stringify(v) : v;
  }));
}

function writeGuide_(data) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const put = (name, rows, widths) => {
    const sh = ss.getSheetByName(name) || ss.insertSheet(name);
    const title = sh.getLastRow() ? String(sh.getRange(1, 1).getValue()) : '';
    if (String(data.force) !== '1' && title.indexOf(data.version) >= 0) return;   // already up to date
    sh.clear();
    const w = Math.max.apply(null, rows.map(r => r.length));
    const grid = rows.map(r => { const c = r.slice(); while (c.length < w) c.push(''); return c; });
    sh.getRange(1, 1, grid.length, w).setValues(grid).setWrap(true).setVerticalAlignment('top');
    sh.getRange(1, 1).setFontWeight('bold').setFontSize(13);
    sh.getRange(2, 1).setFontStyle('italic').setFontColor('#5D606D');
    sh.getRange(3, 1, 1, w).setFontWeight('bold').setBackground('#FFE3D3');
    grid.forEach((r, i) => { if (String(r[0]).indexOf('§ ') === 0) sh.getRange(i + 1, 1, 1, w).setFontWeight('bold').setBackground('#FFF4EC').setValue(String(r[0]).slice(2)); });
    sh.setFrozenRows(3);
    widths.forEach((px, i) => sh.setColumnWidth(i + 1, px));
  };
  put('Guide', data.columns, [170, 120, 320, 110, 170, 380, 200, 320, 280]);
  put('Analysis plan', data.plan, [50, 170, 280, 420, 300]);
}

function folder_(name) {
  const it = DriveApp.getFoldersByName(name);
  return it.hasNext() ? it.next() : DriveApp.createFolder(name);
}

function saveAudio_(data, test) {
  const f = folder_(test ? VOICE_FOLDER + ' (test)' : VOICE_FOLDER);
  const blob = Utilities.newBlob(Utilities.base64Decode(data.data), data.mime || 'audio/webm', data.filename);
  const file = f.createFile(blob);
  appendRow_(test ? 'Test Voice' : 'Voice', {
    ts_server: new Date(), session_id: data.session_id, question: data.qid,
    duration_sec: data.duration_sec, filename: data.filename, url: file.getUrl()
  });
  return { url: file.getUrl() };
}

function ok_(extra) {
  return ContentService.createTextOutput(JSON.stringify(Object.assign({ ok: true }, extra || {}))).setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return ContentService.createTextOutput('Campus Cravings receiver is live.');
}
