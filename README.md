# O/L Logarithms Exam

The student exam is a standalone HTML page. Students can complete it on a phone, see their score out of 100 and the correct total log and final answer for each question, and save a clean answer report as a PDF after submitting. It never asks for email. Results are sent to the teacher's Google Sheet only after the Apps Script endpoint is configured.

To save the PDF, submit the exam, tap **Print / Save as PDF**, then choose **Save as PDF** in the browser's print options. The PDF contains the student's score, each question's marks, and the correct total log and final answer without the exam's blank working fields.

## Automatically collect scores in Google Sheets

The exam can send the student's name, submission status, time taken, overall mark, and per-question marks to a Google Sheet. It does not send their working entries or answers. All attempts are recorded as separate rows; sort by **Submitted At** to identify a student's first recorded attempt.

Automatic saving remains off until the deployed web app URL is added to `RESULTS_ENDPOINT` in `index.html` and the page is republished. Until then, students can save and send the PDF manually.

1. Create a Google Sheet and copy its ID from the URL (`/spreadsheets/d/<ID>/edit`).
2. Open **Extensions → Apps Script**. Replace the script with [`apps-script.gs`](./apps-script.gs), set `SPREADSHEET_ID` to your sheet ID, then save.
3. In Apps Script, choose **Deploy → New deployment → Web app**. Set **Execute as** to you and **Who has access** to **Anyone**, then deploy and authorize it.
4. Copy the web app URL ending in `/exec`. In both `index.html` and `ol_logarithms_blanks-v4.html`, set `RESULTS_ENDPOINT` to that URL. Republish `index.html` to GitHub Pages.

The web app URL is public, not a secret. Because this is a public client-side practice exam, submissions can be forged or spammed; do not rely on it for secure/high-stakes assessments. The page cannot confirm whether Google accepted a no-CORS submission, so students should save and send the PDF as a backup until the sheet is checked.

## Run locally

Open `ol_logarithms_blanks-v4.html` in a browser.

## Publish for students

GitHub Pages can host a static copy for free. Put the student-facing page in a public repository as `index.html`, then enable Pages in the repository's **Settings → Pages**. The resulting `https://<owner>.github.io/<repository>/` link can be shared with students.

The website and its HTML source are public. This is suitable for practice, not a secure exam; students can inspect the page source and answer data.
