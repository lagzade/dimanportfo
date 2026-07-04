const header = document.querySelector("[data-header]");
const nav = document.querySelector("[data-nav]");
const navToggle = document.querySelector("[data-nav-toggle]");
const cursorOrb = document.querySelector(".cursor-orb");
const canvas = document.querySelector("[data-canvas]");
const ctx = canvas.getContext("2d");

document.querySelector("[data-year]").textContent = new Date().getFullYear();

navToggle.addEventListener("click", () => {
  const isOpen = document.body.classList.toggle("menu-open");
  navToggle.setAttribute("aria-expanded", String(isOpen));
});

nav.addEventListener("click", (event) => {
  if (event.target.matches("a")) {
    document.body.classList.remove("menu-open");
    navToggle.setAttribute("aria-expanded", "false");
  }
});

window.addEventListener("scroll", () => {
  header.classList.toggle("is-scrolled", window.scrollY > 20);
});

window.addEventListener("pointermove", (event) => {
  cursorOrb.animate(
    {
      transform: `translate3d(${event.clientX - 160}px, ${event.clientY - 160}px, 0)`,
    },
    { duration: 650, fill: "forwards", easing: "cubic-bezier(.2,.8,.2,1)" }
  );
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.16 }
);

document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      const link = document.querySelector(`.site-nav a[href="#${entry.target.id}"]`);
      if (entry.isIntersecting && link) {
        document.querySelectorAll(".site-nav a").forEach((item) => item.classList.remove("is-active"));
        link.classList.add("is-active");
      }
    });
  },
  { rootMargin: "-45% 0px -45% 0px" }
);

document.querySelectorAll("main section[id]").forEach((section) => sectionObserver.observe(section));

document.querySelectorAll(".project-card").forEach((card) => {
  card.addEventListener("pointermove", (event) => {
    const rect = card.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    card.style.setProperty("--mx", `${x}%`);
    card.style.setProperty("--my", `${y}%`);
  });
});

let particles = [];
let width = 0;
let height = 0;
let animationFrame;

function resizeCanvas() {
  const ratio = window.devicePixelRatio || 1;
  width = canvas.offsetWidth;
  height = canvas.offsetHeight;
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  particles = Array.from({ length: Math.min(90, Math.floor(width / 16)) }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    r: Math.random() * 1.8 + 0.4,
    vx: (Math.random() - 0.5) * 0.28,
    vy: Math.random() * 0.45 + 0.12,
    alpha: Math.random() * 0.5 + 0.2,
  }));
}

function drawCanvas() {
  ctx.clearRect(0, 0, width, height);
  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, "rgba(243, 179, 91, 0.08)");
  gradient.addColorStop(0.52, "rgba(156, 108, 255, 0.06)");
  gradient.addColorStop(1, "rgba(94, 231, 255, 0.05)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  particles.forEach((particle) => {
    particle.x += particle.vx;
    particle.y += particle.vy;

    if (particle.y > height + 10) particle.y = -10;
    if (particle.x < -10) particle.x = width + 10;
    if (particle.x > width + 10) particle.x = -10;

    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 232, 195, ${particle.alpha})`;
    ctx.fill();
  });

  animationFrame = requestAnimationFrame(drawCanvas);
}

if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  resizeCanvas();
  drawCanvas();
  window.addEventListener("resize", resizeCanvas);
} else {
  cancelAnimationFrame(animationFrame);
}
