const SPREADSHEET_ID = "PASTE_SPREADSHEET_ID_HERE";

function doGet() {
  return ContentService
    .createTextOutput("O/L logarithms exam results endpoint is ready.")
    .setMimeType(ContentService.MimeType.TEXT);
}

function doPost(e) {
  if (!e || !e.parameter || !e.parameter.payload) {
    throw new Error("Missing result payload.");
  }

  const result = JSON.parse(e.parameter.payload);
  const questionTotals = [8, 18, 20, 20];
  const studentName = String(result.studentName || "").trim();
  if (!studentName || studentName.length > 80) {
    throw new Error("Student name must be between 1 and 80 characters.");
  }
  if (!Array.isArray(result.questions) || result.questions.length !== questionTotals.length) {
    throw new Error("Expected marks for exactly four questions.");
  }

  const questionScores = result.questions.map(function(question, index) {
    const score = Number(question.score);
    if (Number(question.num) !== index + 1 ||
        !Number.isInteger(score) ||
        score < 0 ||
        score > questionTotals[index]) {
      throw new Error("Invalid marks for question " + (index + 1) + ".");
    }
    return score;
  });

  const rawScore = questionScores.reduce(function(total, score) {
    return total + score;
  }, 0);
  const rawTotal = questionTotals.reduce(function(total, marks) {
    return total + marks;
  }, 0);
  const elapsedSeconds = Number(result.elapsedSeconds);
  if (!Number.isInteger(elapsedSeconds) || elapsedSeconds < 0 || elapsedSeconds > 3600) {
    throw new Error("Invalid exam time.");
  }
  const status = String(result.status || "Submitted");
  if (status !== "Submitted" && status !== "Time Up (Auto-Submitted)") {
    throw new Error("Invalid submission status.");
  }

  if (SPREADSHEET_ID === "PASTE_SPREADSHEET_ID_HERE") {
    throw new Error("Set SPREADSHEET_ID to the destination Google Sheet ID.");
  }
  const safeName = studentName.replace(/^[=+\-@]/, "'$&");
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = spreadsheet.getSheetByName("Results") || spreadsheet.insertSheet("Results");
    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        "Submitted At",
        "Student Name",
        "Status",
        "Time Taken (seconds)",
        "Score (out of 100)",
        "Raw Score",
        "Raw Total",
        "Q1",
        "Q2",
        "Q3",
        "Q4"
      ]);
      sheet.setFrozenRows(1);
    }

    sheet.appendRow([
      new Date(),
      safeName,
      status,
      elapsedSeconds,
      Math.round(rawScore / rawTotal * 100),
      rawScore,
      rawTotal,
      questionScores[0],
      questionScores[1],
      questionScores[2],
      questionScores[3]
    ]);
  } finally {
    lock.releaseLock();
  }

  return ContentService
    .createTextOutput(JSON.stringify({ ok: true }))
    .setMimeType(ContentService.MimeType.JSON);
}
