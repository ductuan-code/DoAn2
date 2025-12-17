// ===========================
// ADMIN DASHBOARD - STABLE VERSION (RESTORED)
// ===========================

// Helpers
function $(s) { return document.querySelector(s); }
function $all(s) { return document.querySelectorAll(s); }
function $id(s) { return document.getElementById(s); }

// Load/Save LocalStorage
function loadData(key) {
    return JSON.parse(localStorage.getItem(key)) || [];
}

function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

// -------------------------------
// AUTH CHECK
// -------------------------------
document.addEventListener("DOMContentLoaded", () => {
    const user = JSON.parse(localStorage.getItem("currentUser"));

    if (!user || user.role !== "admin") {
        alert("Bạn không có quyền truy cập trang này!");
        window.location.href = "login.html";
        return;
    }

    initAdmin();
});

// ================================
// MAIN INIT FUNCTION
// ================================
function initAdmin() {

    // --- Bind menu buttons ---
    const tabButtons = document.querySelectorAll(".tab-btn");
    const tabPanes = document.querySelectorAll(".tab-pane");

    tabButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            tabButtons.forEach(b => b.classList.remove("active"));
            tabPanes.forEach(p => (p.style.display = "none"));

            btn.classList.add("active");
            const tabName = btn.dataset.tab;
            document.querySelector(`.tab-pane[data-tab="${tabName}"]`).style.display = "block";
        });
    });

    // Mặc định mở tab courses
    document.querySelector('.tab-btn[data-tab="courses"]').click();


    // --- Bind logout ---
    const logoutBtn = $id("logoutBtn");
    if (logoutBtn) {
        logoutBtn.addEventListener("click", () => {
            localStorage.removeItem("currentUser");
            localStorage.removeItem("isLoggedIn");
            window.location.href = "login.html";
        });
    }

    // --- Bind Go Home ---
    const goHome = $id("goHome");
    if (goHome) {
        goHome.addEventListener("click", () => {
            window.location.href = "index.html";
        });
    }

    // --- Export Backup ---
    const exportBtn = $id("exportBackupBtn");
    if (exportBtn) {
        exportBtn.addEventListener("click", exportBackup);
    }

    // --- Import Backup ---
    const importBtn = $id("importBackupBtn");
    const importInput = $id("importFileInput");

    if (importBtn && importInput) {
        importBtn.addEventListener("click", () => importInput.click());

        importInput.addEventListener("change", (e) => {
            const file = e.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = (ev) => {
                try {
                    const json = JSON.parse(ev.target.result);
                    applyBackup(json);
                    alert("Import thành công!");
                    location.reload();
                } catch (err) {
                    alert("File JSON không hợp lệ!");
                }
            };
            reader.readAsText(file);
        });
    }

    // RENDER TABLES
    renderCourses();
    renderStudents();
    renderTeachers();
    renderSchedules();
    renderStats();
    // Bind delegated edit/delete
    bindActionEvents();
}

// ================================
// TABLE RENDER FUNCTIONS
// ================================

function renderCourses() {
    const data = loadData("courses");
    const tbody = $("#coursesTable tbody");
    if (!tbody) return;

    tbody.innerHTML = data
        .map(
            (c, idx) => `
        <tr>
            <td>${idx + 1}</td>
            <td>${c.name}</td>
            <td>${c.level}</td>
            <td>${c.price}</td>
            <td>${c.description}</td>
            <td>
                <button class="btn-sm edit action-btn" data-type="course" data-id="${c.id}">Sửa</button>
                <button class="btn-sm delete action-btn" data-type="course" data-id="${c.id}">Xóa</button>
            </td>
        </tr>
    `
        )
        .join("");
}

function renderStudents() {
    const data = loadData("students");
    const tbody = $("#studentsTable tbody");
    if (!tbody) return;

    tbody.innerHTML = data
        .map(
            (s, idx) => `
        <tr>
            <td>${idx + 1}</td>
            <td>${s.name}</td>
            <td>${s.email}</td>
            <td>${s.phone}</td>
            <td>${s.course}</td>
            <td>
                <button class="btn-sm edit action-btn" data-type="student" data-id="${s.id}">Sửa</button>
                <button class="btn-sm delete action-btn" data-type="student" data-id="${s.id}">Xóa</button>
            </td>
        </tr>
    `
        )
        .join("");
}

function renderTeachers() {
    const data = loadData("teachers");
    const tbody = $("#teachersTable tbody");
    if (!tbody) return;

    tbody.innerHTML = data
        .map(
            (t, idx) => `
        <tr>
            <td>${idx + 1}</td>
            <td>${t.name}</td>
            <td>${t.subject}</td>
            <td>${t.email}</td>
            <td>${t.phone}</td>
            <td>
                <button class="btn-sm edit action-btn" data-type="teacher" data-id="${t.id}">Sửa</button>
                <button class="btn-sm delete action-btn" data-type="teacher" data-id="${t.id}">Xóa</button>
            </td>
        </tr>
    `
        )
        .join("");
}

function renderSchedules() {
    const data = loadData("schedules");
    const tbody = $("#schedulesTable tbody");
    if (!tbody) return;

    tbody.innerHTML = data
        .map(
            (s, idx) => `
        <tr>
            <td>${idx + 1}</td>
            <td>${s.course}</td>
            <td>${s.teacher}</td>
            <td>${s.date}</td>
            <td>${s.time}</td>
            <td>${s.room}</td>
            <td>
                <button class="btn-sm edit action-btn" data-type="schedule" data-id="${s.id}">Sửa</button>
                <button class="btn-sm delete action-btn" data-type="schedule" data-id="${s.id}">Xóa</button>
            </td>
        </tr>
    `
        )
        .join("");
}

// ================================
// DELEGATED EDIT / DELETE HANDLER
// ================================
function bindActionEvents() {
    document.addEventListener("click", function (e) {
        const btn = e.target.closest(".action-btn");
        if (!btn) return;

        const type = btn.dataset.type;
        const id = btn.dataset.id;

        if (btn.classList.contains("delete")) {
            if (confirm("Bạn có chắc muốn xóa?")) {
                deleteItem(type, id);
            }
        } else if (btn.classList.contains("edit")) {
            alert("Chức năng sửa bạn tự bổ sung modal (file trước đó vẫn dùng được). ID = " + id);
        }
    });
}

// Xóa bản ghi theo type
function deleteItem(type, id) {
    const key = type + "s";
    let data = loadData(key);
    data = data.filter((x) => String(x.id) !== String(id));
    saveData(key, data);

    // Re-render table
    if (type === "course") renderCourses();
    if (type === "student") renderStudents();
    if (type === "teacher") renderTeachers();
    if (type === "schedule") renderSchedules();
}

// ================================
// BACKUP EXPORT / IMPORT
// ================================
function exportBackup() {
    const backup = {
        courses: loadData("courses"),
        students: loadData("students"),
        teachers: loadData("teachers"),
        schedules: loadData("schedules"),
    };

    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "backup.json";
    a.click();
}

function applyBackup(data) {
    saveData("courses", data.courses || []);
    saveData("students", data.students || []);
    saveData("teachers", data.teachers || []);
    saveData("schedules", data.schedules || []);
}
function renderStats() {
    const courses = loadData("courses");
    const students = loadData("students");
    const teachers = loadData("teachers");
    const schedules = loadData("schedules");

    const c = document.getElementById("statCourses");
    const s = document.getElementById("statStudents");
    const t = document.getElementById("statTeachers");
    const sc = document.getElementById("statSchedules");

    if (c) c.textContent = courses.length;
    if (s) s.textContent = students.length;
    if (t) t.textContent = teachers.length;
    if (sc) sc.textContent = schedules.length;
}

