// Add new lessons, exams, and practice papers in this list.
const grades = [
  { id: "grade-6", label: "Grade 6", sections: { Lessons: [], Exams: [], Practice: [] } },
  { id: "grade-7", label: "Grade 7", sections: { Lessons: [], Exams: [], Practice: [] } },
  { id: "grade-8", label: "Grade 8", sections: { Lessons: [], Exams: [], Practice: [] } },
  { id: "grade-9", label: "Grade 9", sections: { Lessons: [], Exams: [], Practice: [] } },
  { id: "grade-10", label: "Grade 10", sections: { Lessons: [], Exams: [], Practice: [] } },
  {
    id: "grade-11",
    label: "Grade 11 (O/L)",
    sections: {
      Lessons: [
        {
          title: "Indices and Logarithms – Revision (45 Questions)",
          description: "Grade 11 (O/L) · worked questions with step-by-step solutions",
          href: "grade11_indices_logarithms_revision_45.html"
        }
      ],
      Exams: [
        {
          title: "Test 3 (Grade 11 – Indices and Logarithms | MCQ Paper (1–45))",
          description: "Grade 11 (O/L) · 45 multiple-choice questions",
          href: "grade11_indices_logarithms_mcq-v2.html"
        }
      ],
      Practice: [
        {
          title: "Logarithms",
          description: "O/L Mathematics · 1-hour timed practice exam",
          href: "ol_logarithms_blanks-v4.html"
        },
        {
          title: "Logarithm Exam Practice",
          description: "4 step-by-step questions · 56 marks",
          href: "logarithm-exam-practice.html"
        }
      ]
    }
  },
  { id: "al", label: "A/L", sections: { Lessons: [], Exams: [], Practice: [] } }
];

const sectionInfo = {
  Lessons: { icon: "📘", description: "Learn each topic step by step." },
  Exams: { icon: "📝", description: "Try a paper and check your progress." },
  Practice: { icon: "✏️", description: "Build confidence with practice." }
};

const app = document.getElementById("app");
document.getElementById("current-year").textContent = new Date().getFullYear();

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function renderHome() {
  app.innerHTML = `
    <section class="hero">
      <div class="hero-copy">
        <p class="eyebrow">Maths made clearer</p>
        <h1>Learn maths.<br>Grow with confidence.</h1>
        <p class="hero-description">
          Lessons, exams and practice for every step of your school journey.
          <span class="hero-sinhala" lang="si">ගණිතය පහසුවෙන් ඉගෙන ගනිමු. විශ්වාසයෙන් ඉදිරියට යමු.</span>
        </p>
      </div>
    </section>

    <section aria-labelledby="grades-title">
      <div class="section-heading">
        <div>
          <h2 id="grades-title">Choose your grade</h2>
          <p>Pick a grade to find lessons, exams and practice.</p>
        </div>
      </div>
      <div class="grade-grid">
        ${grades.map((grade, index) => `
          <a class="grade-card" href="#${escapeHtml(grade.id)}">
            <span class="grade-topline">
              <span class="grade-number">${escapeHtml(grade.label)}</span>
              <span class="grade-icon" aria-hidden="true">${index === 6 ? "🎓" : "📐"}</span>
            </span>
            <span class="grade-bottom"><span>Open grade</span><strong aria-hidden="true">→</strong></span>
          </a>
        `).join("")}
      </div>
    </section>

    <aside class="welcome-note">
      <p><strong>A friendly place to learn.</strong> Start with a lesson, try a practice paper, and keep going at your own pace.</p>
      <p lang="si">ඔබට පහසු වේගයෙන් ඉගෙන ගන්න. පාඩමකින් පටන් ගෙන පුහුණු ප්‍රශ්න කර බලන්න.</p>
    </aside>
  `;
}

function renderSection(sectionName, items) {
  const info = sectionInfo[sectionName];
  const content = items.length
    ? items.map((item) => item.href
      ? `<a class="resource-card" href="${escapeHtml(item.href)}">
           <span>
             <span class="resource-title">${escapeHtml(item.title)}</span>
             <span class="resource-description">${escapeHtml(item.description || "")}</span>
           </span>
           <span class="resource-arrow" aria-hidden="true">→</span>
         </a>`
      : `<div class="resource-card">
           <span>
             <span class="resource-title">${escapeHtml(item.title)}</span>
             <span class="resource-description">${escapeHtml(item.description || "")}</span>
           </span>
         </div>`
    ).join("")
    : `<div class="coming-soon">
         <span class="coming-icon" aria-hidden="true">🌱</span>
         <span><strong>Coming Soon</strong><span lang="si">ළඟදීම</span></span>
       </div>`;

  return `
    <section class="category-card" aria-labelledby="${sectionName.toLowerCase()}-heading">
      <div class="category-heading">
        <span class="category-icon" aria-hidden="true">${info.icon}</span>
        <span>
          <h2 id="${sectionName.toLowerCase()}-heading">${sectionName}</h2>
          <p>${info.description}</p>
        </span>
      </div>
      <div class="resource-list">${content}</div>
    </section>
  `;
}

function renderGrade(grade) {
  app.innerHTML = `
    <section class="grade-page">
      <a class="back-link" href="#home"><span aria-hidden="true">←</span> All grades</a>
      <header class="grade-hero">
        <p class="eyebrow">Your maths space</p>
        <h1>${escapeHtml(grade.label)}</h1>
        <p>Choose a section to get started. <span lang="si">ඔබට අවශ්‍ය කොටස තෝරන්න.</span></p>
      </header>
      <div class="category-grid">
        ${Object.entries(grade.sections).map(([name, items]) => renderSection(name, items)).join("")}
      </div>
    </section>
  `;
}

function renderPage() {
  const route = window.location.hash.slice(1);
  const grade = grades.find((item) => item.id === route);

  if (grade) {
    renderGrade(grade);
  } else {
    if (route && route !== "home") window.history.replaceState(null, "", "#home");
    renderHome();
  }
  app.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", renderPage);
renderPage();
