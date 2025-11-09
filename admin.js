// admin.js
// Entire admin logic: protect page, CRUD for courses/students/teachers, reports, UI switching.
// Extended: schedules CRUD added.
// ------------------------------
// PROTECT ADMIN DASHBOARD
// ------------------------------
(function(){
  // quick check: ensure logged in
  const isAdminPath = window.location.pathname.includes('admin-dashboard.html') || location.href.endsWith('admin-dashboard.html') || document.getElementById('coursesTable');
  if (isAdminPath) {
    const loggedIn = localStorage.getItem('isLoggedIn');
    if (loggedIn !== 'true') {
      alert('⚠️ Bạn cần đăng nhập để truy cập trang quản trị.');
      window.location.href = 'login.html';
    }
  }
})();

// ------------------------------
// UTILS
// ------------------------------
function uid(prefix='id'){
  return prefix + '_' + Math.random().toString(36).slice(2,9);
}
function el(q){ return document.querySelector(q); }
function els(q){ return Array.from(document.querySelectorAll(q)); }

// ------------------------------
// APP STATE (LocalStorage keys)
// ------------------------------
const LS_COURSES = 'courses';
const LS_STUDENTS = 'students';
const LS_TEACHERS = 'teachers';
const LS_SCHEDULES = 'schedules';

// initialize data if empty (sample)
function loadData(key, sample){
  const raw = localStorage.getItem(key);
  if (!raw) {
    localStorage.setItem(key, JSON.stringify(sample || []));
    return JSON.parse(localStorage.getItem(key));
  }
  try { return JSON.parse(raw); } catch(e){ return []; }
}
function saveData(key, arr){
  localStorage.setItem(key, JSON.stringify(arr));
}

// initialize sample data (clean, you can change)
const sampleCourses = [
  { id: 'C_A1', name: 'Tiếng Anh A1 - Căn bản', level: 'A1', price: 1500000, desc: 'Lớp căn bản cho người mới bắt đầu.' },
  { id: 'C_B1', name: 'Tiếng Anh B1 - Trung cấp', level: 'B1', price: 2000000, desc: 'Nâng cao kỹ năng nghe nói.' },
  { id: 'C_N5', name: 'Tiếng Nhật N5 - Nhập môn', level: 'N5', price: 2200000, desc: 'Làm quen chữ cái và ngữ pháp cơ bản.' }
];

let courses = loadData(LS_COURSES, sampleCourses);
let students = loadData(LS_STUDENTS, []);
let teachers = loadData(LS_TEACHERS, []);
let schedules = loadData(LS_SCHEDULES, []);

// ------------------------------
// UI elements
// ------------------------------
const views = els('.view');
const menuItems = els('.menu-item');
const elCoursesTbody = el('#coursesTable tbody');
const elStudentsTbody = el('#studentsTable tbody');
const elTeachersTbody = el('#teachersTable tbody');
const elSchedulesTbody = el('#schedulesTable tbody');
const noStudentsNotice = el('#noStudents');
const noSchedulesNotice = el('#noSchedules');

const addCourseBtn = el('#addCourseBtn');
const addStudentBtn = el('#addStudentBtn');
const addTeacherBtn = el('#addTeacherBtn');
const addScheduleBtn = el('#addScheduleBtn');

const courseModal = el('#courseModal');
const studentModal = el('#studentModal');
const teacherModal = el('#teacherModal');
const scheduleModal = el('#scheduleModal');
const confirmModal = el('#confirmModal');

// course form elements
const courseForm = el('#courseForm');
const courseModalTitle = el('#courseModalTitle');
const courseNameI = el('#courseName');
const courseLevelI = el('#courseLevel');
const coursePriceI = el('#coursePrice');
const courseDescI = el('#courseDesc');
const closeCourseModal = el('#closeCourseModal');
const cancelCourse = el('#cancelCourse');

// student form elements
const studentForm = el('#studentForm');
const studentModalTitle = el('#studentModalTitle');
const studentNameI = el('#studentName');
const studentEmailI = el('#studentEmail');
const studentPhoneI = el('#studentPhone');
const studentCourseSel = el('#studentCourse');
const closeStudentModal = el('#closeStudentModal');
const cancelStudent = el('#cancelStudent');

// teacher form elements
const teacherForm = el('#teacherForm');
const teacherModalTitle = el('#teacherModalTitle');
const teacherNameI = el('#teacherName');
const teacherSubjectI = el('#teacherSubject');
const teacherEmailI = el('#teacherEmail');
const teacherPhoneI = el('#teacherPhone');
const closeTeacherModal = el('#closeTeacherModal');
const cancelTeacher = el('#cancelTeacher');

// schedule form elements (NEW)
const scheduleForm = el('#scheduleForm');
const scheduleModalTitle = el('#scheduleModalTitle');
const scheduleCourseSel = el('#scheduleCourse');
const scheduleTeacherSel = el('#scheduleTeacher');
const scheduleDateI = el('#scheduleDate');
const scheduleTimeI = el('#scheduleTime');
const scheduleRoomI = el('#scheduleRoom');
const closeScheduleModal = el('#closeScheduleModal');
const cancelSchedule = el('#cancelSchedule');


// reports elements
const totalCoursesEl = el('#totalCourses');
const totalStudentsEl = el('#totalStudents');
const totalTeachersEl = el('#totalTeachers');
const reportListsEl = el('#reportLists');

// confirm modal controls
const confirmText = el('#confirmText');
const confirmYes = el('#confirmYes');
const confirmNo = el('#confirmNo');

const goHomeBtn = el('#goHome');
const logoutBtn = el('#logoutBtn');

// ------------------------------
// VIEW SWITCHING
// ------------------------------
menuItems.forEach(mi=>{
  mi.addEventListener('click', () => {
    menuItems.forEach(m=>m.classList.remove('active'));
    mi.classList.add('active');
    const view = mi.dataset.view;
    views.forEach(v => v.id === view ? v.classList.remove('hidden') : v.classList.add('hidden'));
    // refresh data when switching
    if (view === 'studentsView') renderStudents();
    if (view === 'coursesView') renderCourses();
    if (view === 'teachersView') renderTeachers();
    if (view === 'reportsView') renderReports();
    if (view === 'scheduleView') renderSchedules();
  });
});

// go to home
if (goHomeBtn) goHomeBtn.addEventListener('click', ()=> window.location.href = 'index.html');

// logout
if (logoutBtn) logoutBtn.addEventListener('click', ()=>{
  localStorage.removeItem('isLoggedIn');
  location.href = 'login.html';
});

// ------------------------------
// RENDER FUNCTIONS
// ------------------------------
function renderCourses(){
  if(!elCoursesTbody) return;
  courses = loadData(LS_COURSES, sampleCourses);
  elCoursesTbody.innerHTML = '';
  if (courses.length === 0) {
    elCoursesTbody.innerHTML = '<tr><td colspan="5" class="muted">Chưa có khóa học.</td></tr>';
    return;
  }
  courses.forEach((c, idx)=>{
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${c.name}</td>
      <td>${c.level}</td>
      <td>${Number(c.price).toLocaleString()}</td>
      <td>${c.desc || ''}</td>
      <td>
        <button class="action-btn edit" data-id="${c.id}" data-type="course"><i class="fa fa-pen"></i> Sửa</button>
        <button class="action-btn delete" data-id="${c.id}" data-type="course"><i class="fa fa-trash"></i> Xóa</button>
      </td>
    `;
    elCoursesTbody.appendChild(tr);
  });
}

function renderStudents(){
  if(!elStudentsTbody) return;
  students = loadData(LS_STUDENTS, []);
  elStudentsTbody.innerHTML = '';
  if (students.length === 0) {
    if (noStudentsNotice) noStudentsNotice.style.display = 'block';
    elStudentsTbody.innerHTML = '';
    return;
  } else {
    if (noStudentsNotice) noStudentsNotice.style.display = 'none';
  }
  students.forEach((s, idx)=>{
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${s.name}</td>
      <td>${s.email}</td>
      <td>${s.phone}</td>
      <td>${s.course || ''}</td>
      <td>${s.date || ''}</td>
      <td>
        <button class="action-btn edit" data-index="${idx}" data-type="student"><i class="fa fa-pen"></i> Sửa</button>
        <button class="action-btn delete" data-index="${idx}" data-type="student"><i class="fa fa-trash"></i> Xóa</button>
      </td>
    `;
    elStudentsTbody.appendChild(tr);
  });
}

function renderTeachers(){
  if(!elTeachersTbody) return;
  teachers = loadData(LS_TEACHERS, []);
  elTeachersTbody.innerHTML = '';
  if (teachers.length === 0) {
    elTeachersTbody.innerHTML = '<tr><td colspan="5" class="muted">Chưa có giáo viên.</td></tr>';
    return;
  }
  teachers.forEach((t, idx)=>{
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${t.name}</td>
      <td>${t.subject}</td>
      <td>${t.email || ''}</td>
      <td>${t.phone || ''}</td>
      <td>
        <button class="action-btn edit" data-index="${idx}" data-type="teacher"><i class="fa fa-pen"></i> Sửa</button>
        <button class="action-btn delete" data-index="${idx}" data-type="teacher"><i class="fa fa-trash"></i> Xóa</button>
      </td>
    `;
    elTeachersTbody.appendChild(tr);
  });
}

// Render schedules (NEW)
function renderSchedules(){
  if(!elSchedulesTbody) return;
  schedules = loadData(LS_SCHEDULES, []);
  elSchedulesTbody.innerHTML = '';
  if (schedules.length === 0) {
    if (noSchedulesNotice) noSchedulesNotice.style.display = 'block';
    elSchedulesTbody.innerHTML = '';
    return;
  } else {
    if (noSchedulesNotice) noSchedulesNotice.style.display = 'none';
  }
  schedules.forEach((s, idx)=>{
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${s.course || ''}</td>
      <td>${s.teacher || ''}</td>
      <td>${s.date || ''}</td>
      <td>${s.time || ''}</td>
      <td>${s.room || ''}</td>
      <td>
        <button class="action-btn edit" data-index="${idx}" data-type="schedule"><i class="fa fa-pen"></i> Sửa</button>
        <button class="action-btn delete" data-index="${idx}" data-type="schedule"><i class="fa fa-trash"></i> Xóa</button>
      </td>
    `;
    elSchedulesTbody.appendChild(tr);
  });
}

function renderReports(){
  courses = loadData(LS_COURSES, sampleCourses);
  students = loadData(LS_STUDENTS, []);
  teachers = loadData(LS_TEACHERS, []);
  totalCoursesEl.textContent = courses.length;
  totalStudentsEl.textContent = students.length;
  totalTeachersEl.textContent = teachers.length;

  // small lists
  reportListsEl.innerHTML = `
    <div><strong>Khóa học:</strong> ${courses.map(c=>c.name).join(', ') || '—'}</div>
    <div style="margin-top:8px"><strong>Học viên mới:</strong> ${students.slice(-5).map(s=>s.name).join(', ') || '—'}</div>
    <div style="margin-top:8px"><strong>Giáo viên:</strong> ${teachers.map(t=>t.name).join(', ') || '—'}</div>
  `;
}

// initial render
renderCourses();
renderStudents();
renderTeachers();
renderSchedules();
renderReports();

// ------------------------------
// HELPERS: populate selects
// ------------------------------
function populateCourseSelect(){
  const list = loadData(LS_COURSES, sampleCourses);
  if (!studentCourseSel) return;
  studentCourseSel.innerHTML = '';
  if (list.length === 0) {
    studentCourseSel.innerHTML = '<option value="">(Không có khóa học)</option>';
    return;
  }
  studentCourseSel.innerHTML = list.map(c => `<option value="${c.name}">${c.name}</option>`).join('');
}
populateCourseSelect();

function populateScheduleSelects(){
  const courseList = loadData(LS_COURSES, sampleCourses);
  const teacherList = loadData(LS_TEACHERS, []);
  if (scheduleCourseSel) {
    scheduleCourseSel.innerHTML = courseList.length ? courseList.map(c => `<option value="${c.name}">${c.name}</option>`).join('') : '<option value="">(Không có khóa học)</option>';
  }
  if (scheduleTeacherSel) {
    scheduleTeacherSel.innerHTML = teacherList.length ? teacherList.map(t => `<option value="${t.name}">${t.name}</option>`).join('') : '<option value="">(Không có giáo viên)</option>';
  }
}

// ------------------------------
// MODAL OPEN / CLOSE HANDLERS
// ------------------------------
function openModal(mod){
  if (!mod) return;
  mod.classList.remove('hidden');
}
function closeModal(mod){
  if (!mod) return;
  mod.classList.add('hidden');
}

// Course modal events
addCourseBtn.addEventListener('click', ()=>{
  courseModalTitle.textContent = 'Thêm Khóa học';
  courseForm.dataset.mode = 'add';
  courseForm.dataset.id = '';
  courseNameI.value = '';
  courseLevelI.value = '';
  coursePriceI.value = '';
  courseDescI.value = '';
  openModal(courseModal);
});
closeCourseModal.addEventListener('click', ()=> closeModal(courseModal));
cancelCourse.addEventListener('click', ()=> closeModal(courseModal));

// Student modal events
addStudentBtn.addEventListener('click', ()=>{
  studentModalTitle.textContent = 'Thêm Học viên';
  studentForm.dataset.mode = 'add';
  studentForm.dataset.index = '';
  studentNameI.value = '';
  studentEmailI.value = '';
  studentPhoneI.value = '';
  populateCourseSelect();
  openModal(studentModal);
});
closeStudentModal.addEventListener('click', ()=> closeModal(studentModal));
cancelStudent.addEventListener('click', ()=> closeModal(studentModal));

// Teacher modal events
addTeacherBtn.addEventListener('click', ()=>{
  teacherModalTitle.textContent = 'Thêm Giáo viên';
  teacherForm.dataset.mode = 'add';
  teacherForm.dataset.index = '';
  teacherNameI.value = '';
  teacherSubjectI.value = '';
  teacherEmailI.value = '';
  teacherPhoneI.value = '';
  openModal(teacherModal);
});
closeTeacherModal.addEventListener('click', ()=> closeModal(teacherModal));
cancelTeacher.addEventListener('click', ()=> closeModal(teacherModal));

// Schedule modal events (NEW)
if (addScheduleBtn) addScheduleBtn.addEventListener('click', ()=>{
  scheduleModalTitle.textContent = 'Thêm Lịch học';
  scheduleForm.dataset.mode = 'add';
  scheduleForm.dataset.index = '';
  populateScheduleSelects();
  scheduleDateI.value = '';
  scheduleTimeI.value = '';
  scheduleRoomI.value = '';
  openModal(scheduleModal);
});
if (closeScheduleModal) closeScheduleModal.addEventListener('click', ()=> closeModal(scheduleModal));
if (cancelSchedule) cancelSchedule.addEventListener('click', ()=> closeModal(scheduleModal));

// Confirm modal
function askConfirm(text, cb){
  confirmText.textContent = text || 'Bạn có chắc?';
  openModal(confirmModal);
  function yes(){
    cb(true);
    cleanup();
  }
  function no(){
    cb(false);
    cleanup();
  }
  function cleanup(){
    confirmYes.removeEventListener('click', yes);
    confirmNo.removeEventListener('click', no);
    closeModal(confirmModal);
  }
  confirmYes.addEventListener('click', yes);
  confirmNo.addEventListener('click', no);
}

// ------------------------------
// CRUD LOGIC
// ------------------------------

// Courses - submit
courseForm.addEventListener('submit', (e)=>{
  e.preventDefault();
  const mode = courseForm.dataset.mode;
  const id = courseForm.dataset.id;
  const name = courseNameI.value.trim();
  const level = courseLevelI.value.trim();
  const price = Number(coursePriceI.value) || 0;
  const desc = courseDescI.value.trim();

  if (!name || !level) { alert('Vui lòng nhập tên và cấp độ'); return; }

  if (mode === 'add') {
    const newC = { id: uid('C'), name, level, price, desc };
    courses.push(newC);
  } else if (mode === 'edit') {
    const idx = courses.findIndex(c => c.id === id);
    if (idx >= 0) {
      courses[idx].name = name; courses[idx].level = level; courses[idx].price = price; courses[idx].desc = desc;
    }
  }
  saveData(LS_COURSES, courses);
  renderCourses();
  populateCourseSelect();
  renderReports();
  closeModal(courseModal);
});

// Student - submit
studentForm.addEventListener('submit', (e)=>{
  e.preventDefault();
  const mode = studentForm.dataset.mode;
  const index = studentForm.dataset.index;
  const name = studentNameI.value.trim();
  const email = studentEmailI.value.trim();
  const phone = studentPhoneI.value.trim();
  const course = studentCourseSel.value;

  if (!name || !email || !phone) { alert('Vui lòng nhập đầy đủ thông tin học viên'); return; }

  if (mode === 'add') {
    const newS = { name, email, phone, course, date: new Date().toLocaleDateString('vi-VN') };
    students.push(newS);
  } else if (mode === 'edit') {
    const idx = Number(index);
    if (students[idx]) {
      students[idx].name = name; students[idx].email = email; students[idx].phone = phone; students[idx].course = course;
    }
  }
  saveData(LS_STUDENTS, students);
  renderStudents();
  renderReports();
  closeModal(studentModal);
});

// Teacher - submit
teacherForm.addEventListener('submit', (e)=>{
  e.preventDefault();
  const mode = teacherForm.dataset.mode;
  const index = teacherForm.dataset.index;
  const name = teacherNameI.value.trim();
  const subject = teacherSubjectI.value.trim();
  const email = teacherEmailI.value.trim();
  const phone = teacherPhoneI.value.trim();

  if (!name || !subject) { alert('Vui lòng nhập tên và môn dạy'); return; }

  if (mode === 'add') {
    const newT = { name, subject, email, phone };
    teachers.push(newT);
  } else if (mode === 'edit') {
    const idx = Number(index);
    if (teachers[idx]) {
      teachers[idx].name = name; teachers[idx].subject = subject; teachers[idx].email = email; teachers[idx].phone = phone;
    }
  }
  saveData(LS_TEACHERS, teachers);
  renderTeachers();
  renderReports();
  closeModal(teacherModal);
});

// Schedule - submit (NEW)
scheduleForm.addEventListener('submit', (e)=>{
  e.preventDefault();
  const mode = scheduleForm.dataset.mode;
  const index = scheduleForm.dataset.index;
  const course = scheduleCourseSel.value;
  const teacher = scheduleTeacherSel.value;
  const date = scheduleDateI.value;
  const time = scheduleTimeI.value;
  const room = scheduleRoomI.value.trim();

  if (!course || !teacher || !date || !time || !room) { alert('Vui lòng nhập đầy đủ thông tin lịch học'); return; }

  if (mode === 'add') {
    const newS = { id: uid('SCHED'), course, teacher, date, time, room };
    schedules.push(newS);
  } else if (mode === 'edit') {
    const idx = Number(index);
    if (schedules[idx]) {
      schedules[idx].course = course;
      schedules[idx].teacher = teacher;
      schedules[idx].date = date;
      schedules[idx].time = time;
      schedules[idx].room = room;
    }
  }
  saveData(LS_SCHEDULES, schedules);
  renderSchedules();
  renderReports();
  closeModal(scheduleModal);
});

// ------------------------------
// TABLE ACTIONS (Edit / Delete) - delegated
// ------------------------------
document.addEventListener('click', function(e){
  const btn = e.target.closest('.action-btn');
  if (!btn) return;
  const type = btn.dataset.type;
  // Course actions (by id)
  if (type === 'course') {
    const id = btn.dataset.id;
    if (btn.classList.contains('edit')) {
      // open edit course modal
      const c = courses.find(x=>x.id===id); if (!c) return;
      courseModalTitle.textContent = 'Sửa Khóa học';
      courseForm.dataset.mode = 'edit'; courseForm.dataset.id = id;
      courseNameI.value = c.name; courseLevelI.value = c.level; coursePriceI.value = c.price; courseDescI.value = c.desc || '';
      openModal(courseModal);
    } else if (btn.classList.contains('delete')) {
      askConfirm('Bạn có chắc muốn xóa khóa học này?', (ok)=>{
        if (!ok) return;
        courses = courses.filter(x=>x.id!==id);
        saveData(LS_COURSES, courses);
        // optional: you may want to clean schedules or students referencing deleted course
        renderCourses(); populateCourseSelect(); renderReports();
      });
    }
  }

  // Student actions (by index)
  if (type === 'student') {
    const idx = Number(btn.dataset.index);
    if (btn.classList.contains('edit')) {
      const s = students[idx]; if (!s) return;
      studentModalTitle.textContent = 'Sửa Học viên';
      studentForm.dataset.mode = 'edit'; studentForm.dataset.index = idx;
      studentNameI.value = s.name; studentEmailI.value = s.email; studentPhoneI.value = s.phone;
      populateCourseSelect();
      studentCourseSel.value = s.course || (studentCourseSel.options[0] && studentCourseSel.options[0].value) || '';
      openModal(studentModal);
    } else if (btn.classList.contains('delete')) {
      askConfirm('Bạn có chắc muốn xóa học viên này?', (ok)=>{
        if (!ok) return;
        students.splice(idx,1);
        saveData(LS_STUDENTS, students);
        renderStudents(); renderReports();
      });
    }
  }

  // Teacher actions (by index)
  if (type === 'teacher') {
    const idx = Number(btn.dataset.index);
    if (btn.classList.contains('edit')) {
      const t = teachers[idx]; if (!t) return;
      teacherModalTitle.textContent = 'Sửa Giáo viên';
      teacherForm.dataset.mode = 'edit'; teacherForm.dataset.index = idx;
      teacherNameI.value = t.name; teacherSubjectI.value = t.subject; teacherEmailI.value = t.email; teacherPhoneI.value = t.phone;
      openModal(teacherModal);
    } else if (btn.classList.contains('delete')) {
      askConfirm('Bạn có chắc muốn xóa giáo viên này?', (ok)=>{
        if (!ok) return;
        teachers.splice(idx,1);
        saveData(LS_TEACHERS, teachers);
        renderTeachers(); renderReports();
      });
    }
  }

  // Schedule actions (by index) - NEW
  if (type === 'schedule') {
    const idx = Number(btn.dataset.index);
    if (btn.classList.contains('edit')) {
      const s = schedules[idx]; if (!s) return;
      scheduleModalTitle.textContent = 'Sửa Lịch học';
      scheduleForm.dataset.mode = 'edit'; scheduleForm.dataset.index = idx;
      populateScheduleSelects();
      scheduleCourseSel.value = s.course || (scheduleCourseSel.options[0] && scheduleCourseSel.options[0].value) || '';
      scheduleTeacherSel.value = s.teacher || (scheduleTeacherSel.options[0] && scheduleTeacherSel.options[0].value) || '';
      scheduleDateI.value = s.date || '';
      scheduleTimeI.value = s.time || '';
      scheduleRoomI.value = s.room || '';
      openModal(scheduleModal);
    } else if (btn.classList.contains('delete')) {
      askConfirm('Bạn có chắc muốn xóa lịch học này?', (ok)=>{
        if (!ok) return;
        schedules.splice(idx,1);
        saveData(LS_SCHEDULES, schedules);
        renderSchedules(); renderReports();
      });
    }
  }
});

// ------------------------------
// Save on unload (optional safety)
// ------------------------------
window.addEventListener('beforeunload', ()=>{
  saveData(LS_COURSES, courses);
  saveData(LS_STUDENTS, students);
  saveData(LS_TEACHERS, teachers);
  saveData(LS_SCHEDULES, schedules);
});
