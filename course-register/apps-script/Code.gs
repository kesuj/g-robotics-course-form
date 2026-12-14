/**
 * G.Robotics course registrations -> Google Sheet.
 *
 * Paste this over the code in your existing Apps Script project (the one behind the form's
 * script.google.com/.../exec link), then: Deploy > Manage deployments > edit (pencil) >
 * Version: New version > Deploy. The link stays the same, so the website needs no change.
 *
 * Every field the form sends becomes a column. If the form later sends a new field,
 * a new column is added automatically, so this script does not need editing per course.
 */
var SHEET_NAME = "Registrations";
var FIRST_COLUMNS = ["Timestamp", "status", "course", "name", "age", "phone", "email", "time", "education", "school",
                     "guardianName", "guardianPhone", "message", "source", "courseId"];

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
    var p = (e && e.parameter) || {};

    var headers = sheet.getLastColumn() ? sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0] : [];
    if (!headers.length || headers.join("") === "") {
      headers = FIRST_COLUMNS.slice();
    }
    Object.keys(p).forEach(function (k) { if (headers.indexOf(k) === -1) headers.push(k); });
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight("bold");
    sheet.setFrozenRows(1);

    var row = headers.map(function (h) {
      if (h === "Timestamp") return new Date();
      var value = p[h] === undefined ? "" : String(p[h]);
      // stop a typed value such as "=IMPORT..." from running as a formula in the sheet
      return /^[=+\-@]/.test(value) ? "'" + value : value;
    });
    sheet.appendRow(row);
    return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: String(err) })).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}
