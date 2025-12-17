// ui.js — enhancement only. Safe: runs after site.js
(function(){
  'use strict';

  // set year
  try {
    const y = document.getElementById('yearNow');
    if (y) y.textContent = new Date().getFullYear();
  } catch(e){}

  // NAV toggle for mobile
  document.addEventListener('click', function(e){
    const t = e.target;
    if (t.closest && t.closest('.nav-toggle')) {
      const nav = document.querySelector('.nav-list');
      const btn = t.closest('.nav-toggle');
      const open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
    }
  });

  // smooth scroll for anchors linking inside page
  document.querySelectorAll('a[href^="#"]').forEach(a=>{
    a.addEventListener('click', function(e){
      const href = a.getAttribute('href');
      if (href.length > 1) {
        const el = document.querySelector(href);
        if (el) {
          e.preventDefault();
          el.scrollIntoView({behavior:'smooth',block:'start'});
        }
      }
    });
  });

  // reveal on scroll & lazy images
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(ent => {
      if (ent.isIntersecting) {
        ent.target.classList.add('reveal');
        obs.unobserve(ent.target);
      }
    });
  }, {threshold: 0.12});

  document.querySelectorAll('.section, .card, .testimonial, .hero').forEach(el=>{
    observer.observe(el);
  });

  // lazy-load images
  const imgObs = new IntersectionObserver((entries, obs) => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        const img = en.target;
        const src = img.getAttribute('data-src');
        if (src) {
          img.src = src;
          img.removeAttribute('data-src');
          img.classList.remove('lazy');
        }
        obs.unobserve(img);
      }
    });
  }, {rootMargin: '120px'});

  document.querySelectorAll('img.lazy').forEach(img => imgObs.observe(img));
// Auto-update "Đăng ký" URL on course-detail page
(function () {
  const titleEl = document.getElementById('courseTitle');
  const btn = document.getElementById('btnRegister');

  // Nếu không phải trang course-detail thì thoát
  if (!titleEl || !btn) return;

  // Đợi site.js render xong (vì site.js fetch & fill dữ liệu sau DOMContentLoaded)
  const observer = new MutationObserver(() => {
    const title = titleEl.textContent.trim();
    if (title && title !== "—") {
      btn.href = "register.html?course=" + encodeURIComponent(title);
      observer.disconnect(); // Ngừng theo dõi vì đã hoàn thành
    }
  });

  observer.observe(titleEl, { childList: true, subtree: true });
})();

})();
