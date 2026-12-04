/* ============================================================
   РАБОТА С ИИ
   solveTask() — просит ИИ решение задания с учётом методических материалов.
   ============================================================ */

const aiReady = () => !!AI.apiKey;
const aiBusy = new Set();

/* Материалы, доступные группе (общие + для этой группы) */
const materialsFor = groupId => S.materials.filter(m => m.groupId == 'all' || m.groupId == groupId);

/* Текст материалов для ИИ (с ограничением по длине) */
function materialsText(groupId) {
  let left = 15000, out = '';
  materialsFor(groupId).forEach((m, i) => {
    if (left <= 0) return;
    const t = m.text.slice(0, Math.min(6000, left));
    left -= t.length;
    out += `[${i + 1}] «${m.title}»\n${t}\n\n`;
  });
  return out;
}

const AI_SYSTEM = `Ты преподаватель математического анализа в университете. Отвечай по-русски.
Пиши решение по шагам, кратко и точно. Формулы записывай обычным текстом и символами Юникода (x², √, ∫, ≤), без LaTeX.
Если ниже есть методические материалы преподавателя, опирайся на их определения и обозначения и ссылайся на них, например: «см. материал [2] «Название»». Ссылайся только когда это действительно уместно.
Если указан правильный ответ, решение должно к нему приводить. Если у тебя получается другой результат, прямо скажи об этом.`;

async function solveTask(groupId, k) {
  const mats = materialsText(groupId);
  const user = `Задание:\n${k.q || '(условие дано на изображении)'}\n\nПравильный ответ (указан преподавателем): ${k.a.split('|')[0].trim()}\n\n` +
    (mats ? `Методические материалы:\n${mats}` : 'Методических материалов нет.');
  return AI.provider == 'gemini' ? askGemini(user, k.img) : askOpenAI(user, k.img);
}

async function askGemini(user, img) {
  const parts = [{ text: user }];
  if (img && AI.vision) parts.push({ inlineData: { mimeType: 'image/jpeg', data: img.split(',')[1] } });
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${AI.model}:generateContent?key=${encodeURIComponent(AI.apiKey)}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ systemInstruction: { parts: [{ text: AI_SYSTEM }] }, contents: [{ role: 'user', parts }] }),
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error((d.error && d.error.message) || 'ошибка ' + r.status);
  const text = ((d.candidates || [])[0]?.content?.parts || []).map(p => p.text || '').join('').trim();
  if (!text) throw new Error('пустой ответ');
  return text;
}

async function askOpenAI(user, img) {
  const content = img && AI.vision
    ? [{ type: 'text', text: user }, { type: 'image_url', image_url: { url: img } }]
    : user;
  const r = await fetch(AI.baseUrl.replace(/\/$/, '') + '/chat/completions', {
    method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + AI.apiKey },
    body: JSON.stringify({ model: AI.model, messages: [{ role: 'system', content: AI_SYSTEM }, { role: 'user', content }] }),
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error((d.error && d.error.message) || 'ошибка ' + r.status);
  const text = ((d.choices || [])[0]?.message?.content || '').trim();
  if (!text) throw new Error('пустой ответ');
  return text;
}

/* Вызывается при раскрытии «Как решать правильно»: берёт решение из кэша или просит у ИИ */
async function aiLoad(det, testId, v, i) {
  if (!det.open || !aiReady()) return;
  const t = S.tests.find(x => x.id == testId), k = t.variants[v].tasks[i], key = testId + v + i;
  const box = det.querySelector('.aibox');
  if (k.ai || aiBusy.has(key) || !box) return;
  aiBusy.add(key);
  box.textContent = 'ИИ готовит решение…';
  try { k.ai = await solveTask(t.groupId, k); save(); box.textContent = k.ai; }
  catch (e) { box.textContent = 'Не удалось получить решение от ИИ: ' + e.message; }
  aiBusy.delete(key);
}
