
// ========================================
// TASKORA AUTHENTICATION CONFIGURATION
// ========================================

const API_BASE_URL = "http://localhost:5000/api";

const AUTH_TOKEN_KEY = "taskora_auth_token";

const authScreen = document.getElementById("authScreen");
const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

const loginTab = document.getElementById("loginTab");
const registerTab = document.getElementById("registerTab");

const authMessage = document.getElementById("authMessage");

// Switch to Login
loginTab.addEventListener("click", () => {
  loginForm.classList.remove("hidden");
  registerForm.classList.add("hidden");

  loginTab.classList.add("active");
  registerTab.classList.remove("active");

  authMessage.textContent = "";
});

// Switch to Register
registerTab.addEventListener("click", () => {
  registerForm.classList.remove("hidden");
  loginForm.classList.add("hidden");

  registerTab.classList.add("active");
  loginTab.classList.remove("active");

  authMessage.textContent = "";
});

// Backend API helper
async function authAPI(endpoint, data) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(data)
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Authentication failed");
  }

  return result;
}

// ========================================
// LOGIN FUNCTIONALITY
// ========================================

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value;

  const submitButton = loginForm.querySelector('button[type="submit"]');

  try {
    submitButton.disabled = true;
    authMessage.textContent = "Logging in...";

    const result = await authAPI("/auth/login", {
      email,
      password
    });

    sessionStorage.setItem(AUTH_TOKEN_KEY, result.token);

    authMessage.textContent = "Login successful!";
    authMessage.style.color = "green";

    initializeDashboard(result.user?.name);


    if (result.user?.name) {
      document.getElementById("sidebarUserName").textContent = result.user.name;
      document.getElementById("userAvatarInitials").textContent =
        result.user.name.slice(0, 2).toUpperCase();
      document.getElementById("homeGreeting").textContent =
        `Welcome, ${result.user.name}`;
    }

  } catch (error) {
    authMessage.textContent = error.message;
    authMessage.style.color = "#c04b4b";
  } finally {
    submitButton.disabled = false;
  }
});


// ========================================
// REGISTER FUNCTIONALITY
// ========================================

registerForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const name = document.getElementById("registerName").value.trim();
  const email = document.getElementById("registerEmail").value.trim();
  const password = document.getElementById("registerPassword").value;

  const submitButton = registerForm.querySelector('button[type="submit"]');

  try {
    submitButton.disabled = true;
    authMessage.textContent = "Creating your account...";

    const result = await authAPI("/auth/register", {
      name,
      email,
      password
    });

    sessionStorage.setItem(AUTH_TOKEN_KEY, result.token);

    authMessage.textContent = "Account created successfully!";
    authMessage.style.color = "green";

    initializeDashboard(result.user?.name);

    if (result.user?.name) {
      document.getElementById("sidebarUserName").textContent = result.user.name;
      document.getElementById("userAvatarInitials").textContent =
        result.user.name.slice(0, 2).toUpperCase();
      document.getElementById("homeGreeting").textContent =
        `Welcome, ${result.user.name}`;
    }

  } catch (error) {
    authMessage.textContent = error.message;
    authMessage.style.color = "#c04b4b";
  } finally {
    submitButton.disabled = false;
  }
});

// ========================================
// CHECK EXISTING LOGIN SESSION
// ========================================

async function checkAuthSession() {
  const token = sessionStorage.getItem(AUTH_TOKEN_KEY);

  if (!token) {
    authScreen.style.display = "flex";

    const appShell = document.querySelector(".app-shell");
    if (appShell) appShell.style.display = "none";

    return false;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/auth/me`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    if (!response.ok) {
      throw new Error("Session expired");
    }

    const result = await response.json();



    if (result.user?.name) {
      document.getElementById("sidebarUserName").textContent =
        result.user.name;

      document.getElementById("userAvatarInitials").textContent =
        result.user.name.slice(0, 2).toUpperCase();

      document.getElementById("homeGreeting").textContent =
        `Welcome, ${result.user.name}`;
    }
    initializeDashboard(result.user?.name);

    return true;

  } catch (error) {
    sessionStorage.removeItem(AUTH_TOKEN_KEY);
    authScreen.style.display = "flex";

    const appShell = document.querySelector(".app-shell");
    if (appShell) appShell.style.display = "none";

    return false;
  }
}
// ========================================
// INITIALIZE DASHBOARD ONLY ONCE
// ========================================

let dashboardInitialized = false;

function initializeDashboard(userName) {
  if (dashboardInitialized) return;

  loadFromStorage();

  if (userName) {
    state.preferences.userName = userName;
  }

  applyTheme(state.preferences.theme);
  bindEvents();
  renderAllViews();

  dashboardInitialized = true;

  authScreen.style.display = "none";

  const appShell = document.querySelector(".app-shell");
  if (appShell) appShell.style.display = "";
}
// ========================================
// LOGOUT FUNCTIONALITY
// ========================================

const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {
  logoutBtn.addEventListener("click", () => {

    sessionStorage.removeItem(AUTH_TOKEN_KEY);

    dashboardInitialized = false;

    // Clear login and register fields
    loginForm.reset();
    registerForm.reset();

    // Hide dashboard immediately
    const appShell = document.querySelector(".app-shell");
    if (appShell) {
      appShell.style.display = "none";
    }

    // Show login screen
    authScreen.style.display = "flex";

    loginForm.classList.remove("hidden");
    registerForm.classList.add("hidden");

    loginTab.classList.add("active");
    registerTab.classList.remove("active");

    authMessage.textContent = "";

  });
}

/* ==========================================================================
   TASKORA — Vanilla JavaScript Application Logic
   All data is persisted locally using the browser's LocalStorage API.
   ========================================================================== */

/* ---------- 1. LocalStorage Keys & Default Configuration ---------- */
const STORAGE_KEYS = {
  TASKS: 'taskora_tasks_v1',
  CATEGORIES: 'taskora_categories_v1',
  PREFERENCES: 'taskora_preferences_v1',
  FOCUS_LOG: 'taskora_focus_log_v1'
};

// Curated color palette for custom categories
const CATEGORY_COLORS = [
  '#7563df', // Soft Lavender
  '#e36552', // Warm Coral
  '#2f855a', // Sage Green
  '#c07a1a', // Warm Ochre
  '#3b82f6', // Slate Blue
  '#a855f7'  // Plum
];

// Curated motivational messages rotated on the Home Dashboard
const MOTIVATIONAL_QUOTES = [
  'Small, deliberate steps compound into remarkable weeks.',
  'Clarity comes from deciding what matters most before the day begins.',
  'Protect your focus like your finest resource — one session at a time.',
  'Done with calm intention beats rushed perfection.',
  'Momentum is built by finishing one meaningful thing first.'
];

const DEFAULT_CATEGORIES = [
  { id: 'cat-work', name: 'Product & Work', color: '#7563df' },
  { id: 'cat-design', name: 'Creative Studio', color: '#e36552' },
  { id: 'cat-personal', name: 'Personal', color: '#2f855a' },
  { id: 'cat-learning', name: 'Learning', color: '#c07a1a' }
];

const DEFAULT_PREFERENCES = {
  userName: 'Alex',
  theme: 'light',
  customQuote: '',
  quoteIndex: 0
};

/* ---------- 2. Application State ---------- */
const state = {
  tasks: [],
  categories: [],
  preferences: { ...DEFAULT_PREFERENCES },
  focusLog: {
    date: '',
    sessionsToday: 0,
    totalMinutes: 0
  },
  activeView: 'home',
  filters: {
    search: '',
    status: 'all',
    priority: 'all',
    category: 'all',
    sort: 'deadline'
  },
  calendar: {
    year: new Date().getFullYear(),
    month: new Date().getMonth(),
    selectedDate: getTodayDateString()
  },
  timer: {
    mode: 'focus', // 'focus' (25m) or 'break' (5m)
    durationSeconds: 25 * 60,
    remainingSeconds: 25 * 60,
    isRunning: false,
    intervalId: null
  },
  pendingDeleteId: null,
  selectedSwatchColor: CATEGORY_COLORS[0]
};

/* ---------- 3. Date & Utility Helper Functions ---------- */

/**
 * Returns a YYYY-MM-DD string in the user's local timezone.
 */
function formatDateISO(dateObj) {
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const day = String(dateObj.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getTodayDateString() {
  return formatDateISO(new Date());
}

/**
 * Returns a date string offset by `days` from today (e.g., -1 for yesterday).
 */
function getRelativeDateString(offsetDays) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return formatDateISO(d);
}

/**
 * Formats YYYY-MM-DD into a clean readable label (e.g., "Dec 14").
 */
function formatReadableDate(isoString) {
  if (!isoString) return 'No deadline';
  const [y, m, d] = isoString.split('-').map(Number);
  const dateObj = new Date(y, m - 1, d);
  return dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/**
 * Escapes HTML special characters to prevent injection when rendering user input.
 */
function escapeHTML(str) {
  const div = document.createElement('div');
  div.textContent = str ?? '';
  return div.innerHTML;
}

/**
 * Generates a unique ID for tasks and categories.
 */
function generateId(prefix = 'id') {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

/* ---------- 4. LocalStorage Persistence Functions ---------- */

/**
 * Builds realistic starter tasks only on the very first visit.
 */
function createSeedTasks() {
  const today = getTodayDateString();
  const tomorrow = getRelativeDateString(1);
  const inTwoDays = getRelativeDateString(2);
  const yesterday = getRelativeDateString(-1);
  const twoDaysAgo = getRelativeDateString(-2);

  return [
    {
      id: generateId('task'),
      title: 'Finalize Q1 product narrative & launch brief',
      description: 'Review key customer insights and tighten the executive summary before Friday.',
      deadline: today,
      priority: 'high',
      status: 'in-progress',
      categoryId: 'cat-work',
      createdAt: new Date().toISOString(),
      completedAt: null
    },
    {
      id: generateId('task'),
      title: 'Refine typography & warm palette tokens',
      description: 'Audit contrast across light and dark surfaces in the design system.',
      deadline: today,
      priority: 'high',
      status: 'todo',
      categoryId: 'cat-design',
      createdAt: new Date().toISOString(),
      completedAt: null
    },
    {
      id: generateId('task'),
      title: 'Book evening pilates & weekly grocery run',
      description: 'Pick up fresh greens, espresso beans, and oat milk.',
      deadline: tomorrow,
      priority: 'medium',
      status: 'todo',
      categoryId: 'cat-personal',
      createdAt: new Date().toISOString(),
      completedAt: null
    },
    {
      id: generateId('task'),
      title: 'Read chapter on calm software architecture',
      description: 'Take concise notes on state isolation and zero-latency UI.',
      deadline: inTwoDays,
      priority: 'low',
      status: 'todo',
      categoryId: 'cat-learning',
      createdAt: new Date().toISOString(),
      completedAt: null
    },
    {
      id: generateId('task'),
      title: 'Ship onboarding checklist copy updates',
      description: 'Polished empty states and removed redundant instructions.',
      deadline: today,
      priority: 'medium',
      status: 'completed',
      categoryId: 'cat-work',
      createdAt: new Date().toISOString(),
      completedAt: today
    },
    {
      id: generateId('task'),
      title: 'Archive November sprint retrospective notes',
      description: 'Summarized action items and shared takeaways.',
      deadline: yesterday,
      priority: 'low',
      status: 'completed',
      categoryId: 'cat-work',
      createdAt: new Date().toISOString(),
      completedAt: yesterday
    },
    {
      id: generateId('task'),
      title: 'Sketch mobile navigation drawer flows',
      description: 'Tested thumb reachability and gesture transitions.',
      deadline: twoDaysAgo,
      priority: 'medium',
      status: 'completed',
      categoryId: 'cat-design',
      createdAt: new Date().toISOString(),
      completedAt: twoDaysAgo
    }
  ];
}

function loadFromStorage() {
  // 1. Load Categories
  const savedCats = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
  if (savedCats !== null) {
    try {
      state.categories = JSON.parse(savedCats);
    } catch {
      state.categories = [...DEFAULT_CATEGORIES];
    }
  } else {
    state.categories = [...DEFAULT_CATEGORIES];
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(state.categories));
  }

  // 2. Load Tasks (seed only if key has never been initialized)
  const savedTasks = localStorage.getItem(STORAGE_KEYS.TASKS);
  if (savedTasks !== null) {
    try {
      state.tasks = JSON.parse(savedTasks);
    } catch {
      state.tasks = [];
    }
  } else {
    state.tasks = createSeedTasks();
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(state.tasks));
  }

  // 3. Load User Preferences
  const savedPrefs = localStorage.getItem(STORAGE_KEYS.PREFERENCES);
  if (savedPrefs !== null) {
    try {
      state.preferences = { ...DEFAULT_PREFERENCES, ...JSON.parse(savedPrefs) };
    } catch {
      state.preferences = { ...DEFAULT_PREFERENCES };
    }
  }

  // 4. Load Pomodoro Focus Log
  const savedFocus = localStorage.getItem(STORAGE_KEYS.FOCUS_LOG);
  const today = getTodayDateString();
  if (savedFocus !== null) {
    try {
      const parsed = JSON.parse(savedFocus);
      state.focusLog = {
        date: today,
        sessionsToday: parsed.date === today ? parsed.sessionsToday || 0 : 0,
        totalMinutes: parsed.totalMinutes || 0
      };
    } catch {
      state.focusLog = { date: today, sessionsToday: 0, totalMinutes: 0 };
    }
  } else {
    state.focusLog = { date: today, sessionsToday: 0, totalMinutes: 0 };
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(state.tasks));
}

function saveCategories() {
  localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(state.categories));
}

function savePreferences() {
  localStorage.setItem(STORAGE_KEYS.PREFERENCES, JSON.stringify(state.preferences));
}

function saveFocusLog() {
  localStorage.setItem(STORAGE_KEYS.FOCUS_LOG, JSON.stringify(state.focusLog));
}

/* ---------- 5. Toast Feedback & Gentle Chime ---------- */

function showToast(message) {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(6px)';
    setTimeout(() => toast.remove(), 200);
  }, 2800);
}

/**
 * Plays a gentle Web Audio chime when a Pomodoro interval completes.
 */
function playCompletionChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.25); // A5
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.7);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.75);
  } catch {
    // Audio playback is optional if blocked by browser policy
  }
}

/* ---------- 6. Theme & Personalization Helpers ---------- */

function applyTheme(theme) {
  const normalized = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', normalized);
  state.preferences.theme = normalized;

  // Update header theme icon (sun in dark mode, moon in light mode)
  const themeIcon = document.getElementById('themeIcon');
  if (themeIcon) {
    themeIcon.innerHTML =
      normalized === 'dark'
        ? '<circle cx="12" cy="12" r="5" /><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />'
        : '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />';
  }
}

function getCategoryById(catId) {
  return (
    state.categories.find((c) => c.id === catId) || {
      id: 'uncategorized',
      name: 'General',
      color: '#8a837a'
    }
  );
}

/* ---------- 7. Core Task CRUD & Calculations ---------- */

function toggleTaskCompletion(taskId) {
  const task = state.tasks.find((t) => t.id === taskId);
  if (!task) return;

  const today = getTodayDateString();
  if (task.status === 'completed') {
    task.status = 'todo';
    task.completedAt = null;
    showToast('Task moved back to To Do');
  } else {
    task.status = 'completed';
    task.completedAt = today;
    showToast('Task marked completed');
  }

  saveTasks();
  renderAllViews();
}

function updateTaskStatus(taskId, newStatus) {
  const task = state.tasks.find((t) => t.id === taskId);
  if (!task || task.status === newStatus) return;

  task.status = newStatus;
  task.completedAt = newStatus === 'completed' ? getTodayDateString() : null;
  saveTasks();
  renderAllViews();

  const labels = { todo: 'To Do', 'in-progress': 'In Progress', completed: 'Completed' };
  showToast(`Moved to ${labels[newStatus]}`);
}

/**
 * Computes consecutive days with at least 1 completed task ending today or yesterday.
 */
function calculateProductivityStreak() {
  const completedDates = new Set(
    state.tasks
      .filter((t) => t.status === 'completed' && t.completedAt)
      .map((t) => t.completedAt)
  );

  let streak = 0;
  let cursorOffset = 0;

  // If nothing completed today yet, allow streak to check starting from yesterday
  if (!completedDates.has(getTodayDateString())) {
    cursorOffset = -1;
  }

  while (completedDates.has(getRelativeDateString(cursorOffset))) {
    streak += 1;
    cursorOffset -= 1;
  }

  return streak;
}

/**
 * Builds 7-day completion stats (6 days ago through today).
 */
function getLast7DaysCompletionData() {
  const days = [];
  for (let offset = -6; offset <= 0; offset += 1) {
    const dateStr = getRelativeDateString(offset);
    const [y, m, d] = dateStr.split('-').map(Number);
    const dateObj = new Date(y, m - 1, d);
    const dayLabel = dateObj.toLocaleDateString('en-US', { weekday: 'short' });
    const count = state.tasks.filter(
      (t) => t.status === 'completed' && t.completedAt === dateStr
    ).length;

    days.push({
      dateStr,
      dayLabel,
      count,
      isToday: offset === 0
    });
  }
  return days;
}

/* ---------- 8. View Navigation & Sidebar Rendering ---------- */

function switchView(viewName) {
  state.activeView = viewName;

  // Update active nav item
  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.view === viewName);
  });

  // Update visible panel
  document.querySelectorAll('.view-panel').forEach((panel) => {
    panel.classList.toggle('active', panel.id === `view-${viewName}`);
  });

  // Update Top Bar Breadcrumb
  const titles = {
    home: 'Home',
    tasks: 'My Tasks',
    kanban: 'Smart Kanban Board',
    calendar: 'Calendar',
    focus: 'Focus Space',
    insights: 'Productivity Insights'
  };
  document.getElementById('topbarSectionTitle').textContent = titles[viewName] || 'Home';

  closeMobileSidebar();
  renderAllViews();
}

function openMobileSidebar() {
  document.getElementById('sidebar').classList.add('open');
  document.getElementById('sidebarBackdrop').classList.add('open');
}

function closeMobileSidebar() {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('sidebarBackdrop').classList.remove('open');
}

function renderSidebar() {
  const remainingCount = state.tasks.filter((t) => t.status !== 'completed').length;
  document.getElementById('navTasksCount').textContent = remainingCount;

  // Render user name & initials
  const userName = state.preferences.userName.trim() || 'Alex';
  document.getElementById('sidebarUserName').textContent = userName;
  const initials = userName
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
  document.getElementById('userAvatarInitials').textContent = initials || 'A';

  // Render category shortcuts in sidebar
  const catContainer = document.getElementById('sidebarCategories');
  catContainer.innerHTML = '';

  state.categories.forEach((cat) => {
    const count = state.tasks.filter(
      (t) => t.categoryId === cat.id && t.status !== 'completed'
    ).length;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'sidebar-cat-btn';
    btn.innerHTML = `
      <span class="sidebar-cat-left">
        <span class="cat-swatch" style="background-color: ${escapeHTML(cat.color)};"></span>
        <span class="cat-name-truncate">${escapeHTML(cat.name)}</span>
      </span>
      <span class="nav-count tabular-nums">${count}</span>
    `;
    btn.addEventListener('click', () => {
      state.filters.category = cat.id;
      document.getElementById('filterCategorySelect').value = cat.id;
      switchView('tasks');
    });
    catContainer.appendChild(btn);
  });
}

/* ---------- 9. Render View 1: Home Dashboard ---------- */

function renderWeeklyBarsInto(containerEl) {
  const days = getLast7DaysCompletionData();
  const maxVal = Math.max(...days.map((d) => d.count), 4);
  containerEl.innerHTML = '';

  days.forEach((day) => {
    const pct = Math.round((day.count / maxVal) * 100);
    const col = document.createElement('div');
    col.className = `chart-col ${day.isToday ? 'is-today' : ''}`;
    col.title = `${day.dayLabel}: ${day.count} task(s) completed`;

    col.innerHTML = `
      <span class="chart-bar-count tabular-nums">${day.count}</span>
      <div class="chart-bar-track">
        <div class="chart-bar-fill" style="height: ${Math.max(pct, day.count > 0 ? 12 : 4)}%;"></div>
      </div>
      <span class="chart-day-label">${day.dayLabel}</span>
    `;
    containerEl.appendChild(col);
  });

  return days.reduce((sum, d) => sum + d.count, 0);
}

function renderHomeDashboard() {
  const now = new Date();
  const hour = now.getHours();
  const greetingPrefix =
    hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const userName = state.preferences.userName.trim() || 'Alex';

  document.getElementById('homeGreeting').textContent = `${greetingPrefix}, ${userName}`;
  document.getElementById('homeTodayDate').textContent = now.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  // Motivational note (custom or rotating curated)
  const customQuote = state.preferences.customQuote.trim();
  const quoteText = customQuote
    ? customQuote
    : MOTIVATIONAL_QUOTES[state.preferences.quoteIndex % MOTIVATIONAL_QUOTES.length];
  document.getElementById('homeMotivationText').textContent = `“${quoteText}”`;

  // KPIs
  const today = getTodayDateString();
  const completedToday = state.tasks.filter(
    (t) => t.status === 'completed' && t.completedAt === today
  ).length;
  const remaining = state.tasks.filter((t) => t.status !== 'completed').length;
  const totalTasks = state.tasks.length;
  const completedTotal = state.tasks.filter((t) => t.status === 'completed').length;
  const completionPct = totalTasks > 0 ? Math.round((completedTotal / totalTasks) * 100) : 0;
  const streak = calculateProductivityStreak();

  document.getElementById('kpiCompletedToday').textContent = completedToday;
  document.getElementById('kpiRemainingTasks').textContent = remaining;
  document.getElementById('kpiCompletionPct').textContent = `${completionPct}%`;
  document.getElementById('kpiStreakDays').textContent = `${streak}d`;

  // Weekly chart
  const weeklyTotal = renderWeeklyBarsInto(document.getElementById('homeWeeklyChart'));
  document.getElementById('weeklyChartTotal').textContent = `${weeklyTotal} completed this week`;

  // Priority Focus list (top 5 active tasks sorted by deadline & priority)
  const priorityWeight = { high: 3, medium: 2, low: 1 };
  const activeTasks = state.tasks
    .filter((t) => t.status !== 'completed')
    .sort((a, b) => {
      if (a.deadline !== b.deadline) return (a.deadline || '9999').localeCompare(b.deadline || '9999');
      return priorityWeight[b.priority] - priorityWeight[a.priority];
    })
    .slice(0, 5);

  const listEl = document.getElementById('homePriorityList');
  listEl.innerHTML = '';

  if (activeTasks.length === 0) {
    listEl.innerHTML = `
      <div class="empty-state" style="padding: 28px 16px;">
        <p class="empty-state-title">All caught up</p>
        <p class="empty-state-desc">No pending tasks remain. Enjoy the calm or add a new goal.</p>
        <button type="button" class="btn btn-primary" id="homeEmptyAddBtn">Create Task</button>
      </div>
    `;
    document.getElementById('homeEmptyAddBtn').addEventListener('click', () => openTaskModal());
    return;
  }

  activeTasks.forEach((task) => {
    const row = document.createElement('div');
    row.className = 'compact-task-row';
    const isOverdue = task.deadline && task.deadline < today;

    row.innerHTML = `
      <div class="compact-task-left">
        <button type="button" class="task-checkbox" aria-label="Mark ${escapeHTML(task.title)} completed">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"></svg>
        </button>
        <span class="compact-task-title">${escapeHTML(task.title)}</span>
      </div>
      <span class="compact-task-meta ${isOverdue ? 'meta-overdue' : ''}">
        ${escapeHTML(task.priority.charAt(0).toUpperCase() + task.priority.slice(1))} · ${formatReadableDate(task.deadline)}
      </span>
    `;

    row.querySelector('.task-checkbox').addEventListener('click', () => toggleTaskCompletion(task.id));
    listEl.appendChild(row);
  });
}

/* ---------- 10. Render View 2: My Tasks (Search, Filter, CRUD) ---------- */

function populateCategorySelects() {
  const filterSelect = document.getElementById('filterCategorySelect');
  const currentFilterVal = state.filters.category;
  filterSelect.innerHTML = '<option value="all">All Categories</option>';

  const modalSelect = document.getElementById('taskCategoryInput');
  const currentModalVal = modalSelect.value;
  modalSelect.innerHTML = '';

  state.categories.forEach((cat) => {
    const opt1 = document.createElement('option');
    opt1.value = cat.id;
    opt1.textContent = cat.name;
    filterSelect.appendChild(opt1);

    const opt2 = document.createElement('option');
    opt2.value = cat.id;
    opt2.textContent = cat.name;
    modalSelect.appendChild(opt2);
  });

  // Restore selections safely
  filterSelect.value =
    currentFilterVal === 'all' || state.categories.some((c) => c.id === currentFilterVal)
      ? currentFilterVal
      : 'all';

  if (state.categories.some((c) => c.id === currentModalVal)) {
    modalSelect.value = currentModalVal;
  }
}

function getFilteredAndSortedTasks() {
  const { search, status, priority, category, sort } = state.filters;
  const query = search.trim().toLowerCase();
  const priorityWeight = { high: 3, medium: 2, low: 1 };

  return state.tasks
    .filter((task) => {
      if (status !== 'all' && task.status !== status) return false;
      if (priority !== 'all' && task.priority !== priority) return false;
      if (category !== 'all' && task.categoryId !== category) return false;
      if (query) {
        const hay = `${task.title} ${task.description}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (sort === 'priority') {
        return priorityWeight[b.priority] - priorityWeight[a.priority];
      }
      if (sort === 'newest') {
        return (b.createdAt || '').localeCompare(a.createdAt || '');
      }
      // Default: deadline ascending (completed tasks sink softly)
      if (a.status === 'completed' && b.status !== 'completed') return 1;
      if (a.status !== 'completed' && b.status === 'completed') return -1;
      return (a.deadline || '9999').localeCompare(b.deadline || '9999');
    });
}

function renderMyTasks() {
  populateCategorySelects();
  const tasks = getFilteredAndSortedTasks();
  const container = document.getElementById('tasksListContainer');
  container.innerHTML = '';

  if (tasks.length === 0) {
    const hasFilters =
      state.filters.search ||
      state.filters.status !== 'all' ||
      state.filters.priority !== 'all' ||
      state.filters.category !== 'all';

    container.innerHTML = `
      <div class="empty-state">
        <p class="empty-state-title">${hasFilters ? 'No matching tasks found' : 'Your task list is empty'}</p>
        <p class="empty-state-desc">
          ${hasFilters ? 'Try clearing your search or filter selections.' : 'Create your first task with a deadline and category to get started.'}
        </p>
        <button type="button" class="btn btn-primary" id="tasksEmptyCtaBtn">
          ${hasFilters ? 'Clear Filters' : 'Create First Task'}
        </button>
      </div>
    `;
    document.getElementById('tasksEmptyCtaBtn').addEventListener('click', () => {
      if (hasFilters) {
        resetTaskFilters();
      } else {
        openTaskModal();
      }
    });
    return;
  }

  const today = getTodayDateString();
  const statusLabels = { todo: 'To Do', 'in-progress': 'In Progress', completed: 'Completed' };

  tasks.forEach((task) => {
    const cat = getCategoryById(task.categoryId);
    const isCompleted = task.status === 'completed';
    const isOverdue = !isCompleted && task.deadline && task.deadline < today;

    const card = document.createElement('article');
    card.className = `task-card ${isCompleted ? 'is-completed' : ''}`;

    card.innerHTML = `
      <div class="task-card-main">
        <button
          type="button"
          class="task-checkbox ${isCompleted ? 'checked' : ''}"
          aria-label="${isCompleted ? 'Mark incomplete' : 'Mark completed'}"
        >
          ${isCompleted
        ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M5 13l4 4L19 7"/></svg>'
        : ''
      }
        </button>

        <div class="task-body">
          <h3 class="task-title">${escapeHTML(task.title)}</h3>
          ${task.description ? `<p class="task-desc">${escapeHTML(task.description)}</p>` : ''}
          <div class="task-meta-line">
            <span class="meta-priority ${task.priority}">
              ${task.priority.charAt(0).toUpperCase() + task.priority.slice(1)} priority
            </span>
            <span class="meta-sep" aria-hidden="true">·</span>
            <span class="meta-cat">
              <span class="cat-swatch" style="background-color: ${escapeHTML(cat.color)};"></span>
              ${escapeHTML(cat.name)}
            </span>
            <span class="meta-sep" aria-hidden="true">·</span>
            <span class="${isOverdue ? 'meta-overdue' : ''} tabular-nums">
              ${isOverdue ? 'Overdue · ' : 'Due '}${formatReadableDate(task.deadline)}
            </span>
            <span class="meta-sep" aria-hidden="true">·</span>
            <span>${statusLabels[task.status]}</span>
          </div>
        </div>
      </div>

      <div class="task-card-actions">
        <button type="button" class="task-action-btn edit" aria-label="Edit task" title="Edit">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
          </svg>
        </button>
        <button type="button" class="task-action-btn delete" aria-label="Delete task" title="Delete">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">
            <path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
          </svg>
        </button>
      </div>
    `;

    card.querySelector('.task-checkbox').addEventListener('click', () => toggleTaskCompletion(task.id));
    card.querySelector('.edit').addEventListener('click', () => openTaskModal(task));
    card.querySelector('.delete').addEventListener('click', () => openDeleteModal(task));

    container.appendChild(card);
  });
}

function resetTaskFilters() {
  state.filters = { search: '', status: 'all', priority: 'all', category: 'all', sort: 'deadline' };
  document.getElementById('taskSearchInput').value = '';
  document.getElementById('filterStatusSelect').value = 'all';
  document.getElementById('filterPrioritySelect').value = 'all';
  document.getElementById('filterCategorySelect').value = 'all';
  document.getElementById('sortTasksSelect').value = 'deadline';
  renderMyTasks();
}

/* ---------- 11. Render View 3: Smart Kanban Board ---------- */

let draggedTaskId = null;

function renderKanbanBoard() {
  const columns = {
    todo: document.getElementById('kanbanListTodo'),
    'in-progress': document.getElementById('kanbanListProgress'),
    completed: document.getElementById('kanbanListCompleted')
  };

  Object.values(columns).forEach((el) => {
    el.innerHTML = '';
  });

  const counts = { todo: 0, 'in-progress': 0, completed: 0 };
  const today = getTodayDateString();

  state.tasks.forEach((task) => {
    const colEl = columns[task.status] || columns.todo;
    counts[task.status] = (counts[task.status] || 0) + 1;
    const cat = getCategoryById(task.categoryId);
    const isOverdue = task.status !== 'completed' && task.deadline && task.deadline < today;

    const card = document.createElement('article');
    card.className = 'kanban-card';
    card.draggable = true;
    card.dataset.taskId = task.id;

    // Quick-move buttons for accessibility and touch devices
    let moveButtonsHTML = '';
    if (task.status === 'todo') {
      moveButtonsHTML = `<button type="button" class="kanban-move-btn" data-move="in-progress">Start →</button>`;
    } else if (task.status === 'in-progress') {
      moveButtonsHTML = `
        <button type="button" class="kanban-move-btn" data-move="todo">← To Do</button>
        <button type="button" class="kanban-move-btn" data-move="completed">Done →</button>
      `;
    } else {
      moveButtonsHTML = `<button type="button" class="kanban-move-btn" data-move="in-progress">← Reopen</button>`;
    }

    card.innerHTML = `
      <div class="kanban-card-title">${escapeHTML(task.title)}</div>
      ${task.description ? `<p class="kanban-card-desc">${escapeHTML(task.description)}</p>` : ''}
      <div class="task-meta-line" style="margin-top: 0; margin-bottom: 10px;">
        <span class="meta-priority ${task.priority}">${task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}</span>
        <span class="meta-sep">·</span>
        <span class="meta-cat">
          <span class="cat-swatch" style="background-color: ${escapeHTML(cat.color)};"></span>
          ${escapeHTML(cat.name)}
        </span>
      </div>
      <div class="kanban-card-footer">
        <span class="${isOverdue ? 'meta-overdue' : ''} tabular-nums">${formatReadableDate(task.deadline)}</span>
        <div class="kanban-move-controls">
          ${moveButtonsHTML}
        </div>
      </div>
    `;

    // Drag Events
    card.addEventListener('dragstart', (e) => {
      draggedTaskId = task.id;
      card.classList.add('dragging');
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', task.id);
    });

    card.addEventListener('dragend', () => {
      draggedTaskId = null;
      card.classList.remove('dragging');
      document.querySelectorAll('.kanban-column').forEach((c) => c.classList.remove('drag-over'));
    });

    // Quick-move button handlers
    card.querySelectorAll('.kanban-move-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        updateTaskStatus(task.id, btn.dataset.move);
      });
    });

    // Click card body to edit
    card.addEventListener('click', () => openTaskModal(task));

    colEl.appendChild(card);
  });

  document.getElementById('kanbanCountTodo').textContent = counts.todo;
  document.getElementById('kanbanCountProgress').textContent = counts['in-progress'];
  document.getElementById('kanbanCountCompleted').textContent = counts.completed;
}

function setupKanbanDragDrop() {
  document.querySelectorAll('.kanban-column').forEach((col) => {
    col.addEventListener('dragover', (e) => {
      e.preventDefault();
      col.classList.add('drag-over');
    });

    col.addEventListener('dragleave', () => {
      col.classList.remove('drag-over');
    });

    col.addEventListener('drop', (e) => {
      e.preventDefault();
      col.classList.remove('drag-over');
      const taskId = draggedTaskId || e.dataTransfer.getData('text/plain');
      const targetStatus = col.dataset.columnStatus;
      if (taskId && targetStatus) {
        updateTaskStatus(taskId, targetStatus);
      }
    });
  });

  // Column "+" buttons pre-select status
  document.querySelectorAll('.kanban-col-add').forEach((btn) => {
    btn.addEventListener('click', () => {
      openTaskModal(null, { status: btn.dataset.addStatus });
    });
  });
}

/* ---------- 12. Render View 4: Monthly Calendar ---------- */

function renderCalendarView() {
  const { year, month, selectedDate } = state.calendar;
  const firstOfMonth = new Date(year, month, 1);
  const startDayOfWeek = firstOfMonth.getDay(); // 0 (Sun) - 6 (Sat)
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prevMonthDays = new Date(year, month, 0).getDate();

  const monthLabel = firstOfMonth.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric'
  });
  document.getElementById('calendarMonthLabel').textContent = monthLabel;

  const grid = document.getElementById('calendarGrid');
  grid.innerHTML = '';

  const today = getTodayDateString();
  const totalCells = 42; // 6 weeks x 7 days

  for (let i = 0; i < totalCells; i += 1) {
    let cellYear = year;
    let cellMonth = month;
    let dayNum = i - startDayOfWeek + 1;
    let isOtherMonth = false;

    if (dayNum <= 0) {
      isOtherMonth = true;
      dayNum = prevMonthDays + dayNum;
      cellMonth -= 1;
      if (cellMonth < 0) {
        cellMonth = 11;
        cellYear -= 1;
      }
    } else if (dayNum > daysInMonth) {
      isOtherMonth = true;
      dayNum = dayNum - daysInMonth;
      cellMonth += 1;
      if (cellMonth > 11) {
        cellMonth = 0;
        cellYear += 1;
      }
    }

    const cellDateStr = `${cellYear}-${String(cellMonth + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
    const dayTasks = state.tasks.filter((t) => t.deadline === cellDateStr);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'calendar-day';
    if (isOtherMonth) btn.classList.add('other-month');
    if (cellDateStr === today) btn.classList.add('is-today');
    if (cellDateStr === selectedDate) btn.classList.add('selected');

    const visibleItems = dayTasks
      .slice(0, 2)
      .map(
        (t) =>
          `<span class="cal-mini-item ${t.status === 'completed' ? 'done' : ''}">${escapeHTML(t.title)}</span>`
      )
      .join('');
    const overflowCount =
      dayTasks.length > 2 ? `<span class="cal-more-label">+${dayTasks.length - 2} more</span>` : '';

    btn.innerHTML = `
      <span class="calendar-day-num">${dayNum}</span>
      <div class="calendar-day-indicators">
        ${visibleItems}
        ${overflowCount}
      </div>
    `;

    btn.addEventListener('click', () => {
      state.calendar.selectedDate = cellDateStr;
      if (isOtherMonth) {
        state.calendar.year = cellYear;
        state.calendar.month = cellMonth;
      }
      renderCalendarView();
    });

    grid.appendChild(btn);
  }

  renderSelectedDateTasks();
}

function renderSelectedDateTasks() {
  const dateStr = state.calendar.selectedDate;
  const [y, m, d] = dateStr.split('-').map(Number);
  const dateObj = new Date(y, m - 1, d);
  const formatted = dateObj.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'long',
    day: 'numeric'
  });

  document.getElementById('selectedDateTitle').textContent = formatted;
  const tasks = state.tasks.filter((t) => t.deadline === dateStr);
  document.getElementById('selectedDateCount').textContent = `${tasks.length} task${tasks.length === 1 ? '' : 's'} due`;

  const listEl = document.getElementById('selectedDateTasks');
  listEl.innerHTML = '';

  if (tasks.length === 0) {
    listEl.innerHTML = `
      <div class="empty-state" style="padding: 28px 16px;">
        <p class="empty-state-title">No deadlines</p>
        <p class="empty-state-desc">This day is open. Schedule a task if needed.</p>
      </div>
    `;
    return;
  }

  tasks.forEach((task) => {
    const isCompleted = task.status === 'completed';
    const cat = getCategoryById(task.categoryId);
    const row = document.createElement('div');
    row.className = 'compact-task-row';

    row.innerHTML = `
      <div class="compact-task-left">
        <button type="button" class="task-checkbox ${isCompleted ? 'checked' : ''}" aria-label="Toggle completion">
          ${isCompleted
        ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M5 13l4 4L19 7"/></svg>'
        : ''
      }
        </button>
        <span class="compact-task-title ${isCompleted ? 'completed' : ''}">${escapeHTML(task.title)}</span>
      </div>
      <span class="compact-task-meta">${escapeHTML(cat.name)}</span>
    `;

    row.querySelector('.task-checkbox').addEventListener('click', () => toggleTaskCompletion(task.id));
    row.querySelector('.compact-task-title').addEventListener('click', () => openTaskModal(task));
    listEl.appendChild(row);
  });
}

/* ---------- 13. Render & Control View 5: Focus Space (Pomodoro) ---------- */

const TIMER_RADIUS = 98;
const TIMER_CIRCUMFERENCE = 2 * Math.PI * TIMER_RADIUS;

function updateTimerUI() {
  const { remainingSeconds, durationSeconds, mode, isRunning } = state.timer;
  const mins = String(Math.floor(remainingSeconds / 60)).padStart(2, '0');
  const secs = String(remainingSeconds % 60).padStart(2, '0');

  document.getElementById('timerDisplay').textContent = `${mins}:${secs}`;
  document.getElementById('timerStartPauseBtn').textContent = isRunning ? 'Pause' : 'Start Session';

  const phaseText =
    mode === 'focus'
      ? isRunning
        ? 'Deep work in progress'
        : 'Ready for deep work'
      : isRunning
        ? 'Rest & recharge'
        : '5-minute break ready';
  document.getElementById('timerPhaseText').textContent = phaseText;

  // Progress Ring SVG offset
  const progressCircle = document.getElementById('timerProgressCircle');
  progressCircle.style.strokeDasharray = `${TIMER_CIRCUMFERENCE}`;
  const fraction = durationSeconds > 0 ? remainingSeconds / durationSeconds : 1;
  progressCircle.style.strokeDashoffset = `${TIMER_CIRCUMFERENCE * (1 - fraction)}`;
  progressCircle.classList.toggle('break-mode', mode === 'break');

  // Counters
  document.getElementById('focusSessionsToday').textContent = state.focusLog.sessionsToday;
  document.getElementById('focusTotalMinutes').textContent = `${state.focusLog.totalMinutes}m`;
}

function renderFocusTaskOptions() {
  const select = document.getElementById('focusTaskSelect');
  const currentVal = select.value;
  select.innerHTML = '<option value="">General focus session (no linked task)</option>';

  state.tasks
    .filter((t) => t.status !== 'completed')
    .forEach((task) => {
      const opt = document.createElement('option');
      opt.value = task.id;
      opt.textContent = task.title;
      select.appendChild(opt);
    });

  if (state.tasks.some((t) => t.id === currentVal && t.status !== 'completed')) {
    select.value = currentVal;
  }
}

function setTimerMode(mode) {
  pauseTimer();
  state.timer.mode = mode;
  state.timer.durationSeconds = mode === 'focus' ? 25 * 60 : 5 * 60;
  state.timer.remainingSeconds = state.timer.durationSeconds;

  document.getElementById('modeFocusBtn').classList.toggle('active', mode === 'focus');
  document.getElementById('modeFocusBtn').setAttribute('aria-selected', mode === 'focus');
  document.getElementById('modeBreakBtn').classList.toggle('active', mode === 'break');
  document.getElementById('modeBreakBtn').setAttribute('aria-selected', mode === 'break');

  updateTimerUI();
}

function startTimer() {
  if (state.timer.isRunning) return;
  state.timer.isRunning = true;

  state.timer.intervalId = setInterval(() => {
    if (state.timer.remainingSeconds > 0) {
      state.timer.remainingSeconds -= 1;
      updateTimerUI();
    } else {
      completeCurrentInterval();
    }
  }, 1000);

  updateTimerUI();
}

function pauseTimer() {
  state.timer.isRunning = false;
  if (state.timer.intervalId) {
    clearInterval(state.timer.intervalId);
    state.timer.intervalId = null;
  }
  updateTimerUI();
}

function resetTimer() {
  pauseTimer();
  state.timer.remainingSeconds = state.timer.durationSeconds;
  updateTimerUI();
}

function completeCurrentInterval() {
  pauseTimer();
  playCompletionChime();

  if (state.timer.mode === 'focus') {
    const today = getTodayDateString();
    if (state.focusLog.date !== today) {
      state.focusLog.date = today;
      state.focusLog.sessionsToday = 0;
    }
    state.focusLog.sessionsToday += 1;
    state.focusLog.totalMinutes += 25;
    saveFocusLog();

    showToast('Focus session completed! Switching to 5-minute break.');
    setTimerMode('break');
  } else {
    showToast('Break finished! Ready for your next focus session.');
    setTimerMode('focus');
  }
}

/* ---------- 14. Render View 6: Productivity Insights ---------- */

function renderInsightsView() {
  const today = getTodayDateString();
  const totalTasks = state.tasks.length;
  const completedTasks = state.tasks.filter((t) => t.status === 'completed').length;

  // Daily rate: tasks due today or completed today
  const todayRelated = state.tasks.filter(
    (t) => t.deadline === today || t.completedAt === today
  );
  const todayDone = todayRelated.filter((t) => t.status === 'completed').length;
  const dailyPct = todayRelated.length > 0 ? Math.round((todayDone / todayRelated.length) * 100) : 0;

  // Weekly total
  const weekDays = getLast7DaysCompletionData();
  const weeklyCompleted = weekDays.reduce((sum, d) => sum + d.count, 0);

  // Streak
  const streak = calculateProductivityStreak();

  // High priority rate
  const highPriorityTasks = state.tasks.filter((t) => t.priority === 'high');
  const highPriorityDone = highPriorityTasks.filter((t) => t.status === 'completed').length;
  const highRate =
    highPriorityTasks.length > 0
      ? Math.round((highPriorityDone / highPriorityTasks.length) * 100)
      : 0;

  document.getElementById('insDailyRate').textContent = `${dailyPct}%`;
  document.getElementById('insDailyFraction').textContent = `${todayDone} of ${todayRelated.length} tasks today`;
  document.getElementById('insWeeklyCount').textContent = weeklyCompleted;
  document.getElementById('insStreak').textContent = `${streak} ${streak === 1 ? 'day' : 'days'}`;
  document.getElementById('insHighPriorityRate').textContent = `${highRate}%`;

  // Animated Completion Ring
  const overallPct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const ring = document.getElementById('insightCompletionRing');
  const ringCircumference = 2 * Math.PI * 50;
  ring.style.strokeDasharray = `${ringCircumference}`;
  ring.style.strokeDashoffset = `${ringCircumference * (1 - overallPct / 100)}`;
  document.getElementById('insightRingPct').textContent = `${overallPct}%`;
  document.getElementById('insightProgressSummary').textContent =
    totalTasks > 0
      ? `You have completed ${completedTasks} of ${totalTasks} total workspace tasks.`
      : 'Add tasks to begin tracking overall workspace completion.';

  // Weekly Chart inside Insights
  renderWeeklyBarsInto(document.getElementById('insightsWeeklyChart'));

  // Category Breakdown Animated Bars
  const catContainer = document.getElementById('insightsCategoryBars');
  catContainer.innerHTML = '';

  state.categories.forEach((cat) => {
    const catTasks = state.tasks.filter((t) => t.categoryId === cat.id);
    const catDone = catTasks.filter((t) => t.status === 'completed').length;
    const pct = catTasks.length > 0 ? Math.round((catDone / catTasks.length) * 100) : 0;

    const item = document.createElement('div');
    item.className = 'cat-bar-item';
    item.innerHTML = `
      <div class="cat-bar-head">
        <span>${escapeHTML(cat.name)}</span>
        <span class="tabular-nums">${catDone}/${catTasks.length} (${pct}%)</span>
      </div>
      <div class="cat-bar-track">
        <div class="cat-bar-fill" style="width: ${pct}%; background-color: ${escapeHTML(cat.color)};"></div>
      </div>
    `;
    catContainer.appendChild(item);
  });
}

/* ---------- 15. Modals: Task Create/Edit, Delete Confirm, Personalization ---------- */

function openTaskModal(taskToEdit = null, defaults = {}) {
  populateCategorySelects();
  const overlay = document.getElementById('taskModalOverlay');
  const titleEl = document.getElementById('taskModalTitle');
  const editIdEl = document.getElementById('taskEditId');
  const titleInput = document.getElementById('taskTitleInput');
  const descInput = document.getElementById('taskDescInput');
  const deadlineInput = document.getElementById('taskDeadlineInput');
  const priorityInput = document.getElementById('taskPriorityInput');
  const categoryInput = document.getElementById('taskCategoryInput');
  const statusInput = document.getElementById('taskStatusInput');

  // Clear previous validation errors
  document.getElementById('taskTitleError').textContent = '';
  document.getElementById('taskDeadlineError').textContent = '';

  if (taskToEdit) {
    titleEl.textContent = 'Edit Task';
    editIdEl.value = taskToEdit.id;
    titleInput.value = taskToEdit.title;
    descInput.value = taskToEdit.description || '';
    deadlineInput.value = taskToEdit.deadline || getTodayDateString();
    priorityInput.value = taskToEdit.priority || 'medium';
    categoryInput.value = taskToEdit.categoryId || state.categories[0]?.id || '';
    statusInput.value = taskToEdit.status || 'todo';
  } else {
    titleEl.textContent = 'New Task';
    editIdEl.value = '';
    titleInput.value = '';
    descInput.value = '';
    deadlineInput.value = defaults.deadline || getTodayDateString();
    priorityInput.value = 'medium';
    categoryInput.value = state.categories[0]?.id || '';
    statusInput.value = defaults.status || 'todo';
  }

  overlay.classList.remove('hidden');
  titleInput.focus();
}

function closeTaskModal() {
  document.getElementById('taskModalOverlay').classList.add('hidden');
}

function handleTaskFormSubmit(e) {
  e.preventDefault();

  const editId = document.getElementById('taskEditId').value;
  const title = document.getElementById('taskTitleInput').value.trim();
  const description = document.getElementById('taskDescInput').value.trim();
  const deadline = document.getElementById('taskDeadlineInput').value;
  const priority = document.getElementById('taskPriorityInput').value;
  const categoryId = document.getElementById('taskCategoryInput').value;
  const status = document.getElementById('taskStatusInput').value;

  const titleErr = document.getElementById('taskTitleError');
  const deadlineErr = document.getElementById('taskDeadlineError');
  titleErr.textContent = '';
  deadlineErr.textContent = '';

  // Input Validation
  let isValid = true;
  if (title.length < 2) {
    titleErr.textContent = 'Please enter a task title (at least 2 characters).';
    isValid = false;
  }
  if (!deadline) {
    deadlineErr.textContent = 'Please choose a deadline date.';
    isValid = false;
  }
  if (!isValid) return;

  const today = getTodayDateString();

  if (editId) {
    const existing = state.tasks.find((t) => t.id === editId);
    if (existing) {
      existing.title = title;
      existing.description = description;
      existing.deadline = deadline;
      existing.priority = priority;
      existing.categoryId = categoryId;
      existing.status = status;
      existing.completedAt = status === 'completed' ? existing.completedAt || today : null;
      showToast('Task updated');
    }
  } else {
    state.tasks.unshift({
      id: generateId('task'),
      title,
      description,
      deadline,
      priority,
      categoryId,
      status,
      createdAt: new Date().toISOString(),
      completedAt: status === 'completed' ? today : null
    });
    showToast('Task created');
  }

  saveTasks();
  closeTaskModal();
  renderAllViews();
}

/* Delete Confirmation Modal */
function openDeleteModal(task) {
  state.pendingDeleteId = task.id;
  document.getElementById('deleteConfirmText').textContent =
    `Are you sure you want to permanently delete “${task.title}”? This action cannot be undone.`;
  document.getElementById('deleteModalOverlay').classList.remove('hidden');
}

function closeDeleteModal() {
  state.pendingDeleteId = null;
  document.getElementById('deleteModalOverlay').classList.add('hidden');
}

function confirmDeleteTask() {
  if (!state.pendingDeleteId) return;
  state.tasks = state.tasks.filter((t) => t.id !== state.pendingDeleteId);
  saveTasks();
  closeDeleteModal();
  renderAllViews();
  showToast('Task deleted');
}

/* Personalization & Categories Modal */
function openPreferencesModal() {
  document.getElementById('prefNameInput').value = state.preferences.userName;
  document.getElementById('prefThemeSelect').value = state.preferences.theme;
  document.getElementById('prefQuoteInput').value = state.preferences.customQuote || '';
  document.getElementById('categoryError').textContent = '';

  renderCategorySwatches();
  renderPrefsCategoryList();
  document.getElementById('prefsModalOverlay').classList.remove('hidden');
}

function closePreferencesModal() {
  document.getElementById('prefsModalOverlay').classList.add('hidden');
}

function renderCategorySwatches() {
  const container = document.getElementById('categoryColorSwatches');
  container.innerHTML = '';

  CATEGORY_COLORS.forEach((color) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `swatch-btn ${state.selectedSwatchColor === color ? 'selected' : ''}`;
    btn.style.backgroundColor = color;
    btn.setAttribute('aria-label', `Select color ${color}`);
    btn.addEventListener('click', () => {
      state.selectedSwatchColor = color;
      renderCategorySwatches();
    });
    container.appendChild(btn);
  });
}

function renderPrefsCategoryList() {
  const list = document.getElementById('prefsCategoryList');
  list.innerHTML = '';

  state.categories.forEach((cat) => {
    const row = document.createElement('div');
    row.className = 'cat-manager-row';
    const isLastCategory = state.categories.length <= 1;

    row.innerHTML = `
      <span class="sidebar-cat-left">
        <span class="cat-swatch" style="background-color: ${escapeHTML(cat.color)};"></span>
        <span>${escapeHTML(cat.name)}</span>
      </span>
      <button
        type="button"
        class="btn btn-ghost"
        style="min-height: 30px; padding: 4px 10px; font-size: 0.8rem;"
        ${isLastCategory ? 'disabled title="Keep at least one category"' : ''}
      >
        Remove
      </button>
    `;

    const removeBtn = row.querySelector('button');
    removeBtn.addEventListener('click', () => {
      if (state.categories.length <= 1) return;
      state.categories = state.categories.filter((c) => c.id !== cat.id);
      const fallbackId = state.categories[0].id;
      state.tasks.forEach((t) => {
        if (t.categoryId === cat.id) t.categoryId = fallbackId;
      });
      saveCategories();
      saveTasks();
      renderPrefsCategoryList();
      renderAllViews();
      showToast(`Removed category "${cat.name}"`);
    });

    list.appendChild(row);
  });
}

function handleAddCategory() {
  const input = document.getElementById('newCategoryNameInput');
  const errorEl = document.getElementById('categoryError');
  const name = input.value.trim();
  errorEl.textContent = '';

  if (name.length < 2) {
    errorEl.textContent = 'Category name must be at least 2 characters.';
    return;
  }

  const exists = state.categories.some((c) => c.name.toLowerCase() === name.toLowerCase());
  if (exists) {
    errorEl.textContent = 'That category already exists.';
    return;
  }

  state.categories.push({
    id: generateId('cat'),
    name,
    color: state.selectedSwatchColor
  });
  input.value = '';
  saveCategories();
  renderPrefsCategoryList();
  renderAllViews();
  showToast(`Added category "${name}"`);
}

function handlePreferencesSubmit(e) {
  e.preventDefault();
  const name = document.getElementById('prefNameInput').value.trim() || 'Alex';
  const theme = document.getElementById('prefThemeSelect').value;
  const customQuote = document.getElementById('prefQuoteInput').value.trim();

  state.preferences.userName = name;
  state.preferences.customQuote = customQuote;
  applyTheme(theme);
  savePreferences();
  closePreferencesModal();
  renderAllViews();
  showToast('Preferences saved');
}

/* ---------- 16. Master Render & Event Wiring ---------- */

function renderAllViews() {
  renderSidebar();
  renderHomeDashboard();
  renderMyTasks();
  renderKanbanBoard();
  renderCalendarView();
  renderFocusTaskOptions();
  updateTimerUI();
  renderInsightsView();
}

function bindEvents() {
  // Navigation Buttons
  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.view));
  });

  document.querySelector('.brand-wordmark').addEventListener('click', (e) => {
    e.preventDefault();
    switchView('home');
  });

  // Mobile Sidebar Controls
  document.getElementById('openSidebarBtn').addEventListener('click', openMobileSidebar);
  document.getElementById('closeSidebarBtn').addEventListener('click', closeMobileSidebar);
  document.getElementById('sidebarBackdrop').addEventListener('click', closeMobileSidebar);

  // Top Bar Controls
  document.getElementById('themeToggleBtn').addEventListener('click', () => {
    const nextTheme = state.preferences.theme === 'dark' ? 'light' : 'dark';
    applyTheme(nextTheme);
    savePreferences();
  });
  document.getElementById('globalNewTaskBtn').addEventListener('click', () => openTaskModal());

  // Home Dashboard Quick Actions
  document.getElementById('homeStartFocusBtn').addEventListener('click', () => switchView('focus'));
  document.getElementById('viewAllTasksLink').addEventListener('click', () => switchView('tasks'));
  document.getElementById('nextMotivationBtn').addEventListener('click', () => {
    state.preferences.customQuote = '';
    state.preferences.quoteIndex = (state.preferences.quoteIndex + 1) % MOTIVATIONAL_QUOTES.length;
    savePreferences();
    renderHomeDashboard();
  });

  // My Tasks Search & Filters
  document.getElementById('taskSearchInput').addEventListener('input', (e) => {
    state.filters.search = e.target.value;
    renderMyTasks();
  });
  document.getElementById('filterStatusSelect').addEventListener('change', (e) => {
    state.filters.status = e.target.value;
    renderMyTasks();
  });
  document.getElementById('filterPrioritySelect').addEventListener('change', (e) => {
    state.filters.priority = e.target.value;
    renderMyTasks();
  });
  document.getElementById('filterCategorySelect').addEventListener('change', (e) => {
    state.filters.category = e.target.value;
    renderMyTasks();
  });
  document.getElementById('sortTasksSelect').addEventListener('change', (e) => {
    state.filters.sort = e.target.value;
    renderMyTasks();
  });
  document.getElementById('resetFiltersBtn').addEventListener('click', resetTaskFilters);
  document.getElementById('manageCategoriesBtn').addEventListener('click', openPreferencesModal);

  // Kanban Drag-and-Drop
  setupKanbanDragDrop();

  // Calendar Navigation
  document.getElementById('calPrevMonthBtn').addEventListener('click', () => {
    state.calendar.month -= 1;
    if (state.calendar.month < 0) {
      state.calendar.month = 11;
      state.calendar.year -= 1;
    }
    renderCalendarView();
  });
  document.getElementById('calNextMonthBtn').addEventListener('click', () => {
    state.calendar.month += 1;
    if (state.calendar.month > 11) {
      state.calendar.month = 0;
      state.calendar.year += 1;
    }
    renderCalendarView();
  });
  document.getElementById('calTodayBtn').addEventListener('click', () => {
    const now = new Date();
    state.calendar.year = now.getFullYear();
    state.calendar.month = now.getMonth();
    state.calendar.selectedDate = getTodayDateString();
    renderCalendarView();
  });
  document.getElementById('addTaskForDateBtn').addEventListener('click', () => {
    openTaskModal(null, { deadline: state.calendar.selectedDate });
  });

  // Focus Space (Pomodoro) Controls
  document.getElementById('modeFocusBtn').addEventListener('click', () => setTimerMode('focus'));
  document.getElementById('modeBreakBtn').addEventListener('click', () => setTimerMode('break'));
  document.getElementById('timerStartPauseBtn').addEventListener('click', () => {
    if (state.timer.isRunning) pauseTimer();
    else startTimer();
  });
  document.getElementById('timerResetBtn').addEventListener('click', resetTimer);
  document.getElementById('timerCompleteNowBtn').addEventListener('click', completeCurrentInterval);

  // Task Modal Events
  document.getElementById('taskForm').addEventListener('submit', handleTaskFormSubmit);
  document.getElementById('closeTaskModalBtn').addEventListener('click', closeTaskModal);
  document.getElementById('cancelTaskModalBtn').addEventListener('click', closeTaskModal);
  document.getElementById('taskModalOverlay').addEventListener('click', (e) => {
    if (e.target.id === 'taskModalOverlay') closeTaskModal();
  });

  // Delete Modal Events
  document.getElementById('confirmDeleteBtn').addEventListener('click', confirmDeleteTask);
  document.getElementById('closeDeleteModalBtn').addEventListener('click', closeDeleteModal);
  document.getElementById('cancelDeleteBtn').addEventListener('click', closeDeleteModal);
  document.getElementById('deleteModalOverlay').addEventListener('click', (e) => {
    if (e.target.id === 'deleteModalOverlay') closeDeleteModal();
  });

  // Preferences Modal Events
  document.getElementById('openPreferencesBtn').addEventListener('click', openPreferencesModal);
  document.getElementById('prefsForm').addEventListener('submit', handlePreferencesSubmit);
  document.getElementById('addCategoryBtn').addEventListener('click', handleAddCategory);
  document.getElementById('closePrefsModalBtn').addEventListener('click', closePreferencesModal);
  document.getElementById('cancelPrefsBtn').addEventListener('click', closePreferencesModal);
  document.getElementById('prefsModalOverlay').addEventListener('click', (e) => {
    if (e.target.id === 'prefsModalOverlay') closePreferencesModal();
  });

  // Escape Key closes any open modal
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeTaskModal();
      closeDeleteModal();
      closePreferencesModal();
      closeMobileSidebar();
    }
  });
}

/* ---------- 17. App Bootstrap ---------- */
document.addEventListener("DOMContentLoaded", async () => {
  const appShell = document.querySelector(".app-shell");

  if (appShell) appShell.style.display = "none";

  authScreen.style.display = "flex";

  await checkAuthSession();
});
