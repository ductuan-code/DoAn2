// ============================
// COURSE PAGE FUNCTIONALITY
// ============================

// Mẫu dữ liệu khóa học (tĩnh)
const courses = [
  {
    id: "1",
    name: "Tiếng Anh Giao Tiếp Cơ Bản",
    level: "A1",
    price: 2000000,
    desc: "Khóa học giúp bạn giao tiếp tiếng Anh tự nhiên, dễ hiểu trong cuộc sống hàng ngày.",
    img: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "2",
    name: "Tiếng Anh Trung Cấp B1",
    level: "B1",
    price: 3500000,
    desc: "Củng cố ngữ pháp và nâng cao kỹ năng nghe nói đọc viết chuẩn quốc tế.",
    img: "https://images.unsplash.com/photo-1523580846011-d3a5bc25702b?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "3",
    name: "Tiếng Nhật Sơ Cấp N5",
    level: "N5",
    price: 2800000,
    desc: "Làm quen với bảng chữ cái và hội thoại cơ bản trong tiếng Nhật.",
    img: "https://images.unsplash.com/photo-1543269865-cbf427effbad?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "4",
    name: "Tiếng Nhật Trung Cấp N4",
    level: "N4",
    price: 3200000,
    desc: "Phát triển kỹ năng nghe, nói và ngữ pháp nâng cao hơn trong tiếng Nhật.",
    img: "https://images.unsplash.com/photo-1523580846011-d3a5bc25702b?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "5",
    name: "Tiếng Anh Nâng Cao B2",
    level: "B2",
    price: 4000000,
    desc: "Rèn luyện kỹ năng học thuật và chuẩn bị cho các kỳ thi TOEIC, IELTS.",
    img: "https://images.unsplash.com/photo-1515165562835-c2b8f1e33c5d?auto=format&fit=crop&w=800&q=80"
  }
];

// ============================
// KHỞI TẠO BIẾN VÀ HÀM CHUNG
// ============================
const courseList = document.getElementById("courseList");
const searchInput = document.getElementById("searchInput");
const levelFilter = document.getElementById("levelFilter");
const modal = document.getElementById("registerModal");
const regCourse = document.getElementById("regCourse");
const regForm = document.getElementById("registerForm");
const closeModalBtn = document.getElementById("closeModal");

// ============================
// RENDER DANH SÁCH KHÓA HỌC
// ============================
function renderCourses(list) {
  courseList.innerHTML = list
    .map(
      (c) => `
      <div class="course-card" data-level="${c.level}">
        <img src="${c.img}" alt="${c.name}">
        <div class="course-info">
          <h3>${c.name}</h3>
          <p><strong>Cấp độ:</strong> ${c.level}</p>
          <p><strong>Giá:</strong> ${c.price.toLocaleString()}đ</p>
          <p class="desc">${c.desc}</p>
          <button class="btn-main small" onclick="openRegister('${c.id}')">
            <i class="fa fa-edit"></i> Đăng ký
          </button>
        </div>
      </div>`
    )
    .join("");
}

// Hiển thị danh sách ban đầu
renderCourses(courses);

// ============================
// TÌM KIẾM + LỌC CẤP ĐỘ
// ============================
function filterCourses() {
  const keyword = searchInput.value.toLowerCase();
  const level = levelFilter.value;
  const filtered = courses.filter(
    (c) =>
      c.name.toLowerCase().includes(keyword) &&
      (level === "" || c.level === level)
  );
  renderCourses(filtered);
}
searchInput.addEventListener("input", filterCourses);
levelFilter.addEventListener("change", filterCourses);

// ============================
// POPUP ĐĂNG KÝ KHÓA HỌC
// ============================
function openRegister(courseId) {
  const selectedCourse = courses.find((c) => c.id === courseId);
  if (selectedCourse) {
    // Ghi tên khóa học vào input readonly
    regCourse.value = selectedCourse.name;
    modal.classList.remove("hidden");
  }
}

// Đóng popup
closeModalBtn.addEventListener("click", () => {
  modal.classList.add("hidden");
});

// Gửi form đăng ký
regForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("regName").value.trim();
  const email = document.getElementById("regEmail").value.trim();
  const phone = document.getElementById("regPhone").value.trim();
  const course = regCourse.value.trim();

  if (!name || !email || !phone || !course) {
    alert("⚠️ Vui lòng nhập đầy đủ thông tin!");
    return;
  }

  // Lưu vào LocalStorage
  const students = JSON.parse(localStorage.getItem("students")) || [];
  students.push({
    name,
    email,
    phone,
    course,
    date: new Date().toLocaleDateString("vi-VN"),
  });
  localStorage.setItem("students", JSON.stringify(students));

  alert(`🎉 Cảm ơn ${name}! Bạn đã đăng ký khóa: ${course}`);
  regForm.reset();
  modal.classList.add("hidden");
});

// ============================
// HEADER MENU (MOBILE)
// ============================
const toggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");
toggle.addEventListener("click", () => nav.classList.toggle("show"));
