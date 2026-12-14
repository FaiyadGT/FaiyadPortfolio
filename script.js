const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");
const progressBar = document.querySelector(".scroll-progress span");
const themeToggle = document.querySelector(".theme-toggle");
const themeColor = document.querySelector('meta[name="theme-color"]');
const sectionLinks = [...document.querySelectorAll('.nav-links a[href^="#"]')];
const slides = [...document.querySelectorAll("main section[id]")];
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let progressFrame = null;

function getSavedTheme() {
  try {
    const savedTheme = localStorage.getItem("faiyad-theme");
    return savedTheme === "light" || savedTheme === "dark" ? savedTheme : null;
  } catch {
    return null;
  }
}

function applyTheme(theme, save = false) {
  const isDark = theme === "dark";
  document.documentElement.dataset.theme = isDark ? "dark" : "light";
  themeToggle.setAttribute("aria-pressed", String(isDark));
  themeToggle.setAttribute("aria-label", `Switch to ${isDark ? "light" : "dark"} mode`);
  themeToggle.title = `Switch to ${isDark ? "light" : "dark"} mode`;
  if (themeColor) themeColor.content = isDark ? "#141416" : "#f5f5f7";
  if (save) {
    try { localStorage.setItem("faiyad-theme", isDark ? "dark" : "light"); } catch {}
  }
}

applyTheme(document.documentElement.dataset.theme || "light");

// With no saved choice, follow the system setting as it changes.
const systemDark = window.matchMedia("(prefers-color-scheme: dark)");
systemDark.addEventListener?.("change", (event) => {
  if (!getSavedTheme()) applyTheme(event.matches ? "dark" : "light");
});

const yearEl = document.querySelector(".year");
if (yearEl) yearEl.textContent = String(new Date().getFullYear());
themeToggle.addEventListener("click", () => {
  const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(nextTheme, true);
});

function closeMenu() {
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open navigation menu");
  navLinks.classList.remove("is-open");
}

menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Open navigation menu" : "Close navigation menu");
  navLinks.classList.toggle("is-open", !isOpen);
});

navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", closeMenu);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeMenu();
});

function slideTarget(slide) {
  const offset = Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  return Math.max(0, slide.offsetTop - offset);
}

function scrollToSlide(slide) {
  if (!slide) return;
  window.scrollTo({
    top: slideTarget(slide),
    behavior: reducedMotion.matches ? "auto" : "smooth",
  });
}

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const target = document.querySelector(link.hash);
    if (!target || !slides.includes(target)) return;
    event.preventDefault();
    if (window.location.hash !== link.hash) history.pushState(null, "", link.hash);
    scrollToSlide(target);
  });
});

function updateScrollProgress() {
  progressFrame = null;
  const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollableHeight > 0 ? (window.scrollY / scrollableHeight) * 100 : 0;
  progressBar.style.width = `${progress}%`;
}

function scheduleScrollProgress() {
  if (progressFrame === null) progressFrame = requestAnimationFrame(updateScrollProgress);
}

updateScrollProgress();
window.addEventListener("scroll", scheduleScrollProgress, { passive: true });
window.addEventListener("resize", scheduleScrollProgress);

if ("IntersectionObserver" in window) {
  document.body.classList.add("js-ready");

  const revealTargets = document.querySelectorAll(
    ".section-heading, .about-copy, .fact-card, .experience-entry, .skill-group, .project-card, .contact-inner > *",
  );

  revealTargets.forEach((element, index) => {
    element.classList.add("reveal");
    if (index % 3 === 1) element.classList.add("reveal-delay-1");
    if (index % 3 === 2) element.classList.add("reveal-delay-2");
  });

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });

  revealTargets.forEach((element) => revealObserver.observe(element));

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      sectionLinks.forEach((link) => {
        if (link.hash === `#${entry.target.id}`) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    });
  }, { rootMargin: "-25% 0px -65% 0px" });

  document.querySelectorAll("main section[id]").forEach((section) => sectionObserver.observe(section));
}
