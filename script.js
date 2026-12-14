const taskForm = document.getElementById('taskForm');
const taskList = document.getElementById('taskList');
const filterSelect = document.getElementById('filterSelect');
const tasksKey = 'studentTaskManagerTasks';

let tasks = JSON.parse(localStorage.getItem(tasksKey) || '[]');

function saveTasks() {
  localStorage.setItem(tasksKey, JSON.stringify(tasks));
}

function formatDate(dateString) {
  if (!dateString) return 'ไม่ระบุวันส่ง';
  return new Date(dateString + 'T00:00:00').toLocaleDateString('th-TH', {
    day: 'numeric', month: 'short', year: 'numeric'
  });
}

function updateSummary() {
  document.getElementById('totalCount').textContent = tasks.length;
  document.getElementById('pendingCount').textContent = tasks.filter(task => !task.done).length;
  document.getElementById('doneCount').textContent = tasks.filter(task => task.done).length;
}

function renderTasks() {
  const filter = filterSelect.value;
  const visibleTasks = tasks.filter(task => {
    if (filter === 'pending') return !task.done;
    if (filter === 'done') return task.done;
    return true;
  });

  taskList.innerHTML = '';
  if (visibleTasks.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'empty-state';
    empty.textContent = tasks.length === 0
      ? 'ยังไม่มีรายการงาน ลองเพิ่มงานแรกของคุณได้เลย'
      : 'ไม่พบรายการงานในหมวดนี้';
    taskList.appendChild(empty);
  }

  visibleTasks.forEach(task => {
    const item = document.createElement('article');
    item.className = `task-item${task.done ? ' completed' : ''}`;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'task-check';
    checkbox.checked = task.done;
    checkbox.setAttribute('aria-label', 'เปลี่ยนสถานะงาน');
    checkbox.addEventListener('change', () => {
      task.done = checkbox.checked;
      saveTasks();
      renderTasks();
    });

    const info = document.createElement('div');
    info.className = 'task-info';
    const name = document.createElement('div');
    name.className = 'task-name';
    name.textContent = task.title;
    const meta = document.createElement('div');
    meta.className = 'task-meta';
    meta.textContent = `${task.subject || 'ไม่ระบุวิชา'} · กำหนดส่ง ${formatDate(task.date)}`;
    info.append(name, meta);

    const remove = document.createElement('button');
    remove.className = 'delete-btn';
    remove.type = 'button';
    remove.textContent = 'ลบ';
    remove.addEventListener('click', () => {
      tasks = tasks.filter(item => item.id !== task.id);
      saveTasks();
      renderTasks();
    });

    item.append(checkbox, info, remove);
    taskList.appendChild(item);
  });
  updateSummary();
}

taskForm.addEventListener('submit', event => {
  event.preventDefault();
  const title = document.getElementById('taskTitle').value.trim();
  const subject = document.getElementById('taskSubject').value.trim();
  const date = document.getElementById('taskDate').value;
  if (!title) return;

  tasks.unshift({
    id: Date.now(),
    title,
    subject,
    date,
    done: false
  });
  saveTasks();
  taskForm.reset();
  renderTasks();
});

filterSelect.addEventListener('change', renderTasks);

document.getElementById('todayLabel').textContent =
  new Date().toLocaleDateString('th-TH', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  });

renderTasks();
