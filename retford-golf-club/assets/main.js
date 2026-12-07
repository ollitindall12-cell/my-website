(() => {
  const CLUB = window.CLUB || {};
  const HOLES = window.HOLES || [];
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let lenis = null;

  /* ---------- Club details from config.js ---------- */
  const external = (key, url) => {
    if (!url) return;
    $$(`[data-link="${key}"]`).forEach(a => { a.href = url; a.target = "_blank"; a.rel = "noopener"; });
  };
  external("booking", CLUB.bookingUrl);
  external("memberBooking", CLUB.memberBookingUrl);
  external("opens", CLUB.opensUrl);
  external("lessons", CLUB.lessonsUrl);
  external("facebook", CLUB.facebookUrl);

  if (CLUB.phoneLink) {
    $$('[data-link="phone"]').forEach(a => {
      a.href = "tel:" + CLUB.phoneLink;
      a.textContent = a.textContent.replace(/0\d{4} \d{6}/, CLUB.phoneDisplay);
    });
  }
  [["email", CLUB.email], ["shopEmail", CLUB.shopEmail]].forEach(([key, addr]) => {
    $$(`[data-link="${key}"]`).forEach(a => {
      if (!addr) { (a.closest(".contact__line") || a).hidden = true; return; }
      a.href = "mailto:" + addr;
      a.textContent = addr;
    });
  });
  $("#year").textContent = new Date().getFullYear();

  /* ---------- Hero slideshow ---------- */
  const slides = $$(".hero__slide");
  if (slides.length > 1 && !reduced) {
    let current = 0;
    const ready = el => { const im = $("img", el); return im.complete && im.naturalWidth > 0; };
    setInterval(() => {
      if (document.hidden) return;
      const next = (current + 1) % slides.length;
      if (!ready(slides[next])) return; // wait until the next photo has loaded
      slides.forEach(el => el.classList.toggle("is-leaving", false));
      slides[current].classList.replace("is-active", "is-leaving");
      slides[next].classList.add("is-active");
      current = next;
    }, 7000);
  }

  /* ---------- Course guide ---------- */
  const guide = $("#guide");
  if (guide && HOLES.length) {
    const img = $(".yardage__img", guide);
    const field = name => $$(`[data-hole="${name}"]`, guide);
    const buttons = [];
    let current = 0;

    $$(".picker__holes", guide).forEach(row => {
      const start = row.dataset.nine === "1" ? 0 : 9;
      HOLES.slice(start, start + 9).forEach((h, j) => {
        const i = start + j;
        const b = document.createElement("button");
        b.className = "picker__hole";
        b.type = "button";
        b.setAttribute("role", "tab");
        b.setAttribute("aria-label", `Hole ${i + 1}, ${h.name}, par ${h.par}`);
        b.innerHTML = `<b>${i + 1}</b><small>Par ${h.par}</small>`;
        b.addEventListener("click", () => show(i));
        row.appendChild(b);
        buttons.push(b);
      });
    });

    // Preload diagrams once the guide is near
    const preload = () => HOLES.forEach((_, i) => { new Image().src = `assets/photos/holes/${i + 1}.jpg`; });
    new IntersectionObserver((en, obs) => { if (en[0].isIntersecting) { preload(); obs.disconnect(); } }, { rootMargin: "600px" }).observe(guide);

    function show(i, animate = true) {
      current = (i + HOLES.length) % HOLES.length;
      const h = HOLES[current];
      const n = current + 1;
      const set = (name, val) => field(name).forEach(el => { el.textContent = val; });
      set("number", `Hole ${n}`);
      set("pad", String(n).padStart(2, "0"));
      set("nine", n <= 9 ? "Front nine" : "Back nine");
      set("name", h.name);
      set("par", h.par);
      set("yards", h.yards);
      set("si", h.si);
      set("tip", h.tip);
      buttons.forEach((b, k) => b.setAttribute("aria-selected", String(k === current)));

      const src = `assets/photos/holes/${n}.jpg`;
      img.alt = `Diagram of hole ${n}, ${h.name}: par ${h.par}, ${h.yards} yards`;
      if (!animate || reduced) { img.src = src; return; }
      img.classList.add("is-swapping");
      setTimeout(() => {
        img.onload = () => img.classList.remove("is-swapping");
        img.src = src;
        if (img.complete) img.classList.remove("is-swapping");
      }, 220);
      if (window.gsap) {
        gsap.fromTo(".guide__num, .guide__name, .guide__spec dd, .guide__tip",
          { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: .6, stagger: .04, ease: "power3.out", overwrite: true });
      }
    }

    $$(".guide__arrow", guide).forEach(b => b.addEventListener("click", () => show(current + +b.dataset.step)));
    guide.addEventListener("keydown", e => {
      if (e.key === "ArrowRight") { show(current + 1); e.preventDefault(); }
      if (e.key === "ArrowLeft") { show(current - 1); e.preventDefault(); }
    });
    show(0, false);
  }

  /* ---------- Gallery: drag to scroll ---------- */
  const track = $(".gallery__track");
  if (track) {
    let down = false, startX = 0, startScroll = 0, moved = false;
    track.addEventListener("pointerdown", e => {
      if (e.pointerType !== "mouse") return;
      down = true; moved = false; startX = e.clientX; startScroll = track.scrollLeft;
    });
    addEventListener("pointermove", e => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 4) { moved = true; track.classList.add("is-dragging"); }
      track.scrollLeft = startScroll - dx;
    });
    addEventListener("pointerup", () => { down = false; track.classList.remove("is-dragging"); });
    track.addEventListener("click", e => { if (moved) e.preventDefault(); }, true);
  }

  /* ---------- Navigation ---------- */
  const nav = $("#nav");
  const toggle = $(".nav__toggle");
  const menu = $("#menu");
  let lastY = 0;

  const onScroll = y => {
    nav.classList.toggle("is-solid", y > 40);
    const menuOpen = toggle.getAttribute("aria-expanded") === "true";
    if (!menuOpen && y > 600 && y > lastY + 4) nav.classList.add("is-hidden");
    if (y < lastY - 4 || y < 600) nav.classList.remove("is-hidden");
    lastY = y;
  };

  const setMenu = open => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menu.hidden = !open;
    document.body.style.overflow = open ? "hidden" : "";
    if (lenis) open ? lenis.stop() : lenis.start();
    if (open && window.gsap && !reduced) {
      gsap.from($$("nav a, .btn, p", menu), { y: 24, opacity: 0, duration: .7, stagger: .04, ease: "power3.out" });
    }
  };
  toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
  $$("a", menu).forEach(a => a.addEventListener("click", () => setMenu(false)));
  addEventListener("keydown", e => { if (e.key === "Escape" && !menu.hidden) setMenu(false); });

  // Highlight the section in view
  const links = $$(".nav__links a");
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      links.forEach(l => l.classList.toggle("is-active", l.getAttribute("href") === "#" + en.target.id));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  ["course", "heritage", "membership", "visitors", "opens", "clubhouse", "contact"].forEach(id => {
    const el = document.getElementById(id);
    if (el) io.observe(el);
  });

  /* ---------- Enquiry form ---------- */
  const form = $("#enquiry");
  const topic = $("#topic");
  const status = $(".enquiry__status");

  $$("[data-enquire]").forEach(btn => btn.addEventListener("click", () => {
    const opt = [...topic.options].find(o => o.text === btn.dataset.enquire);
    if (opt) topic.value = opt.value;
  }));

  form.addEventListener("submit", e => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    let ok = true;
    ["name", "email"].forEach(n => {
      const input = form.elements[n];
      const bad = !input.value.trim() || (n === "email" && !input.checkValidity());
      input.setAttribute("aria-invalid", String(bad));
      if (bad) ok = false;
    });
    if (!ok) { status.textContent = "Please add your name and a valid email address."; return; }

    if (!CLUB.email) {
      status.textContent = `Thank you, ${data.name.split(" ")[0]}. For the quickest reply, please call the club on ${CLUB.phoneDisplay}.`;
      return;
    }
    const to = /society|lesson/i.test(data.topic) && CLUB.shopEmail ? CLUB.shopEmail : CLUB.email;
    const lines = [`Enquiry: ${data.topic}`, `Name: ${data.name}`, `Email: ${data.email}`];
    if (data.phone) lines.push(`Phone: ${data.phone}`);
    if (data.message) lines.push("", data.message);
    location.href = `mailto:${to}?subject=${encodeURIComponent(`${data.topic} – ${data.name}`)}&body=${encodeURIComponent(lines.join("\n"))}`;
    status.textContent = "Your email app should now open with the enquiry written out. Just press send.";
  });

  /* ---------- Motion ---------- */
  const staticPage = () => {
    document.documentElement.classList.remove("js");
    addEventListener("scroll", () => onScroll(scrollY), { passive: true });
  };
  try {
    if (!window.gsap || !window.ScrollTrigger || reduced) { staticPage(); return; }

  gsap.registerPlugin(ScrollTrigger);

  if (window.Lenis) {
    lenis = new Lenis({ duration: 1.15, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
    lenis.on("scroll", ScrollTrigger.update);
    lenis.on("scroll", ({ scroll }) => onScroll(scroll));
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach(a => a.addEventListener("click", e => {
      const id = a.getAttribute("href");
      if (id === "#" || a.target === "_blank") return;
      const target = id === "#top" ? 0 : $(id);
      if (target === null) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: id === "#top" ? 0 : -70 });
    }));
  } else {
    addEventListener("scroll", () => onScroll(scrollY), { passive: true });
  }

  // Hero intro
  gsap.timeline({ defaults: { ease: "power4.out" } })
    .from(".hero__img", { scale: 1.06, duration: 2.6, ease: "power2.out" })
    .from(".hero__eyebrow", { y: 20, opacity: 0, duration: 1 }, .3)
    .from(".hero__title .line > *", { yPercent: 110, duration: 1.4, stagger: .12 }, .4)
    .from(".hero__lede", { y: 24, opacity: 0, duration: 1.1 }, .9)
    .from(".hero__ctas > *", { y: 20, opacity: 0, duration: 1, stagger: .1 }, 1.05)
    .from(".hero__card", { x: 30, opacity: 0, duration: 1.2 }, 1.3)
    .from(".hero__rail > *", { y: 14, opacity: 0, duration: 1, stagger: .06 }, 1.4)
    .from(".nav__inner > *", { y: -16, opacity: 0, duration: .9, stagger: .05 }, .6);

  // Hero parallax
  const heroScroll = { trigger: ".hero", start: "top top", end: "bottom top", scrub: true };
  gsap.to(".hero__img", { yPercent: 12, ease: "none", scrollTrigger: heroScroll });
  gsap.to(".hero__content", { y: 120, opacity: 0, ease: "none", scrollTrigger: heroScroll });
  gsap.to(".hero__rail", { opacity: 0, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "30% top", scrub: true } });

  // Reveal on scroll
  ScrollTrigger.batch(".reveal", {
    start: "top 88%",
    once: true,
    onEnter: els => gsap.to(els, { opacity: 1, y: 0, duration: 1.2, stagger: .1, ease: "power3.out", overwrite: true })
  });

  // Counters
  $$("[data-count]").forEach(el => {
    const end = +el.dataset.count;
    const obj = { v: +(el.dataset.from || 0) };
    const fmt = v => el.dataset.format === "comma" ? Math.round(v).toLocaleString("en-GB") : String(Math.round(v));
    el.textContent = fmt(obj.v);
    gsap.to(obj, {
      v: end, duration: 2.2, ease: "power2.out",
      scrollTrigger: { trigger: el, start: "top 92%", once: true },
      onUpdate: () => { el.textContent = fmt(obj.v); }
    });
  });

  // Parallax inside photos
  $$(".photo img, .clubhouse__art img").forEach(im => {
    gsap.fromTo(im, { yPercent: -5, scale: 1.12 }, {
      yPercent: 5, ease: "none",
      scrollTrigger: { trigger: im.parentElement, start: "top bottom", end: "bottom top", scrub: true }
    });
  });
  gsap.fromTo(".band__media", { yPercent: -8 }, {
    yPercent: 8, ease: "none",
    scrollTrigger: { trigger: ".band", start: "top bottom", end: "bottom top", scrub: true }
  });
  gsap.from(".timeline__photo img", {
    clipPath: "inset(0 0 100% 0)", duration: 1.4, ease: "power3.inOut", stagger: .2,
    scrollTrigger: { trigger: ".timeline", start: "top 70%" }
  });
    window.__siteReady = true;
  } catch (err) {
    // If anything in the animations fails, show the page without them
    if (lenis) { try { lenis.destroy(); } catch (e) {} }
    $$(".reveal").forEach(el => { el.style.opacity = ""; el.style.transform = ""; });
    staticPage();
  }
})();
