/**
 * Syllabus to RIS — "Help improve this tool" collector
 * Owner: Eran Keidar (e.keidar@vu.nl), Vrije Universiteit Amsterdam
 *
 * A Google Apps Script web app. The Syllabus to RIS page sends one JSON record when a lecturer who
 * ticked "Help improve this tool" downloads or copies the RIS file. This script:
 *   - saves the full record as a .json file in a Drive folder (one file per session; a later
 *     download from the same session replaces the earlier file), and
 *   - adds or updates one row per session in the "Submissions" sheet of this spreadsheet.
 *
 * Setup: see README.md in this folder.
 */

const FOLDER_NAME = "Syllabus to RIS - corrections";
const SHEET_NAME = "Submissions";
const MAX_BYTES = 2 * 1024 * 1024; // ignore anything larger than 2 MB
const HEADERS = ["Received", "Session", "Tool version", "Readings", "Edited", "Added", "Removed",
                 "Merged / read again", "Accepted / rejected matches", "Syllabus characters", "File"];

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const body = e && e.postData && e.postData.contents;
    if (!body || body.length > MAX_BYTES) return out_("ignored: empty or too large");
    let rec;
    try { rec = JSON.parse(body); } catch (err) { return out_("ignored: not JSON"); }
    if (!rec || rec.tool !== "syllabus-to-ris" || !/^[a-z0-9]{6,40}$/i.test(String(rec.session || "")) ||
        !Array.isArray(rec.readings)) return out_("ignored: not a Syllabus to RIS record");

    lock.waitLock(20000);
    const name = String(rec.sent || "").slice(0, 10) + "_" + rec.session + ".json";
    const folder = folder_();
    const files = folder.getFilesByName(name);
    const file = files.hasNext() ? files.next() : folder.createFile(name, "", "application/json");
    file.setContent(JSON.stringify(rec, null, 1));

    const r = rec.readings;
    const edited = r.filter(x => (x.edited || []).some(f => f !== "accepted-match" && f !== "rejected-match")).length;
    const matches = r.filter(x => (x.edited || []).some(f => f === "accepted-match" || f === "rejected-match")).length;
    const row = [new Date(), rec.session, rec.version || "", r.length, edited, r.filter(x => x.added).length,
                 (rec.removed || []).length, (rec.actions || []).length, matches, String(rec.syllabus || "").length,
                 file.getUrl()];

    const sheet = sheet_();
    const ids = sheet.getLastRow() > 1 ? sheet.getRange(2, 2, sheet.getLastRow() - 1, 1).getValues().map(v => v[0]) : [];
    const at = ids.indexOf(rec.session);
    if (at >= 0) sheet.getRange(at + 2, 1, 1, row.length).setValues([row]);
    else sheet.appendRow(row);
    return out_("ok");
  } catch (err) {
    return out_("error: " + err.message);
  } finally {
    try { lock.releaseLock(); } catch (e) {}
  }
}

// Opening the web app address in a browser shows that it is running.
function doGet() { return out_("Syllabus to RIS collector is running."); }

function out_(text) { return ContentService.createTextOutput(text).setMimeType(ContentService.MimeType.TEXT); }

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) { sh = ss.insertSheet(SHEET_NAME); }
  if (sh.getLastRow() === 0) { sh.appendRow(HEADERS); sh.setFrozenRows(1); sh.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold"); }
  return sh;
}

function folder_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty("FOLDER_ID");
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  const it = DriveApp.getFoldersByName(FOLDER_NAME);
  const f = it.hasNext() ? it.next() : DriveApp.createFolder(FOLDER_NAME);
  props.setProperty("FOLDER_ID", f.getId());
  return f;
}

/** Run this once from the editor (Run ▸ setup) to create the sheet and folder and grant access. */
function setup() {
  sheet_(); const f = folder_();
  Logger.log("Ready. Records will be saved in the Drive folder: " + f.getUrl());
}

/** Optional: run from the editor to check that saving works, without the web page. */
function testRecord() {
  const rec = { tool: "syllabus-to-ris", version: "test", session: "test" + Date.now().toString(36), sent: new Date().toISOString().slice(0, 10),
    syllabus: "Week 1\nSmith, A. (2020). A test title. Journal of Tests, 1(2), 3-4.", sections: [], removed: [], actions: [],
    readings: [{ id: "e1", section: "Week 1", raw: "Smith, A. (2020). A test title. Journal of Tests, 1(2), 3-4.", parsed: {}, final: {}, edited: ["title"] }] };
  Logger.log(doPost({ postData: { contents: JSON.stringify(rec) } }).getContent());
}
