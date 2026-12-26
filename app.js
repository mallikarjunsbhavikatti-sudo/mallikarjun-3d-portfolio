(function () {
  const cfg = window.PORTFOLIO_CONFIG;
  if (!cfg) return;

  // Hydrate Hero & Nav
  document.title = `${cfg.fullName} — 3D Developer Portfolio`;
  document.getElementById("nav-brand").textContent = cfg.fullName;
  document.getElementById("nav-resume").href = cfg.resumeUrl;
  document.getElementById("hero-bg-word").textContent = cfg.firstName;
  document.getElementById("hero-badge").textContent = cfg.badge;
  document.getElementById("hero-name").textContent = cfg.fullName;
  document.getElementById("hero-role").textContent = cfg.role;
  document.getElementById("hero-tagline").textContent = cfg.tagline;
  document.getElementById("hero-monogram").textContent = cfg.monogram;
  document.getElementById("hero-cta").querySelector("span").textContent = cfg.ctaText;

  // Hydrate About
  document.getElementById("about-eyebrow").textContent = cfg.about.eyebrow;
  document.getElementById("about-heading").textContent = cfg.about.heading;
  document.getElementById("about-body").textContent = cfg.about.body;
  document.getElementById("about-stats").innerHTML = cfg.about.stats
    .map((s) => `<div><div class="stat-val">${s.value}</div><div class="stat-lbl">${s.label}</div></div>`)
    .join("");

  // Hydrate Skills
  document.getElementById("skills-eyebrow").textContent = cfg.skills.eyebrow;
  document.getElementById("skills-heading").textContent = cfg.skills.heading;
  document.getElementById("skills-grid").innerHTML = cfg.skills.groups
    .map(
      (g) => `
      <div class="glass-card">
        <div class="skill-group-title">${g.title}</div>
        <div class="chip-wrap">${g.items.map((i) => `<span class="chip">${i}</span>`).join("")}</div>
      </div>`
    )
    .join("");

  // Hydrate Selected Work
  function renderVisual(p) {
    if (p.visualType === "gauge") {
      const pct = Math.max(0, Math.min(100, p.score || 72));
      const dashTotal = 157;
      const dashOffset = dashTotal - (dashTotal * pct) / 100;
      return `
        <div class="gauge-wrap">
          <svg class="gauge-svg" viewBox="0 0 140 82">
            <path d="M 15 70 A 55 55 0 0 1 125 70" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="10" stroke-linecap="round"/>
            <path d="M 15 70 A 55 55 0 0 1 125 70" fill="none" stroke="#ff2e55" stroke-width="10" stroke-linecap="round" stroke-dasharray="${dashTotal}" stroke-dashoffset="${dashOffset}"/>
          </svg>
          <div class="gauge-score">${pct}</div>
          <div class="gauge-lbl">${p.scoreLabel || "Score"}</div>
        </div>`;
    }
    if (p.visualType === "heatmap") {
      const levels = [0.15, 0.4, 0.85, 0.25, 0.65, 0.95, 0.3, 0.5, 0.2, 0.75, 0.9, 0.45, 0.15, 0.6, 0.8, 0.35, 0.55, 0.95, 0.3, 0.2, 0.7, 0.4, 0.85, 0.5];
      return `<div class="heatmap-grid">${levels
        .map((a) => `<div class="heat-cell" style="background: rgba(255, 46, 85, ${a}); box-shadow: ${a > 0.7 ? "0 0 10px rgba(255,46,85,0.55)" : "none"}"></div>`)
        .join("")}</div>`;
    }
    return `
      <div class="metric-box">
        <div class="metric-big">${p.metricValue || "99.9%"}</div>
        <div class="metric-sub">${p.metricLabel || "Performance"}</div>
      </div>`;
  }

  const track = document.getElementById("projects-track");
  track.innerHTML = cfg.projects
    .map(
      (p) => `
      <article class="glass-card project-card">
        <div>
          <div class="project-top">
            <span class="project-index">${p.index}</span>
            <span class="project-cat">${p.category}</span>
          </div>
          <div class="project-visual">${renderVisual(p)}</div>
          <h3 class="project-title">${p.title}</h3>
          <p class="project-desc">${p.description}</p>
        </div>
        <div class="chip-wrap">${p.tags.map((t) => `<span class="chip">${t}</span>`).join("")}</div>
      </article>`
    )
    .join("");

  document.getElementById("work-prev").addEventListener("click", () => {
    track.scrollBy({ left: -380, behavior: "smooth" });
  });
  document.getElementById("work-next").addEventListener("click", () => {
    track.scrollBy({ left: 380, behavior: "smooth" });
  });

  // Hydrate Experience & Recognition
  document.getElementById("experience-list").innerHTML = cfg.experience
    .map(
      (e) => `
      <div class="timeline-item">
        <div class="timeline-period">${e.period}</div>
        <div class="timeline-title">${e.role} — ${e.company}</div>
        <div class="timeline-sub">${e.summary}</div>
      </div>`
    )
    .join("");

  document.getElementById("recognition-list").innerHTML = cfg.recognition
    .map(
      (r) => `
      <div class="timeline-item">
        <div class="timeline-period">${r.year}</div>
        <div class="timeline-title">${r.title}</div>
        <div class="timeline-sub">${r.org}</div>
      </div>`
    )
    .join("");

  // Hydrate Contact
  const contactActions = document.getElementById("contact-actions");
  cfg.socials.forEach((s) => {
    const a = document.createElement("a");
    a.href = s.url;
    a.target = "_blank";
    a.rel = "noreferrer";
    a.className = "pill-cta";
    a.textContent = `${s.label} ↗`;
    contactActions.appendChild(a);
  });

  const copyBtn = document.getElementById("copy-email-btn");
  copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(cfg.email);
      copyBtn.textContent = `Copied: ${cfg.email}`;
      setTimeout(() => (copyBtn.textContent = "Copy Email"), 2200);
    } catch {
      copyBtn.textContent = cfg.email;
    }
  });

  // TV Remote / Keyboard Left-Right card navigation
  window.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") track.scrollBy({ left: 380, behavior: "smooth" });
    if (e.key === "ArrowLeft") track.scrollBy({ left: -380, behavior: "smooth" });
  });
})();
