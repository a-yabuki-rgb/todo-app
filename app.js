const STATUSES = ['未着手', '着手中', '完了'];
const STORAGE_KEY = 'todo-app-tasks';

let tasks = [];
let currentFilter = 'all';

function loadTasks() {
  try {
    tasks = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    tasks = [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function addTask(name) {
  const trimmed = name.trim();
  if (!trimmed) return;
  tasks.unshift({ id: Date.now(), name: trimmed, status: '未着手' });
  saveTasks();
  render();
}

function cycleStatus(id) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;
  const idx = STATUSES.indexOf(task.status);
  task.status = STATUSES[(idx + 1) % STATUSES.length];
  saveTasks();
  render();
}

function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  render();
}

function filteredTasks() {
  if (currentFilter === 'all') return tasks;
  return tasks.filter(t => t.status === currentFilter);
}

function updateCount() {
  const total = tasks.length;
  const done = tasks.filter(t => t.status === '完了').length;
  document.getElementById('taskCount').textContent =
    total === 0 ? '' : `${total} 件 ／ 完了 ${done} 件`;
}

function render() {
  updateCount();
  const list = document.getElementById('taskList');
  const emptyMsg = document.getElementById('emptyMsg');
  const visible = filteredTasks();

  list.innerHTML = '';

  if (visible.length === 0) {
    emptyMsg.classList.add('visible');
    return;
  }
  emptyMsg.classList.remove('visible');

  visible.forEach(task => {
    const li = document.createElement('li');
    li.className = 'task-item' + (task.status === '完了' ? ' done' : '');
    li.dataset.id = task.id;

    const nameSpan = document.createElement('span');
    nameSpan.className = 'task-name';
    nameSpan.textContent = task.name;

    const badge = document.createElement('button');
    badge.className = `status-badge status-${task.status}`;
    badge.textContent = task.status;
    badge.title = '次のステータスへ';
    badge.addEventListener('click', () => cycleStatus(task.id));

    const delBtn = document.createElement('button');
    delBtn.className = 'delete-btn';
    delBtn.textContent = '✕';
    delBtn.title = '削除';
    delBtn.setAttribute('aria-label', 'タスクを削除');
    delBtn.addEventListener('click', () => {
      if (confirm(`「${task.name}」を削除しますか？`)) deleteTask(task.id);
    });

    li.append(nameSpan, badge, delBtn);
    list.appendChild(li);
  });
}

// --- Event listeners ---

document.getElementById('addBtn').addEventListener('click', () => {
  const input = document.getElementById('taskInput');
  addTask(input.value);
  input.value = '';
  input.focus();
});

document.getElementById('taskInput').addEventListener('keydown', e => {
  if (e.key === 'Enter') {
    const input = e.currentTarget;
    addTask(input.value);
    input.value = '';
  }
});

document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    currentFilter = btn.dataset.filter;
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    render();
  });
});

// --- Init ---
loadTasks();
render();
