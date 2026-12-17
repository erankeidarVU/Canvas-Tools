/**
 * Syllabus to RIS — "Help improve this tool" collector
 * Owner: Eran Keidar (e.keidar@vu.nl), Vrije Universiteit Amsterdam
 * Version 1.1
 *
 * A Google Apps Script web app. The Syllabus to RIS page sends one JSON record when a lecturer who
 * ticked "Help improve this tool" downloads or copies the RIS file. This script:
 *   - saves the full record as a .json file in a Drive folder (one file per session; a later
 *     download from the same session replaces the earlier file),
 *   - adds or updates one row per session in the "Submissions" sheet, and
 *   - bundles all records not yet passed on into ONE file (menu "Syllabus to RIS", or a weekly
 *     email), so they can be uploaded to Claude in one go.
 *
 * Setup: see README.md in this folder.
 *
 * Changelog
 *   1.0 — collect records: Drive file + sheet row per session
 *   1.1 — columns "Lecturer changes" and "Bundled"; menu "Syllabus to RIS → Bundle new records";
 *         optional weekly email with the bundle attached
 */

const FOLDER_NAME = "Syllabus to RIS - corrections";
const BUNDLE_FOLDER_NAME = "Bundles";
const SHEET_NAME = "Submissions";
const MAX_BYTES = 2 * 1024 * 1024; // ignore anything larger than 2 MB
const HEADERS = ["Received", "Session", "Tool version", "Readings", "Edited", "Added", "Removed",
                 "Merged / read again", "Accepted / rejected matches", "Syllabus characters", "File",
                 "Lecturer changes", "Bundled"];
const COL = name => HEADERS.indexOf(name) + 1;

// ---------- receiving records ----------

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
    const lectChanged = x => (x.changedByLecturer || x.edited || []).length > 0;
    const edited = r.filter(x => (x.edited || []).some(f => f !== "accepted-match" && f !== "rejected-match")).length;
    const matches = r.filter(x => (x.edited || []).some(f => f === "accepted-match" || f === "rejected-match")).length;
    const row = [new Date(), rec.session, rec.version || "", r.length, edited, r.filter(x => x.added).length,
                 (rec.removed || []).length, (rec.actions || []).length, matches, String(rec.syllabus || "").length,
                 file.getUrl(), r.filter(lectChanged).length + (rec.removed || []).length + (rec.actions || []).length,
                 ""]; // "Bundled" is empty again: a changed record goes into the next bundle

    const sheet = sheet_();
    const at = findRow_(sheet, rec.session);
    if (at) sheet.getRange(at, 1, 1, row.length).setValues([row]);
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

// ---------- bundling records for review ----------

/** Adds the "Syllabus to RIS" menu to the spreadsheet. */
function onOpen() {
  SpreadsheetApp.getUi().createMenu("Syllabus to RIS")
    .addItem("Bundle new records (one file to upload)", "bundleFromMenu")
    .addItem("Bundle ALL records again", "bundleAllFromMenu")
    .addSeparator()
    .addItem("Turn on the weekly email", "installWeeklyEmail")
    .addItem("Turn off the weekly email", "removeWeeklyEmail")
    .addToUi();
}

/**
 * Puts every record not yet bundled into one JSON file in the "Bundles" folder, marks those rows
 * with today's date in "Bundled", and returns { file, count } (file is null when there is nothing new).
 */
function bundleNewRecords(all) {
  const sheet = sheet_();
  const last = sheet.getLastRow();
  if (last < 2) return { file: null, count: 0 };
  const data = sheet.getRange(2, 1, last - 1, HEADERS.length).getValues();
  const folder = folder_();
  const records = [], rows = [];
  data.forEach((row, i) => {
    if (!all && row[COL("Bundled") - 1]) return;
    const session = row[COL("Session") - 1];
    const it = folder.searchFiles("title contains '" + String(session).replace(/'/g, "") + "' and mimeType = 'application/json'");
    if (!it.hasNext()) return;
    try { records.push(JSON.parse(it.next().getBlob().getDataAsString())); rows.push(i + 2); } catch (e) {}
  });
  if (!records.length) return { file: null, count: 0 };
  const stamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd_HHmm");
  const bundle = {
    tool: "syllabus-to-ris-bundle", created: new Date().toISOString(), count: records.length,
    summary: records.map(r => ({ session: r.session, sent: r.sent, version: r.version, readings: (r.readings || []).length,
      lecturerChanges: (r.readings || []).filter(x => (x.changedByLecturer || x.edited || []).length).length + (r.removed || []).length })),
    records: records
  };
  const sub = subFolder_(folder, BUNDLE_FOLDER_NAME);
  const file = sub.createFile("bundle_" + stamp + "_" + records.length + "-records.json", JSON.stringify(bundle, null, 1), "application/json");
  const today = new Date();
  rows.forEach(r => sheet.getRange(r, COL("Bundled")).setValue(today));
  return { file: file, count: records.length };
}

function bundleFromMenu() { showBundle_(bundleNewRecords(false)); }
function bundleAllFromMenu() { showBundle_(bundleNewRecords(true)); }

function showBundle_(res) {
  const ui = SpreadsheetApp.getUi();
  if (!res.file) { ui.alert("No new records since the last bundle."); return; }
  const html = HtmlService.createHtmlOutput(
    "<p style='font-family:sans-serif'>Bundled <b>" + res.count + "</b> record(s) into one file.</p>" +
    "<p style='font-family:sans-serif'><a href='" + res.file.getDownloadUrl() + "' target='_blank'>Download " + res.file.getName() + "</a></p>" +
    "<p style='font-family:sans-serif;color:#555'>Upload this one file in the chat with Claude. It is also saved in the Bundles folder.</p>")
    .setWidth(460).setHeight(170);
  ui.showModalDialog(html, "Syllabus to RIS");
}

/** Weekly email (Monday morning) with the new records attached as one file. Nothing is sent when there's nothing new. */
function weeklyEmail() {
  const res = bundleNewRecords(false);
  if (!res.file) return;
  const to = Session.getEffectiveUser().getEmail();
  MailApp.sendEmail({
    to: to,
    subject: "Syllabus to RIS: " + res.count + " new record(s) to review",
    body: res.count + " new record(s) were shared by lecturers since the last bundle.\n\n" +
          "Upload the attached file in the chat with Claude to have them reviewed and the tool improved.\n\n" +
          "The file is also in the Drive folder \"" + FOLDER_NAME + "/" + BUNDLE_FOLDER_NAME + "\".",
    attachments: [res.file.getBlob()]
  });
}

function installWeeklyEmail() {
  removeWeeklyEmail(true);
  ScriptApp.newTrigger("weeklyEmail").timeBased().onWeekDay(ScriptApp.WeekDay.MONDAY).atHour(8).create();
  try { SpreadsheetApp.getUi().alert("The weekly email is on: every Monday around 8:00, when there are new records."); } catch (e) {}
}

function removeWeeklyEmail(quiet) {
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === "weeklyEmail").forEach(t => ScriptApp.deleteTrigger(t));
  if (quiet !== true) { try { SpreadsheetApp.getUi().alert("The weekly email is off."); } catch (e) {} }
}

// ---------- helpers ----------

function out_(text) { return ContentService.createTextOutput(text).setMimeType(ContentService.MimeType.TEXT); }

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) { sh = ss.insertSheet(SHEET_NAME); }
  if (sh.getLastRow() === 0) { sh.appendRow(HEADERS); sh.setFrozenRows(1); }
  // Sheets made with version 1.0 get the new columns added.
  if (sh.getLastColumn() < HEADERS.length) sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
  sh.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold");
  return sh;
}

function findRow_(sheet, session) {
  if (sheet.getLastRow() < 2) return 0;
  const ids = sheet.getRange(2, COL("Session"), sheet.getLastRow() - 1, 1).getValues().map(v => v[0]);
  const i = ids.indexOf(session);
  return i >= 0 ? i + 2 : 0;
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

function subFolder_(parent, name) {
  const it = parent.getFoldersByName(name);
  return it.hasNext() ? it.next() : parent.createFolder(name);
}

/** Run this once from the editor (Run ▸ setup) to create the sheet and folder and grant access. */
function setup() {
  sheet_(); const f = folder_(); subFolder_(f, BUNDLE_FOLDER_NAME);
  Logger.log("Ready. Records will be saved in the Drive folder: " + f.getUrl());
}

/** Optional: run from the editor to check that saving works, without the web page. */
function testRecord() {
  const rec = { tool: "syllabus-to-ris", version: "test", session: "test" + Date.now().toString(36), sent: new Date().toISOString().slice(0, 10),
    syllabus: "Week 1\nSmith, A. (2020). A test title. Journal of Tests, 1(2), 3-4.", sections: [], removed: [], actions: [],
    readings: [{ id: "e1", section: "Week 1", raw: "Smith, A. (2020). A test title. Journal of Tests, 1(2), 3-4.", parsed: {}, final: {}, edited: ["title"], changedByLecturer: ["title"] }] };
  Logger.log(doPost({ postData: { contents: JSON.stringify(rec) } }).getContent());
}
