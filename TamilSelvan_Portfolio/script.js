const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const menuToggle = $("#menuToggle");
const navLinks = $("#navLinks");
menuToggle.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(open));
});
$$(".nav-link").forEach(link => link.addEventListener("click", () => {
  navLinks.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
}));

const themeToggle = $("#themeToggle");
const savedTheme = localStorage.getItem("ts-portfolio-theme");
if (savedTheme === "dark") document.body.classList.add("dark");
themeToggle.textContent = document.body.classList.contains("dark") ? "☀" : "☾";
themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  const dark = document.body.classList.contains("dark");
  localStorage.setItem("ts-portfolio-theme", dark ? "dark" : "light");
  themeToggle.textContent = dark ? "☀" : "☾";
});

const progress = $("#scrollProgress");
const backTop = $("#backTop");
function onScroll() {
  const scrollable = document.documentElement.scrollHeight - innerHeight;
  progress.style.width = `${scrollable > 0 ? (scrollY / scrollable) * 100 : 0}%`;
  backTop.classList.toggle("show", scrollY > 500);
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();
backTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
$("#year").textContent = new Date().getFullYear();

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
$$(".reveal").forEach(el => revealObserver.observe(el));

const sections = $$("main section[id]");
const navObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      $$(".nav-link").forEach(link => link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`));
    }
  });
}, { rootMargin: "-35% 0px -55% 0px" });
sections.forEach(section => navObserver.observe(section));

$$(".filter-btn").forEach(button => {
  button.addEventListener("click", () => {
    $$(".filter-btn").forEach(item => item.classList.remove("active"));
    button.classList.add("active");
    const filter = button.dataset.filter;
    $$(".project-card").forEach(card => {
      card.hidden = filter !== "all" && card.dataset.category !== filter;
    });
  });
});

const dialog = $("#projectDialog");
$$(".detail-btn").forEach(button => {
  button.addEventListener("click", () => {
    $("#dialogTitle").textContent = button.dataset.title;
    $("#dialogText").textContent = button.dataset.detail;
    dialog.showModal();
  });
});
$("#dialogClose").addEventListener("click", () => dialog.close());
$("#dialogOk").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => {
  if (event.target === dialog) dialog.close();
});

const contactForm = $("#contactForm");
const formStatus = $("#formStatus");
contactForm.addEventListener("submit", async event => {
  event.preventDefault();
  const submit = $(".submit-btn", contactForm);
  const original = submit.innerHTML;
  submit.disabled = true;
  submit.innerHTML = "Sending…";
  formStatus.className = "form-status";
  formStatus.textContent = "Sending your message securely…";
  const payload = Object.fromEntries(new FormData(contactForm).entries());
  try {
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "Message could not be sent.");
    formStatus.classList.add("success");
    formStatus.textContent = "Thanks! Your message has been sent successfully.";
    contactForm.reset();
  } catch (error) {
    formStatus.classList.add("error");
    formStatus.textContent = error.message.includes("Failed to fetch")
      ? "Contact backend is not connected yet. Please email me directly at tamil2006selva@gmail.com."
      : error.message;
  } finally {
    submit.disabled = false;
    submit.innerHTML = original;
  }
});
