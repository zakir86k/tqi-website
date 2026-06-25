/* ═══════════════════════════════════════════════════════════════
   TQI Teacher Portfolio — application logic
   ═══════════════════════════════════════════════════════════════ */
const { TEACHER, STAGES, STAGE_BY_KEY, EV_TYPES, EVIDENCE, STANDARDS, DESCRIPTORS, REQUIRED_SET, I18N, evById } = window.PF;

/* ── State ── */
const S = {
  lang: "en",
  target: "accomplished",   // accomplished | leading | master
  completeness: "progress",  // empty | progress | ready
  role: "teacher",           // teacher | assessor
  screen: "dashboard",
  descriptor: "10.3.4",      // open descriptor on the evidence page
  libType: "all",
  navFilter: "all",
  submitted: false,
  decided: false,
};
const STAGE_CELL = { accomplished: 3, leading: 4, master: 5 };

function t(key) { return (I18N[S.lang] && I18N[S.lang][key]) || I18N.en[key] || key; }
function stageLabel(key) { return t(key); }
function targetStageNum() { return STAGE_CELL[S.target]; }

/* state-derived headline numbers */
function headline() {
  const r = REQUIRED_SET[S.target];
  if (S.completeness === "empty")    return { mand: 0, mandTotal: r.mandatoryTotal, elec: 0, elecChoose: r.electiveChoose, thin: 0, artefacts: 0 };
  if (S.completeness === "ready")    return { mand: r.mandatoryTotal, mandTotal: r.mandatoryTotal, elec: r.electiveChoose, elecChoose: r.electiveChoose, thin: 0, artefacts: 14 };
  return { mand: Math.round(r.mandatoryTotal * 0.61), mandTotal: r.mandatoryTotal, elec: Math.max(1, r.electiveChoose - 2), elecChoose: r.electiveChoose, thin: 3, artefacts: EVIDENCE.length };
}
function completenessPct() {
  const h = headline();
  return Math.round(((h.mand + h.elec) / (h.mandTotal + h.elecChoose)) * 100);
}
function readinessState() {
  const p = completenessPct();
  if (p >= 100) return "ready";
  if (p >= 60) return "almost";
  return "early";
}
/* per-descriptor status under the current completeness state */
function descStatus(d) {
  if (d.req === "waived") return "waived";
  if (S.completeness === "empty") return "none";
  if (S.completeness === "ready") return "strong";
  return d.status;
}

/* ── Icons ── */
const I = {
  dashboard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>',
  navigator: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M4 5h16M4 12h16M4 19h10"/><circle cx="19" cy="19" r="2.2"/></svg>',
  library: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M4 5v14M8 4v16M12 5l5 14M16 6l4 13"/></svg>',
  ai: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 3v3M12 18v3M5 7l2 2M17 15l2 2M3 12h3M18 12h3M7 17l-2 2M19 7l-2 2"/><circle cx="12" cy="12" r="3.4"/></svg>',
  submit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 19V5M5 12l7-7 7 7"/></svg>',
  award: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="12" cy="9" r="6"/><path d="M9 14l-2 7 5-3 5 3-2-7"/></svg>',
  lesson_plan: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',
  observation: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>',
  student_work: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M4 4h16v12H4zM2 20h20M9 8l2 2 4-4"/></svg>',
  dialogue: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M21 12a8 8 0 0 1-8 8H5l-2 2V8a8 8 0 0 1 8-8 8 8 0 0 1 10 4"/></svg>',
  cpd: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 3 2 8l10 5 10-5-10-5ZM6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5"/></svg>',
  leadership: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M3 18l4-9 5 4 5-9 4 14Z"/></svg>',
  peer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0 1 12 0M16 5a3 3 0 0 1 0 6M18 20a6 6 0 0 0-3-5"/></svg>',
  case_study: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M4 12l5 5L20 6"/></svg>',
  upload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 16V4M7 9l5-5 5 5M5 20h14"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4-4"/></svg>',
  link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/></svg>',
  bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0"/></svg>',
  sliders: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',
};
const evIcon = type => I[type] || I.case_study;

/* ── Sidebar nav definition ── */
const NAV = [
  { group: "navPortfolio", items: [
    { id: "dashboard", icon: "dashboard" },
    { id: "navigator", icon: "navigator", key: "navigator" },
    { id: "library", icon: "library", key: "library" },
    { id: "ai", icon: "ai", key: "aiReview" },
  ]},
  { group: "navCert", items: [
    { id: "submission", icon: "submit", key: "submission" },
    { id: "designation", icon: "award", key: "designation" },
  ]},
];

/* ═══════════════════ RENDER ═══════════════════ */
function render() {
  document.documentElement.lang = S.lang;
  renderSidebar();
  renderTopbar();
  const v = document.getElementById("view");
  let html = "";
  if (S.role === "assessor") {
    html = screenAssessor();
  } else {
    switch (S.screen) {
      case "dashboard":   html = screenDashboard(); break;
      case "navigator":   html = screenNavigator(); break;
      case "descriptor":  html = screenDescriptor(); break;
      case "library":     html = screenLibrary(); break;
      case "ai":          html = screenAI(); break;
      case "submission":  html = screenSubmission(); break;
      case "designation": html = screenDesignation(); break;
      default:            html = screenDashboard();
    }
  }
  v.innerHTML = html;
  v.scrollTop = 0;
  document.querySelector(".main").scrollTo({ top: 0 });
}

function renderSidebar() {
  const navHtml = NAV.map(g => `
    <div class="sb-group">
      <span class="lbl">${t(g.group)}</span>
      ${g.items.map(it => {
        const active = S.role === "teacher" && (S.screen === it.id || (it.id === "navigator" && S.screen === "descriptor"));
        let badge = "";
        if (it.id === "submission" && S.role === "teacher") {
          const rs = readinessState();
          badge = rs === "ready" ? `<span class="badge">${completenessPct()}%</span>` : `<span class="badge muted">${completenessPct()}%</span>`;
        }
        return `<button class="sb-link ${active ? "on" : ""}" data-nav="${it.id}">
          <span class="sb-ic">${I[it.icon]}</span>${t(it.key || it.id)}${badge}</button>`;
      }).join("")}
    </div>`).join("");

  document.getElementById("sidebar").innerHTML = `
    <div class="sb-brand">
      <div class="sb-mark">T</div>
      <div><div class="nm serif">Teacher Quality Institute</div><div class="sub">Portfolio</div></div>
    </div>
    <div class="sb-id">
      <div class="sb-avatar">${TEACHER.initials}</div>
      <div class="who">
        <div class="name">${TEACHER.name}</div>
        <div class="role">${TEACHER.subject} · ${stageLabel(TEACHER.stage.toLowerCase())}</div>
      </div>
    </div>
    <div class="sb-premium">★ ${t("premium")}</div>
    <nav class="sb-nav">${S.role === "teacher" ? navHtml : `
      <div class="sb-group"><span class="lbl">${t("navCert")}</span>
      <button class="sb-link on" data-nav="assessor"><span class="sb-ic">${I.award}</span>${t("assessTitle")}</button>
      </div>`}</nav>
    <div class="sb-foot">
      <div class="tw-label" style="font-family:var(--mono);font-size:9.5px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted-2);margin-bottom:9px">${t("viewAs")}</div>
      <div class="role-switch">
        <button class="${S.role === "teacher" ? "on" : ""}" data-role="teacher">${t("teacher")}</button>
        <button class="${S.role === "assessor" ? "on" : ""}" data-role="assessor">${t("assessor")}</button>
      </div>
    </div>`;
}

function renderTopbar() {
  const crumbMap = {
    dashboard: t("dashboard"), navigator: t("navigator"), library: t("library"),
    ai: t("aiReview"), submission: t("submission"), designation: t("designation"),
    descriptor: t("descriptorEvidence"),
  };
  const here = S.role === "assessor" ? t("assessTitle") : (crumbMap[S.screen] || "");
  const langs = ["en", "ru", "kk"];
  document.getElementById("topbar").innerHTML = `
    <button class="tb-icon mobile-menu" data-menu style="display:none">${I.menu}</button>
    <div class="crumbs">
      <span>${TEACHER.name}</span><span class="sep">/</span><span class="here">${here}</span>
    </div>
    <div class="spacer"></div>
    <div class="lang">${langs.map(l => `<button class="${S.lang === l ? "on" : ""}" data-lang="${l}">${l.toUpperCase()}</button>`).join("")}</div>
    <button class="tb-icon" title="Notifications">${I.bell}</button>`;
}

/* ─────────── DASHBOARD ─────────── */
function screenDashboard() {
  if (S.completeness === "empty") return screenDashboardEmpty();
  const h = headline();
  const pct = completenessPct();
  const C = 2 * Math.PI * 54;
  const off = C * (1 - pct / 100);
  const rs = readinessState();
  const readyPill = rs === "ready"
    ? `<span class="pill strong"><span class="dot"></span>${t("readyToSubmit")}</span>`
    : rs === "almost" ? `<span class="pill thin"><span class="dot"></span>${t("almostThere")}</span>`
    : `<span class="pill none"><span class="dot"></span>${t("keepBuilding")}</span>`;

  const targetChips = ["accomplished", "leading", "master"].map((k, i) =>
    `<button class="target-chip ${S.target === k ? "on" : ""}" data-target="${k}"><span class="n">${i + 3}</span>${t(k)}</button>`).join("");

  const stdRows = STANDARDS.map(std => {
    const ds = std.subs.flatMap(s => s.descriptors).filter(d => d.req !== "waived");
    const ev = ds.filter(d => descStatus(d) === "strong").length;
    const frac = ds.length ? ev / ds.length : 0;
    return `<div class="std-row" data-open-std="${std.n}">
      <span class="sn">${std.n.toString().padStart(2, "0")}</span>
      <div class="stitle"><div class="t">${t(std.titleKey)}</div><div class="d">${std.domain}</div></div>
      <div class="std-bar"><div class="track"><div class="fill" style="width:${Math.round(frac * 100)}%"></div></div><div class="frac">${ev}/${ds.length}</div></div>
    </div>`;
  }).join("");

  const thinDescs = STANDARDS.flatMap(s => s.subs.flatMap(x => x.descriptors))
    .filter(d => d.req === "mandatory" && descStatus(d) === "thin").slice(0, 3);
  const steps = (thinDescs.length ? thinDescs : Object.values(DESCRIPTORS).filter(d => d.req === "mandatory").slice(0, 3))
    .map(d => `<div class="nextstep" data-open-desc="${d.code}">
      <div class="code">${d.code}.${targetStageNum()}</div>
      <div class="txt">${t(d.titleKey)} — ${descStatus(d) === "thin" ? t("thin").toLowerCase() + " evidence against the " + t(S.target) + " bar" : "not yet evidenced"}.</div>
    </div>`).join("");

  return `<div class="screen wide">
    <div class="page-head">
      <span class="eyebrow">${stageLabel(TEACHER.stage.toLowerCase())} → ${t(S.target)}</span>
      <h1 style="margin-top:10px">${t("dashTitle")}</h1>
      <p class="lead">${t("dashLead")}</p>
    </div>

    <div class="dash-hero">
      <div class="card dash-target">
        <span class="eyebrow">${t("targetDesignation")}</span>
        <div class="target-chips">${targetChips}</div>
        <div class="target-note">${t("targetNote").replace("{stage}", `<b>${t(S.target)}</b>`).replace("{code}", `<b>.${targetStageNum()}</b>`)} <span class="mono" style="color:var(--muted-2)">— ${t("pickOne")}</span></div>
      </div>
      <div class="card dash-ring">
        <div class="ring">
          <svg viewBox="0 0 120 120"><circle class="track" cx="60" cy="60" r="54"/><circle class="prog" cx="60" cy="60" r="54" stroke-dasharray="${C}" stroke-dashoffset="${off}"/></svg>
          <div class="pct"><span class="num">${pct}<span style="font-size:18px">%</span></span><span class="lbl">${t("complete")}</span></div>
        </div>
        <div class="ring-side">
          <div class="rh serif">${t("completeness")}</div>
          <p>${t("completeDesc")}</p>
          <div class="ring-readiness">${readyPill}</div>
        </div>
      </div>
    </div>

    <div class="dash-metrics">
      <div class="metric"><div class="v">${h.mand}<small>/${h.mandTotal}</small></div><div class="k">${t("mandatoryEvidenced")}</div></div>
      <div class="metric"><div class="v">${h.elec}<small>/${h.elecChoose}</small></div><div class="k">${t("electivesChosen")}</div></div>
      <div class="metric"><div class="v">${h.artefacts}</div><div class="k">${t("artefacts")}</div></div>
      <div class="metric"><div class="v">${h.thin}</div><div class="k">${t("thinSpots")}</div></div>
    </div>

    <div class="dash-cols">
      <div>
        <div class="panel-head"><h2 class="serif">${t("byStandard")}</h2><a data-nav="navigator">${t("viewAll")} <span class="arrow">→</span></a></div>
        <div class="std-list">${stdRows}</div>
      </div>
      <div>
        <div class="panel-head"><h2 class="serif">${t("nextSteps")}</h2></div>
        <div class="nextsteps">${steps}</div>
        <div class="ai-tip">
          <div class="h">${I.ai.replace('viewBox','style="width:13px;height:13px" viewBox')} ${t("aiHint")}</div>
          <p>${t("aiHintBody")}</p>
        </div>
      </div>
    </div>
  </div>`;
}
function screenDashboardEmpty() {
  return `<div class="screen">
    <div class="page-head"><span class="eyebrow">${stageLabel(TEACHER.stage.toLowerCase())} → ${t(S.target)}</span>
    <h1 style="margin-top:10px">${t("dashTitle")}</h1></div>
    <div class="card empty-hero">
      <div class="eh-ic">${I.library}</div>
      <h2 class="serif">${t("dashLead").split(",")[0]}</h2>
      <p>${t("dashLead")}</p>
      <button class="btn accent" data-nav="navigator">${t("navigator")} <span class="arrow">→</span></button>
    </div>
  </div>`;
}

/* ─────────── NAVIGATOR ─────────── */
function screenNavigator() {
  const reqColors = { mandatory: "var(--accent)", elective: "var(--ink-soft)", waived: "var(--muted-2)" };
  const filters = [
    { k: "all", label: t("allDescriptors") },
    { k: "mandatory", label: t("onlyMandatory") },
    { k: "gaps", label: t("onlyGaps") },
  ];
  const blocks = STANDARDS.map((std, idx) => {
    const descs = std.subs.flatMap(s => s.descriptors.map(d => ({ d, sub: s })));
    const visible = descs.filter(({ d }) =>
      S.navFilter === "all" ? true :
      S.navFilter === "mandatory" ? d.req === "mandatory" :
      descStatus(d) !== "strong" && d.req !== "waived");
    if (!visible.length) return "";
    const open = idx === 0 || S.navFilter !== "all";
    const subGroups = {};
    visible.forEach(({ d, sub }) => { (subGroups[sub.code] = subGroups[sub.code] || { sub, ds: [] }).ds.push(d); });
    const subsHtml = Object.values(subGroups).map(({ sub, ds }) => `
      <div class="sub-head">${sub.code} · ${t(sub.titleKey)}</div>
      ${ds.map(d => {
        const st = descStatus(d);
        const pill = st === "strong" ? `<span class="pill strong"><span class="dot"></span>${t("evidenced")}</span>`
          : st === "thin" ? `<span class="pill thin"><span class="dot"></span>${t("thin")}</span>`
          : st === "waived" ? `<span class="pill waiv">${t("waived")}</span>`
          : `<span class="pill none"><span class="dot"></span>${t("notStarted")}</span>`;
        return `<div class="desc-row" data-open-desc="${d.code}">
          <span class="dcode">${d.code}</span>
          <span class="dttl">${t(d.titleKey)}</span>
          <span class="req-tag ${d.req}">${t(d.req)}</span>
          ${pill}
        </div>`;
      }).join("")}`).join("");
    return `<div class="std-block ${open ? "open" : ""}">
      <div class="sh" data-toggle-std>
        <span class="scode">${std.n}</span>
        <span class="sttl">${t(std.titleKey)}</span>
        <span class="smeta">${visible.length} ${t("descriptors")}</span>
        <span class="chev"></span>
      </div>
      <div class="std-body">${subsHtml}</div>
    </div>`;
  }).join("");

  return `<div class="screen wide">
    <div class="page-head"><h1>${t("navTitle")}</h1><p class="lead">${t("navLead")}</p></div>
    <div class="nav-layout">
      <aside class="nav-filters">
        <span class="eyebrow">${t("filterShow")}</span>
        <div class="filter-group">
          ${filters.map(f => `<button class="filter-opt ${S.navFilter === f.k ? "on" : ""}" data-navfilter="${f.k}">${f.label}</button>`).join("")}
        </div>
        <span class="eyebrow">${t("requirement")}</span>
        <div class="filter-group">
          <div class="filter-opt"><span class="sw" style="background:var(--accent)"></span>${t("mandatory")}</div>
          <div class="filter-opt"><span class="sw" style="background:var(--muted)"></span>${t("elective")}</div>
          <div class="filter-opt"><span class="sw" style="background:transparent;border:1px dashed var(--rule)"></span>${t("waived")}</div>
        </div>
      </aside>
      <div>${blocks || `<div class="ev-empty">—</div>`}</div>
    </div>
  </div>`;
}

/* ─────────── DESCRIPTOR EVIDENCE (core) ─────────── */
function screenDescriptor() {
  const d = DESCRIPTORS[S.descriptor];
  const tgt = targetStageNum();
  const st = descStatus(d);
  const rungs = STAGES.map(s => {
    const isTarget = s.n === tgt;
    const locked = s.n < tgt;
    return `<div class="rung ${isTarget ? "target" : ""} ${locked ? "locked" : ""}">
      <div class="rstage"><span class="rn">${t("targetStage").slice(0,0)}${s.n}</span><span class="rl">${t(s.key)}</span></div>
      <div class="rcell">
        <div class="rc-code">${d.code}.${s.n}</div>
        <p>${d.cells[s.n]}</p>
        ${isTarget ? `<div class="claim-flag">◆ ${t("yourClaim")}</div>` : ""}
      </div>
    </div>`;
  }).join("");

  const evItems = (st === "none" ? [] : d.evidence.map(evById)).filter(Boolean);
  const evHtml = evItems.length ? evItems.map(e => {
    const others = e.links.filter(c => c !== d.code).length;
    return `<div class="ev-card">
      <div class="ev-ic">${evIcon(e.type)}</div>
      <div class="ev-main">
        <div class="ev-t">${e.title}</div>
        <div class="ev-d">${t(e.type)}</div>
        <div class="ev-meta">
          <span class="pill ${e.strength === "strong" ? "strong" : "thin"}"><span class="dot"></span>${t(e.strength)}</span>
          <span>${e.date}</span>
          ${others ? `<span class="also">+ ${t("alsoEvidences")} ${others} ${others === 1 ? t("descriptorSingular") : t("descriptorsLower")}</span>` : ""}
        </div>
      </div>
    </div>`;
  }).join("") : `<div class="ev-empty">${t("noEvidenceYet")}</div>`;

  const stPill = st === "strong" ? `<span class="pill strong"><span class="dot"></span>${t("evidenced")}</span>`
    : st === "thin" ? `<span class="pill thin"><span class="dot"></span>${t("thin")}</span>`
    : st === "waived" ? `<span class="pill waiv">${t("waived")}</span>`
    : `<span class="pill none"><span class="dot"></span>${t("notStarted")}</span>`;

  return `<div class="screen wide">
    <a class="dsc-back" data-nav="navigator">← ${t("navigator")}</a>
    <div class="desc-grid">
      <div>
        <div class="dsc-head">
          <span class="dcode">${d.code} · ${d.sub.code} ${t(d.sub.titleKey)}</span>
          <h1>${t(d.titleKey)}</h1>
          <div class="dsc-meta">
            <span class="req-tag ${d.req}">${t(d.req)}</span>
            ${stPill}
            <span>${t("standardWord")} ${d.std.n} · ${d.std.domain}</span>
          </div>
        </div>

        <span class="eyebrow" style="display:block;margin-bottom:12px">${t("theFiveStatements")}</span>
        <div class="ladder">${rungs}</div>

        <div class="ev-section">
          <div class="sec-head">
            <h2 class="serif">${t("evidenceFor")}</h2>
            <button class="btn accent sm" data-add="${d.code}">+ ${t("addEvidence")}</button>
          </div>
          ${evHtml}
        </div>

        <div class="reflection">
          <div class="rlabel">${t("reflection")}</div>
          <textarea placeholder="${t("reflectionHint")}">${st === "none" ? "" : "Across the redox unit I used AI as a planning partner, then evaluated each suggestion against the prior-knowledge profile of the class. The observation record and student titration samples show the adapted sequence improved accuracy of method on the post-task by a clear margin — evidence I shared with the science team in our March dialogue."}</textarea>
        </div>
      </div>

      <aside class="dsc-rail">
        <div class="card rail-card">
          <div class="rc-h">${t("descriptorEvidence")}</div>
          <div class="rail-stat"><span class="k">${t("requirementLabel")}</span><span class="v">${t(d.req)}</span></div>
          <div class="rail-stat"><span class="k">${t("targetStage")}</span><span class="v">${t(S.target)} · .${tgt}</span></div>
          <div class="rail-stat"><span class="k">${t("currentStatus")}</span><span class="v">${st === "strong" ? t("evidenced") : st === "thin" ? t("thin") : st === "waived" ? t("waived") : t("notStarted")}</span></div>
          <div class="rail-stat"><span class="k">${t("linkedArtefacts")}</span><span class="v">${evItems.length}</span></div>
        </div>
        ${st !== "strong" && st !== "waived" ? `<div class="card rail-card ai-rail">
          <div class="rc-h">${t("aiNote")}</div>
          <p>${t("aiNoteBody")}</p>
          <div class="ai-flag">⚑ ${d.code}.${tgt} — ${t("thin")}</div>
        </div>` : ""}
      </aside>
    </div>
  </div>`;
}

/* ─────────── LIBRARY ─────────── */
function screenLibrary() {
  const types = ["all", ...EV_TYPES.filter(ty => EVIDENCE.some(e => e.type === ty))];
  const chips = types.map(ty => `<button class="lib-chip ${S.libType === ty ? "on" : ""}" data-libtype="${ty}">${ty === "all" ? t("allTypes") : t(ty)}</button>`).join("");
  const items = EVIDENCE.filter(e => S.libType === "all" || e.type === S.libType);
  const cards = items.map(e => `<div class="card lib-card" data-ev="${e.id}">
    <div class="lc-top">
      <div class="lc-ic">${evIcon(e.type)}</div>
      <div><div class="lc-type">${t(e.type)}</div><div class="lc-date">${e.date}</div></div>
    </div>
    <h3>${e.title}</h3>
    <div class="lc-links">
      <span class="ct">${I.link.replace('viewBox','style="width:13px;height:13px" viewBox')} ${t("linksTo")} <b>${e.links.length}</b> ${t("descriptorsLower")}</span>
      <span class="pill ${e.strength === "strong" ? "strong" : "thin"}"><span class="dot"></span>${t(e.strength)}</span>
    </div>
  </div>`).join("");

  return `<div class="screen wide">
    <div class="page-head"><h1>${t("libTitle")}</h1><p class="lead">${t("libLead")}</p></div>
    <div class="lib-toolbar">
      <div class="lib-search">${I.search}<input type="text" placeholder="${t("search")}" oninput="window.PFA.libSearch(this.value)"></div>
      <button class="btn accent" data-add="">+ ${t("addEvidence")}</button>
    </div>
    <div class="lib-filters" style="margin-bottom:22px">${chips}</div>
    <div class="lib-grid">${cards}</div>
  </div>`;
}

/* ─────────── AI REVIEW ─────────── */
function screenAI() {
  const mand = Object.values(DESCRIPTORS).filter(d => d.req === "mandatory");
  const okOnes = mand.filter(d => descStatus(d) === "strong");
  const gapOnes = mand.filter(d => descStatus(d) !== "strong");
  const tgt = targetStageNum();
  const findingsOk = okOnes.slice(0, 3).map(d =>
    `<div class="ai-finding ok"><div class="fic">✓</div><div class="ftxt"><span class="code">${d.code}.${tgt}</span> — <b>${t(d.titleKey)}</b> meets the ${t(S.target)} bar: two artefacts with documented impact.</div></div>`).join("");
  const findingsGap = gapOnes.slice(0, 3).map(d =>
    `<div class="ai-finding gap"><div class="fic">!</div><div class="ftxt"><span class="code">${d.code}.${tgt}</span> — <b>${t(d.titleKey)}</b>: evidence is thin against the ${t(S.target)} column. Add a second artefact or a documented-impact reflection.</div></div>`).join("");
  const suggest = gapOnes.slice(0, 3).map(d =>
    `<div class="ai-finding gap"><div class="fic">→</div><div class="ftxt">Tag your existing observation record to <span class="code">${d.code}.${tgt}</span>, then note the change in learning it evidences.</div></div>`).join("");

  const domains = [...new Set(STANDARDS.map(s => s.domain))];
  const cov = domains.map(dm => {
    const ds = STANDARDS.filter(s => s.domain === dm).flatMap(s => s.subs.flatMap(x => x.descriptors)).filter(d => d.req !== "waived");
    const ev = ds.filter(d => descStatus(d) === "strong").length;
    const p = ds.length ? Math.round(ev / ds.length * 100) : 0;
    const col = p >= 80 ? "var(--ok)" : p >= 40 ? "var(--warn)" : "var(--accent)";
    return `<div class="cov-row"><div class="cl"><span>${dm}</span><span class="cf">${ev}/${ds.length}</span></div><div class="track"><div class="fill" style="width:${p}%;background:${col}"></div></div></div>`;
  }).join("");

  return `<div class="screen wide">
    <div class="page-head"><h1>${t("aiTitle")}</h1><p class="lead">${t("aiScreenLead")}</p></div>
    <div class="ai-screen">
      <div class="ai-panel">
        <div class="ai-h">${I.ai.replace('stroke="currentColor"','stroke="#C9A961"')}<span class="badge">${t("aiBadge")}</span></div>
        <h2>${t("aiTitle")}</h2>
        <p class="ai-sub">${t("aiScreenLead")}</p>
        <div class="ai-block"><div class="abh">${t("mapped")}</div>${findingsOk || '<div class="ai-finding ok"><div class="fic">✓</div><div class="ftxt">Evidence mapped to the descriptor codes you claim.</div></div>'}</div>
        <div class="ai-block"><div class="abh">${t("flags")}</div>${findingsGap || '<div class="ai-finding ok"><div class="fic">✓</div><div class="ftxt">No thin mandatory descriptors against your target.</div></div>'}</div>
        <div class="ai-block"><div class="abh">${t("suggests")}</div>${suggest || '<div class="ai-finding ok"><div class="fic">✓</div><div class="ftxt">You are ready to submit for assessor review.</div></div>'}</div>
        <div class="ai-disclaim"><b>⛓ ${t("aiDisclaimer").split(".")[0]}.</b> ${t("aiDisclaimer").split(".").slice(1).join(".").trim()}</div>
        <div class="ai-rerun"><button class="btn" onclick="window.PFA.toast('${t("rerun")} ✓')">${t("rerun")}</button></div>
      </div>
      <div class="ai-aside">
        <div class="card"><h3 class="serif">${t("aiAsideTitle")}</h3><p>${t("aiAsideBody")}</p></div>
        <div class="card"><h3 class="serif">${t("coverage")}</h3><div class="coverage-bar">${cov}</div></div>
      </div>
    </div>
  </div>`;
}

/* ─────────── SUBMISSION ─────────── */
function screenSubmission() {
  const h = headline();
  const pct = completenessPct();
  const ready = pct >= 100;
  const mandDone = h.mand >= h.mandTotal;
  const elecDone = h.elec >= h.elecChoose;
  const noThin = h.thin === 0;
  const items = [
    { done: mandDone, t: t("mandatoryEvidenced"), d: t("completeDesc"), frac: `${h.mand}/${h.mandTotal}` },
    { done: elecDone, t: t("electivesChosen"), d: t("pickOne"), frac: `${h.elec}/${h.elecChoose}` },
    { done: noThin, t: t("thinSpots"), d: t("aiHintBody"), frac: `${h.thin}` },
    { done: true, t: t("reflection"), d: t("reflectionHint"), frac: I.check ? "✓" : "" },
  ];
  const checklist = items.map(it => `<div class="check-item">
    <div class="check-box ${it.done ? "done" : "todo"}">${it.done ? I.check : ""}</div>
    <div class="ci-main"><div class="ci-t">${it.t}</div><div class="ci-d">${it.d}</div></div>
    <div class="ci-frac">${it.frac}</div>
  </div>`).join("");

  return `<div class="screen">
    <div class="page-head"><h1>${t("subTitle")}</h1><p class="lead">${t("subLead")}</p></div>
    <div class="sub-layout">
      <div class="checklist">${checklist}</div>
      <aside class="sub-rail">
        <div class="card readiness-card ${ready ? "ready" : "notready"}">
          <div class="rc-gauge">${pct}%</div>
          <div class="rc-state">${ready ? t("readyToSubmit") : t("notReadyYet")}</div>
          <button class="btn accent" ${ready ? "" : "disabled"} onclick="window.PFA.doSubmit()">${t("submit")}</button>
          <div class="rc-fine">${t("submitFine")}</div>
        </div>
      </aside>
    </div>
  </div>`;
}

/* ─────────── DESIGNATION (decision) ─────────── */
function screenDesignation() {
  const submitted = S.submitted || S.completeness === "ready";
  const decided = S.decided || S.completeness === "ready";
  const steps = [
    { id: "sub", t: t("submitted"), d: t("subLead"), date: "12 Mar 2026", state: submitted ? "done" : "future" },
    { id: "rev", t: t("underReview"), d: t("assessLead"), date: submitted ? "in progress" : "—", state: decided ? "done" : (submitted ? "active" : "future") },
    { id: "dec", t: t("decision"), d: t("desLead"), date: decided ? "21 Mar 2026" : "—", state: decided ? "done" : "future" },
  ];
  const timeline = steps.map(s => `<div class="tl-step">
    <div class="tl-rail"><div class="tl-dot ${s.state}">${s.state === "done" ? I.check : ""}</div><div class="tl-line"></div></div>
    <div class="tl-body"><div class="tt">${s.t}</div><div class="td">${s.d}</div><div class="tdate">${s.date}</div></div>
  </div>`).join("");

  const cert = decided ? `<div class="card certificate">
      <div class="seal">${I.award}</div>
      <div class="ce">${t("awarded")}</div>
      <h2 class="serif">${t(S.target)}</h2>
      <div class="ce">${t("certifies")}</div>
      <div class="cname">${TEACHER.name}</div>
      <div class="cmeta">${t("asA")} ${t(S.target)} · ${TEACHER.subject}<br>${TEACHER.school}<br>21 March 2026 · No. TQI-2026-04417</div>
    </div>
    <div style="margin-top:26px">
      <div class="panel-head"><h2 class="serif">${t("assessorComments")}</h2></div>
      <div class="assessor-comments">
        <div class="acom"><div class="ah"><span class="code">10.3.4.3</span><span class="pill strong"><span class="dot"></span>${t("meets")}</span></div>
          <p>Clear, evaluated AI-supported planning. The titration work samples and observation triangulate well, and the March dialogue shows the practice being shared with colleagues.<span class="by">— D. Akhmetova, TQI Assessor</span></p></div>
        <div class="acom"><div class="ah"><span class="code">4.1.2.3</span><span class="pill strong"><span class="dot"></span>${t("meets")}</span></div>
          <p>Assessment design yields rich evidence and adaptation is documented. A strong claim at the Accomplished bar.<span class="by">— D. Akhmetova, TQI Assessor</span></p></div>
      </div>
    </div>` : `<div class="card" style="padding:30px"><p class="lead" style="color:var(--muted)">${submitted ? t("underReview") + "…" : t("notReadyYet") + " — " + t("subLead")}</p>
      ${!submitted ? `<button class="btn accent" data-nav="submission" style="margin-top:16px">${t("submission")} <span class="arrow">→</span></button>` : ""}</div>`;

  return `<div class="screen">
    <div class="page-head"><h1>${t("desTitle")}</h1><p class="lead">${t("desLead")}</p></div>
    <div class="timeline">${timeline}</div>
    ${cert}
  </div>`;
}

/* ─────────── ASSESSOR ─────────── */
function screenAssessor() {
  const tgt = targetStageNum();
  const mand = Object.values(DESCRIPTORS).filter(d => d.req === "mandatory").slice(0, 4);
  const rows = mand.map((d, i) => {
    const evs = d.evidence.map(evById).filter(Boolean);
    const preset = i === 0 ? "meets" : i === 1 ? "meets" : "";
    return `<div class="judge-row" data-jr="${d.code}">
      <div class="jr-top"><span class="jr-code">${d.code}.${tgt}</span><span class="jr-ttl serif">${t(d.titleKey)}</span><span class="req-tag mandatory">${t("mandatory")}</span></div>
      <div class="jr-claim"><span class="cl">${t("claimAt")} ${t(S.target)} (.${tgt})</span>${d.cells[tgt]}</div>
      <div class="eyebrow" style="margin-bottom:8px">${t("evidencePresented")}</div>
      <div class="jr-evidence">${evs.length ? evs.map(e => `<span class="jr-ev">${evIcon(e.type).replace('viewBox','style="width:13px;height:13px;stroke-width:1.7" viewBox')} ${e.title}</span>`).join("") : `<span class="jr-ev">—</span>`}</div>
      <div class="eyebrow" style="margin-bottom:8px">${t("judgement")}</div>
      <div class="rubric">
        <button class="meets ${preset === "meets" ? "on" : ""}" data-judge="meets">${t("meets")}</button>
        <button class="partial" data-judge="partial">${t("partial")}</button>
        <button class="not" data-judge="not">${t("notMet")}</button>
      </div>
      <textarea placeholder="${t("comment")}">${i === 0 ? "Clear, evaluated practice. Evidence triangulates across plan, observation and student work." : ""}</textarea>
    </div>`;
  }).join("");

  return `<div class="screen wide">
    <div class="page-head"><h1>${t("assessTitle")}</h1><p class="lead">${t("assessLead")}</p></div>
    <div class="assess-banner">
      <div class="ab-av">${TEACHER.initials}</div>
      <div class="ab-main"><div class="t serif">${TEACHER.name}</div><div class="d">${TEACHER.subject} · ${TEACHER.school}</div></div>
      <div class="ab-meta"><div class="v serif">${t(S.target)}</div><div class="k">${t("claimAt")}</div></div>
    </div>
    ${rows}
    <div class="decision-bar">
      <div class="db-summary"><div class="t serif">${t("overallRec")}</div><div class="d">${mand.length} ${t("descriptors")} · ${t("mandatory")}</div></div>
      <div class="db-actions">
        <button class="btn refer" onclick="window.PFA.toast('${t("refer")} ✓')">${t("refer")}</button>
        <button class="btn award" onclick="window.PFA.doAward()">${t("award")}</button>
      </div>
    </div>
  </div>`;
}

/* ═══════════════════ DRAWER (add evidence) ═══════════════════ */
function openDrawer(code) {
  S.drawerCode = code || null;
  const d = code ? DESCRIPTORS[code] : null;
  const tgt = targetStageNum();
  const types = EV_TYPES.map(ty => `<button class="type-opt" data-evtype="${ty}">${evIcon(ty).replace('viewBox','style="width:16px;height:16px;flex:none" viewBox')} ${t(ty)}</button>`).join("");
  document.getElementById("drawer").innerHTML = `
    <div class="drawer-head">
      <div><h2>${t("addEvidence")}</h2>${d ? `<div class="sub">${t("addForCode")} ${d.code}.${tgt} · ${t(d.titleKey)}</div>` : ""}</div>
      <button class="drawer-x" onclick="window.PFA.closeDrawer()">×</button>
    </div>
    <div class="drawer-body">
      <div class="field">
        <label>${t("uploadFile")}</label>
        <div class="dropzone" id="dropzone"><div class="dz-ic">${I.upload}</div><div class="dz-t">${t("dropHere")}</div><div class="dz-s">${t("fileHint")}</div></div>
      </div>
      <div class="field"><label>${t("orLink")}</label><input type="text" placeholder="https://"></div>
      <div class="field"><label>${t("titleField")}</label><input type="text" placeholder="${t("lesson_plan")}…"></div>
      <div class="field"><label>${t("chooseType")}</label><div class="type-grid">${types}</div></div>
      <div class="field"><label>${t("strengthField")}</label><div class="strength-row">
        <button data-strength="adequate">${t("adequate")}</button>
        <button class="on" data-strength="strong">${t("strong")}</button>
      </div></div>
      ${d ? `<div class="field"><label>${t("linkToCells")}</label><div class="linked-cells">
        <div class="linked-cell"><span class="lc-code">${d.code}.${tgt}</span> ${t(d.titleKey)} <span class="x">×</span></div>
      </div></div>` : ""}
      <div class="field"><label>${t("reflectionField")}</label><textarea placeholder="${t("reflectionHint")}"></textarea></div>
    </div>
    <div class="drawer-foot">
      <button class="btn ghost" onclick="window.PFA.closeDrawer()">${t("cancel")}</button>
      <button class="btn accent" onclick="window.PFA.saveEvidence()">${t("saveEvidence")}</button>
    </div>`;
  document.getElementById("drawer").classList.add("open");
  document.getElementById("drawer-scrim").classList.add("open");
  // wire local interactions
  document.querySelectorAll("#drawer [data-evtype]").forEach(b => b.onclick = () => {
    document.querySelectorAll("#drawer [data-evtype]").forEach(x => x.classList.remove("on")); b.classList.add("on");
  });
  document.querySelectorAll("#drawer [data-strength]").forEach(b => b.onclick = () => {
    document.querySelectorAll("#drawer [data-strength]").forEach(x => x.classList.remove("on")); b.classList.add("on");
  });
  const dz = document.getElementById("dropzone");
  dz.ondragover = e => { e.preventDefault(); dz.classList.add("drag"); };
  dz.ondragleave = () => dz.classList.remove("drag");
  dz.ondrop = e => { e.preventDefault(); dz.classList.remove("drag"); dz.querySelector(".dz-t").textContent = (e.dataTransfer.files[0] && e.dataTransfer.files[0].name) || t("dropHere"); };
}
function closeDrawer() {
  document.getElementById("drawer").classList.remove("open");
  document.getElementById("drawer-scrim").classList.remove("open");
}

/* ═══════════════════ ACTIONS ═══════════════════ */
function toast(msg) {
  const el = document.getElementById("toast");
  el.innerHTML = `<span class="tk">✓</span>${msg}`;
  el.classList.add("show");
  clearTimeout(toast._t); toast._t = setTimeout(() => el.classList.remove("show"), 2400);
}

const PFA = {
  closeDrawer, toast,
  libSearch(q) {
    q = q.toLowerCase();
    document.querySelectorAll(".lib-card").forEach(c => {
      const e = EVIDENCE.find(x => x.id === c.dataset.ev);
      c.style.display = !q || (e && (e.title.toLowerCase().includes(q) || t(e.type).toLowerCase().includes(q))) ? "" : "none";
    });
  },
  saveEvidence() { closeDrawer(); toast(t("savedToast")); },
  doSubmit() { S.submitted = true; toast(t("submittedToast")); go("designation"); },
  doAward() { S.decided = true; S.submitted = true; toast(t("decisionToast")); },
};
window.PFA = PFA;

function go(screen) { S.screen = screen; S.role = "teacher"; render(); }
function openDescriptor(code) { S.descriptor = code; S.screen = "descriptor"; render(); }

/* ═══════════════════ EVENTS ═══════════════════ */
document.addEventListener("click", e => {
  const nav = e.target.closest("[data-nav]");
  if (nav) { go(nav.dataset.nav); document.getElementById("sidebar").classList.remove("open"); return; }
  if (e.target.closest("[data-menu]")) { document.getElementById("sidebar").classList.toggle("open"); return; }
  const role = e.target.closest("[data-role]");
  if (role) { S.role = role.dataset.role; if (S.role === "assessor") S.screen = "assessor"; else S.screen = "dashboard"; render(); return; }
  const lang = e.target.closest("[data-lang]");
  if (lang) { S.lang = lang.dataset.lang; render(); return; }
  const tgt = e.target.closest("[data-target]");
  if (tgt) { S.target = tgt.dataset.target; render(); return; }
  const openDesc = e.target.closest("[data-open-desc]");
  if (openDesc) { openDescriptor(openDesc.dataset.openDesc); return; }
  const openStd = e.target.closest("[data-open-std]");
  if (openStd) { S.screen = "navigator"; render(); return; }
  const add = e.target.closest("[data-add]");
  if (add) { openDrawer(add.dataset.add || null); return; }
  const navf = e.target.closest("[data-navfilter]");
  if (navf) { S.navFilter = navf.dataset.navfilter; render(); return; }
  const libt = e.target.closest("[data-libtype]");
  if (libt) { S.libType = libt.dataset.libtype; render(); return; }
  const ts = e.target.closest("[data-toggle-std]");
  if (ts) { ts.closest(".std-block").classList.toggle("open"); return; }
  const ev = e.target.closest("[data-ev]");
  if (ev) { const a = EVIDENCE.find(x => x.id === ev.dataset.ev); if (a) openDescriptor(a.links[0]); return; }
  const judge = e.target.closest("[data-judge]");
  if (judge) { judge.parentElement.querySelectorAll("button").forEach(b => b.classList.remove("on")); judge.classList.add("on"); return; }
  if (e.target.closest("#drawer-scrim")) closeDrawer();
});

/* ═══════════════════ TWEAKS (host protocol) ═══════════════════ */
const TWEAK_DEFAULTS = { mode: "light", target: "accomplished", completeness: "progress" };
function applyTweaks(tw) {
  document.body.dataset.mode = tw.mode;
  S.target = tw.target;
  S.completeness = tw.completeness;
  if (tw.completeness === "ready") { S.submitted = true; S.decided = true; }
  else { S.submitted = S.submitted && false; S.decided = false; }
  document.querySelectorAll("#tw-mode button").forEach(b => b.classList.toggle("on", b.dataset.v === tw.mode));
  document.querySelectorAll("#tw-target button").forEach(b => b.classList.toggle("on", b.dataset.v === tw.target));
  document.querySelectorAll("#tw-complete button").forEach(b => b.classList.toggle("on", b.dataset.v === tw.completeness));
}
let tweaks = { ...TWEAK_DEFAULTS };
function setTweak(k, v) {
  tweaks[k] = v; applyTweaks(tweaks); render();
  try { window.parent.postMessage({ type: "__edit_mode_set_keys", edits: { [k]: v } }, "*"); } catch (e) {}
}
window.addEventListener("message", e => {
  const ty = e.data && e.data.type;
  if (ty === "__activate_edit_mode") document.getElementById("tweaks").classList.add("open");
  if (ty === "__deactivate_edit_mode") document.getElementById("tweaks").classList.remove("open");
});
try { window.parent.postMessage({ type: "__edit_mode_available" }, "*"); } catch (e) {}

/* ═══════════════════ BOOT ═══════════════════ */
function boot() {
  // tweak controls
  document.querySelectorAll("#tweaks [data-tw]").forEach(b => b.onclick = () => setTweak(b.dataset.tw, b.dataset.v));
  document.getElementById("tw-close").onclick = () => {
    document.getElementById("tweaks").classList.remove("open");
    try { window.parent.postMessage({ type: "__edit_mode_dismissed" }, "*"); } catch (e) {}
  };
  applyTweaks(tweaks);
  render();
}
boot();
