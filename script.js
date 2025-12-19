
/**
 * @typedef {"low"|"medium"|"high"} Priority
 * @typedef {"todo"|"doing"|"done"} Status
 * @typedef {{ id:number, title:string, priority:Priority, status:Status, createdAt:string }} Task
 */

const form = /** @type {HTMLFormElement | null} */ (document.getElementById('task-form'));
const titleInput = /** @type {HTMLInputElement | null} */ (document.getElementById('task-title'));
const prioritySelect = /** @type {HTMLSelectElement | null} */ (document.getElementById('task-priority'));
const tasksContainer = /** @type {HTMLDivElement | null} */ (document.getElementById('tasks-container'));
const emptyState = /** @type {HTMLParagraphElement | null} */ (document.getElementById('empty-state'));
const filterButtons = /** @type {NodeListOf<HTMLButtonElement>} */ (document.querySelectorAll('.tm-filter-btn'));

/** @type {Task[]} */
let tasks = [];
/** @type {"all" | Status} */
let currentFilter = 'all';
let nextId = 1;

function renderTasks() {
  if (!tasksContainer || !emptyState) return;
  tasksContainer.innerHTML = '';

  const visibleTasks = currentFilter === 'all'
    ? tasks
    : tasks.filter((t) => t.status === currentFilter);

  if (visibleTasks.length === 0) {
    emptyState.style.display = 'block';
    return;
  } else {
    emptyState.style.display = 'none';
  }

  visibleTasks.forEach((task) => {
    const item = document.createElement('div');
    item.className = 'tm-item';

    const header = document.createElement('div');
    header.className = 'tm-item-header';

    const titleSpan = document.createElement('span');
    titleSpan.className = 'tm-item-title';
    titleSpan.textContent = task.title;

    const badge = document.createElement('span');
    badge.className = 'tm-badge-priority tm-badge-' + task.priority;
    badge.textContent =
      task.priority === 'low'
        ? 'Low'
        : task.priority === 'medium'
          ? 'Medium'
          : 'High';

    header.appendChild(titleSpan);
    header.appendChild(badge);

    const meta = document.createElement('div');
    meta.className = 'tm-item-meta';

    const statusSpan = document.createElement('span');
    statusSpan.textContent = 'Status: ' + task.status;

    const dateSpan = document.createElement('span');
    const date = new Date(task.createdAt);
    dateSpan.textContent = date.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

    meta.appendChild(statusSpan);
    meta.appendChild(dateSpan);

    const actions = document.createElement('div');
    actions.className = 'tm-actions';

    const btnTodo = document.createElement('button');
    btnTodo.textContent = 'ToDo';
    btnTodo.disabled = task.status === 'todo';
    btnTodo.addEventListener('click', () => updateStatus(task.id, 'todo'));

    const btnDoing = document.createElement('button');
    btnDoing.textContent = 'Doing';
    btnDoing.disabled = task.status === 'doing';
    btnDoing.addEventListener('click', () => updateStatus(task.id, 'doing'));

    const btnDone = document.createElement('button');
    btnDone.textContent = 'Done';
    btnDone.disabled = task.status === 'done';
    btnDone.addEventListener('click', () => updateStatus(task.id, 'done'));

    const btnDelete = document.createElement('button');
    btnDelete.textContent = '✕';
    btnDelete.className = 'danger';
    btnDelete.addEventListener('click', () => deleteTask(task.id));

    actions.appendChild(btnTodo);
    actions.appendChild(btnDoing);
    actions.appendChild(btnDone);
    actions.appendChild(btnDelete);

    item.appendChild(header);
    item.appendChild(meta);
    item.appendChild(actions);
    tasksContainer.appendChild(item);
  });
}

/**
 * @param {number} id
 * @param {Status} status
 */
function updateStatus(id, status) {
  tasks = tasks.map((t) =>
    t.id === id ? { ...t, status } : t
  );
  saveTasks();
  renderTasks();
}

/**
 * @param {number} id
 */
function deleteTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  saveTasks();
  renderTasks();
}

function saveTasks() {
  try {
    localStorage.setItem('tm_tasks', JSON.stringify(tasks));
    localStorage.setItem('tm_nextId', String(nextId));
  } catch (err) {
    console.warn('localStorage not available', err);
  }
}

function loadTasks() {
  try {
    const raw = localStorage.getItem('tm_tasks');
    const rawId = localStorage.getItem('tm_nextId');
    if (raw) {
      const parsed = JSON.parse(raw);
      tasks = parsed.map((t) => ({
        ...t,
        createdAt: t.createdAt || new Date().toISOString(),
      }));
    }
    if (rawId) {
      nextId = parseInt(rawId, 10) || 1;
    }
  } catch {
    tasks = [];
    nextId = 1;
  }
}

if (form && titleInput && prioritySelect) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = titleInput.value.trim();
    const priority = /** @type {Priority} */ (prioritySelect.value);

    if (!title) return;

    const task = {
      id: nextId++,
      title,
      priority,
      status: 'todo',
      createdAt: new Date().toISOString(),
    };

    tasks.unshift(task);
    saveTasks();
    titleInput.value = '';
    prioritySelect.value = 'medium';
    renderTasks();
  });
}

filterButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    filterButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const f = btn.dataset.filter;
    if (!f) return;
    currentFilter = f;
    renderTasks();
  });
});

function init() {
  loadTasks();
  renderTasks();
}

init();
