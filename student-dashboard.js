// student-dashboard.js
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
if (!me || me.role !== 'student') {
  alert('Bạn chưa đăng nhập học viên. Chuyển về trang đăng nhập.');
  window.location.href = 'login.html';
}

document.getElementById('stuName').textContent = me.name || me.email;
document.getElementById('stuLogout').addEventListener('click', ()=>{
  localStorage.removeItem('currentUser');
  window.location.href = 'login.html';
});

// ===== LOAD DATA =====
const students = load('students');
const schedules = load('schedules');

// find student record
const myRecord =
  students.find(s => s.id === me.id) ||
  students.find(s => (s.email||'').toLowerCase() === (me.email||'').toLowerCase());

// courses
let myCourses = [];
if (myRecord) {
  if (Array.isArray(myRecord.course)) myCourses = myRecord.course;
  else if (myRecord.course) myCourses = [myRecord.course];
}

// render profile
document.getElementById('profile').innerHTML =
  `<p><strong>Họ tên:</strong> ${me.name || ''}</p>
   <p><strong>Email:</strong> ${me.email || ''}</p>`;

// render courses
if (!myCourses.length) {
  document.getElementById('myCourses').innerHTML = '<div class="muted">Bạn chưa đăng ký khóa nào.</div>';
} else {
  document.getElementById('myCourses').innerHTML =
    '<ul>' + myCourses.map(c=>`<li>${c}</li>`).join('') + '</ul>';
}

// render schedules
const mySched = schedules.filter(s => 
  myCourses.some(mc => String(mc).toLowerCase() === String(s.course).toLowerCase())
);

if (!mySched.length) {
  document.getElementById('mySchedules').innerHTML = '<div class="muted">Chưa có lịch học.</div>';
} else {
  let html = `
    <table class="table">
      <thead>
        <tr><th>Khóa</th><th>Giáo viên</th><th>Ngày</th><th>Giờ</th><th>Phòng</th></tr>
      </thead><tbody>
  `;
  mySched.forEach(s=>{
    html += `<tr>
      <td>${s.course}</td>
      <td>${s.teacher}</td>
      <td>${s.date}</td>
      <td>${s.time}</td>
      <td>${s.room}</td>
    </tr>`;
  });
  html += '</tbody></table>';
  document.getElementById('mySchedules').innerHTML = html;
}
