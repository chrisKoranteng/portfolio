(() => {
  "use strict";

  // This script enhances the page; the content and theme remain usable without it.
  const byId = (id) => document.getElementById(id);

  // Footer year.
  const year = byId("current-year");
  if (year) year.textContent = String(new Date().getFullYear());

  // Mobile navigation.
  const menuToggle = byId("menu-toggle");
  const navLinks = byId("nav-links");

  if (menuToggle && navLinks) {
    const closeMenu = () => {
      navLinks.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation");
    };

    menuToggle.addEventListener("click", () => {
      const isOpen = !navLinks.classList.contains("open");
      navLinks.classList.toggle("open", isOpen);
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });

    document.addEventListener("click", (event) => {
      if (!navLinks.contains(event.target) && !menuToggle.contains(event.target)) closeMenu();
    });
  }

  // Scroll reveals: animate once as each element enters the viewport.
  const revealElements = document.querySelectorAll(".reveal");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealElements.forEach((element) => element.classList.add("is-visible"));
  } else if (revealElements.length) {
    // Stagger direct sibling cards/items without delaying unrelated sections.
    const groups = new Map();
    revealElements.forEach((element) => {
      const parent = element.parentElement;
      if (!groups.has(parent)) groups.set(parent, []);
      groups.get(parent).push(element);
    });

    groups.forEach((items) => {
      items.forEach((element, index) => {
        element.style.setProperty("--reveal-delay", Math.min(index * 90, 270) + "ms");
      });
    });

    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, {
      threshold: 0.14,
      rootMargin: "0px 0px -6% 0px"
    });

    revealElements.forEach((element) => revealObserver.observe(element));
  }

  // Highlight the navigation link for the section currently in view.
  const sections = document.querySelectorAll("main section[id]");
  const sectionLinks = document.querySelectorAll('.nav-links a[href^="#"]');

  const setActiveSection = (id) => {
    sectionLinks.forEach((link) => {
      const active = link.getAttribute("href") === "#" + id;
      link.classList.toggle("active", active);
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  };

  if ("IntersectionObserver" in window && sections.length && sectionLinks.length) {
    const sectionObserver = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) setActiveSection(visible.target.id);
    }, { rootMargin: "-30% 0px -55% 0px", threshold: [0, 0.1, 0.25, 0.5] });

    sections.forEach((section) => sectionObserver.observe(section));
  }

  // Reading progress indicator.
  const progressBar = byId("scroll-progress-bar");
  let progressFrame = 0;

  const updateReadingProgress = () => {
    progressFrame = 0;
    if (!progressBar) return;

    const documentHeight = document.documentElement.scrollHeight;
    const scrollable = documentHeight - window.innerHeight;
    const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    progressBar.style.width = Math.min(100, Math.max(0, progress)) + "%";
  };

  window.addEventListener("scroll", () => {
    if (progressFrame) return;
    progressFrame = window.requestAnimationFrame(updateReadingProgress);
  }, { passive: true });

  window.addEventListener("resize", updateReadingProgress, { passive: true });
  updateReadingProgress();

  // One pointer handler per project card: subtle tilt and pointer highlight.
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const pointerQuery = window.matchMedia("(hover: hover) and (pointer: fine)");

  if (!motionQuery.matches && pointerQuery.matches) {
    document.querySelectorAll(".project-card").forEach((card) => {
      card.addEventListener("pointermove", (event) => {
        const bounds = card.getBoundingClientRect();
        if (!bounds.width || !bounds.height) return;

        const x = (event.clientX - bounds.left) / bounds.width;
        const y = (event.clientY - bounds.top) / bounds.height;

        card.style.setProperty("--pointer-x", (event.clientX - bounds.left) + "px");
        card.style.setProperty("--pointer-y", (event.clientY - bounds.top) + "px");
        card.style.transform =
          "perspective(900px) rotateX(" + ((0.5 - y) * 3) + "deg) rotateY(" +
          ((x - 0.5) * 3) + "deg) translateY(-3px)";
      });

      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
        card.style.removeProperty("--pointer-x");
        card.style.removeProperty("--pointer-y");
      });
    });
  }

  // CMS-managed project catalogue. The original cards remain as a graceful fallback.
  fetch("content/site.json", { cache: "no-store" })
    .then((response) => { if (!response.ok) throw new Error("Content unavailable"); return response.json(); })
    .then((content) => {
      if (!Array.isArray(content.projects)) return;
      if (content.profile) {
        const profile = content.profile;
        const heroName = document.querySelector(".hero-name");
        if (heroName && profile.name) {
          const parts = profile.name.trim().split(/\\s+/);
          heroName.replaceChildren(document.createTextNode(parts.slice(0, -1).join(" ") + " "));
          const emphasis = document.createElement("span");
          emphasis.textContent = parts.slice(-1).join("");
          heroName.appendChild(document.createElement("br"));
          heroName.appendChild(emphasis);
        }
        const role = document.querySelector(".hero-copy h2");
        if (role && (profile.role || profile.subtitle)) role.textContent = [profile.role, profile.subtitle].filter(Boolean).join(" · ");
        if (profile.name) document.title = profile.name + " | " + (profile.role || "Portfolio");
      }
      const grid = byId("projects-grid");
      if (!grid) return;
      const safe = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
      })[char]);
      grid.innerHTML = content.projects.map((project, index) => {
        const tags = (project.tags || []).map((tag) => "<span>" + safe(tag) + "</span>").join("");
        const links = (project.links || []).filter((link) => /^https:\/\//i.test(link.url || ""));
        const footer = links.map((link) => '<a href="' + safe(link.url) + '" target="_blank" rel="noopener noreferrer">' + safe(link.label) + ' ↗</a>').join("");
        return '<article class="project-card reveal">' +
          '<div class="project-card-top"><span class="project-category">' + safe(project.category) + '</span><span class="project-status">' + safe(project.status) + '</span></div>' +
          '<span class="project-index">PROJECT / ' + String(index + 1).padStart(2, "0") + '</span>' +
          '<h3>' + safe(project.title) + '</h3><p class="project-description">' + safe(project.description) + '</p>' +
          '<div class="project-case-study">' +
          (project.challenge ? '<div class="case-study-item"><h4>Challenge</h4><p>' + safe(project.challenge) + '</p></div>' : '') +
          (project.approach ? '<div class="case-study-item"><h4>Approach</h4><p>' + safe(project.approach) + '</p></div>' : '') +
          (project.result ? '<div class="case-study-item"><h4>What it demonstrates</h4><p>' + safe(project.result) + '</p></div>' : '') +
          '</div><div class="project-tags">' + tags + '</div><div class="project-footer">' + footer + '</div></article>';
      }).join("");
      const newCards = grid.querySelectorAll(".reveal");
      if (reduceMotion || !("IntersectionObserver" in window)) newCards.forEach((card) => card.classList.add("is-visible"));
      else {
        const observer = new IntersectionObserver((entries, instance) => entries.forEach((entry) => {
          if (entry.isIntersecting) { entry.target.classList.add("is-visible"); instance.unobserve(entry.target); }
        }), { threshold: 0.12 });
        newCards.forEach((card) => observer.observe(card));
      }
    })
    .catch(() => { /* Keep the static HTML project cards available offline or if content fails. */ });

})();