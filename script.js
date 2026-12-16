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
    ".section-heading, .about-copy, .fact-card, .experience-entry, .skill-group, .feature, .mini-project, .play-body, .contact-inner > *",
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
  { label: "Play Deploy Runner", group: "Game", keywords: "jump runner", run: () => { selectPlayTab("tab-runner"); goTo("#play"); } },
  { label: "Play Squash the flaky tests", group: "Game", keywords: "click", run: () => { selectPlayTab("tab-flaky"); goTo("#play"); } },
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
  document.querySelectorAll(".mini-project, .skill-group").forEach((card) => {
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
    clearTimeout(spawnTimer); // restarting mid-round
    cells.forEach(setPassing);
    score = 0;
    lives = MAX_LIVES;
    scoreEl.textContent = "0";
    renderLives();
    running = true;
    game.classList.add("is-running");
    startLabel.textContent = "Restart ";
    statusEl.textContent = "Build running…";
    spawnTimer = setTimeout(failRandomCell, 500);
  }

  function endGame(reason) {
    if (!running) return;
    running = false;
    clearTimeout(spawnTimer);
    cells.forEach(setPassing);
    game.classList.remove("is-running");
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

/* ---------- Play section tabs ---------- */
const playTabs = [...document.querySelectorAll('.play-tabs [role="tab"]')];

function selectPlayTab(id) {
  playTabs.forEach((tab) => {
    const selected = tab.id === id;
    tab.setAttribute("aria-selected", String(selected));
    tab.tabIndex = selected ? 0 : -1;
    document.getElementById(tab.getAttribute("aria-controls")).hidden = !selected;
  });
}

playTabs.forEach((tab, index) => {
  tab.addEventListener("click", () => selectPlayTab(tab.id));
  tab.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    const next = playTabs[(index + (event.key === "ArrowRight" ? 1 : -1) + playTabs.length) % playTabs.length];
    selectPlayTab(next.id);
    next.focus();
  });
});

/* ---------- Game: Deploy Runner ---------- */
(() => {
  const runner = document.querySelector(".runner");
  if (!runner) return;
  const panel = runner.closest(".play-panel");
  const stage = runner.querySelector(".runner-stage");
  const canvas = runner.querySelector(".runner-canvas");
  const ctx = canvas.getContext("2d");
  const overlayTitle = runner.querySelector(".runner-overlay strong");
  const overlayText = runner.querySelector(".runner-overlay span");
  const scoreEl = runner.querySelector(".runner-score");
  const bestEl = runner.querySelector(".runner-best");
  const statusEl = runner.querySelector(".runner-status");
  const startButton = runner.querySelector(".runner-start");
  const startLabel = startButton.firstChild;

  const BEST_KEY = "faiyad-runner-best";
  const SIZE = 26;            // player square, px
  const GRAVITY = 2600;       // px/s²
  const JUMP_VELOCITY = 820;  // px/s, about a 130px jump
  const SHORT_HOP = 320;      // velocity cap when the jump key is released early
  const PX_PER_METER = 30;

  let W = 0;
  let H = 0;
  let colors = {};
  let state = "idle"; // idle | running | paused | over
  let raf = null;
  let lastTime = 0;

  let best = 0;
  try { best = Number(localStorage.getItem(BEST_KEY)) || 0; } catch {}
  bestEl.textContent = `${best}m`;

  let player;
  let obstacles;
  let skyBars;
  let distance;
  let sinceSpawn;
  let nextGap;
  let speed;
  let elapsed;
  let jumpBuffer;
  let jumpHeld;
  let banner;
  let lastShownMeters;

  const groundY = () => H - 38;
  const playerX = () => Math.max(44, W * 0.1);
  const meters = () => Math.floor(distance / PX_PER_METER);

  function readColors() {
    const css = getComputedStyle(document.documentElement);
    const get = (name) => css.getPropertyValue(name).trim();
    colors = {
      text: get("--text"), muted: get("--muted"), subtle: get("--subtle"), line: get("--line"),
      chip: get("--chip-border"), surface: get("--surface"), accent: get("--accent"),
      pass: get("--pass"), fail: get("--fail"), failBg: get("--fail-bg"),
      mono: get("--mono") || "monospace",
    };
  }

  function reset() {
    player = { h: 0, vy: 0 };
    obstacles = [];
    distance = 0;
    sinceSpawn = 0;
    nextGap = 520;
    speed = 380;
    elapsed = 0;
    jumpBuffer = 0;
    jumpHeld = false;
    banner = null;
    lastShownMeters = -1;
    skyBars = Array.from({ length: 7 }, () => newSkyBar(Math.random() * W));
  }

  function newSkyBar(x) {
    return { x, y: 18 + Math.random() * Math.max(groundY() - 100, 40), w: 28 + Math.random() * 70 };
  }

  function resize() {
    const rect = stage.getBoundingClientRect();
    if (!rect.width) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = rect.width;
    H = rect.height;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!skyBars) reset();
    draw();
  }

  /* ----- spawning & physics ----- */
  function spawn() {
    const m = meters();
    const r = Math.random();
    let o;
    if (m > 250 && r < 0.22) {
      o = { type: "flaky", w: 30, h: 16, bottom: 44, phase: Math.random() * 6 };
    } else if (m > 120 && r < 0.42) {
      o = { type: "bugs", w: 50, h: 18, bottom: 0 };
    } else if (r < 0.7) {
      o = { type: "bug", w: 26, h: 18, bottom: 0 };
    } else {
      o = { type: "build", w: 22, h: 34 + Math.random() * (m > 200 ? 22 : 12), bottom: 0 };
    }
    o.x = W + 20;
    obstacles.push(o);
    sinceSpawn = 0;
    // Always leave room to land and jump again at the current speed.
    nextGap = speed * 0.72 + 70 + Math.random() * speed * 0.9;
  }

  function jump() {
    player.vy = JUMP_VELOCITY;
    jumpBuffer = 0;
  }

  function obstacleBottom(o) {
    return o.type === "flaky" ? o.bottom + Math.sin(elapsed * 5 + o.phase) * 4 : o.bottom;
  }

  function hits(o) {
    const px = playerX();
    const ob = obstacleBottom(o);
    return px + 4 < o.x + o.w - 4 && px + SIZE - 4 > o.x + 4
      && player.h + 3 < ob + o.h && player.h + SIZE - 3 > ob;
  }

  function update(dt) {
    elapsed += dt;
    speed = Math.min(900, 380 + elapsed * 9);
    const dx = speed * dt;
    distance += dx;
    sinceSpawn += dx;

    // Player
    const onGround = player.h <= 0 && player.vy <= 0;
    if (jumpBuffer > 0) {
      jumpBuffer -= dt;
      if (onGround) jump();
    }
    player.vy -= GRAVITY * dt;
    player.h += player.vy * dt;
    if (player.h <= 0) { player.h = 0; player.vy = 0; }

    // World
    if (sinceSpawn >= nextGap) spawn();
    obstacles.forEach((o) => { o.x -= dx; });
    obstacles = obstacles.filter((o) => o.x + o.w > -30);
    skyBars.forEach((bar, i) => {
      bar.x -= dx * 0.22;
      if (bar.x + bar.w < 0) skyBars[i] = newSkyBar(W + Math.random() * 120);
    });

    // Score and milestones
    const m = meters();
    if (m !== lastShownMeters) {
      lastShownMeters = m;
      scoreEl.textContent = `${m}m`;
      if (m > 0 && m % 250 === 0) banner = { text: `${m}m shipped ✓`, t: 1.4 };
    }
    if (banner) { banner.t -= dt; if (banner.t <= 0) banner = null; }

    if (obstacles.some(hits)) gameOver();
  }

  /* ----- drawing ----- */
  function rounded(x, y, w, h, r) {
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h);
  }

  function drawBug(x, top, w, h, flying) {
    const cy = top + h * 0.55;
    ctx.strokeStyle = colors.fail;
    ctx.fillStyle = colors.fail;
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    if (flying) {
      const flap = Math.abs(Math.sin(elapsed * 28)) * 6 + 2;
      ctx.globalAlpha = 0.35;
      ctx.beginPath();
      ctx.ellipse(x + w * 0.45, top - 1, 8, flap, -0.3, 0, Math.PI * 2);
      ctx.ellipse(x + w * 0.7, top - 1, 8, flap, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    } else {
      for (let i = 0; i < 3; i += 1) {
        const lx = x + 8 + i * ((w - 12) / 3);
        ctx.beginPath();
        ctx.moveTo(lx, cy);
        ctx.lineTo(lx - 3, top + h);
        ctx.stroke();
      }
    }
    ctx.beginPath();
    ctx.ellipse(x + w / 2 + 2, cy, w / 2 - 3, h * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 5, cy - 2, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + 3, cy - 6);
    ctx.lineTo(x - 2, top - 2);
    ctx.stroke();
    ctx.fillStyle = colors.surface;
    ctx.fillRect(x + 2, cy - 4, 2, 2);
  }

  function drawObstacle(o) {
    const top = groundY() - obstacleBottom(o) - o.h;
    if (o.type === "build") {
      rounded(o.x, top, o.w, o.h, 5);
      ctx.fillStyle = colors.failBg;
      ctx.fill();
      ctx.strokeStyle = colors.fail;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = colors.fail;
      ctx.font = `700 13px ${colors.mono}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("✗", o.x + o.w / 2, top + Math.min(14, o.h / 2));
    } else if (o.type === "bugs") {
      drawBug(o.x, top, 24, o.h, false);
      drawBug(o.x + 26, top, 24, o.h, false);
    } else {
      drawBug(o.x, top, o.w, o.h, o.type === "flaky");
    }
  }

  function drawPlayer() {
    const x = playerX();
    const gy = groundY();
    const y = gy - SIZE - player.h;
    const lift = Math.min(player.h, 130) / 130;

    ctx.fillStyle = colors.line;
    ctx.globalAlpha = 0.8 - lift * 0.5;
    ctx.beginPath();
    ctx.ellipse(x + SIZE / 2, gy + 2, (SIZE / 2) * (1 - lift * 0.45), 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    rounded(x, y, SIZE, SIZE, 7);
    ctx.fillStyle = state === "over" ? colors.fail : colors.accent;
    ctx.fill();

    ctx.fillStyle = colors.surface;
    ctx.strokeStyle = colors.surface;
    if (state === "over") {
      ctx.lineWidth = 2;
      [[x + 13, y + 9], [x + 19, y + 9]].forEach(([ex, ey]) => {
        ctx.beginPath();
        ctx.moveTo(ex - 2, ey - 2); ctx.lineTo(ex + 2, ey + 2);
        ctx.moveTo(ex + 2, ey - 2); ctx.lineTo(ex - 2, ey + 2);
        ctx.stroke();
      });
    } else {
      ctx.fillRect(x + 13, y + 7, 3, 6);
      ctx.fillRect(x + 19, y + 7, 3, 6);
    }
  }

  function draw() {
    if (!W) return;
    const gy = groundY();
    ctx.clearRect(0, 0, W, H);

    // Sky: drifting "lines of code"
    ctx.fillStyle = colors.chip;
    skyBars.forEach((bar) => { rounded(bar.x, bar.y, bar.w, 5, 3); ctx.fill(); });

    // Ground
    ctx.strokeStyle = colors.line;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, gy + 0.5);
    ctx.lineTo(W, gy + 0.5);
    ctx.stroke();
    ctx.fillStyle = colors.line;
    const offset = distance % 24;
    for (let x = -offset; x < W; x += 24) {
      const k = Math.round((x + distance) / 24);
      ctx.fillRect(x, gy + 9 + ((k * 7) % 3) * 6, 4 + ((k * 5) % 3) * 3, 1.5);
    }

    obstacles.forEach(drawObstacle);
    drawPlayer();

    // HUD
    ctx.fillStyle = colors.subtle;
    ctx.font = `600 12px ${colors.mono}`;
    ctx.textAlign = "right";
    ctx.textBaseline = "top";
    const pad = (n) => String(n).padStart(5, "0");
    ctx.fillText(`HI ${pad(best)}  ${pad(meters())}m`, W - 16, 14);

    if (banner) {
      ctx.globalAlpha = Math.min(1, banner.t * 2);
      ctx.fillStyle = colors.pass;
      ctx.font = `700 15px ${colors.mono}`;
      ctx.textAlign = "center";
      ctx.fillText(banner.text, W / 2, 30);
      ctx.globalAlpha = 1;
    }
  }

  /* ----- game flow ----- */
  function frame(time) {
    raf = null; // this frame has fired; schedule the next one only if still running
    if (state !== "running") return;
    if (lastTime === null) lastTime = time; // first frame after start/resume
    const dt = Math.min(Math.max((time - lastTime) / 1000, 0), 1 / 30);
    lastTime = time;
    update(dt);
    draw();
    if (state === "running") raf = requestAnimationFrame(frame);
  }

  function loop() {
    lastTime = null;
    if (!raf) raf = requestAnimationFrame(frame);
  }

  function setOverlay(title, text) {
    overlayTitle.textContent = title;
    overlayText.textContent = text;
  }

  function start() {
    readColors();
    reset();
    state = "running";
    runner.classList.add("is-running");
    scoreEl.textContent = "0m";
    statusEl.textContent = "Deploying…";
    startLabel.textContent = "Restart ";
    loop();
  }

  function pause() {
    if (state !== "running") return;
    state = "paused";
    runner.classList.remove("is-running");
    setOverlay("Paused", "Press space or tap to resume");
  }

  function resume() {
    state = "running";
    runner.classList.add("is-running");
    loop();
  }

  function gameOver() {
    state = "over";
    runner.classList.remove("is-running");
    const m = meters();
    const newBest = m > best;
    if (newBest) {
      best = m;
      bestEl.textContent = `${best}m`;
      try { localStorage.setItem(BEST_KEY, String(best)); } catch {}
    }
    draw();
    setOverlay(newBest ? `New best: ${m}m` : `Build failed at ${m}m`, "Press space or tap to try again");
    statusEl.textContent = newBest ? `New best! You shipped ${m}m.` : `Build failed at ${m}m. Best is ${best}m.`;
    startLabel.textContent = "Run again ";
  }

  function press() {
    if (state === "idle" || state === "over") start();
    else if (state === "paused") resume();
    else if (player.h <= 0 && player.vy <= 0) { jump(); jumpHeld = true; }
    else { jumpBuffer = 0.12; jumpHeld = true; }
  }

  function release() {
    if (jumpHeld && player && player.vy > SHORT_HOP) player.vy = SHORT_HOP;
    jumpHeld = false;
  }

  /* ----- input ----- */
  const JUMP_KEYS = new Set(["Space", "ArrowUp", "KeyW"]);

  function wantsKeys(event) {
    if (panel.hidden || document.querySelector("dialog[open]")) return false;
    const rect = stage.getBoundingClientRect();
    if (rect.bottom < 60 || rect.top > window.innerHeight - 60) return false;
    const target = event.target instanceof Element ? event.target : document.body;
    if (target.closest("input, textarea, [contenteditable]")) return false;
    // Let Space/Enter work on other buttons and links normally.
    if (target.closest("button, a") && !target.closest(".runner-stage")) return false;
    return true;
  }

  document.addEventListener("keydown", (event) => {
    if (!JUMP_KEYS.has(event.code) || !wantsKeys(event)) return;
    event.preventDefault();
    if (!event.repeat) press();
  });
  document.addEventListener("keyup", (event) => {
    if (JUMP_KEYS.has(event.code)) release();
  });

  stage.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    event.preventDefault();
    stage.focus({ preventScroll: true });
    press();
  });
  window.addEventListener("pointerup", release);
  window.addEventListener("pointercancel", release);

  startButton.addEventListener("click", () => {
    start();
    stage.focus({ preventScroll: true });
  });

  // Pause when the game leaves the screen, the tab, or its panel.
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) pause();
    }, { threshold: 0.4 }).observe(stage);
  }
  document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); });

  // Redraw in the new colors when the theme changes.
  new MutationObserver(() => { readColors(); draw(); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  readColors();
  if ("ResizeObserver" in window) new ResizeObserver(resize).observe(stage);
  else window.addEventListener("resize", resize);
  resize();
})();
