/* ============================================================
   ЭКРАН ВХОДА
   ============================================================ */

let au = { login: '', pw: '' };

function auth() {
  return `<div class="box"><h1>Вход</h1>
<label>Логин<input value="${esc(au.login)}" oninput="au.login=this.value" autocomplete="username"></label>
<label>Пароль<input type="password" value="${esc(au.pw)}" oninput="au.pw=this.value" autocomplete="current-password"
  onkeydown="if(event.key=='Enter')submitAuth()"></label>
<p class="err" id="er"></p>
<button class="pr" style="width:100%" onclick="submitAuth()">Войти</button></div>`;
}

function submitAuth() {
  const u = findUser(au.login, au.pw);
  if (!u) { $('#er').textContent = 'Неверный логин или пароль'; return; }
  au = { login: '', pw: '' };
  saveSession(u.login);
  enter(u);
}
