/* ============================================================
   КАБИНЕТ ПРЕПОДАВАТЕЛЯ
   Экраны: groups, group (список студентов), tests, edit (тест),
           test (ход выполнения), review (ответы студента)
   ============================================================ */

/* --- Группы --- */
function groups() {
  return `<h2>Группы</h2><p class="mu">Нажмите на группу, чтобы увидеть студентов. Состав групп меняется в файле <b>data/users.js</b>.</p>` +
  getGroups().map(g => `<div class="card row link" onclick="go('group',{id:'${g.id}'})">
<div><h3>${esc(g.name)}</h3><span class="mu">Студентов: ${g.students.length}</span></div><span class="sp"></span><span class="mu">Открыть →</span></div>`).join('');
}

/* --- Список студентов группы и их результаты --- */
function group() {
  const g = getGroups().find(x => x.id == view.id), ts = S.tests.filter(t => t.groupId == g.id);
  const cell = (t, s) => {
    const a = att(t.id, s.id);
    return `<td>${a && a.status == 'done'
      ? `<button onclick="go('review',{id:'${t.id}',sid:'${s.id}',gid:'${g.id}'})">ошибок ${a.errors} из ${a.total} · ${a.grade ? esc(a.grade) : 'без отметки'}</button>`
      : badge(a)}</td>`;
  };
  return `<button class="lk" onclick="go('groups')">← Все группы</button><h2>${esc(g.name)}</h2><p class="mu">Студентов: ${g.students.length}</p>
<div class="card tw"><table><tr><th>Студент</th><th>Логин</th>${ts.map(t => `<th>${esc(t.title)}</th>`).join('')}</tr>
${g.students.map(s => `<tr><td>${esc(s.name)}</td><td class="mu">${esc(s.login)}</td>${ts.map(t => cell(t, s)).join('')}</tr>`).join('')}</table></div>
${ts.length ? '' : '<p class="mu">Для этой группы пока нет тестов.</p>'}`;
}

/* --- Список тестов --- */
function tests() {
  return `<div class="row"><h2>Тесты</h2><span class="sp"></span><button class="pr" onclick="newT()">+ Новый тест</button></div>` +
  (S.tests.length ? S.tests.map(t => `<div class="card row">
<div><h3>${esc(t.title)}</h3><span class="mu">Группа: ${esc(gname(t.groupId))} · вариантов: ${t.variants.length}</span></div><span class="sp"></span>
<button class="pr" onclick="go('test',{id:'${t.id}'})">Ход выполнения</button>
<button onclick="editT('${t.id}')">Изменить</button>
<button class="dg" onclick="delTest('${t.id}',this)">Удалить</button></div>`).join('') : '<p class="mu">Тестов пока нет.</p>');
}

function delTest(id, b) {
  if (!b.dataset.s) { b.dataset.s = 1; b.textContent = 'Точно удалить?'; return; }
  S.tests = S.tests.filter(t => t.id != id);
  S.attempts = S.attempts.filter(a => a.testId != id);
  save(); render();
}

/* --- Создание и правка теста --- */
let dr = null;   // черновик теста
const blank = () => ({ q: '', a: '', sol: '', ai: '', img: '' });

function newT() { dr = { title: '', groupId: getGroups()[0].id, variants: [{ tasks: [blank()] }] }; go('edit'); }
function editT(id) { dr = JSON.parse(JSON.stringify(S.tests.find(t => t.id == id))); go('edit'); }

function edit() {
  const d = dr;
  return `<h2>${d.id ? 'Изменить тест' : 'Новый тест'}</h2>
<label>Название<input value="${esc(d.title)}" oninput="dr.title=this.value" placeholder="Например: Пределы и производные"></label>
<label>Группа (от неё зависят методические материалы для ИИ)<select onchange="dr.groupId=this.value">${getGroups().map(g => `<option value="${g.id}" ${g.id == d.groupId ? 'selected' : ''}>${esc(g.name)}</option>`).join('')}</select></label>
<p class="mu">Варианты раздаются студентам группы по кругу. Для ответа можно задать несколько верных записей через « | », например: 2x | 2*x.</p>
${d.variants.map((v, i) => `<section class="card"><div class="row"><h3>Вариант ${i + 1}</h3><span class="sp"></span>
${d.variants.length > 1 ? `<button class="lk" onclick="dr.variants.splice(${i},1);rr()">Удалить вариант</button>` : ''}</div>
${v.tasks.map((k, j) => `<div class="task"><div class="row"><b>Задание ${j + 1}</b><span class="sp"></span>
${v.tasks.length > 1 ? `<button class="lk" onclick="dr.variants[${i}].tasks.splice(${j},1);rr()">✕</button>` : ''}</div>
<textarea placeholder="Условие, например: Найдите производную f(x) = x²·sin x" oninput="dr.variants[${i}].tasks[${j}].q=this.value">${esc(k.q)}</textarea>
${timg(k)}
<div class="row" style="margin-bottom:10px"><label style="margin:0">Картинка к заданию <input type="file" accept="image/*" onchange="pickImg(${i},${j},this)"></label>
${k.img ? `<button class="lk" onclick="dr.variants[${i}].tasks[${j}].img='';rr()">Убрать картинку</button>` : ''}</div>
<input placeholder="Правильный ответ" value="${esc(k.a)}" oninput="dr.variants[${i}].tasks[${j}].a=this.value">
<textarea placeholder="Ваше решение (необязательно, студент увидит его, если ошибётся)" oninput="dr.variants[${i}].tasks[${j}].sol=this.value">${esc(k.sol)}</textarea>
<textarea placeholder="Решение от ИИ: появится у студента автоматически, либо нажмите «Сгенерировать» и поправьте" oninput="dr.variants[${i}].tasks[${j}].ai=this.value">${esc(k.ai)}</textarea>
<button onclick="aiGenEdit(${i},${j},this)">✨ Сгенерировать решение ИИ</button></div>`).join('')}
<button onclick="dr.variants[${i}].tasks.push(blank());rr()">+ Задание</button></section>`).join('')}
<div class="row"><button onclick="dr.variants.push({tasks:[blank()]});rr()">+ Вариант</button><span class="sp"></span>
<button onclick="go('tests')">Отмена</button><button class="pr" onclick="saveT()">Сохранить</button></div>`;
}

async function pickImg(i, j, inp) {
  const f = inp.files[0]; if (!f) return;
  try { dr.variants[i].tasks[j].img = await readImage(f); rr(); } catch (e) { alert('Не удалось прочитать картинку'); }
}

async function aiGenEdit(i, j, b) {
  const k = dr.variants[i].tasks[j];
  if (!aiReady()) return alert('ИИ не подключён: впишите ключ в файле js/config.js');
  if (!k.a.trim() || !(k.q.trim() || k.img)) return alert('Сначала заполните условие и правильный ответ');
  b.textContent = 'Генерирую…'; b.disabled = true;
  try { k.ai = await solveTask(dr.groupId, k); } catch (e) { alert('Ошибка ИИ: ' + e.message); }
  rr();
}

function saveT() {
  const variants = dr.variants.map(v => ({ tasks: v.tasks.filter(k => (k.q.trim() || k.img) && k.a.trim()) }));
  if (!dr.title.trim() || variants.some(v => !v.tasks.length))
    return alert('Укажите название и заполните условие (или картинку) и ответ хотя бы в одном задании каждого варианта');
  const t = S.tests.find(x => x.id == dr.id), d = { title: dr.title.trim(), groupId: dr.groupId, variants };
  if (t) Object.assign(t, d); else S.tests.push({ id: uid(), ...d });
  save(); go('tests');
}

/* --- Ход выполнения теста --- */
function test() {
  const t = S.tests.find(x => x.id == view.id);
  const g = getGroups().find(x => x.id == t.groupId), ss = g ? g.students : [];
  const as = ss.map(s => att(t.id, s.id));
  const count = k => as.filter(a => k == 'n' ? !a : a && a.status == k).length;
  const rows = ss.map((s, i) => {
    const a = as[i], done = a && a.status == 'done';
    return `<tr><td>${esc(s.name)}</td><td>${a ? a.variant + 1 : '—'}</td><td>${badge(a)}</td>
<td>${done ? `${a.errors} из ${a.total}` : '—'}</td><td>${a && a.grade ? esc(a.grade) : '—'}</td>
<td>${done ? `<button onclick="go('review',{id:'${t.id}',sid:'${s.id}'})">Ответы</button>` : ''}</td></tr>`;
  }).join('');
  return `<button class="lk" onclick="go('tests')">← Все тесты</button><h2>${esc(t.title)}</h2>
<p class="mu">Группа: ${esc(gname(t.groupId))}</p>
<div class="stat"><span class="b n">Не приступили: ${count('n')}</span><span class="b w">Решают: ${count('working')}</span><span class="b d">Завершили: ${count('done')}</span></div>
<div class="card tw"><table><tr><th>Студент</th><th>Вариант</th><th>Статус</th><th>Ошибки</th><th>Отметка</th><th></th></tr>${rows}</table></div>`;
}

/* --- Ответы студента и отметка --- */
function review() {
  const t = S.tests.find(x => x.id == view.id), a = att(view.id, view.sid);
  const g = getGroups().find(x => x.id == t.groupId), s = g.students.find(x => x.id == view.sid) || { name: '?' };
  const back = view.gid ? `go('group',{id:'${view.gid}'})` : `go('test',{id:'${t.id}'})`;
  return `<button class="lk" onclick="${back}">← Назад</button><h2>${esc(s.name)}</h2>
<p class="mu">${esc(t.title)} · вариант ${a.variant + 1} · ошибок: ${a.errors} из ${a.total}</p>
<div class="card"><label>Отметка<input id="gr" value="${esc(a.grade || '')}" maxlength="12" placeholder="Например: 5 или 87"></label>
<button class="pr" onclick="saveGr(this)">Выставить отметку</button></div>${taskList(a, t)}`;
}
function saveGr(b) {
  att(view.id, view.sid).grade = $('#gr').value.trim();
  save(); b.textContent = 'Сохранено ✓';
}
