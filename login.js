// login.js
// Role-based login standalone for login.html
// Works with localStorage keys: "accounts" and "currentUser"
// Seeds demo accounts if none exist.

(function(){

  const LS_ACCOUNTS = 'accounts';
  const LS_CURRENT = 'currentUser';

  // load/save helpers
  function loadAccounts(){
    try { return JSON.parse(localStorage.getItem(LS_ACCOUNTS) || '[]'); }
    catch(e){ return []; }
  }
  function saveAccounts(arr){ localStorage.setItem(LS_ACCOUNTS, JSON.stringify(arr)); }
  function setCurrentUser(u){ localStorage.setItem(LS_CURRENT, JSON.stringify(u)); }
  function clearCurrentUser(){ localStorage.removeItem(LS_CURRENT); }

  // seed demo accounts (if none exist)
  (function seed(){
    const exist = loadAccounts();
    if (!exist || exist.length === 0) {
      const demo = [
        { id:'ADMIN_1', email:'admin@x.com', password:'123', name:'Admin', role:'admin' },
        { id:'TEA_1', email:'teacher@x.com', password:'123', name:'Cô Trần', role:'teacher' },
        { id:'STU_1', email:'student@x.com', password:'123', name:'Học viên A', role:'student' }
      ];
      saveAccounts(demo);
      console.log('[login.js] seeded demo accounts');
    }
  })();

  // find account by identifier (supports email, id, name, or local-part)
  function findAccount(identifier, pwd){
    if (!identifier) return null;
    const key = identifier.trim().toLowerCase();
    const list = loadAccounts();
    return list.find(a=>{
      if (!a) return false;
      const email = (a.email||'').toLowerCase();
      const id = (a.id||'').toLowerCase();
      const name = (a.name||'').toLowerCase();
      const localPart = email.split('@')[0] || '';
      const matchIdentifier = (email === key) || (id === key) || (name === key) || (localPart === key);
      return matchIdentifier && String(a.password || '') === String(pwd || '');
    }) || null;
  }

  // init — only run if login form exists
  document.addEventListener('DOMContentLoaded', function(){
    const form = document.getElementById('loginForm');
    if (!form) return; // not on login page

    const errEl = document.getElementById('loginError') || (function(){
      const d = document.createElement('div'); d.id = 'loginError'; d.style.color = '#b00020'; d.style.opacity = 0; d.style.transition = 'opacity .25s';
      form.parentNode.insertBefore(d, form.nextSibling);
      return d;
    })();

    form.addEventListener('submit', function(e){
      e.preventDefault();
      const identifierInput = document.querySelector('#identifier, #username, #email');
      const passwordInput = document.querySelector('#password');
      const identifier = identifierInput ? identifierInput.value : '';
      const password = passwordInput ? passwordInput.value : '';

      const acc = findAccount(identifier, password);
      if (!acc) {
        errEl.textContent = '❌ Tài khoản hoặc mật khẩu không đúng';
        errEl.style.opacity = '1';
        setTimeout(()=> errEl.style.opacity = '0', 2500);
        return;
      }

      // set currentUser lightweight
      setCurrentUser({ id: acc.id, email: acc.email, name: acc.name, role: acc.role });

      // preserve legacy admin flag for admin-dashboard (if your admin checks isLoggedIn)
      if (acc.role === 'admin') localStorage.setItem('isLoggedIn', 'true');

      // redirect by role
      if (acc.role === 'admin') window.location.href = 'admin-dashboard.html';
      else if (acc.role === 'teacher') window.location.href = 'teacher-dashboard.html';
      else window.location.href = 'student-dashboard.html';
    });

    // optional demo-fill button if exists with id demoFill or demoFillBtn
    const demoBtn = document.getElementById('demoFill') || document.getElementById('demoFillBtn') || document.getElementById('demoFillBtn2');
    if (demoBtn) {
      demoBtn.addEventListener('click', function(){
        const identifierInput = document.querySelector('#identifier, #username, #email');
        const passwordInput = document.querySelector('#password');
        if (identifierInput) identifierInput.value = 'student@x.com';
        if (passwordInput) passwordInput.value = '123';
      });
    }
  });

})(); // eof
