/* ============================================================
   МЕТОДИЧЕСКИЕ МАТЕРИАЛЫ
   Преподаватель добавляет текст (или загружает .txt/.md файл).
   Студенты видят материалы своей группы, ИИ учитывает их в решениях.
   Экраны: materials (список), emat (добавление/правка)
   ============================================================ */

let dm = null;   // черновик материала

function materials() {
  if (cur.role != 'teacher') {
    const ms = materialsFor(cur.groupId);
    return `<h2>Методические материалы</h2>` + (ms.length
      ? ms.map((m, i) => `<details class="card"><summary><b>[${i + 1}] ${esc(m.title)}</b></summary><div class="q" style="margin-top:10px">${esc(m.text)}</div></details>`).join('')
      : '<p class="mu">Материалов пока нет.</p>');
  }
  return `<div class="row"><h2>Методические материалы</h2><span class="sp"></span>
<button class="pr" onclick="dm={title:'',groupId:'all',text:''};go('emat')">+ Добавить</button></div>
<p class="mu">ИИ учитывает эти материалы, когда составляет решения, и ссылается на них. Студенты тоже их видят.</p>` +
  (S.materials.length ? S.materials.map(m => `<div class="card row"><div><h3>${esc(m.title)}</h3>
<span class="mu">Для: ${m.groupId == 'all' ? 'всех групп' : esc(gname(m.groupId))} · ${m.text.length} симв.</span></div><span class="sp"></span>
<button onclick="editM('${m.id}')">Изменить</button><button class="dg" onclick="delM('${m.id}',this)">Удалить</button></div>`).join('')
  : '<p class="mu">Материалов пока нет.</p>');
}

function editM(id) { dm = { ...S.materials.find(m => m.id == id) }; go('emat'); }
function delM(id, b) {
  if (!b.dataset.s) { b.dataset.s = 1; b.textContent = 'Точно удалить?'; return; }
  S.materials = S.materials.filter(m => m.id != id); save(); render();
}

function emat() {
  return `<h2>${dm.id ? 'Изменить материал' : 'Новый материал'}</h2>
<label>Название<input value="${esc(dm.title)}" oninput="dm.title=this.value" placeholder="Например: Таблица производных"></label>
<label>Для кого<select onchange="dm.groupId=this.value"><option value="all">Все группы</option>
${getGroups().map(g => `<option value="${g.id}" ${g.id == dm.groupId ? 'selected' : ''}>${esc(g.name)}</option>`).join('')}</select></label>
<label>Загрузить из файла (.txt, .md). Из PDF или Word скопируйте текст в поле ниже<input type="file" accept=".txt,.md,.csv,text/plain" onchange="loadMFile(this)"></label>
<label>Текст материала<textarea style="min-height:280px" oninput="dm.text=this.value">${esc(dm.text)}</textarea></label>
<div class="row"><button onclick="go('materials')">Отмена</button><button class="pr" onclick="saveM()">Сохранить</button></div>`;
}

function loadMFile(inp) {
  const f = inp.files[0]; if (!f) return;
  const r = new FileReader();
  r.onload = () => { dm.text = (dm.text ? dm.text + '\n\n' : '') + r.result; if (!dm.title) dm.title = f.name.replace(/\.[^.]+$/, ''); rr(); };
  r.readAsText(f);
}

function saveM() {
  if (!dm.title.trim() || !dm.text.trim()) return alert('Укажите название и текст материала');
  const d = { title: dm.title.trim(), groupId: dm.groupId, text: dm.text };
  const m = S.materials.find(x => x.id == dm.id);
  if (m) Object.assign(m, d); else S.materials.push({ id: uid(), ...d });
  save(); go('materials');
}
