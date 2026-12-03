const projects = [
  {
    index: "01",
    category: "AI APPLICATION",
    title: "Upcode",
    status: "Live project",
    description: "A hobbyist AI assistant built around Gemini function calling. It connects a conversational interface to a curated set of Python utilities, with a FastAPI backend and an installable web experience.",
    tags: ["Python", "AI agent", "Function calling"],
    links: [
      { label: "Explore the live app ↗", url: "https://ckkoranteng16-spec.github.io/first-agent/" },
      { label: "View source code ↗", url: "https://github.com/ckkoranteng16-spec/first-agent" }
    ],
    glow: "rgba(139,92,246,.16)"
  },
  {
    index: "02",
    category: "MACHINE LEARNING",
    title: "Telco Customer Churn",
    status: "Completed",
    description: "A practical machine-learning study of how preprocessing choices influence customer churn classification, comparing Decision Tree and Logistic Regression models across different preparation strategies.",
    tags: ["Python", "Classification", "Model evaluation"],
    links: [
      { label: "View project repository ↗", url: "https://github.com/ckkoranteng16-spec/Telco-Churn-Project" }
    ],
    glow: "rgba(0,229,255,.14)"
  }
];

const grid = document.getElementById("projects-grid");

function createProjectCard(project) {
  const article = document.createElement("article");
  article.className = "project-card reveal";
  article.style.setProperty("--glow", project.glow);

  const top = document.createElement("div");
  top.className = "project-card-top";
  const category = document.createElement("span");
  category.className = "project-category";
  category.textContent = project.category;
  const status = document.createElement("span");
  status.className = "project-status";
  status.textContent = project.status;
  top.append(category, status);

  const index = document.createElement("span");
  index.className = "project-index";
  index.textContent = "PROJECT / " + project.index;

  const title = document.createElement("h3");
  title.textContent = project.title;
  const description = document.createElement("p");
  description.className = "project-description";
  description.textContent = project.description;

  const tags = document.createElement("div");
  tags.className = "project-tags";
  project.tags.forEach((tag) => {
    const item = document.createElement("span");
    item.textContent = tag;
    tags.appendChild(item);
  });

  const footer = document.createElement("div");
  footer.className = "project-footer";
  project.links.forEach((link) => {
    const anchor = document.createElement("a");
    anchor.href = link.url;
    anchor.textContent = link.label;
    anchor.target = "_blank";
    anchor.rel = "noopener noreferrer";
    footer.appendChild(anchor);
  });

  article.append(top, index, title, description, tags, footer);
  return article;
}

if (grid) {
  projects.forEach((project) => grid.appendChild(createProjectCard(project)));
}

const year = document.getElementById("current-year");
if (year) year.textContent = new Date().getFullYear();

const menuToggle = document.getElementById("menu-toggle");
const navLinks = document.getElementById("nav-links");

if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation");
    });
  });
}

const revealElements = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("is-visible"));
}

const sections = document.querySelectorAll("main section[id]");
const links = document.querySelectorAll(".nav-links a[href^='#']");
if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((link) => {
        const active = link.getAttribute("href") === "#" + entry.target.id;
        link.classList.toggle("active", active);
        if (active) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    });
  }, { rootMargin: "-35% 0px -55% 0px" });

  sections.forEach((section) => sectionObserver.observe(section));
}

// Reading progress indicator.
const progressBar = document.getElementById("scroll-progress-bar");
let progressTicking = false;
function updateReadingProgress() {
  if (!progressBar) return;
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
  progressBar.style.width = Math.min(100, Math.max(0, progress)) + "%";
  progressTicking = false;
}
window.addEventListener("scroll", () => {
  if (!progressTicking) {
    window.requestAnimationFrame(updateReadingProgress);
    progressTicking = true;
  }
}, { passive: true });
updateReadingProgress();

// Gentle pointer tilt on project cards; disabled for touch and reduced-motion users.
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
if (!reduceMotion && finePointer) {
  document.querySelectorAll(".project-card").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const bounds = card.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width;
      const y = (event.clientY - bounds.top) / bounds.height;
      const rotateY = (x - 0.5) * 4;
      const rotateX = (0.5 - y) * 4;
      card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
    });
    card.addEventListener("pointerleave", () => {
      card.style.transform = "";
    });
  });
}


// Neural network name reveal: particles connect, then assemble the full name.
(() => {
  const canvas = document.getElementById("neural-name");
  const fallback = document.querySelector(".neural-fallback");
  if (!canvas) return;

  const context = canvas.getContext("2d");
  if (!context) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const particles = [];
  let width = 0;
  let height = 0;
  let frame = 0;
  let targets = [];
  let animationId = 0;
  let resizeObserver;

  function buildTargets() {
    const offscreen = document.createElement("canvas");
    const off = offscreen.getContext("2d");
    if (!off) return [];

    offscreen.width = Math.max(1, Math.floor(width));
    offscreen.height = Math.max(1, Math.floor(height));
    const fontSize = Math.max(20, Math.min(width * 0.105, height * 0.17, 43));
    off.fillStyle = "#fff";
    off.textAlign = "center";
    off.textBaseline = "middle";
    off.font = "800 " + fontSize + "px Inter, Segoe UI, sans-serif";
    off.fillText("CHRIS BRAM", width / 2, height / 2 - fontSize * 0.48);
    off.fillText("KORANTENG", width / 2, height / 2 + fontSize * 0.62);

    const pixels = off.getImageData(0, 0, offscreen.width, offscreen.height).data;
    const points = [];
    const step = width < 420 ? 3 : 4;
    for (let y = 0; y < offscreen.height; y += step) {
      for (let x = 0; x < offscreen.width; x += step) {
        if (pixels[(y * offscreen.width + x) * 4 + 3] > 100) points.push({ x, y });
      }
    }
    return points;
  }

  function drawFinal() {
    context.clearRect(0, 0, width, height);
    particles.forEach((p, i) => {
      context.beginPath();
      context.arc(p.tx, p.ty, 1.35, 0, Math.PI * 2);
      context.fillStyle = i % 7 === 0 ? "rgba(139,92,246,.95)" : "rgba(0,229,255,.95)";
      context.fill();
    });
    if (fallback) fallback.style.opacity = "0";
  }

  function resize() {
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = bounds.width;
    height = bounds.height;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    context.setTransform(dpr, 0, 0, dpr, 0, 0);

    targets = buildTargets();
    if (!targets.length) return;

    const count = Math.min(targets.length, width < 420 ? 650 : 900);
    particles.length = 0;
    for (let i = 0; i < count; i++) {
      const target = targets[Math.floor(i * targets.length / count)];
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        tx: target.x,
        ty: target.y,
        phase: Math.random() * Math.PI * 2
      });
    }

    frame = 0;
    if (reducedMotion) drawFinal();
    else {
      if (animationId) window.cancelAnimationFrame(animationId);
      animationId = window.requestAnimationFrame(animate);
    }
  }

  function animate() {
    frame++;
    context.clearRect(0, 0, width, height);
    const assemble = Math.min(1, Math.max(0, (frame - 25) / 135));
    const eased = assemble * assemble * (3 - 2 * assemble);

    for (const p of particles) {
      const driftX = Math.sin(frame * 0.018 + p.phase) * (1 - eased) * 22;
      const driftY = Math.cos(frame * 0.015 + p.phase) * (1 - eased) * 18;
      p.x += (p.tx + driftX - p.x) * (0.025 + eased * 0.075);
      p.y += (p.ty + driftY - p.y) * (0.025 + eased * 0.075);
    }

    for (let i = 0; i < particles.length; i += 2) {
      const a = particles[i];
      for (let j = i + 1; j < Math.min(i + 9, particles.length); j += 2) {
        const b = particles[j];
        const distance = Math.hypot(a.x - b.x, a.y - b.y);
        const limit = 34 + (1 - eased) * 26;
        if (distance < limit) {
          context.beginPath();
          context.moveTo(a.x, a.y);
          context.lineTo(b.x, b.y);
          context.strokeStyle = "rgba(0,229,255," + ((1 - distance / limit) * (0.15 + eased * 0.22)) + ")";
          context.lineWidth = 0.65;
          context.stroke();
        }
      }
    }

    particles.forEach((p, i) => {
      context.beginPath();
      context.arc(p.x, p.y, 1.1 + eased * 0.35, 0, Math.PI * 2);
      context.fillStyle = i % 7 === 0 ? "rgba(139,92,246,.95)" : "rgba(0,229,255,.92)";
      context.fill();
    });

    if (fallback) fallback.style.opacity = "0";
    animationId = window.requestAnimationFrame(animate);
  }

  function startAfterFonts() {
    resize();
  }

  if ("ResizeObserver" in window) {
    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
  } else {
    window.addEventListener("resize", resize);
  }

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(startAfterFonts);
  } else {
    startAfterFonts();
  }

  window.addEventListener("pagehide", () => {
    if (animationId) window.cancelAnimationFrame(animationId);
    if (resizeObserver) resizeObserver.disconnect();
  }, { once: true });
})();
