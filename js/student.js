/* ============================================================
   КАБИНЕТ СТУДЕНТА
   Экраны: stests (список тестов), take (решение), result (результат)
   ============================================================ */

function stests() {
  const ts = S.tests.filter(t => t.groupId == cur.groupId);
  return `<h2>Здравствуйте, ${esc(cur.name)}</h2><p class="mu">Группа ${esc(gname(cur.groupId))}</p>` +
  (ts.length ? ts.map(t => {
    const a = att(t.id, cur.studentId), done = a && a.status == 'done';
    return `<div class="card row"><div><h3>${esc(t.title)}</h3>${badge(a)}
${done ? ` <span class="mu">Ошибок: ${a.errors} из ${a.total}${a.grade ? ' · отметка: ' + esc(a.grade) : ''}</span>` : ''}</div><span class="sp"></span>
<button class="pr" onclick="${done ? `go('result',{id:'${t.id}'})` : `startT('${t.id}')`}">${a ? (done ? 'Результат' : 'Продолжить') : 'Начать'}</button></div>`;
  }).join('') : '<p class="mu">Для вашей группы пока нет тестов.</p>');
}

/* Вариант = номер студента в группе (по кругу) */
function startT(id) {
  const t = S.tests.find(x => x.id == id);
  const g = getGroups().find(x => x.id == cur.groupId), i = g.students.findIndex(s => s.id == cur.studentId);
  if (!att(id, cur.studentId)) {
    S.attempts.push({ testId: id, studentId: cur.studentId, variant: i % t.variants.length, status: 'working' });
    save();
  }
  go('take', { id });
}

function take() {
  const t = S.tests.find(x => x.id == view.id), a = att(view.id, cur.studentId);
  return `<button class="lk" onclick="go('stests')">← К списку тестов</button><h2>${esc(t.title)}</h2><p class="mu">Ваш вариант: ${a.variant + 1}</p>
${t.variants[a.variant].tasks.map((k, i) => `<div class="task"><b>Задание ${i + 1}</b>${k.q ? `<div class="q">${esc(k.q)}</div>` : ''}${timg(k)}
<input class="ans" placeholder="Ваш ответ" autocomplete="off"></div>`).join('')}
<button class="pr" onclick="finish()">Завершить тест</button>`;
}

function finish() {
  const t = S.tests.find(x => x.id == view.id), a = att(view.id, cur.studentId), ks = t.variants[a.variant].tasks;
  const answers = [...document.querySelectorAll('.ans')].map(i => i.value.trim());
  if (answers.some(x => !x) && !confirm('Есть задания без ответа. Завершить тест?')) return;
  Object.assign(a, { answers, errors: ks.filter((k, i) => !same(k.a, answers[i])).length, total: ks.length, status: 'done' });
  save(); go('result', { id: t.id });
}

function result() {
  const t = S.tests.find(x => x.id == view.id), a = att(view.id, cur.studentId);
  return `<button class="lk" onclick="go('stests')">← К списку тестов</button><h2>${esc(t.title)}</h2>
<div class="stat"><span class="b ${a.errors ? 'w' : 'd'}">Ошибок: ${a.errors} из ${a.total}</span>${a.grade ? `<span class="b d">Отметка: ${esc(a.grade)}</span>` : ''}</div>${taskList(a, t)}`;
}
