document.documentElement.classList.add("js-ready");

const phrases = [
  "streaming LLM responses into native UI",
  "Android state with Coroutines and Flow",
  "Windows client AI with .NET surfaces",
  "agent workflows that show useful progress",
  "performance budgets for jank-free AI"
];

const dynamicText = document.querySelector("#dynamic-text");
let phraseIndex = 0;
let characterIndex = 0;
let deleting = false;

function typeLoop() {
  const phrase = phrases[phraseIndex];
  if (!dynamicText) return;

  dynamicText.textContent = phrase.slice(0, characterIndex);

  if (!deleting && characterIndex < phrase.length) {
    characterIndex += 1;
    window.setTimeout(typeLoop, 52);
    return;
  }

  if (!deleting && characterIndex === phrase.length) {
    deleting = true;
    window.setTimeout(typeLoop, 1450);
    return;
  }

  if (deleting && characterIndex > 0) {
    characterIndex -= 1;
    window.setTimeout(typeLoop, 25);
    return;
  }

  deleting = false;
  phraseIndex = (phraseIndex + 1) % phrases.length;
  window.setTimeout(typeLoop, 260);
}

typeLoop();

const header = document.querySelector("[data-header]");
window.addEventListener("scroll", () => {
  header?.classList.toggle("is-scrolled", window.scrollY > 14);
});

const reveals = document.querySelectorAll(".reveal");
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.14 }
);

reveals.forEach((element) => revealObserver.observe(element));

const metricValues = document.querySelectorAll("[data-count]");
const metricObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      animateNumber(entry.target);
      metricObserver.unobserve(entry.target);
    });
  },
  { threshold: 0.2 }
);

metricValues.forEach((element) => metricObserver.observe(element));

function animateNumber(element) {
  const target = Number.parseFloat(element.dataset.count || "0");
  const decimals = Number.isInteger(target) ? 0 : 1;
  const duration = 1300;
  const start = performance.now();

  function tick(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = target * eased;
    element.textContent = current.toLocaleString(undefined, {
      maximumFractionDigits: decimals,
      minimumFractionDigits: target === 99.9 ? 1 : 0
    });

    if (progress < 1) {
      requestAnimationFrame(tick);
    } else {
      element.textContent = target.toLocaleString(undefined, {
        maximumFractionDigits: decimals,
        minimumFractionDigits: target === 99.9 ? 1 : 0
      });
    }
  }

  requestAnimationFrame(tick);
}

const filterButtons = document.querySelectorAll("[data-filter]");
const projectCards = document.querySelectorAll(".project-card");

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    filterButtons.forEach((item) => item.classList.remove("is-active"));
    button.classList.add("is-active");

    projectCards.forEach((card) => {
      const tags = card.dataset.tags || "";
      card.classList.toggle("is-hidden", filter !== "all" && !tags.includes(filter));
    });
  });
});

const canvas = document.querySelector("#signal-canvas");
const ctx = canvas?.getContext("2d");
let width = 0;
let height = 0;
let nodes = [];
let rafId = 0;

function resizeCanvas() {
  if (!canvas || !ctx) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  nodes = createNodes(Math.max(34, Math.floor(width / 42)));
}

function createNodes(count) {
  return Array.from({ length: count }, (_, index) => ({
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - 0.5) * 0.24,
    vy: (Math.random() - 0.5) * 0.24,
    pulse: Math.random() * Math.PI * 2,
    kind: index % 5
  }));
}

function drawCanvas() {
  if (!ctx) return;
  ctx.clearRect(0, 0, width, height);

  nodes.forEach((node) => {
    node.x += node.vx;
    node.y += node.vy;
    node.pulse += 0.014;

    if (node.x < -24) node.x = width + 24;
    if (node.x > width + 24) node.x = -24;
    if (node.y < -24) node.y = height + 24;
    if (node.y > height + 24) node.y = -24;
  });

  for (let i = 0; i < nodes.length; i += 1) {
    for (let j = i + 1; j < nodes.length; j += 1) {
      const a = nodes[i];
      const b = nodes[j];
      const distance = Math.hypot(a.x - b.x, a.y - b.y);
      if (distance < 148) {
        const alpha = (1 - distance / 148) * 0.17;
        ctx.strokeStyle = `rgba(56, 189, 248, ${alpha})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }
  }

  nodes.forEach((node) => {
    const radius = 1.2 + Math.sin(node.pulse) * 0.55;
    const color =
      node.kind === 0
        ? "56, 189, 248"
        : node.kind === 1
          ? "45, 212, 191"
          : node.kind === 2
            ? "132, 204, 22"
            : node.kind === 3
              ? "245, 158, 11"
              : "217, 70, 239";
    ctx.fillStyle = `rgba(${color}, 0.56)`;
    ctx.beginPath();
    ctx.arc(node.x, node.y, Math.max(0.8, radius), 0, Math.PI * 2);
    ctx.fill();
  });

  rafId = requestAnimationFrame(drawCanvas);
}

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function startCanvas() {
  if (!canvas || !ctx || reducedMotion.matches) return;
  cancelAnimationFrame(rafId);
  resizeCanvas();
  drawCanvas();
}

window.addEventListener("resize", resizeCanvas);
startCanvas();
