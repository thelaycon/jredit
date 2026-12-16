/* jredit v2 — navigation and page interactions */
(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));

  /* sticky header */
  const nav = $("#nav");
  if (nav) {
    const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* mobile menu */
  const burger = $("#burger");
  if (burger && nav) {
    burger.addEventListener("click", () => {
      const open = nav.classList.toggle("menu-open");
      burger.setAttribute("aria-expanded", String(open));
      burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });

    const closeMenu = () => {
      nav.classList.remove("menu-open");
      burger.setAttribute("aria-expanded", "false");
      burger.setAttribute("aria-label", "Open menu");
    };

    $$(".nav-links a").forEach((a) => a.addEventListener("click", closeMenu));
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".nav")) closeMenu();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeMenu();
    });
  }

  /* dropdowns */
  const dds = $$(".dd");
  const closeAll = (except) => {
    dds.forEach((dd) => {
      if (dd === except) return;
      dd.classList.remove("open");
      const btn = $("button", dd);
      if (btn) btn.setAttribute("aria-expanded", "false");
    });
  };

  dds.forEach((dd) => {
    const btn = $("button", dd);
    if (!btn) return;

    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const open = dd.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(open));
      closeAll(dd);
    });

    if (window.matchMedia("(hover: hover)").matches) {
      dd.addEventListener("mouseenter", () => {
        closeAll(dd);
        dd.classList.add("open");
        btn.setAttribute("aria-expanded", "true");
      });
      dd.addEventListener("mouseleave", () => {
        dd.classList.remove("open");
        btn.setAttribute("aria-expanded", "false");
      });
    }
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".dd")) closeAll();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeAll();
  });

  /* FAQ accordion */
  $$(".faq-q").forEach((btn) => {
    btn.addEventListener("click", () => {
      const open = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!open));
    });
  });

  /* scroll reveal */
  const revealables = $$(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.1 }
    );
    revealables.forEach((el) => io.observe(el));
  } else {
    revealables.forEach((el) => el.classList.add("in"));
  }

  /* current year */
  $$("[data-year]").forEach((el) => {
    el.textContent = new Date().getFullYear();
  });
})();
