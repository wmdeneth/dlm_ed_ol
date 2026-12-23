# WM Deneth Maths

A mobile-friendly, static Maths learning site for Sri Lankan students. It uses only HTML, CSS, and JavaScript and can be hosted on GitHub Pages.

## Site files

- `index.html` — home page and grade navigation
- `style.css` — site styles
- `script.js` — grade, section, and learning-resource data
- `ol_logarithms_blanks-v4.html` — existing O/L Logarithms timed exam

The Logarithms exam is listed under **Grade 11 (O/L) → Practice**. Its questions, timer, marking, and result/report behavior are kept in the standalone exam page.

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
3. Keep `ol_logarithms_blanks-v4.html` in the repository so the Grade 11 practice link continues to work. Do not replace it with the site homepage.
4. In the repository, open **Settings → Pages**. Set the source to the branch you use (usually `main`) and the repository root (`/`), then save.
5. Wait for GitHub Pages to publish, then open your site URL and check the grade links and the Logarithms exam.

For the existing site, the homepage URL remains `https://wmdeneth.github.io/ol-logarithms-exam/`.

## Run locally

Open `index.html` in a browser. The Logarithms exam is also available directly by opening `ol_logarithms_blanks-v4.html`.

## Exam result collection

The exam's optional Google Sheets result collection remains configured in `ol_logarithms_blanks-v4.html`. To change its endpoint, edit `RESULTS_ENDPOINT` in that file. Students can still print or save their results as a PDF.

The website and exam source are public. This is suitable for learning and practice, not a secure or high-stakes assessment.
