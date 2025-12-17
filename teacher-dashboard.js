// teacher-dashboard.js
function load(key){ 
  try{ return JSON.parse(localStorage.getItem(key)||'[]'); }
  catch(e){ return []; } 
}

function getCurrentUser(){ 
  try{ return JSON.parse(localStorage.getItem('currentUser')||'null'); }
  catch(e){ return null; } 
}

// ===== AUTH CHECK =====
const me = getCurrentUser();
if (!me || me.role !== 'teacher') {
  alert('Bạn chưa đăng nhập giáo viên. Chuyển về trang đăng nhập.');
  window.location.href = 'login.html';
}

document.getElementById('teaName').textContent = me.name || me.email;
document.getElementById('teaEmail').textContent = me.email || '';

document.getElementById('teaLogout').addEventListener('click', ()=>{
  localStorage.removeItem('currentUser');
  window.location.href = 'login.html';
});

// ===== LOAD DATA =====
const schedules = load('schedules');
const students = load('students');

// match function
function isScheduleForMe(s){
  if (!s) return false;
  const t = (s.teacher||'').toLowerCase();
  return (
    t === (me.id||'').toLowerCase() ||
    t === (me.name||'').toLowerCase() ||
    t === (me.email||'').toLowerCase()
  );
}

const mySchedules = schedules.filter(isScheduleForMe);

function renderSchedules(){
  const container = document.getElementById('myTeachSchedules');

  if (!mySchedules.length){
    container.innerHTML = '<div class="muted">Chưa có lịch dạy</div>';
    return;
  }

  let html = `
    <table class="table">
      <thead>
        <tr><th>Khóa</th><th>Ngày</th><th>Giờ</th><th>Phòng</th><th>Học viên</th></tr>
      </thead><tbody>
  `;

  mySchedules.forEach(s=>{
    const studs = students.filter(st=>{
      let c = st.course;
      if (Array.isArray(c)) return c.includes(s.course);
      return String(c||'').toLowerCase() === String(s.course||'').toLowerCase();
    });

    html += `
    <tr>
      <td>${s.course}</td>
      <td>${s.date}</td>
      <td>${s.time}</td>
      <td>${s.room}</td>
      <td><button class="btn small view-students" data-course="${encodeURIComponent(s.course)}">Xem (${studs.length})</button></td>
    </tr>`;
  });

  html += '</tbody></table>';
  container.innerHTML = html;

  // attach event
  document.querySelectorAll('.view-students').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      showStudentsModal(decodeURIComponent(btn.dataset.course));
    });
  });
}

function showStudentsModal(course){
  const modal = document.getElementById('studentsModal');
  const body = document.getElementById('modalBody');
  const title = document.getElementById('modalTitle');

  title.textContent = `Học viên — Khóa: ${course}`;

  const studs = students.filter(st=>{
    let c = st.course;
    if (Array.isArray(c)) return c.includes(course);
    return String(c||'').toLowerCase() === course.toLowerCase();
  });

  if (!studs.length){
    body.innerHTML = '<div class="muted">Không có học viên</div>';
  } else {
    body.innerHTML = '<ul>' + studs.map(s=>`<li>${s.name || s.email}</li>`).join('') + '</ul>';
  }

  modal.classList.remove('hidden');
}

document.getElementById('closeStudentsModal').addEventListener('click', ()=>{
  document.getElementById('studentsModal').classList.add('hidden');
});

renderSchedules();
