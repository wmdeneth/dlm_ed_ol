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
      "Past Papers": [],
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
  Practice: { icon: "✏️", description: "Build confidence with practice." },
  "Past Papers": { icon: "📄", description: "O/L Mathematics past papers and answers." }
};

const ADMIN_STORAGE_KEY = "wm-deneth-admin-resources";
const ANNOUNCEMENT_STORAGE_KEY = "wm-deneth-announcements";
let announcements = [];
let pendingAnnouncementDeleteId = "";
let pendingResourceDeleteHref = "";
const ADMIN_PIN = "1962";

function moveResourceToEnd(resource, previousHref = resource.href) {
  const targetGrade = grades.find((grade) => grade.id === resource.grade);
  if (!targetGrade || !targetGrade.sections[resource.section]) return;

  grades.forEach((grade) => {
    Object.keys(grade.sections).forEach((section) => {
      grade.sections[section] = grade.sections[section].filter(
        (item) => item.href !== previousHref && item.href !== resource.href
      );
    });
  });
  targetGrade.sections[resource.section].push(resource);
}

async function loadCustomResources() {
  let customResources = [];
  if (window.location.protocol === "file:") {
    try {
      const saved = JSON.parse(localStorage.getItem(ADMIN_STORAGE_KEY) || "[]");
      if (Array.isArray(saved)) customResources = saved;
    } catch (_) {}
  } else {
    try {
      const response = await fetch("resources.json", { cache: "no-store" });
      if (!response.ok) throw new Error(`Resource manifest request failed (${response.status}).`);
      const manifestResources = await response.json();
      if (!Array.isArray(manifestResources)) throw new Error("Resource manifest must be a list.");
      customResources = manifestResources;
    } catch (error) {
      console.error("Could not load website resources.", error);
    }
  }

  customResources.forEach((item) => moveResourceToEnd(item));
}

async function loadAnnouncements() {
  if (window.location.protocol === "file:") {
    try {
      const saved = JSON.parse(localStorage.getItem(ANNOUNCEMENT_STORAGE_KEY) || "[]");
      announcements = Array.isArray(saved) ? saved : [];
    } catch (_) {
      announcements = [];
    }
    return;
  }

  try {
    const response = await fetch(`announcements.json?refresh=${Date.now()}`, { cache: "no-store" });
    if (response.ok) {
      const saved = await response.json();
      announcements = Array.isArray(saved) ? saved : [];
      return;
    }
  } catch (_) {}
  announcements = [];
}

const app = document.getElementById("app");
document.getElementById("current-year").textContent = new Date().getFullYear();

const COLOR_THEME_STORAGE_KEY = "wm-deneth-color-theme";
const colorThemeToggle = document.getElementById("theme-toggle");
const colorThemeIcon = colorThemeToggle.querySelector(".theme-toggle-icon");
const colorThemeLabel = colorThemeToggle.querySelector(".theme-toggle-label");

function getSavedColorTheme() {
  try {
    const savedTheme = window.localStorage.getItem(COLOR_THEME_STORAGE_KEY);
    if (savedTheme === "light" || savedTheme === "dark") return savedTheme;
    if (savedTheme !== null) console.warn("Ignoring an invalid saved color theme.", savedTheme);
  } catch (error) {
    console.warn("Could not read the saved color theme.", error);
  }
  return "dark";
}

function applyColorTheme(theme, save = false) {
  document.documentElement.dataset.theme = theme;
  colorThemeToggle.setAttribute("aria-pressed", String(theme === "dark"));
  colorThemeToggle.setAttribute("aria-label", `${theme === "dark" ? "Dark" : "Light"} mode`);
  colorThemeToggle.title = `Current color theme: ${theme}. Click to switch.`;
  colorThemeIcon.textContent = theme === "dark" ? "☾" : "☀";
  colorThemeLabel.textContent = `${theme === "dark" ? "Dark" : "Light"} mode`;

  if (!save) return;
  try {
    window.localStorage.setItem(COLOR_THEME_STORAGE_KEY, theme);
  } catch (error) {
    console.warn("Could not save the color theme preference.", error);
  }
}

applyColorTheme(getSavedColorTheme());
colorThemeToggle.addEventListener("click", () => {
  const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  applyColorTheme(nextTheme, true);
});

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

let cleanupHomeBackground = null;

function mountAntigravityBackground(surface) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return null;

  const canvas = document.createElement("canvas");
  canvas.className = "antigravity-canvas";
  canvas.setAttribute("aria-hidden", "true");
  surface.prepend(canvas);

  const context = canvas.getContext("2d", { alpha: true });
  if (!context) {
    console.warn("Could not create the homepage background canvas.");
    canvas.remove();
    return null;
  }

  const hasFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const isGradeSurface = surface.matches('section[aria-labelledby="grades-title"]');
  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0, active: false, strength: 0 };
  const layers = isGradeSurface
    ? [
      { weight: 0.62, parallax: 5, minRadius: 0.3, maxRadius: 0.8, alpha: 0.2, links: 128 },
      { weight: 0.32, parallax: 13, minRadius: 0.7, maxRadius: 1.4, alpha: 0.34, links: 218 },
      { weight: 0.06, parallax: 22, minRadius: 1.8, maxRadius: 4, alpha: 0.16, links: 0 }
    ]
    : [
      { weight: 0.5, parallax: 7, minRadius: 0.35, maxRadius: 1.05, alpha: 0.3, links: 128 },
      { weight: 0.32, parallax: 20, minRadius: 0.9, maxRadius: 1.9, alpha: 0.56, links: 218 },
      { weight: 0.18, parallax: 36, minRadius: 3, maxRadius: 7, alpha: 0.3, links: 0 }
    ];
  const particles = [];
  const shockwaves = [];
  let width = 0;
  let height = 0;
  let pixelRatio = 1;
  let frameId = 0;
  let lastFrameTime = 0;
  let stopped = false;

  function resize() {
    if (isGradeSurface) {
      canvas.style.width = `${document.documentElement.clientWidth}px`;
    }
    const bounds = canvas.getBoundingClientRect();
    const previousWidth = width;
    const previousHeight = height;
    width = bounds.width;
    height = bounds.height;
    if (!width || !height) return;

    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    if (previousWidth && previousHeight) {
      particles.forEach((particle) => {
        particle.x *= width / previousWidth;
        particle.y *= height / previousHeight;
        particle.homeX *= width / previousWidth;
        particle.homeY *= height / previousHeight;
        particle.trailX = particle.x;
        particle.trailY = particle.y;
      });
    } else {
      pointer.x = width / 2;
      pointer.y = height / 2;
      pointer.targetX = pointer.x;
      pointer.targetY = pointer.y;
    }

    const particleCount = isGradeSurface
      ? hasFinePointer
        ? Math.min(72, Math.max(28, Math.round(width * height / 10000)))
        : Math.min(36, Math.max(16, Math.round(width * height / 18000)))
      : hasFinePointer
        ? Math.min(112, Math.max(42, Math.round(width * height / 5600)))
        : Math.min(44, Math.max(22, Math.round(width * height / 11500)));

    if (particles.length !== particleCount) {
      particles.length = 0;
      let created = 0;
      layers.forEach((layer, layerIndex) => {
        const layerCount = layerIndex === layers.length - 1
          ? particleCount - created
          : Math.round(particleCount * layer.weight);
        for (let index = 0; index < layerCount; index += 1) {
          const x = Math.random() * width;
          const y = Math.random() * height;
          particles.push({
            x,
            y,
            homeX: x,
            homeY: y,
            trailX: x,
            trailY: y,
            vx: (Math.random() - 0.5) * 0.12,
            vy: (Math.random() - 0.5) * 0.12,
            radius: layer.minRadius + Math.random() * (layer.maxRadius - layer.minRadius),
            phase: Math.random() * Math.PI * 2,
            layer: layerIndex
          });
        }
        created += layerCount;
      });
    }

    context.clearRect(0, 0, width, height);
  }

  function handlePointerMove(event) {
    const bounds = canvas.getBoundingClientRect();
    const targetX = event.clientX - bounds.left;
    const targetY = event.clientY - bounds.top;
    if (!pointer.active) {
      pointer.x = targetX;
      pointer.y = targetY;
    }
    pointer.targetX = targetX;
    pointer.targetY = targetY;
    pointer.active = true;
  }

  function handlePointerLeave() {
    pointer.active = false;
    pointer.targetX = width / 2;
    pointer.targetY = height / 2;
  }

  function handleClick(event) {
    const surfaceBounds = surface.getBoundingClientRect();
    const bounds = canvas.getBoundingClientRect();
    if (event.clientY < surfaceBounds.top || event.clientY > surfaceBounds.bottom) return;

    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;
    if (x < 0 || y < 0 || x > width || y > height) return;

    shockwaves.push({
      x,
      y,
      age: 0,
      radius: 0,
      maxRadius: Math.min(240, Math.max(130, Math.max(width, height) * 0.3))
    });
    if (shockwaves.length > 4) shockwaves.shift();
  }

  function drawGlow(x, y, radius, color, alpha) {
    if (alpha <= 0.005) return;
    const gradient = context.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, "transparent");
    context.globalAlpha = alpha;
    context.fillStyle = gradient;
    context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }

  function drawFirework(x, y, phase, color) {
    const pulse = (Math.sin(phase) + 1) / 2;
    for (let ray = 0; ray < 12; ray += 1) {
      const angle = (Math.PI * 2 * ray / 12) + phase * 0.035;
      const length = 9 + pulse * 8 + (ray % 2) * 2;
      const endX = x + Math.cos(angle) * length;
      const endY = y + Math.sin(angle) * length;
      const gradient = context.createLinearGradient(x, y, endX, endY);
      gradient.addColorStop(0, "transparent");
      gradient.addColorStop(0.45, color);
      gradient.addColorStop(1, "transparent");
      context.globalAlpha = 0.24 + pulse * 0.16;
      context.strokeStyle = gradient;
      context.lineWidth = 0.8;
      context.beginPath();
      context.moveTo(x + Math.cos(angle) * 2, y + Math.sin(angle) * 2);
      context.lineTo(endX, endY);
      context.stroke();
      context.globalAlpha = 0.3 + pulse * 0.2;
      context.fillStyle = color;
      context.beginPath();
      context.arc(endX, endY, 0.8, 0, Math.PI * 2);
      context.fill();
    }
  }

  function animate(timestamp) {
    frameId = 0;
    if (stopped || document.hidden) return;

    const delta = lastFrameTime ? Math.min((timestamp - lastFrameTime) / 16.67, 2) : 1;
    lastFrameTime = timestamp;
    pointer.x += (pointer.targetX - pointer.x) * 0.12;
    pointer.y += (pointer.targetY - pointer.y) * 0.12;
    pointer.strength += ((pointer.active ? 1 : 0) - pointer.strength) * 0.08;

    context.globalCompositeOperation = "destination-out";
    context.globalAlpha = 0.065;
    context.fillStyle = "#000";
    context.fillRect(0, 0, width, height);
    context.globalAlpha = 1;
    context.globalCompositeOperation = document.documentElement.dataset.theme === "dark"
      ? "screen"
      : "source-over";

    const canvasStyle = getComputedStyle(canvas);
    const nodeColor = canvasStyle.color;
    const accentColor = canvasStyle.getPropertyValue("--antigravity-accent").trim() || nodeColor;
    const time = timestamp * 0.00012;
    const parallaxX = ((pointer.x / width) - 0.5) * 2;
    const parallaxY = ((pointer.y / height) - 0.5) * 2;

    drawGlow(
      width * (0.22 + Math.sin(time) * 0.12),
      height * (0.22 + Math.cos(time * 0.72) * 0.1),
      Math.max(150, width * 0.34),
      nodeColor,
      0.12
    );
    drawGlow(
      width * (0.78 + Math.cos(time * 0.8) * 0.1),
      height * (0.68 + Math.sin(time * 0.6) * 0.08),
      Math.max(130, width * 0.29),
      accentColor,
      0.1
    );
    drawGlow(
      width * (0.52 + Math.sin(time * 0.52 + 1) * 0.08),
      height * 0.48,
      Math.max(180, width * 0.42),
      accentColor,
      0.045
    );
    drawGlow(
      pointer.x,
      pointer.y,
      Math.max(150, Math.min(250, width * 0.24)),
      accentColor,
      pointer.strength * 0.22
    );
    if (!isGradeSurface) {
      drawFirework(width * 0.11, height * 0.25, time * 5 + 0.4, accentColor);
      drawFirework(width * 0.89, height * 0.32, time * 4 + 2.1, accentColor);
      drawFirework(width * 0.16, height * 0.76, time * 4.5 + 4.2, accentColor);
    }

    shockwaves.forEach((wave) => {
      wave.age += delta * 16.67;
      const progress = Math.min(wave.age / 900, 1);
      wave.radius = wave.maxRadius * (1 - (1 - progress) * (1 - progress));
    });
    for (let index = shockwaves.length - 1; index >= 0; index -= 1) {
      if (shockwaves[index].age >= 900) shockwaves.splice(index, 1);
    }

    particles.forEach((particle) => {
      const layer = layers[particle.layer];
      const targetX = particle.homeX - parallaxX * layer.parallax;
      const targetY = particle.homeY - parallaxY * layer.parallax;
      particle.vx += (targetX - particle.x) * 0.0007;
      particle.vy += (targetY - particle.y) * 0.0007;
      particle.vx += Math.sin(time * 1.9 + particle.phase) * 0.003 * layer.parallax / 20;
      particle.vy += Math.cos(time * 1.4 + particle.phase) * 0.003 * layer.parallax / 20;
      particle.vx *= 0.986;
      particle.vy *= 0.986;

      const dx = particle.x - pointer.x;
      const dy = particle.y - pointer.y;
      const distance = Math.hypot(dx, dy);
      if (hasFinePointer && pointer.active && distance > 0 && distance < 240) {
        const falloff = (1 - distance / 240) ** 2;
        const coreRepulsion = Math.max(0, 1 - distance / 48) * 0.052;
        const attraction = 0.008 - coreRepulsion;
        const orbit = 0.024 * falloff;
        particle.vx += ((-dx / distance) * attraction + (dy / distance) * orbit) * delta;
        particle.vy += ((-dy / distance) * attraction - (dx / distance) * orbit) * delta;
      }

      shockwaves.forEach((wave) => {
        const waveX = particle.x - wave.x;
        const waveY = particle.y - wave.y;
        const waveDistance = Math.hypot(waveX, waveY);
        const ringDistance = Math.abs(waveDistance - wave.radius);
        if (waveDistance > 0 && ringDistance < 42) {
          const progress = wave.age / 900;
          const force = (1 - ringDistance / 42) * (1 - progress) * 0.055 * delta;
          particle.vx += (waveX / waveDistance) * force;
          particle.vy += (waveY / waveDistance) * force;
        }
      });

      particle.trailX += (particle.x - particle.trailX) * 0.42;
      particle.trailY += (particle.y - particle.trailY) * 0.42;
      const previousX = particle.x;
      const previousY = particle.y;
      particle.x += particle.vx * delta;
      particle.y += particle.vy * delta;
      if (particle.x < -5) particle.x = width + 5;
      if (particle.x > width + 5) particle.x = -5;
      if (particle.y < -5) particle.y = height + 5;
      if (particle.y > height + 5) particle.y = -5;

      const particleSpeed = Math.hypot(particle.x - previousX, particle.y - previousY);
      if (particleSpeed > 0.08) {
        context.globalAlpha = Math.min(0.22, particleSpeed * 0.12) * layer.alpha;
        context.strokeStyle = nodeColor;
        context.lineWidth = particle.layer === 2 ? 1.4 : 0.8;
        context.beginPath();
        context.moveTo(particle.trailX, particle.trailY);
        context.lineTo(particle.x, particle.y);
        context.stroke();
      }

      if (particle.layer === 2) {
        drawGlow(particle.x, particle.y, particle.radius * 3.2, nodeColor, 0.07);
      }
      context.globalAlpha = layer.alpha;
      context.fillStyle = particle.layer === 1 ? accentColor : nodeColor;
      context.beginPath();
      context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      context.fill();
    });

    const maxConnections = Math.min(170, Math.max(70, Math.round(particles.length * 1.6)));
    let drawnConnections = 0;
    for (let first = 0; first < particles.length && drawnConnections < maxConnections; first += 1) {
      const particle = particles[first];
      const layer = layers[particle.layer];
      if (!layer.links) continue;

      if (hasFinePointer && pointer.active) {
        const cursorDistance = Math.hypot(particle.x - pointer.x, particle.y - pointer.y);
        if (cursorDistance < 245) {
          const nearCursor = 1 - cursorDistance / 245;
          const gradient = context.createLinearGradient(particle.x, particle.y, pointer.x, pointer.y);
          gradient.addColorStop(0, "transparent");
          gradient.addColorStop(0.2, nodeColor);
          gradient.addColorStop(0.8, nodeColor);
          gradient.addColorStop(1, "transparent");
          context.globalAlpha = nearCursor * 0.42;
          context.strokeStyle = gradient;
          context.lineWidth = 0.55 + nearCursor * 0.9;
          context.beginPath();
          context.moveTo(particle.x, particle.y);
          context.lineTo(pointer.x, pointer.y);
          context.stroke();
        }
      }

      for (let second = first + 1; second < particles.length && drawnConnections < maxConnections; second += 1) {
        const neighbor = particles[second];
        if (neighbor.layer === 2) continue;
        const maxDistance = Math.max(layer.links, layers[neighbor.layer].links);
        const dx = particle.x - neighbor.x;
        const dy = particle.y - neighbor.y;
        const distance = Math.hypot(dx, dy);
        if (distance >= maxDistance) continue;

        const cursorDistance = pointer.active
          ? Math.min(
            Math.hypot(particle.x - pointer.x, particle.y - pointer.y),
            Math.hypot(neighbor.x - pointer.x, neighbor.y - pointer.y)
          )
          : Infinity;
        const cursorBoost = Math.max(0, 1 - cursorDistance / 260);
        const gradient = context.createLinearGradient(particle.x, particle.y, neighbor.x, neighbor.y);
        gradient.addColorStop(0, "transparent");
        gradient.addColorStop(0.18, nodeColor);
        gradient.addColorStop(0.82, nodeColor);
        gradient.addColorStop(1, "transparent");
        context.globalAlpha = (1 - distance / maxDistance) * (0.1 + cursorBoost * 0.22);
        context.strokeStyle = gradient;
        context.lineWidth = 0.4 + cursorBoost * 0.7;
        context.beginPath();
        context.moveTo(particle.x, particle.y);
        context.lineTo(neighbor.x, neighbor.y);
        context.stroke();
        drawnConnections += 1;
      }
    }

    shockwaves.forEach((wave) => {
      const alpha = (1 - wave.age / 900) * 0.5;
      context.globalAlpha = alpha;
      context.strokeStyle = accentColor;
      context.lineWidth = 1.4 + (1 - wave.age / 900) * 1.2;
      context.beginPath();
      context.arc(wave.x, wave.y, wave.radius, 0, Math.PI * 2);
      context.stroke();
    });

    context.globalAlpha = 1;
    context.globalCompositeOperation = "source-over";
    frameId = window.requestAnimationFrame(animate);
  }

  function handleVisibilityChange() {
    if (document.hidden) {
      if (frameId) window.cancelAnimationFrame(frameId);
      frameId = 0;
    } else if (!frameId && !stopped) {
      lastFrameTime = 0;
      frameId = window.requestAnimationFrame(animate);
    }
  }

  resize();
  const resizeObserver = typeof ResizeObserver === "function" ? new ResizeObserver(resize) : null;
  if (resizeObserver) resizeObserver.observe(surface);
  window.addEventListener("resize", resize, { passive: true });
  document.addEventListener("visibilitychange", handleVisibilityChange);
  document.addEventListener("click", handleClick, { passive: true });
  if (hasFinePointer) {
    surface.addEventListener("pointermove", handlePointerMove, { passive: true });
    surface.addEventListener("pointerleave", handlePointerLeave);
  }
  frameId = window.requestAnimationFrame(animate);

  return function cleanup() {
    stopped = true;
    if (frameId) window.cancelAnimationFrame(frameId);
    if (resizeObserver) resizeObserver.disconnect();
    window.removeEventListener("resize", resize);
    document.removeEventListener("visibilitychange", handleVisibilityChange);
    document.removeEventListener("click", handleClick);
    surface.removeEventListener("pointermove", handlePointerMove);
    surface.removeEventListener("pointerleave", handlePointerLeave);
    canvas.remove();
  };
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

  const surfaces = [
    app.querySelector(".hero"),
    app.querySelector('section[aria-labelledby="grades-title"]')
  ].filter(Boolean);
  const cleanups = surfaces.map(mountAntigravityBackground).filter(Boolean);
  cleanupHomeBackground = () => cleanups.forEach((cleanup) => cleanup());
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

function newestResourcesFirst(items) {
  return items.slice().reverse();
}

function isAnnouncementActive(item, now = new Date()) {
  if (!item || item.active === false) return false;
  if (item.grade !== "all" && item.grade !== (document.getElementById("app").dataset.grade || "")) return false;
  const start = item.start ? new Date(item.start) : null;
  const end = item.end ? new Date(item.end) : null;
  if (start && !Number.isNaN(start.getTime()) && now < start) return false;
  if (end && !Number.isNaN(end.getTime()) && now >= end) return false;
  return true;
}

function renderAnnouncementBanner(gradeId) {
  const appElement = document.getElementById("app");
  appElement.dataset.grade = gradeId;
  const activeAnnouncements = announcements.filter((item) =>
    item.active !== false &&
    (item.grade === "all" || item.grade === gradeId) &&
    isAnnouncementActive(item)
  );
  return activeAnnouncements.map((item) => {
    let dateLabel = "Until further notice";
    if (item.end) {
      const endDate = new Date(item.end);
      if (!Number.isNaN(endDate.getTime())) {
        dateLabel = `Until ${endDate.toLocaleString(undefined, {
          year: "numeric",
          month: "short",
          day: "numeric",
          hour: "numeric",
          minute: "2-digit"
        })}`;
      }
    }

    return `
      <aside class="announcement-banner" aria-label="Announcement">
        <span class="announcement-icon" aria-hidden="true">📢</span>
        <div class="announcement-copy">
          <strong>Announcement</strong>
          <p>${escapeHtml(item.text)}</p>
        </div>
        <time class="announcement-date">${escapeHtml(dateLabel)}</time>
      </aside>
    `;
  }).join("");
}

function updateAnnouncementStartMinimum() {
  const input = document.getElementById("announcement-start");
  if (!input) return;
  const localNow = new Date(Date.now() - new Date().getTimezoneOffset() * 60000);
  input.min = localNow.toISOString().slice(0, 16);
}

function updateAnnouncementTimingFields() {
  const timing = adminForm.querySelector('input[name="announcement-timing"]:checked').value;
  const scheduleForLater = timing === "later";
  document.getElementById("announcement-start-field").hidden = !scheduleForLater;
  document.getElementById("announcement-start").required = scheduleForLater;
  if (scheduleForLater) updateAnnouncementStartMinimum();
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
      ${renderAnnouncementBanner(grade.id)}
      <div class="category-grid">
        ${Object.entries(grade.sections).map(([name, items]) => renderSection(name, newestResourcesFirst(items))).join("")}
      </div>
    </section>
  `;
}

function renderPage() {
  if (cleanupHomeBackground) {
    cleanupHomeBackground();
    cleanupHomeBackground = null;
  }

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

adminForm.querySelectorAll('input[name="announcement-timing"]').forEach((input) => {
  input.addEventListener("change", updateAnnouncementTimingFields);
});
updateAnnouncementTimingFields();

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
    const mode = tab.dataset.mode;
    const uploadMode = mode === "upload";
    const linkMode = mode === "link";
    const announcementMode = mode === "announcement";
    const manageMode = mode === "manage";

    document.getElementById("admin-mode").value = mode;
    document.getElementById("upload-field").hidden = !uploadMode;
    document.getElementById("link-field").hidden = !linkMode;
    document.getElementById("announcement-field").hidden = !announcementMode;
    document.getElementById("manage-field").hidden = !manageMode;
    document.getElementById("resource-field-grid").hidden = manageMode || announcementMode;
    document.getElementById("github-token-field").hidden = !isGitHubPages;
    document.getElementById("admin-title").closest("label").hidden = manageMode || announcementMode;
    document.getElementById("admin-description").closest("label").hidden = manageMode || announcementMode;
    document.getElementById("admin-title").required = !manageMode && !announcementMode;
    document.getElementById("admin-description").required = !manageMode && !announcementMode;
    document.getElementById("announcement-start").required = announcementMode;
    document.getElementById("admin-open-link").hidden = true;
    adminForm.querySelector('button[type="submit"]').hidden = manageMode;
    adminForm.querySelector('button[type="submit"]').textContent =
      document.getElementById("admin-edit-original").value ? "Save Changes" : "Add to Website";
    if (announcementMode) {
      updateAnnouncementTimingFields();
      adminForm.querySelector('button[type="submit"]').textContent = "Publish Announcement";
      renderAnnouncementList();
    }

    if (manageMode) {
      document.getElementById("admin-message").textContent =
        isGitHubPages && !document.getElementById("admin-github-token").value.trim()
          ? "Manage/Edit/Delete කිරීමට GitHub upload token එක දාන්න."
          : "";
      renderAdminResourceList();
    }
  });
});

function saveLocalResource(resource, previousHref = resource.href) {
  if (window.location.protocol !== "file:") return;

  let saved = [];
  try {
    saved = JSON.parse(localStorage.getItem(ADMIN_STORAGE_KEY) || "[]");
    if (!Array.isArray(saved)) saved = [];
  } catch (_) {
    saved = [];
  }
  const updated = saved.filter(
    (item) => item.href !== previousHref && item.href !== resource.href
  );
  updated.push(resource);
  localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(updated));
}

const GITHUB_OWNER = "wmdeneth";
const GITHUB_REPO = "dlm_ed_ol";
const GITHUB_BRANCH = "main";
const isGitHubPages = window.location.hostname.endsWith("github.io");
if (isGitHubPages) {
  document.getElementById("github-token-field").hidden = false;
  const savedToken = sessionStorage.getItem("wm-deneth-github-token");
  if (savedToken) document.getElementById("admin-github-token").value = savedToken;
}

async function readGitHubAnnouncementManifest(token) {
  let file;
  try {
    file = await githubApi("announcements.json", token, {
      params: `?ref=${GITHUB_BRANCH}&_=${Date.now()}`
    });
  } catch (error) {
    if (String(error.message).includes("404")) return { manifest: [], sha: undefined };
    throw error;
  }

  const binary = atob(file.content.replace(/\n/g, ""));
  const manifest = JSON.parse(new TextDecoder().decode(
    Uint8Array.from(binary, (character) => character.charCodeAt(0))
  ));
  if (!Array.isArray(manifest)) throw new Error("announcements.json must contain a list.");
  return { manifest, sha: file.sha };
}

async function getAnnouncements() {
  if (isGitHubPages) {
    const token = document.getElementById("admin-github-token").value.trim();
    if (token) return (await readGitHubAnnouncementManifest(token)).manifest;
  }

  if (window.location.protocol === "file:" || !isGitHubPages) {
    try {
      const response = await fetch(`announcements.json?refresh=${Date.now()}`, { cache: "no-store" });
      if (response.ok) {
        const manifest = await response.json();
        if (Array.isArray(manifest)) return manifest;
      }
    } catch (_) {}
    try {
      const saved = JSON.parse(localStorage.getItem(ANNOUNCEMENT_STORAGE_KEY) || "[]");
      return Array.isArray(saved) ? saved : [];
    } catch (_) {
      return [];
    }
  }

  const response = await fetch(`announcements.json?refresh=${Date.now()}`, { cache: "no-store" });
  if (response.ok) {
    const manifest = await response.json();
    if (Array.isArray(manifest)) return manifest;
  }
  return [];
}

async function updateGitHubAnnouncementManifest(token, updateManifest, message) {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const current = await readGitHubAnnouncementManifest(token);
    const manifest = current.manifest;
    const updatedManifest = updateManifest(manifest);
    try {
      await githubApi("announcements.json", token, {
        method: "PUT",
        body: {
          message,
          content: utf8Base64(`${JSON.stringify(updatedManifest, null, 2)}\n`),
          branch: GITHUB_BRANCH,
          ...(current.sha ? { sha: current.sha } : {})
        }
      });
      localStorage.setItem(ANNOUNCEMENT_STORAGE_KEY, JSON.stringify(updatedManifest));
      return updatedManifest;
    } catch (error) {
      const isShaConflict = error.status === 409 ||
        /does not match|is at .* but expected|sha/i.test(String(error.message));
      if (!isShaConflict || attempt === 4) throw error;
      await new Promise((resolve) => window.setTimeout(resolve, 250 * (attempt + 1)));
    }
  }
  throw new Error("Announcement list changed repeatedly. Please try again.");
}

async function saveAnnouncement(item) {
  if (isGitHubPages) {
    const token = document.getElementById("admin-github-token").value.trim();
    if (!token) throw new Error("GitHub upload token එක ඇතුළත් කරන්න.");
    return updateGitHubAnnouncementManifest(
      token,
      (manifest) => manifest.filter((entry) => entry.id !== item.id).concat(item),
      `Update announcement: ${item.id}`
    );
  }

  const response = await fetch("/api/admin/announcement", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ pin: ADMIN_PIN, announcement: item })
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || "Announcement publish කළ නොහැකි විය.");
  localStorage.setItem(ANNOUNCEMENT_STORAGE_KEY, JSON.stringify(result.announcements || []));
  return result.announcements || [];
}

async function deleteAnnouncement(id) {
  if (isGitHubPages) {
    const token = document.getElementById("admin-github-token").value.trim();
    if (!token) throw new Error("GitHub upload token එක ඇතුළත් කරන්න.");
    return updateGitHubAnnouncementManifest(
      token,
      (manifest) => manifest.filter((entry) => entry.id !== id),
      `Delete announcement: ${id}`
    );
  }

  const response = await fetch("/api/admin/announcement", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ pin: ADMIN_PIN, id })
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || "Announcement delete කළ නොහැකි විය.");
  localStorage.setItem(ANNOUNCEMENT_STORAGE_KEY, JSON.stringify(result.announcements || []));
  return result.announcements || [];
}

function utf8Base64(value) {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
  return btoa(binary);
}

function binaryBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let index = 0; index < bytes.length; index += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(index, index + 0x8000));
  }
  return btoa(binary);
}

function moveManifestResourceToEnd(manifest, resource, previousHref = resource.href) {
  return manifest
    .filter((item) => item.href !== previousHref && item.href !== resource.href)
    .concat(resource);
}

async function githubApi(path, token, options = {}) {
  const method = options.method || "GET";
  const response = await fetch(`https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents/${path}${options.params || ""}`, {
    method,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "X-GitHub-Api-Version": "2022-11-28",
      ...(options.body ? { "Content-Type": "application/json" } : {})
    },
    body: options.body ? JSON.stringify(options.body) : undefined
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 404 && method !== "GET") {
      throw new Error(`GitHub returned Not Found while updating ${path}. Check that the token has Contents: Read and write access to ${GITHUB_OWNER}/${GITHUB_REPO}.`);
    }
    const error = new Error(data.message || `GitHub API error (${response.status}).`);
    error.status = response.status;
    throw error;
  }
  return data;
}

async function publishHtmlToGitHub(resource, html, token) {
  let manifest = [];
  let manifestSha;
  try {
    const manifestFile = await githubApi("resources.json", token, { params: `?ref=${GITHUB_BRANCH}` });
    manifestSha = manifestFile.sha;
    const manifestBinary = atob(manifestFile.content.replace(/\n/g, ""));
    const manifestBytes = Uint8Array.from(manifestBinary, (char) => char.charCodeAt(0));
    manifest = JSON.parse(new TextDecoder().decode(manifestBytes));
  } catch (error) {
    if (!String(error.message).includes("404")) throw error;
  }
  if (!Array.isArray(manifest)) manifest = [];

  let htmlSha;
  try {
    const htmlFile = await githubApi(resource.href, token, { params: `?ref=${GITHUB_BRANCH}` });
    htmlSha = htmlFile.sha;
  } catch (_) {}

  const htmlBody = {
    message: `Add website resource: ${resource.href}`,
    content: utf8Base64(html),
    branch: GITHUB_BRANCH
  };
  if (htmlSha) htmlBody.sha = htmlSha;

  await githubApi(resource.href, token, {
    method: "PUT",
    body: htmlBody
  });

  manifest = moveManifestResourceToEnd(manifest, resource);

  const manifestBody = {
    message: `Update resource manifest: ${resource.href}`,
    content: utf8Base64(`${JSON.stringify(manifest, null, 2)}\n`),
    branch: GITHUB_BRANCH
  };
  if (manifestSha) manifestBody.sha = manifestSha;
  await githubApi("resources.json", token, { method: "PUT", body: manifestBody });

  return `https://${GITHUB_OWNER}.github.io/${GITHUB_REPO}/${encodeURIComponent(resource.href)}`;
}

async function publishFileToGitHub(resource, contentBase64, token) {
  let manifest = [];
  let manifestSha;
  try {
    const manifestFile = await githubApi("resources.json", token, { params: `?ref=${GITHUB_BRANCH}` });
    manifestSha = manifestFile.sha;
    const manifestBinary = atob(manifestFile.content.replace(/\n/g, ""));
    const manifestBytes = Uint8Array.from(manifestBinary, (char) => char.charCodeAt(0));
    manifest = JSON.parse(new TextDecoder().decode(manifestBytes));
  } catch (error) {
    if (!String(error.message).includes("404")) throw error;
  }
  if (!Array.isArray(manifest)) manifest = [];

  let fileSha;
  try {
    const existingFile = await githubApi(resource.href, token, { params: `?ref=${GITHUB_BRANCH}` });
    fileSha = existingFile.sha;
  } catch (_) {}

  const fileBody = {
    message: `Add website resource: ${resource.href}`,
    content: contentBase64,
    branch: GITHUB_BRANCH
  };
  if (fileSha) fileBody.sha = fileSha;
  await githubApi(resource.href, token, { method: "PUT", body: fileBody });

  manifest = moveManifestResourceToEnd(manifest, resource);

  const manifestBody = {
    message: `Update resource manifest: ${resource.href}`,
    content: utf8Base64(`${JSON.stringify(manifest, null, 2)}\n`),
    branch: GITHUB_BRANCH
  };
  if (manifestSha) manifestBody.sha = manifestSha;
  await githubApi("resources.json", token, { method: "PUT", body: manifestBody });

  return `https://${GITHUB_OWNER}.github.io/${GITHUB_REPO}/${encodeURIComponent(resource.href)}`;
}

async function fetchGitHubManifest(token) {
  try {
    const manifestFile = await githubApi("resources.json", token, { params: `?ref=${GITHUB_BRANCH}` });
    const manifestBinary = atob(manifestFile.content.replace(/\n/g, ""));
    const manifestBytes = Uint8Array.from(manifestBinary, (char) => char.charCodeAt(0));
    const manifest = JSON.parse(new TextDecoder().decode(manifestBytes));
    return { manifest: Array.isArray(manifest) ? manifest : [], manifestSha: manifestFile.sha };
  } catch (error) {
    if (String(error.message).includes("404")) return { manifest: [], manifestSha: undefined };
    throw error;
  }
}

async function updateGitHubResourceMetadata(originalHref, resource, token) {
  const { manifest, manifestSha } = await fetchGitHubManifest(token);
  const updatedManifest = moveManifestResourceToEnd(manifest, resource, originalHref);

  const manifestBody = {
    message: `Edit resource: ${resource.href}`,
    content: utf8Base64(`${JSON.stringify(updatedManifest, null, 2)}\n`),
    branch: GITHUB_BRANCH
  };
  if (manifestSha) manifestBody.sha = manifestSha;
  await githubApi("resources.json", token, { method: "PUT", body: manifestBody });
}

async function deleteGitHubResource(resource, token) {
  try {
    const file = await githubApi(resource.href, token, { params: `?ref=${GITHUB_BRANCH}` });
    await githubApi(resource.href, token, {
      method: "DELETE",
      body: {
        message: `Delete website resource: ${resource.href}`,
        sha: file.sha,
        branch: GITHUB_BRANCH
      }
    });
  } catch (error) {
    if (!String(error.message).includes("404")) throw error;
  }

  const { manifest, manifestSha } = await fetchGitHubManifest(token);
  const updated = manifest.filter((item) => item.href !== resource.href);
  const manifestBody = {
    message: `Remove resource: ${resource.href}`,
    content: utf8Base64(`${JSON.stringify(updated, null, 2)}\n`),
    branch: GITHUB_BRANCH
  };
  if (manifestSha) manifestBody.sha = manifestSha;
  await githubApi("resources.json", token, { method: "PUT", body: manifestBody });
}

async function getAdminResources() {
  if (window.location.protocol === "file:") {
    try {
      const saved = JSON.parse(localStorage.getItem(ADMIN_STORAGE_KEY) || "[]");
      return Array.isArray(saved) ? saved : [];
    } catch (_) {
      return [];
    }
  }

  if (isGitHubPages) {
    const token = document.getElementById("admin-github-token").value.trim();
    if (token) return (await fetchGitHubManifest(token)).manifest;
  }

  const response = await fetch("resources.json", { cache: "no-store" });
  if (!response.ok) throw new Error(`Resource manifest request failed (${response.status}).`);
  const manifest = await response.json();
  if (!Array.isArray(manifest)) throw new Error("Resource manifest must be a list.");
  return manifest;
}

async function renderAdminResourceList() {
  const list = document.getElementById("admin-resource-list");
  list.textContent = "Loading...";
  let resources;
  try {
    resources = await getAdminResources();
  } catch (error) {
    list.textContent = `Resources could not be loaded: ${error.message}`;
    return;
  }
  if (!resources.length) {
    list.innerHTML = '<div class="admin-resource-item">Uploaded resources නැත.</div>';
    return;
  }

  list.innerHTML = resources.map((resource, index) => `
    <div class="admin-resource-item" data-resource-index="${index}">
      <div class="admin-resource-top">
        <div class="admin-resource-name">
          <strong>${escapeHtml(resource.title)}</strong>
          <small>${escapeHtml(resource.href)} · ${escapeHtml(resource.section)} · ${escapeHtml(resource.grade)}</small>
        </div>
        <div class="admin-resource-actions">
          ${pendingResourceDeleteHref === resource.href
            ? `<span class="inline-delete-confirm">Delete this resource?</span>
               <button class="resource-action delete" type="button" data-confirm-resource-delete="${index}">Confirm</button>
               <button class="resource-action" type="button" data-cancel-resource-delete>Cancel</button>`
            : `<button class="resource-action edit" type="button" data-action="edit" data-index="${index}">Edit</button>
               <button class="resource-action delete" type="button" data-action="delete" data-index="${index}">Delete</button>`}
        </div>
      </div>
    </div>
  `).join("");

  list.querySelectorAll("[data-action]").forEach((button) => {
    button.addEventListener("click", () => {
      const resource = resources[Number(button.dataset.index)];
      if (button.dataset.action === "edit") beginResourceEdit(resource);
      else {
        pendingResourceDeleteHref = resource.href;
        renderAdminResourceList();
      }
    });
  });
  list.querySelectorAll("[data-confirm-resource-delete]").forEach((button) => {
    button.addEventListener("click", () => deleteResource(resources[Number(button.dataset.confirmResourceDelete)]));
  });
  list.querySelectorAll("[data-cancel-resource-delete]").forEach((button) => {
    button.addEventListener("click", () => {
      pendingResourceDeleteHref = "";
      renderAdminResourceList();
    });
  });
}

function beginResourceEdit(resource) {
  document.getElementById("admin-edit-original").value = resource.href;
  document.getElementById("admin-grade").value = resource.grade;
  document.getElementById("admin-section").value = resource.section;
  document.getElementById("admin-title").value = resource.title;
  document.getElementById("admin-description").value = resource.description || "";
  document.getElementById("admin-link").value = resource.href;
  document.getElementById("admin-mode").value = "upload";
  document.querySelectorAll(".admin-tab").forEach((item) => item.classList.remove("active"));
  document.querySelector('.admin-tab[data-mode="upload"]').classList.add("active");
  document.getElementById("upload-field").hidden = false;
  document.getElementById("link-field").hidden = true;
  document.getElementById("manage-field").hidden = true;
  document.getElementById("resource-field-grid").hidden = false;
  document.querySelectorAll("#admin-content > label").forEach((label) => {
    if (label.id !== "github-token-field") label.hidden = false;
  });
  document.querySelector("#admin-content label#link-field").hidden = false;
  adminForm.querySelector('button[type="submit"]').hidden = false;
  adminForm.querySelector('button[type="submit"]').textContent = "Save Changes";
  document.getElementById("admin-title").focus();
}

async function deleteResource(resource) {
  const message = document.getElementById("admin-message");
  message.className = "admin-message";
  message.textContent = "Deleting...";

  try {
    if (isGitHubPages) {
      const token = document.getElementById("admin-github-token").value.trim();
      if (!token) throw new Error("GitHub upload token එක ඇතුළත් කරන්න.");
      await deleteGitHubResource(resource, token);
    } else {
      const response = await fetch("/api/admin/resource", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin: ADMIN_PIN, href: resource.href })
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "Delete නොවුණා.");
    }

    let saved = [];
    try { saved = JSON.parse(localStorage.getItem(ADMIN_STORAGE_KEY) || "[]"); } catch (_) {}
    localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(saved.filter((item) => item.href !== resource.href)));

    const gradeObject = grades.find((item) => item.id === resource.grade);
    if (gradeObject) gradeObject.sections[resource.section] = gradeObject.sections[resource.section].filter((item) => item.href !== resource.href);
    message.className = "admin-message success";
    message.textContent = "Resource එක delete කරන ලදි.";
    pendingResourceDeleteHref = "";
    renderAdminResourceList();
    renderPage();
  } catch (error) {
    message.className = "admin-message";
    message.textContent = error.message;
  }
}

document.getElementById("refresh-resources").addEventListener("click", renderAdminResourceList);

async function renderAnnouncementList() {
  const list = document.getElementById("announcement-list");
  list.textContent = "Loading...";
  try {
    const items = await getAnnouncements();
    if (!items.length) {
      list.innerHTML = '<div class="announcement-item"><small>Announcements නැත.</small></div>';
      return;
    }
    list.innerHTML = items.slice().reverse().map((item) => `
      <div class="announcement-item">
        <div class="announcement-item-top">
          <div>
            <p>${escapeHtml(item.text)}</p>
            <small>${escapeHtml(item.grade)} · ${item.start ? `Scheduled ${escapeHtml(new Date(item.start).toLocaleString())}` : "Publish now"} · ${item.active ? "Active" : "Hidden"}</small>
          </div>
          <div class="admin-resource-actions">
            ${pendingAnnouncementDeleteId === item.id
              ? `<span class="inline-delete-confirm">Delete this announcement?</span>
                 <button class="resource-action delete" type="button" data-confirm-announcement-delete="${escapeHtml(item.id)}">Confirm</button>
                 <button class="resource-action" type="button" data-cancel-announcement-delete>Cancel</button>`
              : `<button class="resource-action" type="button" data-toggle-announcement="${escapeHtml(item.id)}">${item.active ? "Hide" : "Activate"}</button>
                 <button class="resource-action delete" type="button" data-prepare-announcement-delete="${escapeHtml(item.id)}">Delete</button>`}
          </div>
        </div>
      </div>
    `).join("");
    list.querySelectorAll("[data-toggle-announcement]").forEach((button) => {
      button.addEventListener("click", async () => {
        const item = items.find((entry) => entry.id === button.dataset.toggleAnnouncement);
        if (!item) return;
        try {
          announcements = await saveAnnouncement({ ...item, active: !item.active });
          renderAnnouncementList();
          renderPage();
        } catch (error) {
          document.getElementById("admin-message").textContent = error.message;
        }
      });
    });
    list.querySelectorAll("[data-prepare-announcement-delete]").forEach((button) => {
      button.addEventListener("click", () => {
        pendingAnnouncementDeleteId = button.dataset.prepareAnnouncementDelete;
        renderAnnouncementList();
      });
    });
    list.querySelectorAll("[data-cancel-announcement-delete]").forEach((button) => {
      button.addEventListener("click", () => {
        pendingAnnouncementDeleteId = "";
        renderAnnouncementList();
      });
    });
    list.querySelectorAll("[data-confirm-announcement-delete]").forEach((button) => {
      button.addEventListener("click", async () => {
        try {
          announcements = await deleteAnnouncement(button.dataset.confirmAnnouncementDelete);
          pendingAnnouncementDeleteId = "";
          renderAnnouncementList();
          renderPage();
        } catch (error) {
          document.getElementById("admin-message").textContent = error.message;
        }
      });
    });
  } catch (error) {
    list.textContent = error.message;
  }
}

adminForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const mode = document.getElementById("admin-mode").value;
  if (mode === "announcement") {
    const text = document.getElementById("announcement-text").value.trim();
    const grade = document.getElementById("announcement-grade").value;
    const scheduleForLater = adminForm.querySelector('input[name="announcement-timing"]:checked').value === "later";
    const start = scheduleForLater ? document.getElementById("announcement-start").value : "";
    const end = document.getElementById("announcement-end").value;
    const active = document.getElementById("announcement-active").checked;
    const message = document.getElementById("admin-message");
    const submitButton = adminForm.querySelector('button[type="submit"]');

    if (scheduleForLater) updateAnnouncementStartMinimum();
    if (!text) {
      message.className = "admin-message";
      message.textContent = "Announcement text එක ඇතුළත් කරන්න.";
      return;
    }
    if (scheduleForLater && (!start || new Date(start).getTime() <= Date.now())) {
      message.className = "admin-message";
      message.textContent = "Start date & time එක අනාගතයේ වේලාවක් විය යුතුයි.";
      return;
    }
    const minimumEnd = start ? new Date(start).getTime() : Date.now();
    if (end && new Date(end).getTime() <= minimumEnd) {
      message.className = "admin-message";
      message.textContent = "End time එක start time එකට පසු (හෝ Publish now නම් අනාගතයේ) තිබිය යුතුයි.";
      return;
    }

    submitButton.disabled = true;
    message.className = "admin-message";
    message.textContent = "Publishing...";
    try {
      const item = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        grade,
        text,
        start: start ? new Date(start).toISOString() : "",
        end: end ? new Date(end).toISOString() : "",
        active
      };
      announcements = await saveAnnouncement(item);
      message.className = "admin-message success";
      message.textContent = "Announcement publish කරන ලදි.";
      document.getElementById("announcement-text").value = "";
      document.getElementById("announcement-start").value = "";
      document.getElementById("announcement-end").value = "";
      document.getElementById("announcement-active").checked = true;
      updateAnnouncementTimingFields();
      renderAnnouncementList();
      renderPage();
    } catch (error) {
      message.className = "admin-message";
      message.textContent = error.message;
    } finally {
      submitButton.disabled = false;
    }
    return;
  }

  const grade = document.getElementById("admin-grade").value;
  const section = document.getElementById("admin-section").value;
  const title = document.getElementById("admin-title").value.trim();
  const description = document.getElementById("admin-description").value.trim();
  const fileInput = document.getElementById("admin-file");
  const linkValue = document.getElementById("admin-link").value.trim();
  const editingOriginal = document.getElementById("admin-edit-original").value;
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
  let fileBase64 = "";
  let uploadedFileType = "";

  if (mode === "upload") {
    if (!fileInput.files.length && !editingOriginal) {
      message.className = "admin-message";
      message.textContent = "HTML හෝ PDF file එකක් තෝරන්න.";
      return;
    }
    if (fileInput.files.length) {
      const file = fileInput.files[0];
      const isHtml = file.name.toLowerCase().endsWith(".html");
      const isPdf = file.name.toLowerCase().endsWith(".pdf");
      if (!isHtml && !isPdf) {
        message.className = "admin-message";
        message.textContent = "HTML (.html) හෝ PDF (.pdf) file පමණක් upload කරන්න.";
        return;
      }
      if (isHtml && file.size > 1024 * 1024) {
        message.className = "admin-message";
        message.textContent = "HTML file size එක 1MB වඩා අඩු විය යුතුයි.";
        return;
      }
      if (isPdf && file.size > 10 * 1024 * 1024) {
        message.className = "admin-message";
        message.textContent = "PDF file size එක 10MB වඩා අඩු විය යුතුයි.";
        return;
      }
      href = file.name;
      uploadedFileType = isPdf ? "pdf" : "html";
      if (isPdf) fileBase64 = binaryBase64(await file.arrayBuffer());
      else html = await file.text();
    } else {
      href = editingOriginal;
    }
  } else if (!href) {
    message.className = "admin-message";
    message.textContent = "Link / file name ඇතුළත් කරන්න.";
    return;
  }

  if (!/^([A-Za-z0-9_-]+\.)*[A-Za-z0-9_-]+\.(html|pdf)$/i.test(href) && mode === "link") {
    message.className = "admin-message";
    message.textContent = "Link එක HTML හෝ PDF file name විය යුතුයි (උදා: paper.pdf).";
    return;
  }

  const resource = { grade, section, title, description, href };
  submitButton.disabled = true;
  message.className = "admin-message";
  message.textContent = "සුරකිමින්...";

  try {
    if (editingOriginal) {
      if (isGitHubPages) {
        const token = document.getElementById("admin-github-token").value.trim();
        if (!token) throw new Error("GitHub upload token එක ඇතුළත් කරන්න.");
        sessionStorage.setItem("wm-deneth-github-token", token);
        if (html || fileBase64) {
          if (uploadedFileType === "pdf") await publishFileToGitHub(resource, fileBase64, token);
          else await publishHtmlToGitHub(resource, html, token);
          if (resource.href !== editingOriginal) {
            await updateGitHubResourceMetadata(editingOriginal, resource, token);
            try {
              const oldFile = await githubApi(editingOriginal, token, { params: `?ref=${GITHUB_BRANCH}` });
              await githubApi(editingOriginal, token, {
                method: "DELETE",
                body: { message: `Delete replaced resource: ${editingOriginal}`, sha: oldFile.sha, branch: GITHUB_BRANCH }
              });
            } catch (_) {}
          }
        } else {
          await updateGitHubResourceMetadata(editingOriginal, resource, token);
        }
        saveLocalResource(resource, editingOriginal);
        const openLink = document.getElementById("admin-open-link");
        openLink.href = `https://${GITHUB_OWNER}.github.io/${GITHUB_REPO}/${encodeURIComponent(resource.href)}`;
        openLink.textContent = `Open live: ${openLink.href}`;
        openLink.hidden = false;
      } else {
        const endpoint = uploadedFileType === "pdf" ? "/api/admin/upload-resource" : "/api/admin/resource";
        const body = uploadedFileType === "pdf"
          ? { pin: ADMIN_PIN, originalHref: editingOriginal, resource, filename: href, contentBase64: fileBase64 }
          : { pin: ADMIN_PIN, originalHref: editingOriginal, resource, html };
        const response = await fetch(endpoint, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body)
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.error || "Edit නොවුණා.");
        saveLocalResource(resource, editingOriginal);
      }
    } else if (mode === "upload") {
      if (isGitHubPages) {
        const token = document.getElementById("admin-github-token").value.trim();
        if (!token) throw new Error("GitHub upload token එක ඇතුළත් කරන්න.");
        sessionStorage.setItem("wm-deneth-github-token", token);
        const liveUrl = uploadedFileType === "pdf"
          ? await publishFileToGitHub(resource, fileBase64, token)
          : await publishHtmlToGitHub(resource, html, token);
        saveLocalResource(resource, editingOriginal);
        const openLink = document.getElementById("admin-open-link");
        openLink.href = liveUrl;
        openLink.textContent = `Open live: ${liveUrl}`;
        openLink.hidden = false;
      } else {
        const uploadEndpoint = uploadedFileType === "pdf" ? "/api/admin/upload-resource" : "/api/admin/upload-html";
        const uploadBody = uploadedFileType === "pdf"
          ? { pin: ADMIN_PIN, filename: href, contentBase64: fileBase64, title, description, grade, section }
          : { pin: ADMIN_PIN, filename: href, html, title, description, grade, section };
        const response = await fetch(uploadEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(uploadBody)
        });

        if (response.ok) {
          const result = await response.json();
          saveLocalResource(resource, editingOriginal);
          const openLink = document.getElementById("admin-open-link");
          if (result.liveUrl) {
            openLink.href = result.liveUrl;
            openLink.textContent = `Open live: ${result.liveUrl}`;
          } else {
            openLink.href = new URL(href, window.location.origin + "/").href;
            openLink.textContent = `Open: ${openLink.href}`;
          }
          openLink.hidden = false;
          if (result.publishMessage) {
            message.className = "admin-message";
            message.textContent = `${message.textContent} ${result.publishMessage}`;
          }
        } else if (response.status !== 404) {
          const error = await response.json().catch(() => ({}));
          throw new Error(error.error || "Upload එක අසාර්ථක විය.");
        } else {
          if (isGitHubPages) {
            const token = document.getElementById("admin-github-token").value.trim();
            if (!token) throw new Error("GitHub upload token එක ඇතුළත් කරන්න.");
            await updateGitHubResourceMetadata(resource.href, resource, token);
          } else {
            const response = await fetch("/api/admin/resource", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ pin: ADMIN_PIN, resource })
            });
            const result = await response.json().catch(() => ({}));
            if (!response.ok) throw new Error(result.error || "Link එක එකතු නොවුණා.");
          }
          saveLocalResource(resource, editingOriginal);
          const directUrl = new URL(href, window.location.origin + "/").href;
          const openLink = document.getElementById("admin-open-link");
          openLink.href = directUrl;
          openLink.textContent = `Open: ${directUrl}`;
          openLink.hidden = false;
        }
      }
    } else {
      saveLocalResource(resource);
    }

    moveResourceToEnd(resource, editingOriginal || href);

    message.className = "admin-message success";
    message.textContent = "සාර්ථකව website එකට එකතු කරන ලදි.";

    if (mode !== "upload") {
      document.getElementById("admin-open-link").hidden = true;
    }
    adminForm.reset();
    document.getElementById("admin-edit-original").value = "";
    adminForm.querySelector('button[type="submit"]').textContent = "Add to Website";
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

Promise.all([loadCustomResources(), loadAnnouncements()]).finally(() => {
  const wantsAdmin = window.location.hash === "#admin";
  renderPage();
  if (wantsAdmin) {
    openAdmin();
  }
});
