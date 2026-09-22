const STORAGE_KEY = "edutask.tasks.v1";
const KYIV_ZONE = "Europe/Kyiv";

let tasks = loadTasks();
let pendingDeleteId = null;
let saving = false;

const $ = (id) => document.getElementById(id);

const els = {
  taskList: $("taskList"),
  emptyState: $("emptyState"),
  emptyTitle: $("emptyTitle"),
  emptyText: $("emptyText"),
  openCreateBtn: $("openCreateBtn"),
  emptyCreateBtn: $("emptyCreateBtn"),
  modalBackdrop: $("modalBackdrop"),
  closeModalBtn: $("closeModalBtn"),
  cancelBtn: $("cancelBtn"),
  taskForm: $("taskForm"),
  editingId: $("editingId"),
  modalTitle: $("modalTitle"),
  modalSubtitle: $("modalSubtitle"),
  titleInput: $("titleInput"),
  descriptionInput: $("descriptionInput"),
  subjectInput: $("subjectInput"),
  deadlineInput: $("deadlineInput"),
  reminderInput: $("reminderInput"),
  titleError: $("titleError"),
  subjectError: $("subjectError"),
  titleCounter: $("titleCounter"),
  saveBtn: $("saveBtn"),
  clearDeadlineBtn: $("clearDeadlineBtn"),
  deadlineError: $("deadlineError"),
  subjectFilter: $("subjectFilter"),
  statusFilter: $("statusFilter"),
  resetFiltersBtn: $("resetFiltersBtn"),
  exportBtn: $("exportBtn"),
  confirmBackdrop: $("confirmBackdrop"),
  cancelDeleteBtn: $("cancelDeleteBtn"),
  confirmDeleteBtn: $("confirmDeleteBtn"),
  toast: $("toast"),
  reminderPanel: $("reminderPanel"),
  statTotal: $("statTotal"),
  statDone: $("statDone"),
  statOpen: $("statOpen"),
  statPercent: $("statPercent"),
  progressLabel: $("progressLabel"),
  progressBar: $("progressBar"),
  burgerBtn: document.getElementById("burgerBtn"),
  sidebarMenu: document.getElementById("sidebarMenu"),
  menuOverlay: document.getElementById("menuOverlay"),
  closeMenuBtn: $("closeMenuBtn")
};

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function toggleMenu() {
    els.sidebarMenu.classList.toggle("open");
    els.menuOverlay.classList.toggle("open");
}

function persist() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function uid() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

/**
 * Converts "YYYY-MM-DDTHH:mm" interpreted as a Europe/Kyiv wall-clock time
 * into a UTC timestamp. Iteration handles DST offsets without external libraries.
 */
function kyivLocalToTimestamp(localValue) {
  if (!localValue) return null;
  const [datePart, timePart] = localValue.split("T");
  if (!datePart || !timePart) return null;
  const [year, month, day] = datePart.split("-").map(Number);
  const [hour, minute] = timePart.split(":").map(Number);

  let guess = Date.UTC(year, month - 1, day, hour, minute, 0, 0);
  for (let i = 0; i < 4; i++) {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: KYIV_ZONE,
      year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", hour12: false
    }).formatToParts(new Date(guess));

    const map = Object.fromEntries(parts.map(p => [p.type, p.value]));
    const displayed = Date.UTC(
      Number(map.year), Number(map.month) - 1, Number(map.day),
      Number(map.hour), Number(map.minute)
    );
    const target = Date.UTC(year, month - 1, day, hour, minute);
    guess += target - displayed;
  }
  return guess;
}

function timestampToKyivInput(timestamp) {
  if (!timestamp) return "";
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: KYIV_ZONE,
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hour12: false
  }).formatToParts(new Date(timestamp));
  const map = Object.fromEntries(parts.map(p => [p.type, p.value]));
  return `${map.year}-${map.month}-${map.day}T${map.hour}:${map.minute}`;
}

function formatKyiv(timestamp) {
  if (!timestamp) return "Без дедлайну";
  return new Intl.DateTimeFormat("uk-UA", {
    timeZone: KYIV_ZONE,
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(timestamp));
}

function isOverdue(task) {
  return task.status !== "done" && task.deadline && Date.now() > task.deadline;
}

function taskStatusLabel(task) {
  if (task.status === "done") return "Виконано";
  if (isOverdue(task)) return "Прострочено";
  return "Нове";
}

function taskStatusClass(task) {
  if (task.status === "done") return "done";
  if (isOverdue(task)) return "overdue";
  return "new";
}

function render() {
  populateSubjectFilter();
  renderTasks();
  renderStats();
  showDueReminders();
}

function filteredTasks() {
  const subject = els.subjectFilter.value;
  const status = els.statusFilter.value;

  return [...tasks]
    .sort((a, b) => b.createdAt - a.createdAt)
    .filter(task => {
      const matchesSubject = !subject || task.subject === subject;
      let matchesStatus = true;
      if (status === "new") matchesStatus = task.status !== "done" && !isOverdue(task);
      if (status === "done") matchesStatus = task.status === "done";
      if (status === "overdue") matchesStatus = isOverdue(task);
      return matchesSubject && matchesStatus;
    });
}

function renderTasks() {
  const list = filteredTasks();
  els.taskList.innerHTML = "";

  if (list.length === 0) {
    els.emptyState.classList.remove("hidden");
    const hasAny = tasks.length > 0;
    els.emptyTitle.textContent = hasAny ? "Нічого не знайдено" : "Завдань поки немає";
    els.emptyText.textContent = hasAny
      ? "Зміни або скинь фільтри, щоб побачити інші завдання."
      : "Створи перше навчальне завдання, щоб почати роботу.";
    els.emptyCreateBtn.style.display = hasAny ? "none" : "inline-block";
    return;
  }

  els.emptyState.classList.add("hidden");

  for (const task of list) {
    const article = document.createElement("article");
    article.className = `task-card ${task.status === "done" ? "done" : ""}`;

    const reminderText = task.reminderEnabled && task.deadline
      ? "Нагадування: увімкнено"
      : "Нагадування: вимкнено";

    article.innerHTML = `
      <div class="task-main">
        <div class="task-top">
          <span class="task-title">${escapeHtml(task.title)}</span>
          <span class="badge subject">${escapeHtml(task.subject)}</span>
          <span class="badge ${taskStatusClass(task)}">${taskStatusLabel(task)}</span>
        </div>
        ${task.description ? `<div class="task-description">${escapeHtml(task.description)}</div>` : ""}
        <div class="task-meta">
          <span>Дедлайн: <strong>${task.deadline ? escapeHtml(formatKyiv(task.deadline)) : "не встановлено"}</strong></span>
          <span>${reminderText}</span>
          <span>Створено: ${new Intl.DateTimeFormat("uk-UA", {dateStyle:"medium", timeStyle:"short"}).format(new Date(task.createdAt))}</span>
        </div>
      </div>
      <div class="task-actions">
        <button class="action-btn complete" data-action="toggle" data-id="${task.id}">
          ${task.status === "done" ? "Повернути до роботи" : "✓ Виконано"}
        </button>
        <button class="action-btn" data-action="edit" data-id="${task.id}">Редагувати</button>
        <button class="action-btn delete" data-action="delete" data-id="${task.id}">Видалити</button>
      </div>
    `;
    els.taskList.appendChild(article);
  }
}

function renderStats() {
  const total = tasks.length;
  const done = tasks.filter(t => t.status === "done").length;
  const open = total - done;
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);

  els.statTotal.textContent = total;
  els.statDone.textContent = done;
  els.statOpen.textContent = open;
  els.statPercent.textContent = `${percent}%`;
  els.progressLabel.textContent = `${percent}%`;
  els.progressBar.style.width = `${percent}%`;
}

function populateSubjectFilter() {
  const current = els.subjectFilter.value;
  const subjects = [...new Set(tasks.map(t => t.subject).filter(Boolean))].sort((a,b) => a.localeCompare(b, "uk"));
  els.subjectFilter.innerHTML = `<option value="">Усі дисципліни</option>` +
    subjects.map(s => `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`).join("");
  if (subjects.includes(current)) els.subjectFilter.value = current;
}

function openModal(task = null) {
  clearValidation();

  if (task) {
    els.modalTitle.textContent = "Редагувати завдання";
    els.modalSubtitle.textContent = "Зміни потрібні поля та збережи результат.";
    els.editingId.value = task.id;
    els.titleInput.value = task.title;
    els.descriptionInput.value = task.description || "";
    els.subjectInput.value = task.subject;
    els.deadlineInput.value = timestampToKyivInput(task.deadline);
    els.reminderInput.checked = !!task.reminderEnabled;

    const isDone = task.status === "done";
    els.deadlineInput.disabled = isDone;
    els.clearDeadlineBtn.disabled = isDone;
  } else {
    els.modalTitle.textContent = "Нове завдання";
    els.modalSubtitle.textContent = "Заповни дані навчального завдання.";
    els.taskForm.reset();
    els.editingId.value = "";
    els.reminderInput.checked = true;

    els.deadlineInput.disabled = false;
    els.clearDeadlineBtn.disabled = false;
  }

  updateTitleCounter();
  els.modalBackdrop.classList.remove("hidden");
  setTimeout(() => els.titleInput.focus(), 50);
}

function closeModal() {
  if (saving) return;
  els.modalBackdrop.classList.add("hidden");
}

function clearValidation() {
  els.titleError.textContent = "";
  els.subjectError.textContent = "";
  els.deadlineError.textContent = "";

  els.titleInput.closest(".field").classList.remove("invalid");
  els.subjectInput.closest(".field").classList.remove("invalid");
  els.deadlineInput.closest(".field").classList.remove("invalid");
}

function validateForm() {
  clearValidation();
  let ok = true;
  const title = els.titleInput.value.trim();

  if (!title) {
    els.titleError.textContent = "Назва обов'язкова";
    els.titleInput.closest(".field").classList.add("invalid");
    ok = false;
  } else if (title.length > 120) {
    els.titleError.textContent = "Назва має містити не більше 120 символів";
    els.titleInput.closest(".field").classList.add("invalid");
    ok = false;
  }

  if (!els.subjectInput.value) {
    els.subjectError.textContent = "Оберіть дисципліну";
    els.subjectInput.closest(".field").classList.add("invalid");
    ok = false;
  }

  const deadlineValue = els.deadlineInput.value;
  if (deadlineValue) {
      const deadlineTimestamp = kyivLocalToTimestamp(deadlineValue);
      const editingId = els.editingId.value;
      const editingTask = tasks.find(t => t.id === editingId);

      const isDeadlineChanged = !editingTask || editingTask.deadline !== deadlineTimestamp;

      if (isDeadlineChanged && deadlineTimestamp && deadlineTimestamp < Date.now()) {
          els.deadlineError.textContent = "Дедлайн не може бути у минулому часі";
          els.deadlineInput.closest(".field").classList.add("invalid");
          ok = false;
      }
  }
  return ok;
}

function updateTitleCounter() {
  els.titleCounter.textContent = `${els.titleInput.value.length}/120`;
}

function saveTask(event) {
  event.preventDefault();
  if (saving) return;
  if (!validateForm()) return;

  saving = true;
  els.saveBtn.disabled = true;
  els.saveBtn.textContent = "Збереження…";

  const id = els.editingId.value;
  const existing = tasks.find(t => t.id === id);
  const deadline = kyivLocalToTimestamp(els.deadlineInput.value);
  const now = Date.now();

  const data = {
    id: id || uid(),
    title: els.titleInput.value.trim(),
    description: els.descriptionInput.value.trim(),
    subject: els.subjectInput.value,
    deadline,
    reminderEnabled: !!els.reminderInput.checked,
    status: existing?.status || "new",
    createdAt: existing?.createdAt || now,
    updatedAt: now,
    reminderShownFor: existing && existing.deadline === deadline
      ? existing.reminderShownFor || null
      : null
  };

  setTimeout(() => {
    if (existing) {
      tasks = tasks.map(t => t.id === id ? data : t);
      showToast("Зміни збережено");
    } else {
      tasks.push(data);
      showToast("Завдання створено");
    }

    persist();
    saving = false;
    els.saveBtn.disabled = false;
    els.saveBtn.textContent = "Зберегти";
    closeModal();
    render();
  }, 180);
}

function handleTaskAction(event) {
  const btn = event.target.closest("[data-action]");
  if (!btn) return;
  const id = btn.dataset.id;
  const action = btn.dataset.action;
  const task = tasks.find(t => t.id === id);
  if (!task) return;

  if (action === "edit") {
    openModal(task);
  }

  if (action === "toggle") {
    task.status = task.status === "done" ? "new" : "done";
    task.updatedAt = Date.now();
    persist();
    showToast(task.status === "done" ? "Завдання позначено виконаним" : "Завдання повернуто до роботи");
    render();
  }

  if (action === "delete") {
    pendingDeleteId = id;
    els.confirmBackdrop.classList.remove("hidden");
  }
}

function confirmDelete() {
  if (!pendingDeleteId) return;
  tasks = tasks.filter(t => t.id !== pendingDeleteId);
  pendingDeleteId = null;
  persist();
  els.confirmBackdrop.classList.add("hidden");
  showToast("Завдання видалено");
  render();
}

function cancelDelete() {
  pendingDeleteId = null;
  els.confirmBackdrop.classList.add("hidden");
}

function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.remove("hidden");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => els.toast.classList.add("hidden"), 2200);
}

function showDueReminders() {
  const now = Date.now();
  const within24h = tasks.filter(task => {
    if (!task.reminderEnabled || task.status === "done" || !task.deadline) return false;
    const diff = task.deadline - now;
    return diff > 0 && diff <= 24 * 60 * 60 * 1000 && task.reminderShownFor !== task.deadline;
  });

  if (within24h.length === 0) {
    els.reminderPanel.classList.add("hidden");
    return;
  }

  const task = within24h[0];
  els.reminderPanel.innerHTML = `
    <strong>Нагадування: дедлайн наближається</strong>
    «${escapeHtml(task.title)}» потрібно завершити до ${escapeHtml(formatKyiv(task.deadline))}.
  `;
  els.reminderPanel.classList.remove("hidden");

  task.reminderShownFor = task.deadline;
  persist();
}

function exportCsv() {
  const headers = ["Назва", "Дисципліна", "Статус", "Дедлайн"];
  const rows = [...tasks]
    .sort((a,b) => b.createdAt - a.createdAt)
    .map(task => [
      task.title,
      task.subject,
      taskStatusLabel(task),
      task.deadline ? formatKyiv(task.deadline) : ""
    ]);

  const csvEscape = value => {
    const s = String(value ?? "");
    if (/[",\n\r]/.test(s)) return `"${s.replaceAll('"', '""')}"`;
    return s;
  };

  const content = [headers, ...rows]
    .map(row => row.map(csvEscape).join(","))
    .join("\r\n");

  const blob = new Blob(["\uFEFF" + content], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "EduTask_tasks.csv";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showToast("CSV експортовано");
}

function switchView(viewId) {
    document.querySelectorAll(".view").forEach(v => v.classList.toggle("active", v.id === viewId));
    document.querySelectorAll(".nav-item").forEach(b => b.classList.toggle("active", b.dataset.view === viewId));

    const topbarTitle = document.querySelector(".topbar h1");
    const topbarSubtitle = document.querySelector(".topbar p");
    const topActions = document.querySelector(".top-actions");

    if (viewId === "statsView") {
        if (topbarTitle) topbarTitle.textContent = "Статистика";
        if (topbarSubtitle) topbarSubtitle.style.display = "none";
        if (topActions) topActions.style.display = "none";
    } else {
        if (topbarTitle) topbarTitle.textContent = "Мої навчальні завдання";
        if (topbarSubtitle) {
            topbarSubtitle.style.display = "";
            topbarSubtitle.textContent = "Створюй, плануй та контролюй виконання навчальних справ.";
        }
        if (topActions) topActions.style.display = "";
    }
}

document.querySelectorAll(".nav-item").forEach(btn => {
    btn.addEventListener("click", () => {
        switchView(btn.dataset.view);
        els.sidebarMenu.classList.remove("open");
        els.menuOverlay.classList.remove("open");
    });
});

els.openCreateBtn.addEventListener("click", () => openModal());
els.emptyCreateBtn.addEventListener("click", () => openModal());
els.closeModalBtn.addEventListener("click", closeModal);
els.cancelBtn.addEventListener("click", closeModal);
els.modalBackdrop.addEventListener("click", e => {
  if (e.target === els.modalBackdrop) closeModal();
});
els.taskForm.addEventListener("submit", saveTask);
els.titleInput.addEventListener("input", updateTitleCounter);
els.clearDeadlineBtn.addEventListener("click", () => { els.deadlineInput.value = ""; });
els.taskList.addEventListener("click", handleTaskAction);
els.subjectFilter.addEventListener("change", renderTasks);
els.statusFilter.addEventListener("change", renderTasks);
els.resetFiltersBtn.addEventListener("click", () => {
  els.subjectFilter.value = "";
  els.statusFilter.value = "";
  renderTasks();
});
els.exportBtn.addEventListener("click", exportCsv);
els.cancelDeleteBtn.addEventListener("click", cancelDelete);
els.confirmDeleteBtn.addEventListener("click", confirmDelete);

els.burgerBtn.addEventListener("click", toggleMenu);
els.menuOverlay.addEventListener("click", toggleMenu);
els.closeMenuBtn.addEventListener("click", toggleMenu);
els.confirmBackdrop.addEventListener("click", e => {
  if (e.target === els.confirmBackdrop) cancelDelete();
});

window.addEventListener("storage", () => {
  tasks = loadTasks();
  render();
});

render();
