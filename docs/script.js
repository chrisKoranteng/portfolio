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
})();
