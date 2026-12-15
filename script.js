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
    ".section-heading, .about-copy, .fact-card, .experience-entry, .skill-group, .project-card, .game, .contact-inner > *",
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

/* ---------- Shared helpers ---------- */
const mailLink = document.querySelector('a[href^="mailto:"]');
const contactAddress = mailLink ? mailLink.getAttribute("href").slice("mailto:".length) : "";
const toastEl = document.querySelector(".toast");
let toastTimer = null;

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("is-visible"), 2200);
}

async function copyEmail() {
  try {
    await navigator.clipboard.writeText(contactAddress);
    showToast("Email copied to clipboard");
  } catch {
    if (mailLink) mailLink.click();
  }
}

function goTo(hash) {
  const target = document.querySelector(hash);
  if (!target) return;
  if (window.location.hash !== hash) history.pushState(null, "", hash);
  scrollToSlide(target);
}

function toggleTheme() {
  applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark", true);
}

document.querySelector(".copy-email")?.addEventListener("click", copyEmail);

/* ---------- Command menu ---------- */
const palette = document.querySelector(".palette");
const paletteInput = palette.querySelector(".palette-input");
const paletteList = palette.querySelector(".palette-list");
const paletteTrigger = document.querySelector(".palette-trigger");
const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
document.querySelectorAll(".palette-kbd").forEach((kbd) => { kbd.textContent = isMac ? "⌘K" : "Ctrl K"; });

const commands = [
  { label: "About", group: "Go to", run: () => goTo("#about") },
  { label: "Experience", group: "Go to", run: () => goTo("#experience") },
  { label: "Projects", group: "Go to", run: () => goTo("#projects") },
  { label: "Skills", group: "Go to", run: () => goTo("#skills") },
  { label: "Play: Squash the flaky tests", group: "Go to", keywords: "game", run: () => goTo("#play") },
  { label: "Contact", group: "Go to", run: () => goTo("#contact") },
  { label: "Copy email address", group: "Contact", run: copyEmail },
  { label: "Open résumé", group: "Link", keywords: "resume cv pdf", run: () => window.open("./assets/resume.pdf", "_blank", "noopener") },
  { label: "Open GitHub", group: "Link", run: () => window.open("https://github.com/FaiyadGT", "_blank", "noopener") },
  { label: "Open LinkedIn", group: "Link", run: () => window.open("https://www.linkedin.com/in/faiyadc/", "_blank", "noopener") },
  { label: "Toggle dark mode", group: "Theme", keywords: "light theme", run: toggleTheme },
  { label: "Run tests on this page", group: "Fun", keywords: "test suite", run: () => openTests() },
];
let visibleCommands = commands;
let activeIndex = 0;

function renderPalette() {
  const query = paletteInput.value.trim().toLowerCase();
  visibleCommands = commands.filter((c) =>
    `${c.group} ${c.label} ${c.keywords || ""}`.toLowerCase().includes(query));
  activeIndex = Math.min(activeIndex, Math.max(visibleCommands.length - 1, 0));
  paletteList.replaceChildren();
  if (!visibleCommands.length) {
    const empty = document.createElement("li");
    empty.className = "palette-empty";
    empty.textContent = "No matching commands";
    paletteList.append(empty);
    paletteInput.removeAttribute("aria-activedescendant");
    return;
  }
  visibleCommands.forEach((command, index) => {
    const li = document.createElement("li");
    li.id = `cmd-${index}`;
    li.setAttribute("role", "option");
    const label = document.createElement("span");
    label.className = "palette-label";
    label.textContent = command.label;
    const group = document.createElement("span");
    group.className = "palette-group";
    group.textContent = command.group;
    li.append(label, group);
    li.addEventListener("click", () => runCommand(command));
    li.addEventListener("pointermove", () => {
      if (activeIndex !== index) { activeIndex = index; updateActive(); }
    });
    paletteList.append(li);
  });
  updateActive();
}

function updateActive() {
  [...paletteList.children].forEach((li, index) => li.setAttribute("aria-selected", String(index === activeIndex)));
  const active = paletteList.children[activeIndex];
  if (active?.id) {
    paletteInput.setAttribute("aria-activedescendant", active.id);
    active.scrollIntoView({ block: "nearest" });
  }
}

function openPalette() {
  if (palette.open) return;
  paletteInput.value = "";
  activeIndex = 0;
  renderPalette();
  palette.showModal();
  paletteInput.focus();
}

function runCommand(command) {
  palette.close();
  command.run();
}

paletteInput.addEventListener("input", () => { activeIndex = 0; renderPalette(); });
paletteInput.addEventListener("keydown", (event) => {
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    const count = visibleCommands.length;
    if (count) activeIndex = (activeIndex + (event.key === "ArrowDown" ? 1 : -1) + count) % count;
    updateActive();
  } else if (event.key === "Enter" && visibleCommands[activeIndex]) {
    event.preventDefault();
    runCommand(visibleCommands[activeIndex]);
  }
});
palette.addEventListener("click", (event) => { if (event.target === palette) palette.close(); });
paletteTrigger.addEventListener("click", openPalette);
document.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    if (palette.open) palette.close(); else openPalette();
  }
});

/* ---------- Page test suite ---------- */
const testRunner = document.querySelector(".test-runner");
const testList = testRunner.querySelector(".test-list");
const testSummary = testRunner.querySelector(".test-summary");
let testRun = 0;

class Skip extends Error {}
function assert(condition, message) { if (!condition) throw new Error(message); }

function parseRgb(value) {
  return value.match(/[\d.]+/g).slice(0, 3).map(Number);
}
function luminance([r, g, b]) {
  const channel = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}
function contrast(a, b) {
  const [hi, lo] = [luminance(parseRgb(a)), luminance(parseRgb(b))].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const pageTests = [
  ["every nav link points to a real section", () => {
    const broken = sectionLinks.filter((link) => !document.querySelector(link.hash));
    assert(!broken.length, `missing: ${broken.map((l) => l.hash).join(", ")}`);
  }],
  ["every section has a heading", () => {
    const bare = [...document.querySelectorAll("main section")].filter((s) => !s.querySelector("h1, h2"));
    assert(!bare.length, `${bare.length} section(s) without a heading`);
  }],
  ["all images loaded", () => {
    const broken = [...document.images].filter((img) => !img.complete || !img.naturalWidth);
    assert(!broken.length, `${broken.length} image(s) failed`);
  }],
  ["images have alt text", () => {
    assert([...document.images].every((img) => img.hasAttribute("alt")), "an image is missing alt");
  }],
  ["external links open safely", () => {
    const unsafe = [...document.querySelectorAll('a[target="_blank"]')].filter((a) => !/noopener/.test(a.rel));
    assert(!unsafe.length, `${unsafe.length} link(s) missing rel="noopener"`);
  }],
  ["every button has an accessible name", () => {
    const unnamed = [...document.querySelectorAll("button")].filter((b) => !(b.getAttribute("aria-label") || b.textContent.trim()));
    assert(!unnamed.length, `${unnamed.length} unnamed button(s)`);
  }],
  ["body text meets WCAG AA contrast", () => {
    const ratio = contrast(getComputedStyle(document.querySelector(".about-copy")).color, getComputedStyle(document.body).backgroundColor);
    assert(ratio >= 4.5, `ratio ${ratio.toFixed(2)}:1`);
    return `${ratio.toFixed(1)}:1`;
  }],
  ["primary button meets WCAG AA contrast", () => {
    const style = getComputedStyle(document.querySelector(".hero .button-primary"));
    const ratio = contrast(style.color, style.backgroundColor);
    assert(ratio >= 4.5, `ratio ${ratio.toFixed(2)}:1`);
    return `${ratio.toFixed(1)}:1`;
  }],
  ["theme toggle switches and switches back", () => {
    const before = document.documentElement.dataset.theme;
    const other = before === "dark" ? "light" : "dark";
    applyTheme(other);
    const switched = document.documentElement.dataset.theme === other
      && themeToggle.getAttribute("aria-pressed") === String(other === "dark");
    applyTheme(before);
    assert(switched, "theme did not change");
    assert(document.documentElement.dataset.theme === before, "theme did not restore");
  }],
  ["résumé PDF is reachable", async () => {
    if (location.protocol === "file:") throw new Skip("needs a web server");
    const response = await fetch("./assets/resume.pdf", { method: "HEAD", cache: "no-store" });
    assert(response.ok, `HTTP ${response.status}`);
  }],
];

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, reducedMotion.matches ? 0 : ms));

async function runTests() {
  const run = ++testRun;
  testList.replaceChildren();
  testSummary.textContent = "Running…";
  const counts = { pass: 0, fail: 0, skip: 0 };
  const started = performance.now();

  for (const [name, test] of pageTests) {
    await wait(130);
    if (run !== testRun || !testRunner.open) return;
    const t0 = performance.now();
    let state = "pass";
    let detail = "";
    try {
      detail = (await test()) || "";
    } catch (error) {
      state = error instanceof Skip ? "skip" : "fail";
      detail = error.message;
    }
    const ms = performance.now() - t0;
    counts[state] += 1;

    const li = document.createElement("li");
    li.className = `is-${state}`;
    const status = document.createElement("span");
    status.className = "test-status";
    status.textContent = { pass: "✓", fail: "✗", skip: "–" }[state];
    const label = document.createElement("span");
    label.className = "test-name";
    label.textContent = state === "pass" && detail ? `${name} (${detail})` : name;
    const time = document.createElement("span");
    time.className = "test-time";
    time.textContent = state === "skip" ? "skipped" : `${ms < 1 ? "<1" : Math.round(ms)}ms`;
    li.append(status, label, time);
    if (state !== "pass" && detail) {
      const note = document.createElement("span");
      note.className = "test-detail";
      note.textContent = detail;
      li.append(note);
    }
    testList.append(li);
  }

  const seconds = ((performance.now() - started) / 1000).toFixed(2);
  testSummary.innerHTML = `<span class="pass">${counts.pass} passed</span>`
    + (counts.fail ? `, <span class="fail">${counts.fail} failed</span>` : "")
    + (counts.skip ? `, ${counts.skip} skipped` : "")
    + ` in ${seconds}s`;
}

function openTests() {
  if (!testRunner.open) testRunner.showModal();
  runTests();
}

testRunner.querySelector(".dialog-close").addEventListener("click", () => testRunner.close());
testRunner.querySelector(".test-rerun").addEventListener("click", runTests);
testRunner.addEventListener("click", (event) => { if (event.target === testRunner) testRunner.close(); });
document.querySelector(".run-tests")?.addEventListener("click", openTests);

/* ---------- Card spotlight ---------- */
if (window.matchMedia("(hover: hover)").matches) {
  document.querySelectorAll(".project-card, .skill-group").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
      card.style.setProperty("--my", `${event.clientY - rect.top}px`);
    });
  });
}

/* ---------- Game: Squash the flaky tests ---------- */
(() => {
  const game = document.querySelector(".game");
  if (!game) return;
  const board = game.querySelector(".game-board");
  const startButton = game.querySelector(".game-start");
  const startLabel = startButton.firstChild;
  const scoreEl = game.querySelector(".game-score");
  const bestEl = game.querySelector(".game-best");
  const livesEl = game.querySelector(".game-lives");
  const statusEl = game.querySelector(".game-status");
  const names = [
    "auth.login", "cart.total", "api.retry", "db.migrate",
    "ui.navbar", "search.query", "pay.refund", "user.signup",
    "cache.evict", "img.resize", "jobs.queue", "mail.send",
    "theme.dark", "feed.paginate", "upload.chunk", "session.expire",
  ];
  const MAX_LIVES = 3;
  const BEST_KEY = "faiyad-flaky-best";
  let best = 0;
  try { best = Number(localStorage.getItem(BEST_KEY)) || 0; } catch {}
  bestEl.textContent = best;

  const cells = names.map((name) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "game-cell";
    button.setAttribute("aria-label", `${name}, passing`);
    const icon = document.createElement("span");
    icon.className = "cell-icon";
    icon.setAttribute("aria-hidden", "true");
    const label = document.createElement("span");
    label.className = "cell-name";
    label.textContent = name.replace(".", ".\u200b"); // let long names wrap after the dot
    const timer = document.createElement("span");
    timer.className = "cell-timer";
    button.append(icon, label, timer);
    board.append(button);
    return { name, button, timeout: null };
  });

  let running = false;
  let score = 0;
  let lives = MAX_LIVES;
  let spawnTimer = null;

  // Gets faster as the score climbs, down to a floor.
  const spawnDelay = () => Math.max(380, 950 * 0.96 ** score);
  const failWindow = () => Math.max(750, 1600 * 0.97 ** score);

  function renderLives() {
    [...livesEl.children].forEach((dot, i) => dot.classList.toggle("is-lost", i >= lives));
    livesEl.setAttribute("aria-label", `${lives} of ${MAX_LIVES}`);
  }

  function setPassing(cell) {
    clearTimeout(cell.timeout);
    cell.timeout = null;
    cell.button.classList.remove("is-failing");
    cell.button.setAttribute("aria-label", `${cell.name}, passing`);
  }

  function failRandomCell() {
    const idle = cells.filter((c) => !c.timeout);
    if (idle.length) {
      const cell = idle[Math.floor(Math.random() * idle.length)];
      const windowMs = failWindow();
      cell.button.style.setProperty("--window", `${windowMs}ms`);
      cell.button.classList.remove("is-fixed", "is-missed");
      void cell.button.offsetWidth; // restart the timer animation
      cell.button.classList.add("is-failing");
      cell.button.setAttribute("aria-label", `${cell.name}, failing. Press to fix`);
      cell.timeout = setTimeout(() => miss(cell), windowMs);
    }
    spawnTimer = setTimeout(failRandomCell, spawnDelay());
  }

  function fix(cell) {
    if (!running || !cell.timeout) return;
    setPassing(cell);
    score += 1;
    scoreEl.textContent = score;
    cell.button.classList.add("is-fixed");
    setTimeout(() => cell.button.classList.remove("is-fixed"), 350);
  }

  function miss(cell) {
    setPassing(cell);
    cell.button.classList.add("is-missed");
    lives -= 1;
    renderLives();
    if (lives <= 0) endGame();
  }

  function start() {
    cells.forEach(setPassing);
    score = 0;
    lives = MAX_LIVES;
    scoreEl.textContent = "0";
    renderLives();
    running = true;
    game.classList.add("is-running");
    startButton.disabled = true;
    startLabel.textContent = "Build running ";
    statusEl.textContent = "Build running…";
    spawnTimer = setTimeout(failRandomCell, 500);
  }

  function endGame(reason) {
    if (!running) return;
    running = false;
    clearTimeout(spawnTimer);
    cells.forEach(setPassing);
    game.classList.remove("is-running");
    startButton.disabled = false;
    startLabel.textContent = "Run it again ";
    const newBest = score > best;
    if (newBest) {
      best = score;
      bestEl.textContent = best;
      try { localStorage.setItem(BEST_KEY, String(best)); } catch {}
    }
    statusEl.innerHTML = reason
      || `Build failed after <strong>${score}</strong> fix${score === 1 ? "" : "es"}.${newBest && score ? " New best!" : ""}`;
  }

  // pointerdown feels snappier than click for a reaction game.
  cells.forEach((cell) => {
    cell.button.addEventListener("pointerdown", (event) => {
      if (event.button === 0) { event.preventDefault(); fix(cell); }
    });
    // Keyboard players: Enter/Space fire click with detail 0.
    cell.button.addEventListener("click", (event) => { if (event.detail === 0) fix(cell); });
  });
  startButton.addEventListener("click", start);

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) endGame(`Paused when you left the tab. You fixed <strong>${score}</strong>.`);
  });
  // Stop if the board scrolls out of view so no lives are lost off-screen.
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) endGame(`Stopped when you scrolled away. You fixed <strong>${score}</strong>.`);
    }, { threshold: 0.2 }).observe(board);
  }
})();

console.log(`%cHi! 👋%c\nPress ${isMac ? "⌘K" : "Ctrl K"} for the command menu, or run the page's test suite from the footer.`,
  "font: 600 16px system-ui", "font: 13px system-ui; color: #6e6e73");
