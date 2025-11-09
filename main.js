console.log("✅ main.js đã được load!");
// ============================
// TIN TỨC & SỰ KIỆN PAGE
// ============================
if (document.getElementById('newsList')) {

  const newsData = [
    {
      id: 1,
      title: "Workshop: Giao tiếp tiếng Anh cùng giáo viên bản ngữ",
      date: "12/11/2025",
      img: "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1000&q=80",
      desc: "Buổi workshop đặc biệt giúp học viên luyện phản xạ tiếng Anh tự nhiên cùng giáo viên bản ngữ.",
      content: `
        Buổi workshop này được tổ chức miễn phí dành cho tất cả học viên đăng ký trước ngày 10/11.
        <br><br>
        Nội dung gồm: Luyện nói, kỹ năng phản xạ, cách phát âm chuẩn, và giao lưu cùng giáo viên người Anh.
        <br><br>
        <strong>Thời gian:</strong> 12/11/2025 (09:00 - 11:00)<br>
        <strong>Địa điểm:</strong> Hội trường Trung tâm Ngoại ngữ Center.
      `
    },
    {
      id: 2,
      title: "Khai giảng khóa Tiếng Nhật N4 tháng 12",
      date: "05/12/2025",
      img: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=1000&q=80",
      desc: "Khóa học tiếng Nhật N4 khai giảng tháng 12 với giáo viên người Nhật và giáo trình Minna no Nihongo.",
      content: `
        Lớp N4 giúp học viên củng cố kiến thức cơ bản, tăng vốn từ vựng và luyện hội thoại thực tế.
        <br><br>
        Học viên sẽ được kiểm tra đầu vào và tư vấn lộ trình học phù hợp.
        <br><br>
        <strong>Khai giảng:</strong> 05/12/2025<br>
        <strong>Thời lượng:</strong> 12 tuần, 3 buổi/tuần.
      `
    },
    {
      id: 3,
      title: "Ưu đãi 20% học phí dịp cuối năm",
      date: "20/11/2025",
      img: "https://images.unsplash.com/photo-1523580846011-d3a5bc25702b?auto=format&fit=crop&w=1000&q=80",
      desc: "Trung tâm dành tặng ưu đãi đặc biệt 20% cho tất cả học viên đăng ký khóa mới trong tháng 11–12.",
      content: `
        Ưu đãi áp dụng cho tất cả các khóa học tiếng Anh, Nhật, Hàn, Trung.<br><br>
        Học viên có thể đăng ký trực tiếp tại quầy hoặc qua website.<br><br>
        <strong>Thời gian áp dụng:</strong> 20/11 – 31/12/2025.
      `
    }
  ];

  const newsList = document.getElementById('newsList');
  const searchInput = document.getElementById('newsSearch');

  function renderNews(list) {
    newsList.innerHTML = list.map(n => `
      <div class="news-card" data-id="${n.id}">
        <img src="${n.img}" alt="${n.title}">
        <div class="news-info">
          <h3>${n.title}</h3>
          <p class="news-date"><i class="fa fa-calendar"></i> ${n.date}</p>
          <p>${n.desc}</p>
          <button class="btn-main small" onclick="openNews(${n.id})">Đọc thêm</button>
        </div>
      </div>
    `).join('');
  }

  renderNews(newsData);

  // Tìm kiếm tin tức thật
  searchInput.addEventListener('input', () => {
    const keyword = searchInput.value.toLowerCase();
    const filtered = newsData.filter(n =>
      n.title.toLowerCase().includes(keyword) ||
      n.desc.toLowerCase().includes(keyword) ||
      n.content.toLowerCase().includes(keyword)
    );
    renderNews(filtered);
  });

  // Popup xem chi tiết bài viết
  window.openNews = function (id) {
    const item = newsData.find(n => n.id === id);
    if (!item) return;
    document.getElementById('modalImage').src = item.img;
    document.getElementById('modalTitle').textContent = item.title;
    document.getElementById('modalDate').textContent = item.date;
    document.getElementById('modalBody').innerHTML = item.content;
    document.getElementById('newsModal').classList.remove('hidden');
  };

  document.getElementById('closeNewsModal').addEventListener('click', () => {
    document.getElementById('newsModal').classList.add('hidden');
  });
}
// ============================
// CONTACT PAGE LOGIC
// ============================
if (document.getElementById('contactForm')) {
  const contactForm = document.getElementById('contactForm');

  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('contactName').value.trim();
    const email = document.getElementById('contactEmail').value.trim();
    const message = document.getElementById('contactMessage').value.trim();

    // Kiểm tra dữ liệu
    if (name === '' || email === '' || message === '') {
      alert('⚠️ Vui lòng nhập đầy đủ thông tin bắt buộc!');
      return;
    }

    const emailRegex = /^[^ ]+@[^ ]+\.[a-z]{2,3}$/;
    if (!emailRegex.test(email)) {
      alert('❌ Email không hợp lệ!');
      return;
    }

    alert(`✅ Cảm ơn ${name}!\nChúng tôi đã nhận được liên hệ của bạn và sẽ phản hồi sớm.`);
    contactForm.reset();
  });

  // Nút trở về đầu trang
  const backToTop = document.getElementById('backToTop');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 200) backToTop.classList.add('show');
    else backToTop.classList.remove('show');
  });
  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}
// ============================
// LOGIN PAGE LOGIC
// ============================
if (document.getElementById('loginForm')) {
  const loginForm = document.getElementById('loginForm');
  const errorMsg = document.getElementById('loginError');

  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value.trim();

    if (username === 'admin' && password === '123') {
      localStorage.setItem('isLoggedIn', 'true');
      window.location.href = 'admin-dashboard.html';
    } else {
      errorMsg.textContent = '❌ Sai tài khoản hoặc mật khẩu!';
      errorMsg.style.opacity = '1';
      setTimeout(() => errorMsg.style.opacity = '0', 2500);
    }
  });
}

// ============================
// ADMIN PAGE PROTECTION
// ============================
if (window.location.pathname.includes('admin-dashboard.html')) {
  const loggedIn = localStorage.getItem('isLoggedIn');
  if (loggedIn !== 'true') {
    window.location.href = 'login.html';
  }
}
// ============================
// COURSES PAGE DATA + LOGIC
// ============================

if (document.getElementById('courseList')) {
  // Danh sách khóa học mẫu (bạn có thể thêm/sửa tùy ý)
  const courses = [
    {
      id: "A1",
      name: "Tiếng Anh A1 – Căn bản",
      level: "A1",
      price: 1500000,
      img: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1000&q=80",
      desc: "Khóa học căn bản giúp người mới bắt đầu làm quen với tiếng Anh giao tiếp cơ bản."
    },
    {
      id: "B1",
      name: "Tiếng Anh B1 – Trung cấp",
      level: "B1",
      price: 2000000,
      img: "https://images.unsplash.com/photo-1513258496099-48168024aec0?auto=format&fit=crop&w=1000&q=80",
      desc: "Củng cố ngữ pháp và phát triển kỹ năng nghe – nói – đọc – viết ở trình độ trung cấp."
    },
    {
      id: "N5",
      name: "Tiếng Nhật N5 – Nhập môn",
      level: "N5",
      price: 2200000,
      img: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=1000&q=80",
      desc: "Làm quen với bảng chữ cái, từ vựng và ngữ pháp căn bản trong tiếng Nhật."
    }
  ];

  const courseList = document.getElementById("courseList");
  const searchInput = document.getElementById("searchInput");
  const levelFilter = document.getElementById("levelFilter");

  // Hàm render danh sách khóa học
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
            <button class="register-btn" data-course="${c.name}">
              <i class="fa fa-edit"></i> Đăng ký
            </button>
          </div>
        </div>`
      )
      .join("");
  }

  // Render danh sách ban đầu
  renderCourses(courses);

  // Lọc và tìm kiếm thật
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
}

// ============================
// POPUP ĐĂNG KÝ KHÓA HỌC (CHUẨN)
// ============================

// Debug để kiểm tra JS đang chạy
console.log("✅ JS chạy popup đăng ký...");

const registerModal = document.getElementById("registerModal");
const registerForm = document.getElementById("registerForm");
const closeRegisterModal = document.getElementById("closeRegisterModal");
const regCourse = document.getElementById("regCourse");

// Khi click vào bất kỳ phần tử có class .register-btn
document.addEventListener("click", (e) => {
  const btn = e.target.closest(".register-btn");
  if (btn) {
    const courseName = btn.dataset.course || btn.textContent;
    regCourse.value = courseName.trim();
    registerModal.classList.add("show");
    console.log("📘 Mở popup cho khóa:", courseName);
  }
});

// Đóng popup
if (closeRegisterModal) {
  closeRegisterModal.addEventListener("click", () => {
    registerModal.classList.remove("show");
  });
}

// Gửi form
if (registerForm) {
  registerForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = document.getElementById("regName").value.trim();
    const email = document.getElementById("regEmail").value.trim();
    const phone = document.getElementById("regPhone").value.trim();
    const course = document.getElementById("regCourse").value.trim();

    if (!name || !email || !phone) {
      alert("⚠️ Vui lòng nhập đầy đủ thông tin!");
      return;
    }

    const students = JSON.parse(localStorage.getItem("students")) || [];
    students.push({ name, email, phone, course });
    localStorage.setItem("students", JSON.stringify(students));

    alert(`🎉 Cảm ơn ${name}! Bạn đã đăng ký khóa học: ${course}`);
    registerForm.reset();
    registerModal.classList.remove("show");
  });
}
