const USERS_KEY = "placement_tracker_users_v4";
const SESSION_KEY = "placement_tracker_session_v4";
const DATA_PREFIX = "placement_tracker_data_v4_";

const todayISO = () => new Date().toISOString().slice(0, 10);
const TOPICS = ["Arrays","Strings","Linked List","Stacks & Queues","Trees","Graphs","DP","Sorting & Searching"];

let currentUser = null;
let state = null;
let charts = {};

function emptyState(name = "", email = "") {
  return {
    profile: { name, email, college: "", dept: "", cgpa: "", github: "", linkedin: "" },
    dsa: [],
    projects: [],
    skills: [],
    interviews: [],
    aptitude: [],
    goals: [],
    planner: []
  };
}

function getUsers() { return JSON.parse(localStorage.getItem(USERS_KEY) || "[]"); }
function saveUsers(u) { localStorage.setItem(USERS_KEY, JSON.stringify(u)); }
function loadData(email) {
  const raw = localStorage.getItem(DATA_PREFIX + email);
  return raw ? JSON.parse(raw) : emptyState(currentUser?.name || "", email);
}
function saveData() {
  if (!currentUser) return;
  localStorage.setItem(DATA_PREFIX + currentUser.email, JSON.stringify(state));
  renderAll();
}

// ---------- THEME ----------
function toggleTheme() {
  const html = document.documentElement;
  html.dataset.theme = html.dataset.theme === "dark" ? "light" : "dark";
}
document.getElementById("themeToggle").onclick = toggleTheme;
document.getElementById("authThemeToggle").onclick = toggleTheme;

// ---------- AUTH ----------
document.querySelectorAll(".auth-tab").forEach(tab => {
  tab.onclick = () => {
    document.querySelectorAll(".auth-tab").forEach(t => t.classList.remove("active"));
    tab.classList.add("active");
    const isLogin = tab.dataset.tab === "login";
    document.getElementById("loginForm").classList.toggle("hidden", !isLogin);
    document.getElementById("registerForm").classList.toggle("hidden", isLogin);
  };
});

document.querySelectorAll(".toggle-pw").forEach(btn => {
  btn.onclick = () => {
    const input = document.getElementById(btn.dataset.target);
    input.type = input.type === "password" ? "text" : "password";
    btn.textContent = input.type === "password" ? "Show" : "Hide";
  };
});

document.getElementById("registerForm").onsubmit = (e) => {
  e.preventDefault();
  const name = document.getElementById("regName").value.trim();
  const email = document.getElementById("regEmail").value.trim().toLowerCase();
  const pw = document.getElementById("regPassword").value;
  const confirm = document.getElementById("regConfirm").value;
  const err = document.getElementById("regError");

  if (pw.length < 6) return (err.textContent = "Password must be at least 6 characters.");
  if (pw !== confirm) return (err.textContent = "Passwords do not match.");
  const users = getUsers();
  if (users.some(u => u.email === email)) return (err.textContent = "Email already registered.");

  users.push({ name, email, pw });
  saveUsers(users);
  localStorage.setItem(DATA_PREFIX + email, JSON.stringify(emptyState(name, email)));
  startSession({ name, email });
};

document.getElementById("loginForm").onsubmit = (e) => {
  e.preventDefault();
  const email = document.getElementById("loginEmail").value.trim().toLowerCase();
  const pw = document.getElementById("loginPassword").value;
  const err = document.getElementById("loginError");
  const user = getUsers().find(u => u.email === email && u.pw === pw);
  if (!user) return (err.textContent = "Invalid email or password.");
  startSession({ name: user.name, email: user.email });
};

function startSession(user) {
  currentUser = user;
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  state = loadData(user.email);
  document.getElementById("authView").classList.add("hidden");
  document.getElementById("appView").classList.remove("hidden");
  renderAll();
}

document.getElementById("logoutBtn").onclick = () => {
  localStorage.removeItem(SESSION_KEY);
  currentUser = null;
  document.getElementById("appView").classList.add("hidden");
  document.getElementById("authView").classList.remove("hidden");
};

// ---------- NAVIGATION ----------
document.querySelectorAll(".nav-btn").forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));
    document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById("page-" + btn.dataset.page).classList.add("active");
    document.getElementById("pageTitle").textContent = btn.textContent;
  };
});

// ---------- IMPORT / EXPORT / CLEAR ----------
document.getElementById("exportBtn").onclick = () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `placement_backup_${currentUser.email}.json`;
  a.click();
};

document.getElementById("importInput").onchange = (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      state = JSON.parse(reader.result);
      saveData();
    } catch { alert("Invalid JSON file."); }
  };
  reader.readAsText(file);
};

document.getElementById("clearDataBtn").onclick = () => {
  if (confirm("Clear all your tracker records? Your login account will remain.")) {
    state = emptyState(currentUser.name, currentUser.email);
    saveData();
  }
};

// ---------- FORMS ----------
document.getElementById("profileForm").onsubmit = (e) => {
  e.preventDefault();
  state.profile = {
    name: document.getElementById("profName").value.trim(),
    email: currentUser.email,
    college: document.getElementById("profCollege").value.trim(),
    dept: document.getElementById("profDept").value.trim(),
    cgpa: document.getElementById("profCgpa").value.trim(),
    github: document.getElementById("profGithub").value.trim(),
    linkedin: document.getElementById("profLinkedin").value.trim()
  };
  saveData();
};

document.getElementById("dsaForm").onsubmit = (e) => {
  e.preventDefault();
  state.dsa.push({
    id: Date.now(),
    title: document.getElementById("dsaTitle").value.trim(),
    topic: document.getElementById("dsaTopic").value,
    diff: document.getElementById("dsaDiff").value,
    status: document.getElementById("dsaStatus").value,
    date: todayISO()
  });
  e.target.reset();
  saveData();
};

document.getElementById("projForm").onsubmit = (e) => {
  e.preventDefault();
  state.projects.push({
    id: Date.now(),
    name: document.getElementById("projName").value.trim(),
    tech: document.getElementById("projTech").value.trim(),
    link: document.getElementById("projLink").value.trim()
  });
  e.target.reset();
  saveData();
};

document.getElementById("skillLevel").oninput = (e) => {
  document.getElementById("skillVal").textContent = e.target.value;
};

document.getElementById("skillForm").onsubmit = (e) => {
  e.preventDefault();
  state.skills.push({
    id: Date.now(),
    name: document.getElementById("skillName").value.trim(),
    level: Number(document.getElementById("skillLevel").value)
  });
  e.target.reset();
  document.getElementById("skillVal").textContent = "50";
  saveData();
};

document.getElementById("mockForm").onsubmit = (e) => {
  e.preventDefault();
  state.interviews.push({
    id: Date.now(),
    round: document.getElementById("mockRound").value.trim(),
    score: Number(document.getElementById("mockScore").value),
    feedback: document.getElementById("mockFeedback").value.trim(),
    date: todayISO()
  });
  e.target.reset();
  saveData();
};

document.getElementById("aptForm").onsubmit = (e) => {
  e.preventDefault();
  state.aptitude.push({
    id: Date.now(),
    cat: document.getElementById("aptCat").value,
    score: Number(document.getElementById("aptScore").value),
    date: todayISO()
  });
  e.target.reset();
  saveData();
};

document.getElementById("goalForm").onsubmit = (e) => {
  e.preventDefault();
  state.goals.push({
    id: Date.now(),
    title: document.getElementById("goalTitle").value.trim(),
    date: document.getElementById("goalDate").value,
    done: false
  });
  e.target.reset();
  saveData();
};

document.getElementById("planForm").onsubmit = (e) => {
  e.preventDefault();
  state.planner.push({
    id: Date.now(),
    task: document.getElementById("planTask").value.trim(),
    date: document.getElementById("planDate").value,
    priority: document.getElementById("planPriority").value,
    done: false
  });
  e.target.reset();
  saveData();
};

window.delItem = (col, id) => {
  state[col] = state[col].filter(x => x.id !== id);
  saveData();
};
window.toggleDone = (col, id) => {
  const item = state[col].find(x => x.id === id);
  if (item) item.done = !item.done;
  saveData();
};

// ---------- ANALYTICS HELPERS ----------
function getTopicStats() {
  return TOPICS.map(t => {
    const items = state.dsa.filter(d => d.topic === t);
    const solved = items.filter(d => d.status === "Solved").length;
    const pct = items.length ? Math.round((solved / items.length) * 100) : 0;
    return { name: t, solved, total: items.length, pct };
  });
}

function getActivityDates() {
  const dates = new Set();
  state.dsa.forEach(x => dates.add(x.date));
  state.interviews.forEach(x => dates.add(x.date));
  state.aptitude.forEach(x => dates.add(x.date));
  state.planner.filter(x => x.done).forEach(x => dates.add(x.date));
  return dates;
}

function calcStreak() {
  const dates = getActivityDates();
  let streak = 0;
  const d = new Date();
  while (dates.has(d.toISOString().slice(0, 10))) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

function upsertChart(id, type, labels, data, label) {
  const ctx = document.getElementById(id);
  if (!ctx) return;
  if (charts[id]) charts[id].destroy();
  charts[id] = new Chart(ctx, {
    type,
    data: {
      labels,
      datasets: [{ label, data, backgroundColor: "#4f46e5", borderColor: "#4f46e5", tension: 0.3 }]
    },
    options: { responsive: true, scales: { y: { beginAtZero: true, max: type === "bar" && id === "weeklyChart" ? undefined : 100 } } }
  });
}

// ---------- RENDER ALL ----------
function renderAll() {
  // Profile
  const p = state.profile;
  document.getElementById("profName").value = p.name || "";
  document.getElementById("profCollege").value = p.college || "";
  document.getElementById("profDept").value = p.dept || "";
  document.getElementById("profCgpa").value = p.cgpa || "";
  document.getElementById("profGithub").value = p.github || "";
  document.getElementById("profLinkedin").value = p.linkedin || "";
  document.getElementById("profilePreview").innerHTML = `
    <h3>${p.name || "Unnamed Student"}</h3>
    <p class="subtitle">${p.email}</p>
    <p class="mt"><strong>College:</strong> ${p.college || "--"}</p>
    <p><strong>Dept:</strong> ${p.dept || "--"} | <strong>CGPA:</strong> ${p.cgpa || "--"}</p>
    <p class="mt">${p.github ? `<a href="${p.github}" target="_blank">GitHub</a>` : ""} ${p.linkedin ? `| <a href="${p.linkedin}" target="_blank">LinkedIn</a>` : ""}</p>
  `;

  // KPIs
  const solvedCount = state.dsa.filter(d => d.status === "Solved").length;
  const avgMock = state.interviews.length ? Math.round(state.interviews.reduce((s,x)=>s+x.score,0)/state.interviews.length) : null;
  const avgApt = state.aptitude.length ? Math.round(state.aptitude.reduce((s,x)=>s+x.score,0)/state.aptitude.length) : null;
  const doneGoals = state.goals.filter(g => g.done).length;
  document.getElementById("kpiDsa").textContent = solvedCount;
  document.getElementById("kpiMock").textContent = avgMock !== null ? avgMock + "%" : "--";
  document.getElementById("kpiApt").textContent = avgApt !== null ? avgApt + "%" : "--";
  document.getElementById("kpiGoals").textContent = `${doneGoals}/${state.goals.length}`;

  // DSA Table
  document.getElementById("dsaTableBody").innerHTML = state.dsa.length
    ? state.dsa.map(d => `<tr><td>${d.title}</td><td>${d.topic}</td><td>${d.diff}</td><td>${d.status}</td><td>${d.date}</td><td><button class="btn btn-danger btn-sm" onclick="delItem('dsa',${d.id})">Delete</button></td></tr>`).join("")
    : `<tr><td colspan="6" class="empty-state">No DSA problems logged yet.</td></tr>`;

  // Topic Bars & Insights
  const tStats = getTopicStats();
  document.getElementById("topicBars").innerHTML = tStats.map(t => `
    <div class="bar-row">
      <div class="bar-meta"><span>${t.name}</span><span>${t.solved}/${t.total} (${t.pct}%)</span></div>
      <div class="bar-track"><div class="bar-fill" style="width:${t.pct}%"></div></div>
    </div>
  `).join("");

  const activeTopics = tStats.filter(t => t.total > 0);
  const strong = activeTopics.filter(t => t.pct >= 75);
  const mid = activeTopics.filter(t => t.pct >= 40 && t.pct < 75);
  const weak = activeTopics.filter(t => t.pct < 40);
  document.getElementById("strongList").innerHTML = strong.length ? strong.map(x=>`<div class="item-row"><span>${x.name}</span><strong>${x.pct}%</strong></div>`).join("") : `<p class="empty-state">None yet</p>`;
  document.getElementById("midList").innerHTML = mid.length ? mid.map(x=>`<div class="item-row"><span>${x.name}</span><strong>${x.pct}%</strong></div>`).join("") : `<p class="empty-state">None yet</p>`;
  document.getElementById("weakList").innerHTML = weak.length ? weak.map(x=>`<div class="item-row"><span>${x.name}</span><strong>${x.pct}%</strong></div>`).join("") : `<p class="empty-state">None yet</p>`;
  document.getElementById("dashWeakSummary").innerHTML = weak.length ? weak.map(x=>`<div class="item-row"><span>${x.name}</span><strong>${x.pct}%</strong></div>`).join("") : `No weak topics flagged yet.`;

  // Projects & Skills
  document.getElementById("projList").innerHTML = state.projects.length
    ? state.projects.map(x => `<div class="item-row"><div><strong>${x.name}</strong><div class="subtitle">${x.tech}</div></div><button class="btn btn-danger btn-sm" onclick="delItem('projects',${x.id})">Delete</button></div>`).join("")
    : `<p class="empty-state">No projects added yet.</p>`;
  document.getElementById("skillList").innerHTML = state.skills.length
    ? state.skills.map(x => `<div class="bar-row"><div class="bar-meta"><span>${x.name}</span><span>${x.level}% <button class="btn btn-ghost btn-sm" onclick="delItem('skills',${x.id})">x</button></span></div><div class="bar-track"><div class="bar-fill" style="width:${x.level}%"></div></div></div>`).join("")
    : `<p class="empty-state">No skills added yet.</p>`;

  // Mock & Aptitude Tables
  document.getElementById("mockTableBody").innerHTML = state.interviews.length
    ? state.interviews.map(m => `<tr><td>${m.round}</td><td>${m.score}%</td><td>${m.feedback||"--"}</td><td>${m.date}</td><td><button class="btn btn-danger btn-sm" onclick="delItem('interviews',${m.id})">Delete</button></td></tr>`).join("")
    : `<tr><td colspan="5" class="empty-state">No mock interviews logged yet.</td></tr>`;

  document.getElementById("aptTableBody").innerHTML = state.aptitude.length
    ? state.aptitude.map(a => `<tr><td>${a.cat}</td><td>${a.score}%</td><td>${a.date}</td><td><button class="btn btn-danger btn-sm" onclick="delItem('aptitude',${a.id})">Delete</button></td></tr>`).join("")
    : `<tr><td colspan="4" class="empty-state">No aptitude tests logged yet.</td></tr>`;

  // Goals & Planner
  document.getElementById("goalList").innerHTML = state.goals.length
    ? state.goals.map(g => `<div class="item-row"><label class="${g.done?'done':''}"><input type="checkbox" ${g.done?'checked':''} onchange="toggleDone('goals',${g.id})" /> ${g.title} <small>(${g.date})</small></label><button class="btn btn-danger btn-sm" onclick="delItem('goals',${g.id})">Delete</button></div>`).join("")
    : `<p class="empty-state">No personal goals added yet.</p>`;

  document.getElementById("planList").innerHTML = state.planner.length
    ? state.planner.map(pl => `<div class="item-row"><label class="${pl.done?'done':''}"><input type="checkbox" ${pl.done?'checked':''} onchange="toggleDone('planner',${pl.id})" /> [${pl.priority}] ${pl.task} <small>(${pl.date})</small></label><button class="btn btn-danger btn-sm" onclick="delItem('planner',${pl.id})">Delete</button></div>`).join("")
    : `<p class="empty-state">No study tasks scheduled yet.</p>`;

  // Weekly Reporter
  const weekLabels = [];
  const weekCounts = [];
  let wkDsa=0, wkMock=0, wkApt=0, wkPlan=0;
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    weekLabels.push(iso.slice(5));
    const cD = state.dsa.filter(x => x.date === iso).length;
    const cM = state.interviews.filter(x => x.date === iso).length;
    const cA = state.aptitude.filter(x => x.date === iso).length;
    const cP = state.planner.filter(x => x.date === iso && x.done).length;
    wkDsa += cD; wkMock += cM; wkApt += cA; wkPlan += cP;
    weekCounts.push(cD + cM + cA + cP);
  }
  document.getElementById("wkDsa").textContent = wkDsa;
  document.getElementById("wkMock").textContent = wkMock;
  document.getElementById("wkApt").textContent = wkApt;
  document.getElementById("wkPlan").textContent = wkPlan;

  // Streaks & Badges
  const streak = calcStreak();
  document.getElementById("streakPill").textContent = `Streak: ${streak}d`;
  document.getElementById("curStreak").textContent = `${streak} days`;
  const dates = getActivityDates();
  let active28 = 0;
  let heatHtml = "";
  for (let i = 27; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    const act = dates.has(iso);
    if (act) active28++;
    heatHtml += `<div class="heat-cell ${act?'active':''}" title="${iso}"></div>`;
  }
  document.getElementById("activeDays").textContent = active28;
  document.getElementById("heatmapGrid").innerHTML = heatHtml;

  const badges = [
    { name: "First Problem", ok: solvedCount >= 1 },
    { name: "10 DSA Solved", ok: solvedCount >= 10 },
    { name: "First Mock", ok: state.interviews.length >= 1 },
    { name: "Aptitude Starter", ok: state.aptitude.length >= 1 },
    { name: "Project Builder", ok: state.projects.length >= 1 },
    { name: "3-Day Streak", ok: streak >= 3 }
  ];
  document.getElementById("badgeGrid").innerHTML = badges.map(b =>
    `<div class="badge-card ${b.ok?'unlocked':''}"><strong>${b.name}</strong><div class="subtitle">${b.ok?'Unlocked':'Locked'}</div></div>`
  ).join("");

  // Charts
  upsertChart("topicChart", "bar", tStats.map(t=>t.name), tStats.map(t=>t.pct), "Mastery %");
  upsertChart("mockChart", "bar", state.interviews.map(m=>m.round), state.interviews.map(m=>m.score), "Score %");
  upsertChart("aptChart", "line", state.aptitude.map(a=>a.date), state.aptitude.map(a=>a.score), "Aptitude %");
  upsertChart("weeklyChart", "bar", weekLabels, weekCounts, "Activities");
}

// Download .TXT Weekly Report
document.getElementById("downloadReportBtn").onclick = () => {
  const txt = `Weekly Placement Report - ${state.profile.name || currentUser.email}
Date: ${todayISO()}
DSA Logged (7d): ${document.getElementById("wkDsa").textContent}
Mock Interviews (7d): ${document.getElementById("wkMock").textContent}
Aptitude Tests (7d): ${document.getElementById("wkApt").textContent}
Study Tasks Done (7d): ${document.getElementById("wkPlan").textContent}
Current Streak: ${calcStreak()} days`;
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([txt], { type: "text/plain" }));
  a.download = `weekly_report_${todayISO()}.txt`;
  a.click();
};

// Auto-login if session exists
const savedSession = localStorage.getItem(SESSION_KEY);
if (savedSession) startSession(JSON.parse(savedSession));