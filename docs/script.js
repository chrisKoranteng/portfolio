const projects = [
  {
    index: "01",
    category: "AI APPLICATION",
    title: "Upcode",
    status: "Live project",
    description: "A hobbyist AI assistant that connects a conversational interface to Python utilities through Gemini function calling and a FastAPI backend.",
    caseStudy: [
      { label: "Challenge", text: "Build an assistant that can do more than generate text by connecting natural-language requests to useful application functions." },
      { label: "Approach", text: "Integrated Gemini function calling with a FastAPI backend and a curated set of Python utilities, then built an installable web interface." },
      { label: "What it demonstrates", text: "AI tool integration, API design, prompt-to-tool workflows and turning an AI experiment into a usable application." }
    ],
    tags: ["Python", "AI agent", "Gemini function calling", "FastAPI"],
    links: [
      { label: "Try Upcode live ↗", url: "https://ckkoranteng16-spec.github.io/first-agent/" },
      { label: "View source code ↗", url: "https://github.com/ckkoranteng16-spec/first-agent" }
    ],
    glow: "rgba(255,212,121,.18)"
  },
  {
    index: "02",
    category: "MACHINE LEARNING",
    title: "Telco Customer Churn",
    status: "Notebook project",
    description: "An experiment investigating how data-preparation choices affect a model's ability to identify customers likely to churn.",
    caseStudy: [
      { label: "Question", text: "How do missing-value treatment, encoding, scaling and class imbalance affect churn classification?" },
      { label: "Approach", text: "Prepared the IBM Telco dataset, compared strategies for missing TotalCharges values, used scaled numerical and one-hot encoded categorical features, and evaluated Decision Tree and Logistic Regression models." },
      { label: "Recorded result", text: "In the class-weighted Logistic Regression experiment, the churn class reached an F1-score of 0.629 and recall of 0.812. The project highlights the trade-offs involved in detecting more potential churners." }
    ],
    tags: ["Python", "Scikit-learn", "Classification", "F1 & recall"],
    links: [
      { label: "Explore notebook & source ↗", url: "https://github.com/ckkoranteng16-spec/Telco-Churn-Project" }
    ],
    glow: "rgba(245,185,66,.16)"
  },
  {
    index: "03",
    category: "LEARNING ARCHIVE",
    title: "2026 — Learning & Building",
    status: "Ongoing archive",
    description: "A record of my coding practice, coursework and experiments across Python, C++, Java, web development, AI and machine learning.",
    caseStudy: [
      { label: "What's included", text: "Programming exercises, Python Gists, coursework practice and selected projects." },
      { label: "Why I keep it", text: "To document what I'm learning, keep track of the work I complete and show how my skills develop over time." },
      { label: "What to expect", text: "An evolving collection that grows as I work through new topics and build more projects." }
    ],
    tags: ["Python", "C++", "Java", "AI & ML", "Coursework"],
    links: [
      { label: "Explore the 2026 archive ↗", url: "https://github.com/chrisKoranteng/26Summary" }
    ],
    glow: "rgba(196,151,91,.18)"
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

  const caseStudy = document.createElement("div");
  caseStudy.className = "project-case-study";
  project.caseStudy.forEach((detail) => {
    const item = document.createElement("div");
    item.className = "case-study-item";
    const label = document.createElement("h4");
    label.textContent = detail.label;
    const text = document.createElement("p");
    text.textContent = detail.text;
    item.append(label, text);
    caseStudy.appendChild(item);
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

  article.append(top, index, title, description, caseStudy, tags, footer);
  return article;
}

if (grid) {
  projects.forEach((project) => grid.appendChild(createProjectCard(project)));
}

const year = document.getElementById("current-year");
if (year) year.textContent = new Date().getFullYear();

// Accessible theme switch with a remembered preference.
(() => {
  const root = document.documentElement;
  const toggle = document.getElementById("theme-toggle");
  const themeColor = document.querySelector('meta[name="theme-color"]');
  if (!toggle) return;

  function applyTheme(theme, remember) {
    const isLight = theme === "light";
    root.dataset.theme = isLight ? "light" : "dark";
    toggle.innerHTML = isLight ? '☾ <span>Dark mode</span>' : '☀ <span>Light mode</span>';
    toggle.setAttribute("aria-label", isLight ? "Switch to dark mode" : "Switch to light mode");
    toggle.setAttribute("aria-pressed", String(isLight));
    if (themeColor) themeColor.setAttribute("content", isLight ? "#F7F1E6" : "#2B1B14");
    if (remember) {
      try { localStorage.setItem("cbk-theme", isLight ? "light" : "dark"); } catch (_) {}
    }
  }

  applyTheme(root.dataset.theme === "light" ? "light" : "dark", false);
  toggle.addEventListener("click", () => {
    applyTheme(root.dataset.theme === "light" ? "dark" : "light", true);
  });
})();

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
  }
}


// Subtle pointer light fields on project cards.
(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (reduceMotion || !finePointer) return;

  document.querySelectorAll(".project-card").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const bounds = card.getBoundingClientRect();
      card.style.setProperty("--pointer-x", (event.clientX - bounds.left) + "px");
      card.style.setProperty("--pointer-y", (event.clientY - bounds.top) + "px");
    });
  });
})();
