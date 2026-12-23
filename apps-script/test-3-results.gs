const TEST3_RESULTS_SHEET = 'Test 3 Results';
const TEST3_TOTAL_QUESTIONS = 45;
const TEST3_HEADERS = ['Submitted At', 'Student Name', 'Score', 'Total', 'Percentage'];

function doPost(e) {
  try {
    if (!e || !e.parameter || !e.parameter.payload) {
      throw new Error('Missing payload.');
    }

    const data = JSON.parse(e.parameter.payload);
    if (data.exam !== 'test-3') {
      throw new Error('Unknown exam.');
    }

    const studentName = typeof data.studentName === 'string'
      ? data.studentName.trim().replace(/[\u0000-\u001f\u007f]/g, ' ')
      : '';
    const score = Number(data.score);
    const total = Number(data.total);

    if (!studentName || studentName.length > 100) {
      throw new Error('Enter a student name of 1 to 100 characters.');
    }
    if (!Number.isInteger(score) || !Number.isInteger(total) ||
        total !== TEST3_TOTAL_QUESTIONS || score < 0 || score > total) {
      throw new Error('Invalid score.');
    }

    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    if (!spreadsheet) {
      throw new Error('The bound spreadsheet could not be found.');
    }

    const sheet = spreadsheet.getSheetByName(TEST3_RESULTS_SHEET) ||
      spreadsheet.insertSheet(TEST3_RESULTS_SHEET);
    ensureTest3Headers_(sheet);

    const safeStudentName = /^[=+\-@]/.test(studentName)
      ? "'" + studentName
      : studentName;
    const percentage = Math.round((score / total) * 10000) / 100;
    sheet.appendRow([new Date(), safeStudentName, score, total, percentage]);

    return jsonResponse_({ ok: true });
  } catch (error) {
    console.error(error);
    return jsonResponse_({ ok: false, error: String(error.message || error) });
  }
}

function ensureTest3Headers_(sheet) {
  const lastRow = sheet.getLastRow();
  const lastColumn = sheet.getLastColumn();

  if (lastRow === 0) {
    sheet.getRange(1, 1, 1, TEST3_HEADERS.length).setValues([TEST3_HEADERS]);
    return;
  }

  const existingHeaders = sheet.getRange(1, 1, 1, lastColumn)
    .getDisplayValues()[0]
    .map(value => value.trim());

  if (TEST3_HEADERS.every((header, index) => existingHeaders[index] === header)) {
    return;
  }

  const legacyHeadersMatch = existingHeaders.length === 4 &&
    /time|date/i.test(existingHeaders[0]) &&
    /^score$/i.test(existingHeaders[1]) &&
    /^total$/i.test(existingHeaders[2]) &&
    /percent/i.test(existingHeaders[3]);

  if (!legacyHeadersMatch) {
    throw new Error('The existing results tab has unexpected headers. Check it before changing the layout.');
  }

  sheet.insertColumnAfter(1);
  sheet.getRange(1, 2).setValue('Student Name');
}

function jsonResponse_(value) {
  return ContentService
    .createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
}
