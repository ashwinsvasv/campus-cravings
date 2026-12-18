/**
 * Campus Cravings — Google Sheets receiver
 * Paste into the Sheet's Extensions > Apps Script, then Deploy > New deployment > Web app
 * (Execute as: Me, Who has access: Anyone). Copy the /exec URL into CONFIG.ENDPOINT in index.html.
 *
 * Tabs it creates:
 *   Responses / Test Responses   one row per completed survey (new question keys become new columns)
 *   Lucky Draw / Test Draw       mobile numbers only; NOT linked to survey answers
 *   Voice / Test Voice           one row per voice note, with a link to the audio file in Drive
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
    if (data.type === 'draw') {
      appendRow_(test ? 'Test Draw' : 'Lucky Draw', {
        ts_server: new Date(), phone: "'" + String(data.phone || '').replace(/\D/g, ''), consent: data.consent, version: data.version
      });
      return ok_();
    }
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

/** Run once from the editor to pick a lucky-draw winner (unique numbers only). */
function pickWinner() {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Lucky Draw');
  const phones = [...new Set(sh.getRange(2, 2, sh.getLastRow() - 1, 1).getValues().map(r => String(r[0]).replace(/\D/g, '')).filter(p => p.length === 10))];
  const winner = phones[Math.floor(Math.random() * phones.length)];
  Logger.log('Unique entries: ' + phones.length + ' | Winner: ' + winner);
}
