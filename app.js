const STORAGE_KEY = "grantpath-dashboard-v1";

const defaultState = {
  weeklySubmitted: 1,
  weeklyGoal: 3,
  nextActionComplete: false,
  scholarships: [
    {
      id: "gates",
      name: "Gates Scholarship",
      org: "Bill & Melinda Gates Foundation",
      amount: 10000,
      status: "blocked",
      deadline: "2026-07-30",
      nextStep: "Email Prof. Alvarez for a STEM recommendation letter.",
      checklist: [
        { id: "g1", label: "Personal statement draft", done: true },
        { id: "g2", label: "Transcript uploaded", done: true },
        { id: "g3", label: "Recommendation letter requested", done: false },
        { id: "g4", label: "Submit online application", done: false },
      ],
    },
    {
      id: "coca",
      name: "Coca-Cola Scholars",
      org: "Coca-Cola Scholars Foundation",
      amount: 20000,
      status: "in-progress",
      deadline: "2026-08-05",
      nextStep: "Cut activity essay from 650 → 500 words.",
      checklist: [
        { id: "c1", label: "Eligibility quiz complete", done: true },
        { id: "c2", label: "Activities list finalized", done: true },
        { id: "c3", label: "Short essay polished", done: false },
        { id: "c4", label: "Submit application", done: false },
      ],
    },
    {
      id: "local",
      name: "Community Foundation STEM Award",
      org: "Bay Area Community Foundation",
      amount: 2500,
      status: "in-progress",
      deadline: "2026-08-12",
      nextStep: "Ask counselor to confirm unmet need letter.",
      checklist: [
        { id: "l1", label: "Online form started", done: true },
        { id: "l2", label: "FAFSA SAR attached", done: false },
        { id: "l3", label: "Counselor verification", done: false },
      ],
    },
    {
      id: "jack",
      name: "Jackie Robinson Foundation",
      org: "Jackie Robinson Foundation",
      amount: 30000,
      status: "submitted",
      deadline: "2026-07-15",
      nextStep: "Wait for interview invitation — expected mid-August.",
      checklist: [
        { id: "j1", label: "Essays submitted", done: true },
        { id: "j2", label: "Two recommenders confirmed", done: true },
        { id: "j3", label: "Application submitted", done: true },
      ],
    },
    {
      id: "hispanic",
      name: "Hispanic Scholarship Fund",
      org: "HSF",
      amount: 5000,
      status: "submitted",
      deadline: "2026-07-01",
      nextStep: "Decision window opens in September.",
      checklist: [
        { id: "h1", label: "Profile completed", done: true },
        { id: "h2", label: "Application submitted", done: true },
      ],
    },
    {
      id: "equitable",
      name: "Equitable Excellence Scholarship",
      org: "Equitable Foundation",
      amount: 5000,
      status: "in-progress",
      deadline: "2026-08-20",
      nextStep: "Gather senior-year schedule screenshot.",
      checklist: [
        { id: "e1", label: "Account created", done: true },
        { id: "e2", label: "Essay outline", done: false },
        { id: "e3", label: "Submit before deadline", done: false },
      ],
    },
  ],
  docs: [
    { name: "Unofficial transcript", status: "ready" },
    { name: "Resume (1 page)", status: "ready" },
    { name: "Common personal statement", status: "ready" },
    { name: "Recommendation — STEM advisor", status: "needed" },
    { name: "FAFSA SAR PDF", status: "needed" },
  ],
};

let state = loadState();
let activeFilter = "all";
let openId = null;

const els = {
  appList: document.getElementById("app-list"),
  timeline: document.getElementById("timeline"),
  docVault: document.getElementById("doc-vault"),
  nextTitle: document.getElementById("next-title"),
  nextDetail: document.getElementById("next-detail"),
  nextUrgency: document.getElementById("next-urgency"),
  completeNext: document.getElementById("complete-next"),
  viewNext: document.getElementById("view-next"),
  toast: document.getElementById("toast"),
  activeCount: document.getElementById("active-count"),
  statPipeline: document.getElementById("stat-pipeline"),
  statGoal: document.getElementById("stat-goal"),
  statPurse: document.getElementById("stat-purse"),
  statBlocked: document.getElementById("stat-blocked"),
  pipelineFill: document.getElementById("pipeline-fill"),
  goalFill: document.getElementById("goal-fill"),
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(defaultState);
    return { ...structuredClone(defaultState), ...JSON.parse(raw) };
  } catch {
    return structuredClone(defaultState);
  }
}

function saveState() {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      weeklySubmitted: state.weeklySubmitted,
      weeklyGoal: state.weeklyGoal,
      nextActionComplete: state.nextActionComplete,
      scholarships: state.scholarships,
      docs: state.docs,
    })
  );
}

function daysUntil(dateStr) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(`${dateStr}T00:00:00`);
  return Math.ceil((target - today) / 86400000);
}

function formatDeadline(dateStr) {
  const days = daysUntil(dateStr);
  if (days < 0) return `${Math.abs(days)}d overdue`;
  if (days === 0) return "Due today";
  if (days === 1) return "Due tomorrow";
  return `${days}d left`;
}

function money(n) {
  return `$${n.toLocaleString("en-US")}`;
}

function statusLabel(status) {
  return (
    {
      "in-progress": "In progress",
      submitted: "Submitted",
      blocked: "Blocked",
      awarded: "Awarded",
    }[status] || status
  );
}

function getPriorityScholarship() {
  const actionable = state.scholarships.filter(
    (s) => s.status === "blocked" || s.status === "in-progress"
  );
  return [...actionable].sort((a, b) => {
    const rank = { blocked: 0, "in-progress": 1 };
    if (rank[a.status] !== rank[b.status]) return rank[a.status] - rank[b.status];
    return daysUntil(a.deadline) - daysUntil(b.deadline);
  })[0];
}

function computeStats() {
  const submitted = state.scholarships.filter((s) =>
    ["submitted", "awarded"].includes(s.status)
  ).length;
  const total = state.scholarships.length;
  const blocked = state.scholarships.filter((s) => s.status === "blocked").length;
  const active = state.scholarships.filter((s) =>
    ["blocked", "in-progress"].includes(s.status)
  ).length;
  const purse = state.scholarships
    .filter((s) => s.status !== "awarded")
    .reduce((sum, s) => sum + s.amount, 0);

  return { submitted, total, blocked, active, purse };
}

function updateNextCard() {
  const next = getPriorityScholarship();
  if (!next || state.nextActionComplete) {
    els.nextUrgency.textContent = "You're clear";
    els.nextUrgency.style.color = "var(--teal-deep)";
    els.nextUrgency.style.background = "var(--teal-soft)";
    els.nextTitle.textContent = "No urgent blockers";
    els.nextDetail.textContent =
      "Nice work. Polish the Coca-Cola essay or start Equitable Excellence when ready.";
    els.completeNext.disabled = true;
    els.completeNext.textContent = "All caught up";
    return;
  }

  const days = daysUntil(next.deadline);
  els.nextUrgency.textContent =
    days <= 3 ? `Due in ${days} day${days === 1 ? "" : "s"}` : formatDeadline(next.deadline);
  els.nextUrgency.style.color = "";
  els.nextUrgency.style.background = "";
  els.nextTitle.textContent =
    next.status === "blocked"
      ? "Unblock your top application"
      : `Continue ${next.name}`;
  els.nextDetail.textContent = next.nextStep;
  els.completeNext.disabled = false;
  els.completeNext.textContent =
    next.status === "blocked" ? "Mark request sent" : "Mark step done";
  els.completeNext.dataset.target = next.id;
}

function updateStats() {
  const { submitted, total, blocked, active, purse } = computeStats();
  els.activeCount.textContent = String(active);
  els.statPipeline.textContent = `${submitted} / ${total}`;
  els.statGoal.textContent = `${state.weeklySubmitted} / ${state.weeklyGoal}`;
  els.statPurse.textContent = money(purse);
  els.statBlocked.textContent = String(blocked);
  els.pipelineFill.style.width = `${(submitted / total) * 100}%`;
  els.goalFill.style.width = `${Math.min(
    100,
    (state.weeklySubmitted / state.weeklyGoal) * 100
  )}%`;
}

function filteredScholarships() {
  if (activeFilter === "all") return state.scholarships;
  return state.scholarships.filter((s) => s.status === activeFilter);
}

function renderApps() {
  const items = filteredScholarships();
  if (!items.length) {
    els.appList.innerHTML =
      '<p class="empty">Nothing in this filter. Try “All” or “In progress”.</p>';
    return;
  }

  els.appList.innerHTML = items
    .map((s) => {
      const days = daysUntil(s.deadline);
      const urgent = days <= 5 && s.status !== "submitted";
      const open = openId === s.id;
      return `
      <article class="app-card ${open ? "is-open" : ""}" data-id="${s.id}">
        <button class="app-summary" type="button" aria-expanded="${open}" data-toggle="${s.id}">
          <div class="app-title">
            <strong>${s.name}</strong>
            <span>${s.org} · ${money(s.amount)}</span>
          </div>
          <div class="meta-row">
            <span class="badge ${s.status}">${statusLabel(s.status)}</span>
            <span class="deadline ${urgent ? "urgent" : ""}">${formatDeadline(s.deadline)}</span>
          </div>
          <span class="chevron" aria-hidden="true">▾</span>
        </button>
        <div class="app-details">
          <div class="app-details-inner">
            <div class="details-body">
              <div>
                <h3>Application checklist</h3>
                <ul class="checklist">
                  ${s.checklist
                    .map(
                      (item) => `
                    <li class="check-item ${item.done ? "is-done" : ""}">
                      <input type="checkbox" id="${item.id}" data-check="${s.id}:${item.id}" ${
                        item.done ? "checked" : ""
                      } />
                      <label for="${item.id}">${item.label}</label>
                    </li>`
                    )
                    .join("")}
                </ul>
              </div>
              <div>
                <p class="amount">${money(s.amount)}</p>
                <p class="side-note">Potential award · deadline ${s.deadline}</p>
                <div class="next-step-box">
                  <strong>Next step</strong>
                  <p>${s.nextStep}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </article>`;
    })
    .join("");
}

function renderTimeline() {
  const upcoming = [...state.scholarships]
    .filter((s) => s.status !== "submitted" && s.status !== "awarded")
    .sort((a, b) => daysUntil(a.deadline) - daysUntil(b.deadline))
    .slice(0, 4);

  els.timeline.innerHTML = upcoming
    .map((s) => {
      const days = daysUntil(s.deadline);
      return `
      <li>
        <div>
          <strong>${s.name}</strong>
          <div class="side-note">${statusLabel(s.status)}</div>
        </div>
        <span class="when ${days <= 5 ? "soon" : ""}">${formatDeadline(s.deadline)}</span>
      </li>`;
    })
    .join("");
}

function renderDocs() {
  els.docVault.innerHTML = state.docs
    .map(
      (d) => `
    <li>
      <span>${d.name}</span>
      <span class="${d.status === "ready" ? "ready" : "needed"}">
        ${d.status === "ready" ? "Ready" : "Needed"}
      </span>
    </li>`
    )
    .join("");
}

function showToast(message) {
  els.toast.hidden = false;
  els.toast.textContent = message;
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => {
    els.toast.hidden = true;
  }, 2800);
}

function syncScholarshipStatus(scholarship) {
  const allDone = scholarship.checklist.every((c) => c.done);
  const critical = scholarship.checklist.find((c) =>
    /recommendation|FAFSA|verification/i.test(c.label)
  );

  if (allDone && scholarship.status !== "submitted") {
    scholarship.status = "submitted";
    scholarship.nextStep = "Submitted — watch for decision updates.";
    state.weeklySubmitted = Math.min(state.weeklyGoal, state.weeklySubmitted + 1);
  } else if (critical && !critical.done) {
    scholarship.status = "blocked";
  } else if (scholarship.status === "blocked" && critical?.done) {
    scholarship.status = "in-progress";
  } else if (scholarship.status === "submitted" && !allDone) {
    scholarship.status = "in-progress";
  }
}

function completePrimaryAction() {
  const id = els.completeNext.dataset.target;
  const scholarship = state.scholarships.find((s) => s.id === id);
  if (!scholarship) return;

  const pending = scholarship.checklist.find((c) => !c.done);
  if (pending) pending.done = true;

  if (scholarship.id === "gates") {
    const rec = state.docs.find((d) => /Recommendation/.test(d.name));
    if (rec) rec.status = "ready";
    scholarship.nextStep = "Finish and submit the online Gates application.";
  }

  syncScholarshipStatus(scholarship);
  state.nextActionComplete = !getPriorityScholarship();
  saveState();
  render();
  showToast("Nice — next action updated. Keep the streak going.");
}

function render() {
  updateStats();
  updateNextCard();
  renderApps();
  renderTimeline();
  renderDocs();
}

document.querySelectorAll(".filter").forEach((btn) => {
  btn.addEventListener("click", () => {
    activeFilter = btn.dataset.filter;
    document.querySelectorAll(".filter").forEach((b) => {
      b.classList.toggle("is-active", b === btn);
      b.setAttribute("aria-selected", b === btn ? "true" : "false");
    });
    renderApps();
  });
});

els.appList.addEventListener("click", (e) => {
  const toggle = e.target.closest("[data-toggle]");
  if (toggle) {
    const id = toggle.dataset.toggle;
    openId = openId === id ? null : id;
    renderApps();
    return;
  }
});

els.appList.addEventListener("change", (e) => {
  const target = e.target.closest("[data-check]");
  if (!target) return;
  const [scholarshipId, itemId] = target.dataset.check.split(":");
  const scholarship = state.scholarships.find((s) => s.id === scholarshipId);
  const item = scholarship?.checklist.find((c) => c.id === itemId);
  if (!item) return;

  item.done = target.checked;
  syncScholarshipStatus(scholarship);

  if (scholarshipId === "gates" && itemId === "g3" && item.done) {
    const rec = state.docs.find((d) => /Recommendation/.test(d.name));
    if (rec) rec.status = "ready";
    scholarship.nextStep = "Finish and submit the online Gates application.";
  }

  if (scholarshipId === "local" && itemId === "l2" && item.done) {
    const fafsa = state.docs.find((d) => /FAFSA/.test(d.name));
    if (fafsa) fafsa.status = "ready";
  }

  state.nextActionComplete = false;
  saveState();
  render();
  showToast(item.done ? "Checklist updated." : "Item reopened.");
});

els.completeNext.addEventListener("click", completePrimaryAction);

els.viewNext.addEventListener("click", () => {
  const next = getPriorityScholarship();
  if (!next) return;
  activeFilter = "all";
  document.querySelectorAll(".filter").forEach((b) => {
    const on = b.dataset.filter === "all";
    b.classList.toggle("is-active", on);
    b.setAttribute("aria-selected", on ? "true" : "false");
  });
  openId = next.id;
  render();
  document.querySelector(`[data-id="${next.id}"]`)?.scrollIntoView({
    behavior: "smooth",
    block: "center",
  });
});

render();
