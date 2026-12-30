"use strict";
const $ = (s) => document.querySelector(s);

// 1. Mobile menu
const menu = $("#menu"), links = $("#links");
function setMenu(open) {
  links.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
}
menu.addEventListener("click", () => setMenu(!links.classList.contains("open")));
links.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });

// 2. Dark mode (saved when storage is available)
const theme = $("#theme");
function setTheme(dark) {
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  theme.textContent = dark ? "Light mode" : "Dark mode";
  theme.setAttribute("aria-pressed", String(dark));
}
let saved = null;
try { saved = localStorage.getItem("theme"); } catch (e) { /* storage blocked */ }
setTheme(saved ? saved === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches);
theme.addEventListener("click", () => {
  const dark = document.documentElement.dataset.theme !== "dark";
  setTheme(dark);
  try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch (e) { /* storage blocked */ }
});

// 3. Interactive bookshelf
const spines = document.querySelectorAll(".spine");
spines.forEach((spine) => {
  spine.setAttribute("aria-pressed", "false");
  spine.addEventListener("click", () => {
    spines.forEach((s) => s.setAttribute("aria-pressed", String(s === spine)));
    $("#preview").textContent = spine.textContent + ": " + spine.dataset.info;
  });
});

// 4. Animated counters
function count(el) {
  const target = Number(el.dataset.count);
  let step = 0;
  const timer = setInterval(() => {
    step += 1;
    el.textContent = Math.round(target * step / 40).toLocaleString("en-US");
    if (step === 40) clearInterval(timer);
  }, 30);
}
const counters = document.querySelectorAll("[data-count]");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) { count(entry.target); observer.unobserve(entry.target); }
    });
  });
  counters.forEach((el) => observer.observe(el));
} else {
  counters.forEach(count);
}

// 5. Testimonial slider
const reviews = [
  ["I finally stopped losing track of which episode I was on.", "Aiko, member since 2024"],
  ["The spoiler-safe threads are the best thing ever.", "Daniel, fantasy fan"],
  ["I found three new favorites in my first week.", "Maya, slice of life lover"]
];
let index = 0;
function showReview(move) {
  index = (index + move + reviews.length) % reviews.length;
  $("#quote").textContent = "“" + reviews[index][0] + "”";
  $("#author").textContent = reviews[index][1];
}
$("#prev").addEventListener("click", () => showReview(-1));
$("#next").addEventListener("click", () => showReview(1));

// 6. Form validation (demo only, nothing is sent)
const form = $("#form");
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = $("#name"), email = $("#email"), status = $("#status");
  const badName = name.value.trim().length < 2;
  const badEmail = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
  name.setAttribute("aria-invalid", String(badName));
  email.setAttribute("aria-invalid", String(badEmail));
  if (badName) { status.textContent = "Enter your name (at least 2 characters)."; name.focus(); return; }
  if (badEmail) { status.textContent = "Enter a valid email, like you@example.com."; email.focus(); return; }
  status.textContent = "Welcome, " + name.value.trim() + "! Your demo library card is ready.";
  form.reset();
});

$("#year").textContent = new Date().getFullYear();

// 7. Pressed-button effect for mouse, touch and keyboard
function release() {
  document.querySelectorAll(".pressed").forEach((el) => el.classList.remove("pressed"));
}
document.querySelectorAll("button, .btn").forEach((el) => {
  el.addEventListener("pointerdown", () => el.classList.add("pressed"));
  el.addEventListener("pointerleave", release);
  el.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || (e.key === " " && el.tagName === "BUTTON")) el.classList.add("pressed");
  });
  el.addEventListener("blur", release);
});
["pointerup", "pointercancel", "keyup"].forEach((type) => document.addEventListener(type, release));

// 8. Change the background when a book is clicked
spines.forEach((spine, i) => {
  new Image().src = "bg-" + (i + 1) + ".svg"; // preload
  spine.addEventListener("click", () => { document.body.dataset.bg = String(i + 1); });
});