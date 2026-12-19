/* CampusHub 共用腳本 Main.js */
const ACCOUNTS_KEY = 'CampusHub_Accounts_V1';
const USER_KEY = 'CampusHub_CurrentUser_V1';
const THEME_KEY = 'CampusHub_Theme_V1';
const DEMO_SEED = {
  "budget": 8000,
  "courses": [
    {
      "id": 1,
      "name": "網頁前端程式設計",
      "time": "週一 3-4",
      "credits": 3,
      "score": 94
    },
    {
      "id": 2,
      "name": "資料庫系統概論",
      "time": "週三 5-6",
      "credits": 3,
      "score": 88
    },
    {
      "id": 3,
      "name": "校園專題實作",
      "time": "週五 2-4",
      "credits": 2,
      "score": 96
    }
  ],
  "transactions": [
    {
      "id": 101,
      "date": "2026-12-18",
      "type": "income",
      "category": "生活費/打工",
      "note": "本月生活費",
      "amount": 8000
    },
    {
      "id": 102,
      "date": "2026-12-18",
      "type": "expense",
      "category": "飲食",
      "note": "學生餐廳午餐",
      "amount": 110
    },
    {
      "id": 103,
      "date": "2026-12-19",
      "type": "expense",
      "category": "書籍文具",
      "note": "專題印製裝訂",
      "amount": 240
    }
  ],
  "tasks": [
    {
      "id": 201,
      "text": "完成專題簡報 5 大章節內容",
      "done": true
    },
    {
      "id": 202,
      "text": "測試不同帳號登入與資料獨立性",
      "done": false
    },
    {
      "id": 203,
      "text": "打包專案並部署到 GitHub Pages",
      "done": false
    }
  ]
};

function getAccounts() {
  try {
    const acc = JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || '{}');
    if (!acc.demo) {
      acc.demo = { password: '1234', nickname: '示範同學 (Demo)' };
      localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(acc));
    }
    return acc;
  } catch (e) {
    return { demo: { password: '1234', nickname: '示範同學 (Demo)' } };
  }
}

function getCurrentUser() {
  return localStorage.getItem(USER_KEY);
}

function getUserData(username) {
  const key = 'CampusHub_Menory_User_' + username;
  const raw = localStorage.getItem(key);
  if (raw) return JSON.parse(raw);
  const initial = username === 'demo'
    ? JSON.parse(JSON.stringify(DEMO_SEED))
    : { budget: 8000, courses: [], transactions: [], tasks: [] };
  localStorage.setItem(key, JSON.stringify(initial));
  return initial;
}

function saveUserData(username, data) {
  localStorage.setItem('CampusHub_Menory_User_' + username, JSON.stringify(data));
}

function initTheme() {
  const saved = localStorage.getItem(THEME_KEY) || 'light';
  document.documentElement.classList.toggle('dark', saved === 'dark');
  const btn = document.getElementById('theme-btn');
  if (btn) {
    btn.textContent = saved === 'dark' ? '☀️ 切換淺色' : '🌙 切換深色';
    btn.onclick = () => {
      const next = document.documentElement.classList.toggle('dark') ? 'dark' : 'light';
      localStorage.setItem(THEME_KEY, next);
      btn.textContent = next === 'dark' ? '☀️ 切換淺色' : '🌙 切換深色';
    };
  }
}

function showMsg(text, isError) {
  const box = document.getElementById('auth-msg');
  if (!box) return;
  box.textContent = text;
  box.className = 'msg-box show ' + (isError ? 'msg-error' : 'msg-ok');
}

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  const page = document.body.dataset.page;
  const accounts = getAccounts();
  const user = getCurrentUser();

  // 若在 login.html 頁
  if (page === 'login') {
    const loginForm = document.getElementById('login-form');
    const regForm = document.getElementById('register-form');
    const tabLogin = document.getElementById('tab-login');
    const tabReg = document.getElementById('tab-reg');

    tabLogin.onclick = () => { loginForm.style.display = 'block'; regForm.style.display = 'none'; };
    tabReg.onclick = () => { loginForm.style.display = 'none'; regForm.style.display = 'block'; };

    document.getElementById('demo-btn').onclick = () => {
      localStorage.setItem(USER_KEY, 'demo');
      window.location.href = 'Main.html';
    };

    loginForm.onsubmit = (e) => {
      e.preventDefault();
      const u = document.getElementById('l-user').value.trim();
      const p = document.getElementById('l-pass').value;
      const acc = getAccounts();
      if (!acc[u] || acc[u].password !== p) {
        showMsg('帳號或密碼錯誤，請確認後重試', true);
        return;
      }
      localStorage.setItem(USER_KEY, u);
      window.location.href = 'Main.html';
    };

    regForm.onsubmit = (e) => {
      e.preventDefault();
      const nick = document.getElementById('r-nick').value.trim();
      const u = document.getElementById('r-user').value.trim();
      const p = document.getElementById('r-pass').value;
      const acc = getAccounts();
      if (acc[u]) {
        showMsg('此帳號已被註冊，請換一個名稱', true);
        return;
      }
      acc[u] = { password: p, nickname: nick || u };
      localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(acc));
      localStorage.setItem(USER_KEY, u);
      window.location.href = 'Main.html';
    };
    return;
  }

  // 非登入頁：若未登入則強制導回 login.html
  if (!user || !accounts[user]) {
    window.location.href = 'login.html';
    return;
  }

  const userBadge = document.getElementById('user-badge');
  if (userBadge) userBadge.textContent = (accounts[user].nickname || user) + ' (@' + user + ')';

  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.onclick = () => {
      localStorage.removeItem(USER_KEY);
      window.location.href = 'login.html';
    };
  }

  const data = getUserData(user);

  if (page === 'main') {
    const el = document.getElementById('main-summary');
    let inc = 0, exp = 0;
    data.transactions.forEach(t => t.type === 'income' ? inc += Number(t.amount) : exp += Number(t.amount));
    if (el) {
      el.innerHTML = `
        <div class="card"><h3>已修課程</h3><p style="font-size:1.8rem;font-weight:800;">${data.courses.length} 堂</p></div>
        <div class="card"><h3>目前結餘</h3><p style="font-size:1.8rem;font-weight:800;">$${(inc - exp).toLocaleString()}</p></div>
        <div class="card"><h3>待辦事項</h3><p style="font-size:1.8rem;font-weight:800;">${data.tasks.length} 項</p></div>
      `;
    }
  }

  if (page === 'class') {
    const tbody = document.getElementById('class-tbody');
    const render = () => {
      tbody.innerHTML = data.courses.map((c, i) => `
        <tr><td>${c.name}</td><td>${c.time}</td><td>${c.credits}</td><td>${c.score} 分</td>
        <td><button class="btn btn-danger" onclick="delCourse(${i})">刪除</button></td></tr>
      `).join('');
    };
    window.delCourse = (i) => { data.courses.splice(i, 1); saveUserData(user, data); render(); };
    document.getElementById('class-form').onsubmit = (e) => {
      e.preventDefault();
      data.courses.push({
        id: Date.now(),
        name: document.getElementById('c-name').value,
        time: document.getElementById('c-time').value,
        credits: Number(document.getElementById('c-cr').value),
        score: Number(document.getElementById('c-sc').value)
      });
      saveUserData(user, data);
      e.target.reset();
      render();
    };
    render();
  }

  if (page === 'money') {
    const tbody = document.getElementById('money-tbody');
    const render = () => {
      tbody.innerHTML = data.transactions.map((t, i) => `
        <tr><td>${t.date}</td><td>${t.category}</td><td>${t.note}</td>
        <td style="font-weight:700;color:${t.type==='income'?'#059669':'#e11d48'}">${t.type==='income'?'+':'-'}$${t.amount}</td>
        <td><button class="btn btn-danger" onclick="delMoney(${i})">刪除</button></td></tr>
      `).join('');
    };
    window.delMoney = (i) => { data.transactions.splice(i, 1); saveUserData(user, data); render(); };
    document.getElementById('money-form').onsubmit = (e) => {
      e.preventDefault();
      data.transactions.unshift({
        id: Date.now(),
        date: new Date().toISOString().slice(0, 10),
        type: document.getElementById('m-type').value,
        category: document.getElementById('m-cat').value,
        note: document.getElementById('m-note').value,
        amount: Number(document.getElementById('m-amt').value)
      });
      saveUserData(user, data);
      e.target.reset();
      render();
    };
    render();
  }

  if (page === 'time') {
    const list = document.getElementById('task-list');
    const render = () => {
      list.innerHTML = data.tasks.map((t, i) => `
        <div class="card" style="display:flex;justify-content:space-between;align-items:center;padding:0.9rem 1.2rem;">
          <span style="text-decoration:${t.done?'line-through':'none'}">${t.text}</span>
          <div style="display:flex;gap:0.5rem;">
            <button class="btn btn-outline" onclick="togTask(${i})">${t.done?'取消完成':'完成'}</button>
            <button class="btn btn-danger" onclick="delTask(${i})">刪除</button>
          </div>
        </div>
      `).join('');
    };
    window.togTask = (i) => { data.tasks[i].done = !data.tasks[i].done; saveUserData(user, data); render(); };
    window.delTask = (i) => { data.tasks.splice(i, 1); saveUserData(user, data); render(); };
    document.getElementById('task-form').onsubmit = (e) => {
      e.preventDefault();
      data.tasks.unshift({ id: Date.now(), text: document.getElementById('t-text').value, done: false });
      saveUserData(user, data);
      e.target.reset();
      render();
    };
    render();
  }
});
