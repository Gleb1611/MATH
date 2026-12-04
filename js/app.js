/* ============================================================
   ЗАПУСК И ПЕРЕХОДЫ МЕЖДУ ЭКРАНАМИ
   ============================================================ */

let cur = null;                 // вошедший пользователь
let view = { p: 'auth' };       // текущий экран
let lock = false;               // true — экран с формой, не перерисовываем при обновлении данных

const SCREENS = { auth, groups, group, tests, test, edit, review, materials, emat, stests, take, result };
const LOCKED = ['edit', 'take', 'review', 'emat'];

function go(p, x) {
  view = { p, ...x };
  lock = false; render();
  lock = LOCKED.includes(p);
  window.scrollTo(0, 0);
}
function rr() { lock = false; render(); lock = true; }   // перерисовать форму
function render() {
  if (lock) return;
  $('#app').innerHTML = header() + '<main>' + SCREENS[view.p]() + '</main>';
}

function header() {
  if (!cur) return '';
  const T = cur.role == 'teacher';
  const on = list => list.includes(view.p) ? 'on' : '';
  const nav = T
    ? `<button class="${on(['groups', 'group'])}" onclick="go('groups')">Группы</button>
<button class="${on(['tests', 'test', 'edit', 'review'])}" onclick="go('tests')">Тесты</button>
<button class="${on(['materials', 'emat'])}" onclick="go('materials')">Материалы</button>`
    : `<button class="${on(['stests', 'take', 'result'])}" onclick="go('stests')">Тесты</button>
<button class="${on(['materials'])}" onclick="go('materials')">Материалы</button>`;
  return `<header><b>∫ Мат. анализ</b><nav>${nav}</nav><span class="sp"></span>
<span class="mu">${esc(cur.name)} · ${T ? 'преподаватель' : 'студент'}</span><button onclick="logout()">Выйти</button></header>`;
}

function enter(u) { cur = u; go(u.role == 'teacher' ? 'tests' : 'stests'); }
function logout() { cur = null; clearSession(); go('auth'); }

/* --- Старт --- */
load();
const saved = loadSession();
if (saved) { cur = saved; view = { p: saved.role == 'teacher' ? 'tests' : 'stests' }; }

// если данные изменились в другой вкладке — обновляем экран
window.addEventListener('storage', e => { if (e.key == KEY) { load(); render(); } });
render();
