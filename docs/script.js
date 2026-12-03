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


// Two coordinated neural visuals: a node-built name and a continuously pulsing brain.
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

  function nameTargets(width, height) {
    const offscreen = document.createElement("canvas");
    offscreen.width = Math.max(1, Math.floor(width));
    offscreen.height = Math.max(1, Math.floor(height));
    const off = offscreen.getContext("2d");
    if (!off) return [];
    const fontSize = Math.min(width * 0.105, height * 0.43, 66);
    off.fillStyle = "#fff";
    off.textAlign = "left";
    off.textBaseline = "middle";
    off.font = "800 " + fontSize + "px Inter, Segoe UI, sans-serif";
    off.fillText("Chris Bram", 2, height * 0.31);
    off.fillText("Koranteng.", 2, height * 0.76);
    const pixels = off.getImageData(0, 0, offscreen.width, offscreen.height).data;
    const points = [];
    const step = width < 420 ? 2.7 : 3.2;
    for (let y = 0; y < height; y += step) {
      for (let x = 0; x < width; x += step) {
        if (pixels[(Math.floor(y) * offscreen.width + Math.floor(x)) * 4 + 3] > 90) points.push({x,y});
      }
    }
    return points;
  }

  const nameCanvas = document.getElementById("neural-name");
  if (nameCanvas) {
    let points = [];
    let particles = [];
    let lastSize = "";
    setupCanvas(nameCanvas, (ctx, width, height, frame, still) => {
      const size = Math.round(width) + "x" + Math.round(height);
      if (size !== lastSize) {
        lastSize = size;
        points = nameTargets(width, height);
        const count = Math.min(points.length, width < 420 ? 950 : 1500);
        particles = [];
        for (let i = 0; i < count; i++) {
          const target = points[Math.floor(i * points.length / count)];
          particles.push({x: Math.random()*width, y: Math.random()*height, tx:target.x, ty:target.y, phase:Math.random()*Math.PI*2});
        }
      }
      ctx.clearRect(0,0,width,height);
      const progress = still ? 1 : Math.min(1, Math.max(0, (frame-15)/155));
      const ease = progress*progress*(3-2*progress);
      for (const p of particles) {
        const scatter = (1-ease)*25;
        const tx = p.tx + Math.sin(frame*.018+p.phase)*scatter;
        const ty = p.ty + Math.cos(frame*.016+p.phase)*scatter;
        p.x += (tx-p.x)*(.025+ease*.095);
        p.y += (ty-p.y)*(.025+ease*.095);
      }
      for (let i=0;i<particles.length;i++) {
        const a=particles[i];
        for (let j=i+1;j<Math.min(i+7,particles.length);j++) {
          const b=particles[j];
          const d=Math.hypot(a.x-b.x,a.y-b.y);
          if (d<23) {
            ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);
            ctx.strokeStyle="rgba(0,229,255,"+((1-d/23)*(.12+ease*.25))+")";
            ctx.lineWidth=.7;ctx.stroke();
          }
        }
      }
      particles.forEach((p,i)=>{
        const pulse=still?0:Math.sin(frame*.055+p.phase)*.32;
        ctx.beginPath();ctx.arc(p.x,p.y,1.05+ease*.45+pulse,0,Math.PI*2);
        ctx.fillStyle=i%9===0?"rgba(139,92,246,.98)":"rgba(0,229,255,.96)";ctx.fill();
      });
    });
  }

  const brainCanvas = document.getElementById("neural-brain");
  if (brainCanvas) {
    let nodes = [];
    let lastSize = "";
    setupCanvas(brainCanvas, (ctx,width,height,frame,still)=>{
      const size=Math.round(width)+"x"+Math.round(height);
      if(size!==lastSize){
        lastSize=size;nodes=[];
        const cx=width*.5, cy=height*.5;
        const rx=Math.min(width*.39,height*.39), ry=Math.min(height*.39,width*.39);
        for(let i=0;i<155;i++){
          const angle=Math.random()*Math.PI*2;
          const radius=Math.sqrt(Math.random());
          const x=Math.cos(angle)*radius;
          const y=Math.sin(angle)*radius;
          // Two rounded hemispheres with a shallow central cleft create a brain-like silhouette.
          const cleft= Math.abs(x)<.10 && y<-.05 ? .78 : 1;
          const lobe=Math.abs(x)>.12 ? 1 : .92;
          const px=cx+x*rx*cleft*lobe;
          const py=cy+y*ry;
          nodes.push({x:px,y:py,baseX:px,baseY:py,phase:Math.random()*Math.PI*2,drift:3+Math.random()*5});
        }
      }
      ctx.clearRect(0,0,width,height);
      const scale=Math.min(width,height)/390;
      const links=[];
      for(let i=0;i<nodes.length;i++){
        const a=nodes[i];
        for(let j=i+1;j<nodes.length;j++){
          const b=nodes[j],d=Math.hypot(a.baseX-b.baseX,a.baseY-b.baseY);
          if(d<Math.min(54,55*scale)) links.push({a,b,d});
        }
      }
      links.forEach(({a,b,d})=>{
        ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);
        ctx.strokeStyle="rgba(0,229,255,"+(0.19*(1-d/(58*scale)))+")";
        ctx.lineWidth=.7;ctx.stroke();
      });
      nodes.forEach((p,i)=>{
        const beat=still?0:Math.sin(frame*.035+p.phase);
        p.x=p.baseX+Math.sin(frame*.012+p.phase)*p.drift*scale;
        p.y=p.baseY+Math.cos(frame*.014+p.phase)*p.drift*scale;
        const radius=(1.5+((i%5===0)?1:0)+beat*.35)*scale;
        ctx.beginPath();ctx.arc(p.x,p.y,Math.max(1,radius),0,Math.PI*2);
        ctx.fillStyle=i%7===0?"rgba(139,92,246,.95)":"rgba(0,229,255,.92)";ctx.fill();
      });
      // Subtle paired hemispheric contours are made from the same connected-node language.
      ctx.beginPath();
      ctx.moveTo(width*.5,height*.16);ctx.bezierCurveTo(width*.46,height*.28,width*.48,height*.69,width*.5,height*.83);
      ctx.strokeStyle="rgba(139,92,246,.38)";ctx.lineWidth=1;ctx.stroke();
    });
  }
})();
