/* site.js — nâng cấp UI (giữ nguyên logic LS keys) */
(function(){
  const LS_COURSES = 'courses';
  const LS_NEWS = 'news';
  const LS_TEACHERS = 'teachers';
  const LS_SCHEDULES = 'schedules';
  const LS_STUDENTS = 'students';
  const LS_ACCOUNTS = 'accounts';
  const LS_CONTACTS = 'contactMessages';

  // --- Helpers to load/save LS
  function read(key, fallback){ try{ const v=localStorage.getItem(key); if(!v) { localStorage.setItem(key, JSON.stringify(fallback||[])); return JSON.parse(localStorage.getItem(key)); } return JSON.parse(v);}catch(e){return fallback||[]} }
  function write(key, val){ localStorage.setItem(key, JSON.stringify(val)); }
  function getById(key,id){ const arr=read(key,[]); return arr.find(x=>x.id===id) || null; }

  // --- small helper: default SVG thumbnail dataURL (color + text)
  function svgPlaceholder(label, w=320, h=200){
    const bg = '#eaf2ff';
    const t = label ? label.replace(/&/g,'&amp;') : 'Course';
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'><rect width='100%' height='100%' fill='${bg}'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' font-family='Arial, Helvetica, sans-serif' font-size='18' fill='#0b63d6'>${t}</text></svg>`;
    return 'data:image/svg+xml;charset=utf8,' + encodeURIComponent(svg);
  }

  // --- seed sample data if empty (kept from original, add thumbnail keys)
  (function seed(){
    if (!localStorage.getItem(LS_COURSES)) {
      const courses = [
        { id:'C1', name:'Tiếng Anh căn bản (A1)', level:'A1', price:1200000, desc:'Lớp cho người mới bắt đầu', thumbnail: '' },
        { id:'C2', name:'Tiếng Anh giao tiếp (B1)', level:'B1', price:1800000, desc:'Rèn kỹ năng giao tiếp', thumbnail: '' },
        { id:'C3', name:'Tiếng Nhật N5', level:'N5', price:2000000, desc:'Nhập môn tiếng Nhật', thumbnail: '' }
      ];
      write(LS_COURSES, courses);
    }
    if (!localStorage.getItem(LS_TEACHERS)) {
      const teachers = [
        { id:'T1', name:'Cô Hảo', subject:'Tiếng Anh', email:'hao@center.com' },
        { id:'T2', name:'Thầy Nam', subject:'Tiếng Nhật', email:'nam@center.com' }
      ];
      write(LS_TEACHERS, teachers);
    }
    if (!localStorage.getItem(LS_NEWS)) {
      const news = [
        { id:'N1', title:'Khai giảng lớp A1 tháng 6', excerpt:'Nhận học viên mới...', content:'Chi tiết chương trình...', date:'2025-06-01', author:'Admin', thumbnail: '' },
        { id:'N2', title:'Workshop: Speaking Tips', excerpt:'Hội thảo kĩ năng nói...', content:'Chi tiết...', date:'2025-06-10', author:'Admin', thumbnail: '' }
      ];
      write(LS_NEWS, news);
    }
    if (!localStorage.getItem(LS_SCHEDULES)) {
      const sched = [
        { id:'S1', course:'Tiếng Anh căn bản (A1)', teacher:'Cô Hảo', date:'2025-06-05', time:'18:00', room:'P101' },
        { id:'S2', course:'Tiếng Anh giao tiếp (B1)', teacher:'Cô Hảo', date:'2025-06-07', time:'19:00', room:'P102' }
      ];
      write(LS_SCHEDULES, sched);
    }
    if (!localStorage.getItem(LS_STUDENTS)) write(LS_STUDENTS, []);
    if (!localStorage.getItem(LS_ACCOUNTS)) {
      const demo = [
        { id:'ADMIN_1', email:'admin@x.com', password:'123', name:'Admin', role:'admin' },
        { id:'TEA_1', email:'teacher@x.com', password:'123', name:'Cô Hảo', role:'teacher' },
        { id:'STU_1', email:'student@x.com', password:'123', name:'Học viên', role:'student' }
      ];
      write(LS_ACCOUNTS, demo);
    }
    if (!localStorage.getItem(LS_CONTACTS)) write(LS_CONTACTS, []);
  })();

  // --- DOM helpers
  function q(sel,ctx){ return (ctx||document).querySelector(sel); }
  function qAll(sel,ctx){ return Array.from((ctx||document).querySelectorAll(sel)); }

  // --- Renders used by pages ---
  function renderHomepage(){
    const courses = read(LS_COURSES,[]);
    const news = read(LS_NEWS,[]);

    // Featured courses in hero-right (compact)
    const heroRight = q('#featuredCourses');
    if (heroRight) {
      const top3 = courses.slice(0,3);
      const html = top3.map(c=>{
        const thumb = c.thumbnail && c.thumbnail.trim() ? c.thumbnail : svgPlaceholder(c.name, 160, 120);
        return `<div class="course-compact">
          <div class="course-thumb"><img src="${thumb}" alt="${c.name}" style="width:100%;height:100%;object-fit:cover"></div>
          <div class="course-info">
            <h4>${c.name}</h4>
            <p class="muted">${c.level} · ${Number(c.price).toLocaleString('vi-VN')} VND</p>
            <div style="margin-top:8px"><a class="btn" href="course-detail.html?id=${c.id}">Xem</a> <a class="btn ghost" href="register.html?course=${encodeURIComponent(c.name)}">Đăng ký</a></div>
          </div>
        </div>`;
      }).join('');
      heroRight.innerHTML = `<div class="featured-grid">${html}</div>`;
    }

    // news list
    if (q('#latestNews')) {
      const list = news.slice(0,3).map(n=>{
        const thumb = n.thumbnail && n.thumbnail.trim() ? n.thumbnail : svgPlaceholder(n.title, 240, 140);
        return `<div class="card news-card">
          <div class="news-thumb"><img src="${thumb}" alt="${n.title}" style="width:100%;height:100%;object-fit:cover"></div>
          <div>
            <h4 style="margin:0 0 6px">${n.title}</h4>
            <p class="muted" style="margin:0 0 8px">${n.excerpt}</p>
            <small class="muted">${n.date}</small>
            <div style="margin-top:8px"><a class="btn ghost" href="news-detail.html?id=${n.id}">Xem</a></div>
          </div>
        </div>`;
      }).join('');
      q('#latestNews').innerHTML = list;
    }
  }

  function renderCoursesList(){
    const courses = read(LS_COURSES,[]);
    const container = q('#coursesList');
    if (!container) return;
    container.innerHTML = courses.map(c=>{
      const thumb = c.thumbnail && c.thumbnail.trim() ? c.thumbnail : svgPlaceholder(c.name, 320, 200);
      return `<div class="card course-card">
        <div style="display:flex;gap:12px;align-items:flex-start">
          <div style="width:140px"><img src="${thumb}" alt="${c.name}" style="width:100%;height:100%;object-fit:cover;border-radius:10px"></div>
          <div style="flex:1">
            <h3>${c.name}</h3>
            <p class="muted">${c.desc}</p>
            <div class="meta" style="margin-top:12px;display:flex;justify-content:space-between;align-items:center">
              <span>${c.level} — ${Number(c.price).toLocaleString('vi-VN')} VND</span>
              <div>
                <a class="btn" href="course-detail.html?id=${c.id}">Xem</a>
                <a class="btn ghost" href="register.html?course=${encodeURIComponent(c.name)}">Đăng ký</a>
              </div>
            </div>
          </div>
        </div>
      </div>`;
    }).join('');
  }

  function renderCourseDetail(){
    const params = new URLSearchParams(location.search);
    const id = params.get('id');
    const course = getById('courses',id) || read(LS_COURSES,[]).find(c=>c.id===id || c.name===id);
    if (!course) {
      if (q('#courseDetail')) q('#courseDetail').innerHTML = '<div class="card">Khóa học không tồn tại.</div>';
      return;
    }
    if (q('#courseTitle')) q('#courseTitle').textContent = course.name;
    if (q('#courseDesc')) q('#courseDesc').textContent = course.desc || '';
    if (q('#courseMeta')) q('#courseMeta').innerHTML = `<div class="small muted">Level: ${course.level} — Học phí: ${Number(course.price).toLocaleString('vi-VN')} VND</div>`;
    const sched = read(LS_SCHEDULES,[]).filter(s => String(s.course || '').toLowerCase() === String(course.name||'').toLowerCase());
    if (q('#courseSchedules')) {
      if (!sched.length) q('#courseSchedules').innerHTML = '<div class="muted">Chưa có lịch học.</div>';
      else q('#courseSchedules').innerHTML = '<table class="table"><thead><tr><th>Ngày</th><th>Giờ</th><th>Giáo viên</th><th>Phòng</th></tr></thead><tbody>' + sched.map(s=>`<tr><td>${s.date}</td><td>${s.time}</td><td>${s.teacher}</td><td>${s.room}</td></tr>`).join('') + '</tbody></table>';
    }
  }

  function renderNewsList(){
    const news = read(LS_NEWS,[]);
    const container = q('#newsList');
    if (!container) return;
    container.innerHTML = news.map(n=>{
      const thumb = n.thumbnail && n.thumbnail.trim() ? n.thumbnail : svgPlaceholder(n.title, 320, 200);
      return `<div class="card">
        <div style="display:flex;gap:12px">
          <div style="width:180px"><img src="${thumb}" alt="${n.title}" style="width:100%;height:100%;object-fit:cover;border-radius:8px"></div>
          <div>
            <h3>${n.title}</h3>
            <p class="muted">${n.excerpt}</p>
            <div style="margin-top:8px"><small class="muted">${n.date}</small> <a class="btn ghost" href="news-detail.html?id=${n.id}">Xem</a></div>
          </div>
        </div>
      </div>`;
    }).join('');
  }

  function renderNewsDetail(){
    const params = new URLSearchParams(location.search);
    const id = params.get('id');
    const n = getById('news', id) || read(LS_NEWS,[]).find(x => x.id===id);
    if (!n) {
      if (q('#newsDetail')) q('#newsDetail').innerHTML = '<div class="card">Bài viết không tồn tại.</div>';
      return;
    }
    if (q('#newsTitle')) q('#newsTitle').textContent = n.title;
    if (q('#newsContent')) q('#newsContent').textContent = n.content;
    if (q('#newsMeta')) q('#newsMeta').textContent = `${n.date} — ${n.author || ''}`;
  }

  // Register page: process form -> save student record (and optional account)
  function handleRegister(){
    const form = q('#registerForm');
    if (!form) return;
    const params = new URLSearchParams(location.search);
    const pre = params.get('course');
    const sel = q('#regCourse');
    if (pre && sel) {
      Array.from(sel.options).forEach(o => { if (o.value === pre) o.selected = true; });
    }
    form.addEventListener('submit', function(e){
      e.preventDefault();
      const name = q('#regName').value.trim();
      const email = q('#regEmail').value.trim();
      const phone = q('#regPhone').value.trim();
      const course = sel ? sel.value : q('#regCourse').value;
      if (!name || !email || !phone || !course) { alert('Vui lòng nhập đầy đủ.'); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { alert('Email không hợp lệ'); return; }
      const students = read(LS_STUDENTS,[]);
      const newId = 'STU_' + Math.random().toString(36).slice(2,8);
      const record = { id:newId, name, email, phone, course, date: new Date().toISOString().split('T')[0] };
      students.push(record);
      write(LS_STUDENTS, students);
      const accounts = read(LS_ACCOUNTS,[]);
      if (!accounts.find(a=>a.email && a.email.toLowerCase() === email.toLowerCase())) {
        accounts.push({ id:newId, email: email, password: '123', name: name, role:'student' });
        write(LS_ACCOUNTS, accounts);
      }
      alert('Đăng ký thành công! Mật khẩu mặc định: 123 (nếu muốn đăng nhập).');
      window.location.href = 'student-dashboard.html';
    });
  }

  // populate course select for register page & quick register
  function populateRegisterSelect(){
    const sel = q('#regCourse') || q('#qc_course');
    if (!sel) return;
    const courses = read(LS_COURSES,[]);
    sel.innerHTML = `<option value="">Chọn khóa học</option>` + courses.map(c=>`<option value="${c.name}">${c.name} — ${c.level}</option>`).join('');
  }

  // quick contact form handling (new)
  function handleQuickContact(){
    const form = q('#quickContactForm');
    if (!form) return;
    form.addEventListener('submit', function(e){
      e.preventDefault();
      const name = q('#qc_name').value.trim();
      const phone = q('#qc_phone').value.trim();
      const email = q('#qc_email').value.trim();
      const course = q('#qc_course').value || '';
      if (!name || !phone) { alert('Vui lòng nhập tên và số điện thoại'); return; }
      const arr = read(LS_CONTACTS,[]);
      const rec = { id: 'CM_'+Math.random().toString(36).slice(2,8), name, phone, email, course, date: new Date().toISOString().split('T')[0] };
      arr.push(rec);
      write(LS_CONTACTS, arr);
      alert('Cảm ơn! Chúng tôi sẽ liên hệ với bạn sớm.');
      form.reset();
    });
    const btnClear = q('#qc_clear');
    if (btnClear) btnClear.addEventListener('click', function(){ form.reset(); });
  }

  // export students CSV (kept)
  function exportStudentsCSV(){
    const students = read(LS_STUDENTS,[]);
    if (!students.length) { alert('Không có học viên'); return; }
    const rows = [['id','name','email','phone','course','date']];
    students.forEach(s => rows.push([s.id||'', s.name||'', s.email||'', s.phone||'', s.course||'', s.date||'']));
    const csv = rows.map(r => r.map(c => `"${String(c).replace(/"/g,'""')}"`).join(',')).join('\r\n');
    const blob = new Blob(["\uFEFF", csv], { type:'text/csv;charset=utf-8;' });
    const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = 'students.csv';
    document.body.appendChild(link); link.click(); link.remove();
  }

  // expose used functions on window
  window.site = {
    renderHomepage,
    renderCoursesList,
    renderCourseDetail,
    renderNewsList,
    renderNewsDetail,
    handleRegister,
    populateRegisterSelect,
    exportStudentsCSV
  };

  // auto-run appropriate renderer based on markers in DOM
  document.addEventListener('DOMContentLoaded', function(){
    if (q('#hero')) renderHomepage();
    if (q('#coursesList')) renderCoursesList();
    if (q('#courseDetail')) renderCourseDetail();
    if (q('#newsList')) renderNewsList();
    if (q('#newsDetail')) renderNewsDetail();
    if (q('#registerForm')) { populateRegisterSelect(); handleRegister(); }
    // extra for index quick form / selects
    if (q('#qc_course') || q('#quickContactForm')) { populateRegisterSelect(); handleQuickContact(); }
  });
})();
/* === UI helpers: toast, confirm modal, mobile nav toggle, safeThumb === */
(function(){
  // Toast container
  if (!document.querySelector('.toast-wrap')) {
    const toastWrap = document.createElement('div'); toastWrap.className='toast-wrap';
    document.body.appendChild(toastWrap);
  }
  window.showToast = function(msg, timeout=3000){
    const toastWrap = document.querySelector('.toast-wrap');
    const t = document.createElement('div'); t.className='toast'; t.textContent = msg;
    toastWrap.appendChild(t);
    setTimeout(()=>{ t.style.transition='all .35s'; t.style.opacity = 0; t.style.transform='translateX(20px)'; setTimeout(()=>t.remove(),400)}, timeout);
  };

  // Confirm modal (promise)
  window.confirmModal = function(message='Bạn có chắc?'){
    return new Promise(resolve=>{
      const backdrop = document.createElement('div'); backdrop.className='modal-backdrop';
      const modal = document.createElement('div'); modal.className='modal';
      modal.innerHTML = `<h3 style="margin:0 0 10px">Xác nhận</h3><p style="color:var(--muted)">${message}</p>
      <div style="display:flex;gap:10px;justify-content:flex-end;margin-top:16px">
        <button id="mCancel" class="btn ghost">Hủy</button>
        <button id="mOk" class="btn primary">Xác nhận</button>
      </div>`;
      backdrop.appendChild(modal); document.body.appendChild(backdrop);
      modal.querySelector('#mCancel').onclick = ()=>{ backdrop.remove(); resolve(false) };
      modal.querySelector('#mOk').onclick = ()=>{ backdrop.remove(); resolve(true) };
    });
  };

  // Mobile nav toggle safe binding
  const navToggle = document.getElementById('navToggle');
  const mainNav = document.getElementById('mainNav');
  if(navToggle && mainNav){
    navToggle.addEventListener('click', ()=> mainNav.classList.toggle('open'));
  }

  // safe thumbnail helper (no op if existing)
  if (!window.svgPlaceholder) {
    window.svgPlaceholder = function(label, w=320, h=200){
      const bg = '#eaf2ff';
      const t = label ? label.replace(/&/g,'&amp;') : 'Course';
      const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'><rect width='100%' height='100%' fill='${bg}'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' font-family='Arial, Helvetica, sans-serif' font-size='18' fill='#0b63d6'>${t}</text></svg>`;
      return 'data:image/svg+xml;charset=utf8,' + encodeURIComponent(svg);
    };
  }

})();
/* ----- JS bổ trợ nhẹ — append vào cuối site.js ----- */
try {
  // Cập nhật năm trong footer (an toàn)
  var _yEl = document.getElementById('year');
  if(_yEl) _yEl.textContent = new Date().getFullYear();
} catch(e){ /* ignore harmless */ }

try {
  // Nav toggle fallback (không can thiệp logic site.js)
  var _navToggle = document.getElementById('navToggle');
  if(_navToggle){
    _navToggle.addEventListener('click', function(){
      var mainNav = document.getElementById('mainNav');
      if(mainNav) mainNav.classList.toggle('open');
      this.classList.toggle('open');
    });
  }
} catch(e){}
