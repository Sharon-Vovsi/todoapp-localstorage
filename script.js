/* LocalStorage key */
const STORAGE_KEY = 'todos_v1';

/* App state */
let todos = [];
let currentFilter = 'all';

/* DOM */
const todoInput = document.getElementById('todoInput');
const addBtn = document.getElementById('addBtn');
const todoList = document.getElementById('todoList');
const remainingCount = document.getElementById('remainingCount');
const clearCompletedBtn = document.getElementById('clearCompleted');
const filterButtons = document.querySelectorAll('.filter');

/* Helper: generate ID */
function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

/* Storage handling */
function saveTodos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function loadTodos() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/* Rendering */
function render() {
  todoList.innerHTML = '';

  const filtered = todos.filter(todo => {
    if (currentFilter === 'active') return !todo.done;
    if (currentFilter === 'completed') return todo.done;
    return true;
  });

  if (filtered.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'todo';
    empty.style.justifyContent = 'center';
    empty.style.color = '#6b7280';
    empty.textContent = 'No todos yet — add one above!';
    todoList.appendChild(empty);
  }

  filtered.forEach(todo => {
    const item = document.createElement('div');
    item.className = 'todo';
    item.dataset.id = todo.id;

    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = todo.done;
    cb.addEventListener('change', () => toggleDone(todo.id));

    const textWrapper = document.createElement('div');
    textWrapper.className = 'todo-text' + (todo.done ? ' completed' : '');

    const textSpan = document.createElement('span');
    textSpan.textContent = todo.text;
    textSpan.addEventListener('dblclick', () => beginEdit(todo.id));

    textWrapper.appendChild(textSpan);

    const actions = document.createElement('div');
    actions.className = 'todo-actions';

    const editBtn = document.createElement('button');
    editBtn.className = 'icon-btn';
    editBtn.innerHTML = '✏️';
    editBtn.title = 'Edit';
    editBtn.addEventListener('click', () => beginEdit(todo.id));

    const delBtn = document.createElement('button');
    delBtn.className = 'icon-btn';
    delBtn.innerHTML = '🗑️';
    delBtn.title = 'Delete';
    delBtn.addEventListener('click', () => deleteTodo(todo.id));

    actions.appendChild(editBtn);
    actions.appendChild(delBtn);

    item.appendChild(cb);
    item.appendChild(textWrapper);
    item.appendChild(actions);

    todoList.appendChild(item);
  });

  updateFooter();
}

function updateFooter() {
  const remaining = todos.filter(t => !t.done).length;
  remainingCount.textContent = `${remaining} ${remaining === 1 ? 'item' : 'items'} left`;

  const hasCompleted = todos.some(t => t.done);
  clearCompletedBtn.style.display = hasCompleted ? 'inline-block' : 'none';
}

/* Actions */
function addTodo(text) {
  const trimmed = text.trim();
  if (!trimmed) return;
  todos.unshift({ id: uid(), text: trimmed, done: false });
  saveTodos();
  render();
}

function deleteTodo(id) {
  todos = todos.filter(t => t.id !== id);
  saveTodos();
  render();
}

function toggleDone(id) {
  todos = todos.map(t => t.id === id ? { ...t, done: !t.done } : t);
  saveTodos();
  render();
}

function beginEdit(id) {
  const item = document.querySelector(`.todo[data-id="${id}"]`);
  const todo = todos.find(t => t.id === id);
  if (!item || !todo) return;

  const textWrapper = item.querySelector('.todo-text');
  textWrapper.innerHTML = '';

  const input = document.createElement('input');
  input.className = 'edit-input';
  input.type = 'text';
  input.value = todo.text;

  function commit() {
    const value = input.value.trim();
    if (value) {
      todos = todos.map(t => t.id === id ? { ...t, text: value } : t);
      saveTodos();
    }
    render();
  }

  function cancel() { render(); }

  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') commit();
    if (e.key === 'Escape') cancel();
  });

  input.addEventListener('blur', commit);

  textWrapper.appendChild(input);
  input.focus();
}

function clearCompleted() {
  todos = todos.filter(t => !t.done);
  saveTodos();
  render();
}

function setFilter(filter) {
  currentFilter = filter;
  filterButtons.forEach(btn => btn.classList.toggle('active', btn.dataset.filter === filter));
  render();
}

/* Events */
addBtn.addEventListener('click', () => {
  addTodo(todoInput.value);
  todoInput.value = '';
  todoInput.focus();
});

todoInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') {
    addTodo(todoInput.value);
    todoInput.value = '';
  }
});

clearCompletedBtn.addEventListener('click', clearCompleted);

filterButtons.forEach(btn =>
  btn.addEventListener('click', () => setFilter(btn.dataset.filter))
);

/* Init */
function init() {
  todos = loadTodos().map(t => ({
    id: t.id ?? uid(),
    text: t.text ?? "",
    done: !!t.done
  }));
  render();
}
init();
