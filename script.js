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

const ADMIN_STORAGE_KEY = "wm-deneth-admin-resources";
const ADMIN_PIN = "1962";

async function loadCustomResources() {
  let customResources = [];
  try {
    const saved = JSON.parse(localStorage.getItem(ADMIN_STORAGE_KEY) || "[]");
    if (Array.isArray(saved)) customResources = saved;
  } catch (_) {}

  try {
    const response = await fetch("resources.json", { cache: "no-store" });
    if (response.ok) {
      const manifestResources = await response.json();
      if (Array.isArray(manifestResources)) {
        const byHref = new Map(customResources.map((item) => [item.href, item]));
        manifestResources.forEach((item) => byHref.set(item.href, item));
        customResources = [...byHref.values()];
      }
    }
  } catch (_) {}

  customResources.forEach((item) => {
    const grade = grades.find((entry) => entry.id === item.grade);
    if (!grade || !grade.sections[item.section]) return;
    const exists = grade.sections[item.section].some((entry) => entry.href === item.href);
    if (!exists) grade.sections[item.section].push(item);
  });
}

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

const adminDialog = document.getElementById("admin-dialog");
const openAdminButton = document.getElementById("open-admin");
const closeAdminButton = document.getElementById("close-admin");
const unlockAdminButton = document.getElementById("unlock-admin");
const adminPin = document.getElementById("admin-pin");
const pinMessage = document.getElementById("pin-message");
const adminForm = document.getElementById("admin-form");

function openAdmin() {
  if (!adminDialog.open) adminDialog.showModal();
  adminPin.focus();
}

openAdminButton.addEventListener("click", openAdmin);
closeAdminButton.addEventListener("click", () => adminDialog.close());
adminDialog.addEventListener("click", (event) => {
  if (event.target === adminDialog) adminDialog.close();
});

function unlockAdmin() {
  if (adminPin.value.trim() === ADMIN_PIN) {
    document.getElementById("admin-pin-step").hidden = true;
    document.getElementById("admin-content").hidden = false;
    pinMessage.textContent = "";
  } else {
    pinMessage.textContent = "PIN එක වැරදියි.";
  }
}

unlockAdminButton.addEventListener("click", unlockAdmin);
adminPin.addEventListener("keydown", (event) => {
  if (event.key === "Enter") unlockAdmin();
});

document.querySelectorAll(".admin-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".admin-tab").forEach((item) => item.classList.remove("active"));
    tab.classList.add("active");
    const uploadMode = tab.dataset.mode === "upload";
    document.getElementById("admin-mode").value = tab.dataset.mode;
    document.getElementById("upload-field").hidden = !uploadMode;
    document.getElementById("link-field").hidden = uploadMode;
  });
});

function saveLocalResource(resource) {
  let saved = [];
  try {
    saved = JSON.parse(localStorage.getItem(ADMIN_STORAGE_KEY) || "[]");
    if (!Array.isArray(saved)) saved = [];
  } catch (_) {
    saved = [];
  }
  const index = saved.findIndex((item) => item.href === resource.href);
  if (index >= 0) saved[index] = resource;
  else saved.push(resource);
  localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(saved));
}

adminForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const mode = document.getElementById("admin-mode").value;
  const grade = document.getElementById("admin-grade").value;
  const section = document.getElementById("admin-section").value;
  const title = document.getElementById("admin-title").value.trim();
  const description = document.getElementById("admin-description").value.trim();
  const fileInput = document.getElementById("admin-file");
  const linkValue = document.getElementById("admin-link").value.trim();
  const message = document.getElementById("admin-message");
  document.getElementById("admin-open-link").hidden = true;
  const submitButton = adminForm.querySelector('button[type="submit"]');

  if (!title || !description) {
    message.className = "admin-message";
    message.textContent = "Title සහ description ඇතුළත් කරන්න.";
    return;
  }

  let href = linkValue;
  let html = "";

  if (mode === "upload") {
    if (!fileInput.files.length) {
      message.className = "admin-message";
      message.textContent = "HTML file එකක් තෝරන්න.";
      return;
    }
    const file = fileInput.files[0];
    if (!file.name.toLowerCase().endsWith(".html")) {
      message.className = "admin-message";
      message.textContent = "HTML (.html) file පමණක් upload කරන්න.";
      return;
    }
    if (file.size > 1024 * 1024) {
      message.className = "admin-message";
      message.textContent = "File size එක 1MB වඩා අඩු විය යුතුයි.";
      return;
    }
    href = file.name;
    html = await file.text();
  } else if (!href) {
    message.className = "admin-message";
    message.textContent = "Link / file name ඇතුළත් කරන්න.";
    return;
  }

  if (!/^([A-Za-z0-9_-]+\.)*[A-Za-z0-9_-]+\.html$/i.test(href) && mode === "link") {
    message.className = "admin-message";
    message.textContent = "Link එක HTML file name විය යුතුයි (උදා: lesson.html).";
    return;
  }

  const resource = { grade, section, title, description, href };
  submitButton.disabled = true;
  message.className = "admin-message";
  message.textContent = "සුරකිමින්...";

  try {
    if (mode === "upload") {
      const response = await fetch("/api/admin/upload-html", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin: ADMIN_PIN, filename: href, html, title, description, grade, section })
      });

      if (response.ok) {
        const result = await response.json();
        saveLocalResource(resource);
        if (result.liveUrl) {
          const openLink = document.getElementById("admin-open-link");
          openLink.href = result.liveUrl;
          openLink.textContent = `Open live: ${result.liveUrl}`;
          openLink.hidden = false;
        }
        if (result.publishMessage) {
          message.className = "admin-message";
          message.textContent = `${message.textContent} ${result.publishMessage}`;
        }
      } else if (response.status !== 404) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.error || "Upload එක අසාර්ථක විය.");
      } else {
        saveLocalResource(resource);
        const directUrl = new URL(href, window.location.origin + "/").href;
        const openLink = document.getElementById("admin-open-link");
        openLink.href = directUrl;
        openLink.textContent = `Open: ${directUrl}`;
        openLink.hidden = false;
      }
    } else {
      saveLocalResource(resource);
    }

    const gradeObject = grades.find((entry) => entry.id === grade);
    if (gradeObject) {
      const exists = gradeObject.sections[section].some((entry) => entry.href === href);
      if (!exists) gradeObject.sections[section].push(resource);
    }

    message.className = "admin-message success";
    message.textContent = "සාර්ථකව website එකට එකතු කරන ලදි.";

    if (mode !== "upload") {
      document.getElementById("admin-open-link").hidden = true;
    }
    adminForm.reset();
    document.getElementById("admin-mode").value = "upload";
    document.getElementById("upload-field").hidden = false;
    document.getElementById("link-field").hidden = true;
    document.querySelectorAll(".admin-tab").forEach((item) => item.classList.remove("active"));
    document.querySelector('.admin-tab[data-mode="upload"]').classList.add("active");
    renderPage();
  } catch (error) {
    message.className = "admin-message";
    message.textContent = error.message;
  } finally {
    submitButton.disabled = false;
  }
});

loadCustomResources().finally(() => {
  const wantsAdmin = window.location.hash === "#admin";
  renderPage();
  if (wantsAdmin) {
    openAdmin();
  }
});
