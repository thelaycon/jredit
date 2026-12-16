/* jredit — landing page interactions */
(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));

  /* ---------- sticky header ---------- */
  const nav = $("#nav");
  const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- mobile menu ---------- */
  const burger = $("#burger");
  burger.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  });

  const closeMobile = () => {
    nav.classList.remove("open");
    burger.setAttribute("aria-expanded", "false");
  };
  $$(".nav-links a").forEach((a) => a.addEventListener("click", closeMobile));

  /* ---------- dropdowns ---------- */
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
    if (!e.target.closest(".nav")) closeMobile();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    closeAll();
    closeMobile();
  });

  /* ---------- scroll reveals ---------- */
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
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );
    revealables.forEach((el) => io.observe(el));
  } else {
    revealables.forEach((el) => el.classList.add("in"));
  }

  /* ---------- animated counters ---------- */
  const counters = $$("[data-count]");
  const format = (value, el) => {
    const decimals = Number(el.dataset.decimals || 0);
    const fixed = value.toFixed(decimals);
    return fixed;
  };

  const runCounter = (el) => {
    const target = Number(el.dataset.count);
    if (Number.isNaN(target)) return;
    const prefix = el.dataset.prefix || "";
    const suffix = el.dataset.suffix || "";
    if (reduceMotion) {
      el.textContent = prefix + format(target, el) + suffix;
      return;
    }
    const duration = 1100;
    const start = performance.now();
    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = prefix + format(target * eased, el) + suffix;
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  if ("IntersectionObserver" in window) {
    const co = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          runCounter(entry.target);
          co.unobserve(entry.target);
        });
      },
      { threshold: 0.4 }
    );
    counters.forEach((el) => co.observe(el));
  } else {
    counters.forEach(runCounter);
  }

  /* ---------- tabs ---------- */
  const tablist = $(".js-tabs");
  if (tablist) {
    const tabs = $$(".tab", tablist);
    const panels = $$(".tab-panel");

    const select = (index, focus) => {
      tabs.forEach((tab, i) => {
        const selected = i === index;
        tab.setAttribute("aria-selected", String(selected));
        tab.tabIndex = selected ? 0 : -1;
        if (selected && focus) tab.focus();
      });
      panels.forEach((panel, i) => panel.classList.toggle("on", i === index));
    };

    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => select(index, false));
      tab.addEventListener("keydown", (e) => {
        const last = tabs.length - 1;
        let next = null;
        if (e.key === "ArrowDown" || e.key === "ArrowRight") next = index === last ? 0 : index + 1;
        if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = index === 0 ? last : index - 1;
        if (e.key === "Home") next = 0;
        if (e.key === "End") next = last;
        if (next === null) return;
        e.preventDefault();
        select(next, true);
      });
    });
  }

  /* ---------- FAQ accordion ---------- */
  $$(".faq-q").forEach((btn) => {
    btn.addEventListener("click", () => {
      const open = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!open));
    });
  });

  /* ---------- docs: search ---------- */
  const searchInput = $("#docs-search");
  const searchResults = $("#search-results");
  if (searchInput && searchResults) {
    const headings = $$(".docs-main h2[id], .docs-main h3[id]").map((h) => ({
      id: h.id,
      text: h.textContent.trim(),
      level: h.tagName === "H2" ? "Section" : "Subsection",
    }));
    let matches = [];
    let selected = -1;

    const closeResults = () => {
      searchResults.hidden = true;
      selected = -1;
    };

    const highlight = () => {
      $$("a", searchResults).forEach((a, i) => a.classList.toggle("sel", i === selected));
    };

    const render = (query) => {
      const q = query.trim().toLowerCase();
      if (!q) return closeResults();
      matches = headings.filter((h) => h.text.toLowerCase().includes(q)).slice(0, 7);
      if (!matches.length) {
        searchResults.innerHTML = '<div class="search-empty">No matches. Try “loans”, “webhooks” or “errors”.</div>';
      } else {
        searchResults.innerHTML = matches
          .map(
            (h, i) =>
              `<a href="#${h.id}" data-index="${i}"><small>${h.level}</small>${h.text}</a>`
          )
          .join("");
      }
      selected = matches.length ? 0 : -1;
      searchResults.hidden = false;
      highlight();
    };

    searchInput.addEventListener("input", (e) => render(e.target.value));

    searchInput.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeResults();
        searchInput.blur();
        return;
      }
      if (e.key === "Enter" && selected > -1 && matches[selected]) {
        window.location.hash = matches[selected].id;
        closeResults();
        return;
      }
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        if (!matches.length) return;
        e.preventDefault();
        const delta = e.key === "ArrowDown" ? 1 : -1;
        selected = (selected + delta + matches.length) % matches.length;
        highlight();
      }
    });

    searchResults.addEventListener("click", (e) => {
      if (e.target.closest("a")) closeResults();
    });

    document.addEventListener("click", (e) => {
      if (!e.target.closest(".docs-search")) closeResults();
    });

    document.addEventListener("keydown", (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInput.focus();
        searchInput.select();
      }
    });
  }

  /* ---------- docs: copy code ---------- */
  $$(".code-copy").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const pre = btn.closest(".codewrap")?.querySelector("pre");
      if (!pre) return;
      const text = pre.innerText;
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(text);
        } else {
          const area = document.createElement("textarea");
          area.value = text;
          area.style.position = "fixed";
          area.style.opacity = "0";
          document.body.appendChild(area);
          area.select();
          document.execCommand("copy");
          document.body.removeChild(area);
        }
        btn.textContent = "Copied";
        btn.classList.add("done");
        setTimeout(() => {
          btn.textContent = "Copy";
          btn.classList.remove("done");
        }, 1600);
      } catch (err) {
        btn.textContent = "Press ⌘C";
      }
    });
  });

  /* ---------- docs: sidebar active state ---------- */
  const sideLinks = $$(".docs-side a").filter((a) => a.hash);
  if (sideLinks.length && "IntersectionObserver" in window) {
    const map = new Map();
    sideLinks.forEach((a) => {
      const target = document.getElementById(a.hash.slice(1));
      if (target) map.set(target, a);
    });
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const link = map.get(entry.target);
          if (!link) return;
          sideLinks.forEach((a) => a.classList.remove("active"));
          link.classList.add("active");
        });
      },
      { rootMargin: "-15% 0px -70% 0px", threshold: 0 }
    );
    map.forEach((_, target) => spy.observe(target));
  }

  /* ---------- docs: close mobile menu on navigate ---------- */
  $$(".docs-mobile a").forEach((a) =>
    a.addEventListener("click", () => {
      const details = a.closest("details");
      if (details) details.open = false;
    })
  );

  /* ---------- current year ---------- */
  const year = $("[data-year]");
  if (year) year.textContent = new Date().getFullYear();
})();
