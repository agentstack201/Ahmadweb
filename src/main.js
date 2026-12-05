import "./style.css";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { createScene } from "./star.js";
import { coverArt } from "./covers.js";

gsap.registerPlugin(ScrollTrigger);

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
document.documentElement.classList.add("js");

// ---------- المشهد ثلاثي الأبعاد ----------
let three = null;
try {
  three = createScene(document.getElementById("scene"), { reduced });
} catch (err) {
  // بدون WebGL: الصفحة تشتغل عادي بدون المجسم
  document.getElementById("scene").remove();
}

// ---------- القائمة على الجوال ----------
const toggle = document.querySelector(".nav__toggle");
const links = document.getElementById("nav-links");
toggle.addEventListener("click", () => {
  const open = toggle.getAttribute("aria-expanded") === "true";
  toggle.setAttribute("aria-expanded", String(!open));
  links.classList.toggle("is-open", !open);
});
links.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => {
    toggle.setAttribute("aria-expanded", "false");
    links.classList.remove("is-open");
  })
);

const nav = document.querySelector(".nav");
ScrollTrigger.create({
  start: 40,
  onToggle: (self) => nav.classList.toggle("is-scrolled", self.isActive),
});

// ---------- أغلفة الأعمال ----------
const items = document.querySelectorAll(".work__item");
const arts = [...items].map((li) => coverArt(Number(li.dataset.art)));
items.forEach((li, i) => {
  li.querySelector(".work__thumb").style.backgroundImage = `url(${arts[i]})`;
});

// معاينة تتبع الماوس (للأجهزة اللي فيها ماوس فقط)
const preview = document.querySelector(".work__preview");
if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
  const xTo = gsap.quickTo(preview, "x", { duration: 0.6, ease: "expo.out" });
  const yTo = gsap.quickTo(preview, "y", { duration: 0.6, ease: "expo.out" });
  window.addEventListener("pointermove", (e) => { xTo(e.clientX); yTo(e.clientY); }, { passive: true });
  items.forEach((li, i) => {
    li.addEventListener("pointerenter", () => {
      preview.style.backgroundImage = `url(${arts[i]})`;
      preview.classList.add("is-on");
      if (!reduced) gsap.to(preview, { scale: 1, rotate: (i % 2 ? 2 : -2), duration: 0.5, ease: "expo.out" });
    });
    li.addEventListener("pointerleave", () => {
      preview.classList.remove("is-on");
      if (!reduced) gsap.to(preview, { scale: 0.9, duration: 0.4 });
    });
  });
}

// ---------- نسخ الإيميل ----------
const copyBtn = document.getElementById("copy-mail");
const status = document.querySelector(".contact__status");
copyBtn.addEventListener("click", async () => {
  const mail = document.querySelector(".contact__mail").textContent.trim();
  try {
    await navigator.clipboard.writeText(mail);
    status.textContent = "تم نسخ الإيميل";
  } catch {
    status.textContent = "ما قدرنا ننسخ، انسخه يدويًا من فوق";
  }
  clearTimeout(copyBtn._t);
  copyBtn._t = setTimeout(() => (status.textContent = ""), 3000);
});

// ---------- الحركة ----------
if (!reduced) {
  // لحظة الدخول: النجمة تتشكل، ثم الاسم كلمة كلمة
  const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
  if (three) {
    tl.to(three.state, { intro: 1, duration: 2.2 }, 0);
    tl.from(three.rig.rotation, { z: -Math.PI * 0.6, duration: 2.4 }, 0);
  }
  tl.to(".hero__title .word", { y: 0, duration: 1.4, stagger: 0.14 }, 0.35)
    .to(".reveal-hero", { opacity: 1, duration: 1, stagger: 0.1 }, 0.9);

  // المجسم يتبع السكرول
  if (three) {
    ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => (three.state.scroll = self.progress),
    });
    // يخفت بعد البداية عشان النص يكون مقروء
    gsap.to("#scene", {
      opacity: 0.22,
      ease: "power2.inOut",
      scrollTrigger: { trigger: ".hero", start: "40% top", end: "bottom top", scrub: true },
    });
  }

  // عناوين الأقسام تنكشف بقناع من اليمين
  document.querySelectorAll(".split").forEach((el) => {
    gsap.fromTo(el,
      { clipPath: "inset(-30% 0 -30% 100%)" },
      {
        clipPath: "inset(-30% 0 -30% 0%)",
        clearProps: "clipPath",
        duration: 1.3,
        ease: "expo.out",
        scrollTrigger: { trigger: el, start: "top 85%", once: true },
      }
    );
  });

  // صفوف الأعمال تنسحب للمكان بخفة
  gsap.from(".work__item", {
    y: 40,
    opacity: 0,
    duration: 1,
    ease: "expo.out",
    stagger: 0.08,
    scrollTrigger: { trigger: ".work__list", start: "top 80%", once: true },
  });
} else if (three) {
  three.render();
}
