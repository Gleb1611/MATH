/* ============================================================
   ОБЩИЕ ФУНКЦИИ
   ============================================================ */

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 9);

const gname = id => (getGroups().find(g => g.id == id) || {}).name || '—';
const att = (testId, studentId) => S.attempts.find(a => a.testId == testId && a.studentId == studentId);

/* --- Проверка ответа ---
   Пробелы, регистр, запятая/точка и «*» не учитываются.
   Верных вариантов может быть несколько через « | ». */
const norm = s => String(s || '').toLowerCase().replace(/\s+/g, '').replace(/,/g, '.')
  .replace(/[−–—]/g, '-').replace(/\*\*/g, '^').replace(/\*/g, '');
const same = (right, user) => norm(user) !== '' && String(right).split('|').some(x => norm(x) === norm(user));

/* --- Значок статуса --- */
function badge(a) {
  const [text, cls] = !a ? ['Не приступил', 'n'] : a.status == 'done' ? ['Завершил', 'd'] : ['Решает', 'w'];
  return `<span class="b ${cls}">${text}</span>`;
}

/* --- Картинка задания --- */
const timg = k => k.img ? `<img class="timg" src="${k.img}" alt="">` : '';

/* Сжимает загруженную картинку (до 900 px), чтобы она не занимала много места */
function readImage(file, max = 900) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onerror = rej;
    r.onload = () => {
      const im = new Image();
      im.onerror = rej;
      im.onload = () => {
        const k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas');
        c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
        const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
        x.drawImage(im, 0, 0, c.width, c.height);
        res(c.toDataURL('image/jpeg', 0.8));
      };
      im.src = r.result;
    };
    r.readAsDataURL(file);
  });
}

/* --- Список заданий с ✓/✗ и решением (и у студента, и у преподавателя) --- */
function taskList(a, t) {
  return t.variants[a.variant].tasks.map((k, i) => {
    const ok = same(k.a, a.answers[i]);
    const showAi = aiReady() || k.ai;
    return `<div class="task ${ok ? 'ok' : 'er'}"><b>${ok ? '✓' : '✗'} Задание ${i + 1}</b>
${k.q ? `<div class="q">${esc(k.q)}</div>` : ''}${timg(k)}
<div>Ответ студента: <b>${esc(a.answers[i] || '— нет ответа —')}</b></div>
${ok ? '' : `<details ontoggle="aiLoad(this,'${t.id}',${a.variant},${i})"><summary>Как решать правильно</summary>
<div>Правильный ответ: <b>${esc(k.a.split('|')[0].trim())}</b></div>
${k.sol ? `<div class="lbl">Решение преподавателя</div><div class="sol">${esc(k.sol)}</div>` : ''}
${showAi ? `<div class="lbl">Решение от ИИ</div><div class="sol aibox">${esc(k.ai || '')}</div>` : ''}
${!k.sol && !showAi ? '<div class="sol">Решение пока не добавлено.</div>' : ''}</details>`}</div>`;
  }).join('');
}
