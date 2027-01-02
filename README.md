# WM Deneth Maths

A mobile-friendly, static Maths learning site for Sri Lankan students. It uses only HTML, CSS, and JavaScript and can be hosted on GitHub Pages.

## Site files

- `index.html` — home page and grade navigation
- `style.css` — site styles
- `script.js` — grade, section, and learning-resource data
- `grade11_indices_logarithms_revision_45.html` — Grade 11 Indices and Logarithms revision with 45 worked questions
- `ol_logarithms_blanks-v4.html` — existing O/L Logarithms timed exam
- `logarithm-exam-practice.html` — step-by-step Logarithms practice with 4 questions
- `grade11_indices_logarithms_mcq-v2.html` — Grade 11 Indices and Logarithms MCQ paper (45 questions)

Both Logarithms activities are listed under **Grade 11 (O/L) → Practice**. The timed exam remains unchanged; the added practice includes answer checking, answer reveal, and question navigation.
The Indices and Logarithms MCQ paper is listed under **Grade 11 (O/L) → Exams**.

## Add a lesson, exam, or practice paper

Open the website and click **Admin**, enter PIN `1962`, then choose **Upload HTML** or **Add Link**.

- **Upload HTML**: Saves the selected file and adds it to the chosen grade and section.
- **Add Link**: Adds an HTML or PDF file already in the repository to the chosen grade and section.

On GitHub Pages, enter a fine-grained GitHub token with repository Contents read/write access. Uploads, links, edits, and deletes update `resources.json` in the repository; the live resource list uses that manifest as its source of truth and shows the most recently added or edited resource first in each section. When opened directly from a local file (`file://`), changes are stored only in that browser with `localStorage`.

The server also provides `/admin` and verifies the PIN again on the upload endpoint. To change the PIN, set `ADMIN_PIN` in `.env`.

Open `script.js` and add a resource to the relevant grade and section in the `grades` list. For example:

```js
Practice: [
  {
    title: "Fractions",
    description: "Grade 6 · Practice questions",
    href: "grade-6/practice/fractions.html"
  }
]
```

Upload the linked HTML file too. Sections with no resources automatically show “Coming Soon”.

## Publish or update on GitHub Pages

1. Open the GitHub repository used for your site.
2. Upload or replace `index.html`, `style.css`, `script.js`, and this `README.md`.
3. Keep both Logarithms HTML pages in the repository so their Grade 11 practice links continue to work. Do not replace either page with the site homepage.
4. In the repository, open **Settings → Pages**. Set the source to the branch you use (usually `main`) and the repository root (`/`), then save.
5. Wait for GitHub Pages to publish, then open your site URL and check the grade links and the Logarithms exam.

The homepage URL is `https://wmdeneth.github.io/dlm_ed_ol/`.

## Run locally

Open `index.html` in a browser. Both Logarithms activities can also be opened directly from their HTML files.

## Exam result collection

The exam's optional Google Sheets result collection remains configured in `ol_logarithms_blanks-v4.html`. To change its endpoint, edit `RESULTS_ENDPOINT` in that file. Students can still print or save their results as a PDF.

Grade 11 Test 3 asks each student for their name before starting and sends their name, score, and submission time to the `Test 3 Results` tab. The Apps Script source is in `apps-script/test-3-results.gs`.

To enable named Test 3 results:

1. Open the bound spreadsheet and choose **Extensions → Apps Script**.
2. Replace the contents of `Code.gs` with `apps-script/test-3-results.gs`, then save.
3. Choose **Deploy → Manage deployments**, edit the existing web-app deployment, select **New version**, and deploy it. Keep the existing web-app access settings.
4. Confirm the deployment uses the same `/exec` URL configured as `RESULTS_ENDPOINT` in `grade11_indices_logarithms_mcq-v2.html`.
5. After a student's first real submission, check for the automatically created `Test 3 Results` tab.

The public website cannot verify who submitted a result, so names and scores can be falsified. Use this for practice, not a secure or high-stakes assessment.
