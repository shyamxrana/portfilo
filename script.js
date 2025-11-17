/* Advanced single-page interactions (no libraries) */
(() => {
  // Utilities
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  // update copyright year
  document.getElementById("year").textContent = new Date().getFullYear();

  // Mobile menu toggle
  const menuBtn = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav");
  menuBtn?.addEventListener("click", () => {
    const expanded = menuBtn.getAttribute("aria-expanded") === "true";
    menuBtn.setAttribute("aria-expanded", String(!expanded));
    nav.style.display = expanded ? "none" : "block";
  });

  // Smooth scrolling for nav links
  const navLinks = $$(".nav-link");
  navLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const id = link.getAttribute("href");
      document
        .querySelector(id)
        .scrollIntoView({ behavior: "smooth", block: "start" });
      // close mobile nav
      if (window.innerWidth < 900) nav.style.display = "none";
    });
  });

  // Active link on scroll (IntersectionObserver)
  const sections = ["#hero", "#about", "#skills", "#projects", "#contact"].map(
    (s) => document.querySelector(s)
  );
  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const id = "#" + entry.target.id;
        const anchor = document.querySelector(`.nav a[href="${id}"]`);
        if (entry.isIntersecting) {
          $$(".nav a").forEach((a) => a.classList.remove("active"));
          anchor?.classList.add("active");
        }
      });
    },
    { threshold: 0.45 }
  );

  sections.forEach((s) => s && obs.observe(s));

  // Reveal on scroll for elements with .reveal
  const reveals = $$(".reveal");
  const revObs = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("visible");
          revObs.unobserve(e.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  reveals.forEach((r) => revObs.observe(r));

  // Animate skill bars when visible
  const skillBars = $$(".skill-bar");
  const skillObs = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          const span = en.target.querySelector("span");
          const value = en.target.getAttribute("data-value") || 80;
          span.style.width = value + "%";
          skillObs.unobserve(en.target);
        }
      });
    },
    { threshold: 0.35 }
  );
  skillBars.forEach((s) => skillObs.observe(s));

  // Typewriter words loop
  const typeEl = $("#type");
  const words = [
    "Creating sleek web designs",
    "Designing high-performance UI",
    "Crafting micro-interactions",
    "Building responsive interfaces",
    "Improving accessibility",
  ];
  let ti = 0,
    char = 0,
    deleting = false;
  function typeLoop() {
    const word = words[ti % words.length];
    if (!deleting) {
      char++;
      typeEl.textContent = word.slice(0, char);
      if (char === word.length) {
        deleting = true;
        setTimeout(typeLoop, 1400);
        return;
      }
    } else {
      char--;
      typeEl.textContent = word.slice(0, char);
      if (char === 0) {
        deleting = false;
        ti++;
      }
    }
    setTimeout(typeLoop, deleting ? 40 : 70);
  }
  typeLoop();

  // Project modal logic
  const modal = $("#project-modal");
  const modalTitle = $("#modal-title");
  const modalDesc = $("#modal-desc");
  const modalTags = $("#modal-tags");
  const modalLive = $("#modal-live");
  const modalCode = $("#modal-code");
  const openBtns = $$(".open-project");

  openBtns.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const card = e.target.closest(".project-card");
      if (!card) return;
      const title = card.dataset.title || "Project";
      const desc = card.dataset.desc || "";
      const tags = (card.dataset.tags || "")
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
      const link = card.dataset.link || "#";

      modalTitle.textContent = title;
      modalDesc.textContent = desc;
      modalTags.innerHTML = tags.map((t) => `<span>${t}</span>`).join("");
      modalLive.href = link;
      modalCode.href = "#";
      modal.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      // trap focus approachable: focus close
      modal.querySelector(".modal-close").focus();
    });
  });

  // close modal
  $$("[data-close]").forEach((el) =>
    el.addEventListener("click", () => closeModal())
  );
  function closeModal() {
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }
  // ESC to close
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.getAttribute("aria-hidden") === "false")
      closeModal();
  });

  // Contact form handling (client-side)
  const form = $("#contact-form");
  const status = $("#form-status");
  form?.addEventListener("submit", async (e) => {
    e.preventDefault();
    status.textContent = "Sending...";
    // basic validation
    const formData = new FormData(form);
    const name = formData.get("name")?.toString().trim();
    const email = formData.get("email")?.toString().trim();
    const message = formData.get("message")?.toString().trim();
    if (!name || !email || !message) {
      status.textContent = "Please fill all fields";
      return;
    }

    /* === Option A: EmailJS (recommended for no-backend usage) ===
      1) Sign up at https://www.emailjs.com/
      2) Create a service and template, then add user ID.
      3) Uncomment and replace values below:
    */
    /*
    try {
      const resp = await emailjs.send('service_id','template_id',{
        from_name: name, from_email: email, message
      }, 'your_user_id');
      status.textContent = 'Message sent — thank you!';
      form.reset();
    } catch(err){
      status.textContent = 'Failed to send — try again later';
      console.error(err);
    }
    return;
    */

    /* === Option B: Fallback (copy to mailto) === */
    const mailto = `mailto:youremail@example.com?subject=${encodeURIComponent(
      "Portfolio contact from " + name
    )}&body=${encodeURIComponent(message + "\n\n" + name + " — " + email)}`;
    window.location.href = mailto;
    status.textContent = "";
  });

  // Accessibility: focus outlines for keyboard users only
  function handleFirstTab(e) {
    if (e.key === "Tab") {
      document.documentElement.classList.add("user-is-tabbing");
      window.removeEventListener("keydown", handleFirstTab);
    }
  }
  window.addEventListener("keydown", handleFirstTab);
})();

const menuBtn = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');

menuBtn.addEventListener('click', () => {
  nav.classList.toggle('open');
});
