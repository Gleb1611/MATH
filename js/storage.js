/* ============================================================
   ХРАНИЛИЩЕ ДАННЫХ
   Сейчас: тесты и результаты лежат в браузере (localStorage),
   а люди берутся из data/users.js.
   Когда подключим БД, меняется только этот файл:
   getGroups(), findUser(), load(), save().
   ============================================================ */

const KEY = 'matan_data';
let S = { tests: [], attempts: [], materials: [] };   // тесты, попытки студентов, методические материалы

function load() {
  try { const d = JSON.parse(localStorage.getItem(KEY)); if (d) S = { ...S, ...d }; } catch (e) {}
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); }
  catch (e) { alert('Не удалось сохранить данные'); }
}

/* --- Люди --- */
function getGroups() { return GROUPS; }

// Возвращает пользователя или null. Если pw не передан — пароль не проверяется.
function findUser(login, pw) {
  login = String(login || '').trim().toLowerCase();
  const ok = x => x.login.toLowerCase() === login && (pw === undefined || x.password === pw);
  const t = TEACHERS.find(ok);
  if (t) return { role: 'teacher', login: t.login, name: t.name };
  for (const g of GROUPS) {
    const s = g.students.find(ok);
    if (s) return { role: 'student', login: s.login, name: s.name, groupId: g.id, studentId: s.id };
  }
  return null;
}

/* --- Сессия (чтобы не входить заново после обновления страницы) --- */
function saveSession(login) { try { localStorage.setItem('matan_session', login); } catch (e) {} }
function loadSession() { try { return findUser(localStorage.getItem('matan_session')); } catch (e) { return null; } }
function clearSession() { try { localStorage.removeItem('matan_session'); } catch (e) {} }
