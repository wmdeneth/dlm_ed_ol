# WM Deneth Maths

A mobile-friendly, static Maths learning site for Sri Lankan students. It uses only HTML, CSS, and JavaScript and can be hosted on GitHub Pages.

## Site files

- `index.html` — home page and grade navigation
- `style.css` — site styles
- `script.js` — grade, section, and learning-resource data
- `ol_logarithms_blanks-v4.html` — existing O/L Logarithms timed exam
- `logarithm-exam-practice.html` — step-by-step Logarithms practice with 4 questions
- `grade11_indices_logarithms_mcq-v2.html` — Grade 11 Indices and Logarithms MCQ paper (45 questions)

Both Logarithms activities are listed under **Grade 11 (O/L) → Practice**. The timed exam remains unchanged; the added practice includes answer checking, answer reveal, and question navigation.
The Indices and Logarithms MCQ paper is listed under **Grade 11 (O/L) → Exams**.

## Add a lesson, exam, or practice paper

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

The website and exam source are public. This is suitable for learning and practice, not a secure or high-stakes assessment.
