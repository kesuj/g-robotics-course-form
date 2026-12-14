/**
 * G.Robotics course registrations -> Google Sheet.
 *
 * Every field the form sends becomes a column. If the form later sends a new field,
 * a new column is added automatically, so this script does not need editing per course.
 *
 * After changing this code: Deploy > Manage deployments > edit (pencil) > Version: New version > Deploy.
 * The web app link stays the same, so the website needs no change.
 */
// The spreadsheet's ID (the long code in its address). Leave "" if this script was opened from the sheet itself.
const SHEET_ID = "";
const SHEET_NAME = "Registrations";
const FIRST_COLUMNS = ["Timestamp", "status", "course", "name", "age", "phone", "email", "time", "education", "school",
                       "guardianName", "guardianPhone", "message", "source", "courseId"];

function book_() {
  return SHEET_ID ? SpreadsheetApp.openById(SHEET_ID) : SpreadsheetApp.getActiveSpreadsheet();
}

function reply_(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}

// Opening the web app link in a browser shows whether the script can reach the sheet.
function doGet() {
  try {
    const ss = book_();
    return reply_({ success: true, message: "G. Robotics registration system is running.", spreadsheet: ss.getName(), sheetFound: !!ss.getSheetByName(SHEET_NAME) });
  } catch (error) {
    return reply_({ success: false, error: error.message });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const ss = book_();
    const sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
    const p = (e && e.parameter) || {};

    let headers = sheet.getLastColumn() ? sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(String) : [];
    if (headers.join("") === "") headers = FIRST_COLUMNS.slice();
    const known = headers.map(function (h) { return h.trim().toLowerCase(); });
    FIRST_COLUMNS.concat(Object.keys(p)).forEach(function (k) {
      if (known.indexOf(k.toLowerCase()) === -1) { headers.push(k); known.push(k.toLowerCase()); }
    });
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight("bold");
    sheet.setFrozenRows(1);

    const sent = {};
    Object.keys(p).forEach(function (k) { sent[k.toLowerCase()] = String(p[k]); });
    const row = known.map(function (h) {
      if (h === "timestamp") return new Date();
      const value = sent[h] === undefined ? "" : sent[h];
      // stop a typed value such as "=IMPORT..." from running as a formula in the sheet
      return /^[=+@-]/.test(value) ? "'" + value : value;
    });
    sheet.appendRow(row);
    return reply_({ success: true });
  } catch (error) {
    return reply_({ success: false, error: String(error) });
  } finally {
    try { lock.releaseLock(); } catch (ignore) {}
  }
}
