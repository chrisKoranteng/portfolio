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


// Continuously pulsing neural brain visual.
(() => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function setupCanvas(canvas, draw) {
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    let width = 0;
    let height = 0;
    let frame = 0;
    let animationId = 0;
    let resizeObserver;

    function resize() {
      const bounds = canvas.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = bounds.width;
      height = bounds.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      frame = 0;
      if (reducedMotion) draw(context, width, height, 10000, true);
      else {
        if (animationId) window.cancelAnimationFrame(animationId);
        const animate = () => {
          frame++;
          draw(context, width, height, frame, false);
          animationId = window.requestAnimationFrame(animate);
        };
        animate();
      }
    }

    if ("ResizeObserver" in window) {
      resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(canvas);
    } else {
      window.addEventListener("resize", resize);
    }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(resize);
    else resize();
    window.addEventListener("pagehide", () => {
      if (animationId) window.cancelAnimationFrame(animationId);
      if (resizeObserver) resizeObserver.disconnect();
    }, { once: true });
  }

  const brainCanvas = document.getElementById("neural-brain");
  if (brainCanvas) {
    let nodes = [];
    let lastSize = "";
    setupCanvas(brainCanvas, (ctx,width,height,frame,still) => {
      const size=Math.round(width)+"x"+Math.round(height);
      const cx=width*.5, cy=height*.51;
      // Keep a broad, rounded brain silhouette at every canvas aspect ratio.
      const rx=Math.min(width*.43,height*.58);
      const ry=rx*.76;
      const outline=new Path2D();
      outline.moveTo(cx,cy-ry*.76);
      outline.bezierCurveTo(cx+rx*.13,cy-ry*1.02,cx+rx*.57,cy-ry*1.03,cx+rx*.70,cy-ry*.68);
      outline.bezierCurveTo(cx+rx*.98,cy-ry*.58,cx+rx*1.06,cy-ry*.20,cx+rx*.91,cy+ry*.08);
      outline.bezierCurveTo(cx+rx*1.02,cy+ry*.40,cx+rx*.77,cy+ry*.83,cx+rx*.46,cy+ry*.78);
      outline.bezierCurveTo(cx+rx*.32,cy+ry*1.00,cx+rx*.10,cy+ry*.94,cx,cy+ry*.82);
      outline.bezierCurveTo(cx-rx*.10,cy+ry*.94,cx-rx*.32,cy+ry*1.00,cx-rx*.46,cy+ry*.78);
      outline.bezierCurveTo(cx-rx*.77,cy+ry*.83,cx-rx*1.02,cy+ry*.40,cx-rx*.91,cy+ry*.08);
      outline.bezierCurveTo(cx-rx*1.06,cy-ry*.20,cx-rx*.98,cy-ry*.58,cx-rx*.70,cy-ry*.68);
      outline.bezierCurveTo(cx-rx*.57,cy-ry*1.03,cx-rx*.13,cy-ry*1.02,cx,cy-ry*.76);
      outline.closePath();

      if(size!==lastSize){
        lastSize=size;nodes=[];
        let attempts=0;
        while(nodes.length<190 && attempts<7000){
          attempts++;
          const x=cx+(Math.random()*2-1)*rx, y=cy+(Math.random()*2-1)*ry;
          if(ctx.isPointInPath(outline,x,y)) nodes.push({x,y,baseX:x,baseY:y,phase:Math.random()*Math.PI*2,drift:2+Math.random()*4});
        }
      }
      ctx.clearRect(0,0,width,height);
      const scale=Math.min(width,height)/390;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx,cy-ry*.80);
      ctx.bezierCurveTo(cx-rx*.08,cy-ry*.42,cx+rx*.08,cy+ry*.25,cx,cy+ry*.78);
      ctx.moveTo(cx-rx*.48,cy-ry*.50);ctx.bezierCurveTo(cx-rx*.20,cy-ry*.62,cx-rx*.18,cy-ry*.30,cx-rx*.42,cy-ry*.12);
      ctx.moveTo(cx-rx*.72,cy+ry*.12);ctx.bezierCurveTo(cx-rx*.42,cy+ry*.02,cx-rx*.25,cy+ry*.30,cx-rx*.50,cy+ry*.48);
      ctx.moveTo(cx+rx*.48,cy-ry*.50);ctx.bezierCurveTo(cx+rx*.20,cy-ry*.62,cx+rx*.18,cy-ry*.30,cx+rx*.42,cy-ry*.12);
      ctx.moveTo(cx+rx*.72,cy+ry*.12);ctx.bezierCurveTo(cx+rx*.42,cy+ry*.02,cx+rx*.25,cy+ry*.30,cx+rx*.50,cy+ry*.48);
      ctx.strokeStyle="rgba(255,212,121,.62)";ctx.lineWidth=1.1*scale;ctx.stroke();
      ctx.restore();

      nodes.forEach(p=>{
        const beat=still?0:Math.sin(frame*.035+p.phase);
        p.x=p.baseX+Math.sin(frame*.012+p.phase)*p.drift*scale;
        p.y=p.baseY+Math.cos(frame*.014+p.phase)*p.drift*scale;
        p.radius=(1.45+(beat+1)*.55)*scale;
      });
      for(let i=0;i<nodes.length;i++){
        const a=nodes[i];
        for(let j=i+1;j<nodes.length;j++){
          const b=nodes[j],d=Math.hypot(a.x-b.x,a.y-b.y);
          if(d<Math.min(62,64*scale)){
            ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);
            ctx.strokeStyle="rgba(245,185,66,"+(0.28*(1-d/(66*scale)))+")";
            ctx.lineWidth=.8*scale;ctx.stroke();
          }
        }
      }
      nodes.forEach((p,i)=>{
        ctx.beginPath();ctx.arc(p.x,p.y,Math.max(1,p.radius),0,Math.PI*2);
        ctx.fillStyle=i%8===0?"rgba(255,212,121,.98)":"rgba(245,185,66,.96)";
        ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=7*scale;ctx.fill();ctx.shadowBlur=0;
      });
    });
  }
})();


// Subtle pointer response for the neural brain and project-card light fields.
(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (reduceMotion || !finePointer) return;

  const heroVisual = document.querySelector(".hero-visual");
  const brainStage = document.querySelector(".neural-brain-stage");
  if (heroVisual && brainStage) {
    heroVisual.addEventListener("pointermove", (event) => {
      const bounds = heroVisual.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      brainStage.style.setProperty("--brain-x", (x * 9).toFixed(1) + "px");
      brainStage.style.setProperty("--brain-y", (y * 7).toFixed(1) + "px");
    });
    heroVisual.addEventListener("pointerleave", () => {
      brainStage.style.setProperty("--brain-x", "0px");
      brainStage.style.setProperty("--brain-y", "0px");
    });
  }

  document.querySelectorAll(".project-card").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const bounds = card.getBoundingClientRect();
      card.style.setProperty("--pointer-x", (event.clientX - bounds.left) + "px");
      card.style.setProperty("--pointer-y", (event.clientY - bounds.top) + "px");
    });
  });
})();
