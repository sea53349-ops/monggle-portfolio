// ===== 헤더: 스크롤 시 배경 + 맨 위로 버튼 =====
const header = document.getElementById("header");
const toTop = document.querySelector(".to-top");

function onScroll() {
  const y = window.scrollY;
  header.classList.toggle("scrolled", y > 20);
  toTop.classList.toggle("show", y > 500);
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// ===== 모바일 메뉴 =====
const navToggle = document.getElementById("navToggle");
const navMenu = document.getElementById("navMenu");

navToggle.addEventListener("click", () => {
  const open = navMenu.classList.toggle("open");
  navToggle.classList.toggle("open", open);
  navToggle.setAttribute("aria-expanded", String(open));
});

navMenu.querySelectorAll("a").forEach((link) =>
  link.addEventListener("click", () => {
    navMenu.classList.remove("open");
    navToggle.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
  })
);

// ===== 현재 섹션에 맞춰 메뉴 강조 =====
const navLinks = document.querySelectorAll(".nav-link");
const sections = document.querySelectorAll("main section[id]");

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) =>
        link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`)
      );
    });
  },
  { rootMargin: "-45% 0px -50% 0px" }
);
sections.forEach((s) => sectionObserver.observe(s));

// ===== 스크롤 등장 애니메이션 + 스킬 바 =====
const revealObserver = new IntersectionObserver(
  (entries, obs) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("visible");
      entry.target.querySelectorAll(".skill-fill").forEach((bar) => {
        bar.style.width = bar.dataset.level + "%";
      });
      obs.unobserve(entry.target);
    });
  },
  { threshold: 0.15 }
);
document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

// ===== 작업물 필터 =====
const filterBtns = document.querySelectorAll(".filter-btn");
const cards = [...document.querySelectorAll(".work-card")];

filterBtns.forEach((btn) =>
  btn.addEventListener("click", () => {
    filterBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const filter = btn.dataset.filter;
    cards.forEach((card) => {
      const show = filter === "all" || card.dataset.category === filter;
      card.classList.toggle("hide", !show);
      if (show) card.classList.add("visible");
    });
  })
);

// ===== 라이트박스 =====
const lightbox = document.getElementById("lightbox");
const lbImg = document.getElementById("lbImg");
const lbCaption = document.getElementById("lbCaption");
let currentIndex = 0;
let lastFocused = null;

const visibleCards = () => cards.filter((c) => !c.classList.contains("hide"));

function showCard(index) {
  const list = visibleCards();
  currentIndex = (index + list.length) % list.length;
  const card = list[currentIndex];
  const img = card.querySelector("img");
  lbImg.src = img.src;
  lbImg.alt = img.alt;
  lbCaption.textContent = card.querySelector("h3").textContent;
}

function openLightbox(card) {
  lastFocused = document.activeElement;
  showCard(visibleCards().indexOf(card));
  lightbox.classList.add("open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  document.getElementById("lbClose").focus();
}

function closeLightbox() {
  lightbox.classList.remove("open");
  lightbox.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  if (lastFocused) lastFocused.focus();
}

cards.forEach((card) => {
  card.addEventListener("click", () => openLightbox(card));
  card.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openLightbox(card);
    }
  });
});

document.getElementById("lbClose").addEventListener("click", closeLightbox);
document.getElementById("lbPrev").addEventListener("click", () => showCard(currentIndex - 1));
document.getElementById("lbNext").addEventListener("click", () => showCard(currentIndex + 1));
lightbox.addEventListener("click", (e) => {
  if (e.target === lightbox) closeLightbox();
});
document.addEventListener("keydown", (e) => {
  if (!lightbox.classList.contains("open")) return;
  if (e.key === "Escape") closeLightbox();
  if (e.key === "ArrowLeft") showCard(currentIndex - 1);
  if (e.key === "ArrowRight") showCard(currentIndex + 1);
});

// ===== 문의 폼 (데모: 실제 전송 없음) =====
const form = document.getElementById("contactForm");
const toast = document.getElementById("toast");
let toastTimer;

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 3000);
}

function setError(input, msg) {
  const row = input.closest(".form-row");
  row.classList.toggle("invalid", Boolean(msg));
  row.querySelector(".error-msg").textContent = msg;
  return !msg;
}

function validate() {
  const { name, email, message } = form.elements;
  const ok = [
    setError(name, name.value.trim() ? "" : "이름을 입력해 주세요."),
    setError(
      email,
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()) ? "" : "올바른 이메일을 입력해 주세요."
    ),
    setError(message, message.value.trim().length >= 5 ? "" : "내용을 5자 이상 적어 주세요."),
  ];
  return ok.every(Boolean);
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!validate()) {
    showToast("입력 내용을 다시 확인해 주세요 🙏");
    return;
  }
  showToast(`${form.elements.name.value.trim()}님, 문의가 접수되었어요! (데모) 💌`);
  form.reset();
});

form.querySelectorAll("input, textarea").forEach((el) =>
  el.addEventListener("input", () => {
    if (el.closest(".form-row").classList.contains("invalid")) validate();
  })
);
