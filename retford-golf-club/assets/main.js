(() => {
  const CLUB = window.CLUB || {};
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Club details from config.js ---------- */
  if (CLUB.bookingUrl) {
    $$('[data-link="booking"]').forEach(a => {
      a.href = CLUB.bookingUrl;
      a.target = "_blank";
      a.rel = "noopener";
    });
  }
  if (CLUB.phoneLink) {
    $$('[data-link="phone"]').forEach(a => {
      a.href = "tel:" + CLUB.phoneLink;
      a.textContent = a.textContent.replace(/0\d{4} \d{6}/, CLUB.phoneDisplay);
    });
  }
  if (CLUB.email) {
    const line = $(".contact__line--email");
    const a = $('[data-link="email"]', line);
    a.href = "mailto:" + CLUB.email;
    a.textContent = CLUB.email;
    line.hidden = false;
  }
  $("#year").textContent = new Date().getFullYear();

  /* ---------- Course routing: numbered holes ---------- */
  const route = $(".route--draw");
  const holesG = $(".holes");
  if (route && holesG) {
    const pts = route.getAttribute("d").match(/-?\d+(\.\d+)?\s+-?\d+(\.\d+)?/g)
      .map(p => p.split(/\s+/).map(Number));
    const NS = "http://www.w3.org/2000/svg";
    pts.slice(0, 18).forEach(([x, y], i) => {
      const g = document.createElementNS(NS, "g");
      g.setAttribute("class", "hole");
      g.setAttribute("transform", `translate(${x} ${y})`);
      g.innerHTML = `<circle r="12"></circle><text text-anchor="middle" dy="3.5">${i + 1}</text>`;
      holesG.appendChild(g);
    });
  }

  /* ---------- Navigation ---------- */
  const nav = $("#nav");
  const toggle = $(".nav__toggle");
  const menu = $("#menu");
  let lastY = 0;

  const onScroll = y => {
    nav.classList.toggle("is-solid", y > 40);
    const menuOpen = toggle.getAttribute("aria-expanded") === "true";
    nav.classList.toggle("is-hidden", !menuOpen && y > 600 && y > lastY + 4);
    if (y < lastY - 4) nav.classList.remove("is-hidden");
    lastY = y;
  };

  const setMenu = open => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menu.hidden = !open;
    document.body.style.overflow = open ? "hidden" : "";
    if (lenis) open ? lenis.stop() : lenis.start();
    if (open && window.gsap && !reduced) {
      gsap.from($$("nav a, .btn, p", menu), { y: 24, opacity: 0, duration: .7, stagger: .05, ease: "power3.out" });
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
  ["course", "heritage", "membership", "visitors", "clubhouse", "contact"].forEach(id => {
    const el = document.getElementById(id);
    if (el) io.observe(el);
  });

  /* ---------- Enquiry form ---------- */
  const form = $("#enquiry");
  const topic = $("#topic");
  const status = $(".enquiry__status");

  $$("[data-enquire]").forEach(btn => btn.addEventListener("click", () => {
    const want = btn.dataset.enquire;
    const opt = [...topic.options].find(o => o.text === want);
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
      status.textContent = `Thank you, ${data.name.split(" ")[0]}. For the quickest reply, please call the club office on ${CLUB.phoneDisplay || "01777 703733"}.`;
      return;
    }
    const body = [
      `Enquiry: ${data.topic}`,
      `Name: ${data.name}`,
      `Email: ${data.email}`,
      data.phone ? `Phone: ${data.phone}` : "",
      "",
      data.message || ""
    ].filter((l, i) => l !== "" || i > 3).join("\n");
    location.href = `mailto:${CLUB.email}?subject=${encodeURIComponent(data.topic + " – " + data.name)}&body=${encodeURIComponent(body)}`;
    status.textContent = "Your email app should now open with the enquiry written out. Just press send.";
  });

  /* ---------- Motion ---------- */
  let lenis = null;

  if (!window.gsap || reduced) {
    document.documentElement.classList.remove("js");
    addEventListener("scroll", () => onScroll(scrollY), { passive: true });
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  if (window.Lenis) {
    lenis = new Lenis({ duration: 1.15, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
    lenis.on("scroll", ScrollTrigger.update);
    lenis.on("scroll", ({ scroll }) => onScroll(scroll));
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach(a => a.addEventListener("click", e => {
      const id = a.getAttribute("href");
      const target = id === "#top" ? 0 : $(id);
      if (target === null) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: id === "#top" ? 0 : -70 });
    }));
  } else {
    addEventListener("scroll", () => onScroll(scrollY), { passive: true });
  }

  // Hero intro
  const intro = gsap.timeline({ defaults: { ease: "power4.out" } });
  intro
    .from(".hero__landscape", { scale: 1.08, duration: 2.4, ease: "power2.out" })
    .from(".hero__eyebrow", { y: 20, opacity: 0, duration: 1 }, .3)
    .from(".hero__title .line > *", { yPercent: 110, duration: 1.4, stagger: .12 }, .4)
    .from(".hero__lede", { y: 24, opacity: 0, duration: 1.1 }, .9)
    .from(".hero__ctas > *", { y: 20, opacity: 0, duration: 1, stagger: .1 }, 1.05)
    .from(".nav__inner > *", { y: -16, opacity: 0, duration: .9, stagger: .06 }, .6);

  // Parallax hills and sun
  $$(".hero .layer").forEach(layer => {
    gsap.to(layer, {
      yPercent: -parseFloat(layer.dataset.depth) * 40,
      ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
    });
  });
  gsap.to(".hero__sun", { attr: { cy: 560 }, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
  gsap.to(".hero__content", { y: 120, opacity: 0, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });

  // Reveal on scroll
  ScrollTrigger.batch(".reveal", {
    start: "top 88%",
    once: true,
    onEnter: els => gsap.to(els, { opacity: 1, y: 0, duration: 1.2, stagger: .12, ease: "power3.out", overwrite: true })
  });

  // Counters
  $$("[data-count]").forEach(el => {
    const end = +el.dataset.count;
    const start = el.hasAttribute("data-plain") ? 1820 : 0;
    const obj = { v: start };
    const fmt = v => el.dataset.format === "comma" ? Math.round(v).toLocaleString("en-GB") : String(Math.round(v));
    el.textContent = fmt(start);
    gsap.to(obj, {
      v: end, duration: 2.2, ease: "power2.out",
      scrollTrigger: { trigger: el, start: "top 90%", once: true },
      onUpdate: () => { el.textContent = fmt(obj.v); }
    });
  });

  // Draw the course routing as you scroll
  if (route) {
    const len = route.getTotalLength();
    gsap.set(route, { strokeDasharray: len, strokeDashoffset: len });
    gsap.to(route, {
      strokeDashoffset: 0, ease: "none",
      scrollTrigger: { trigger: ".course__map", start: "top 75%", end: "bottom 45%", scrub: 1 }
    });
    gsap.from(".hole", {
      scale: 0, transformOrigin: "center", opacity: 0, stagger: .06, duration: .5, ease: "back.out(2)",
      scrollTrigger: { trigger: ".course__map", start: "top 70%" }
    });
  }

  // Slow drift on the clubhouse art
  gsap.fromTo(".clubhouse__art svg, .clubhouse__art img", { yPercent: -6, scale: 1.12 }, {
    yPercent: 6, ease: "none",
    scrollTrigger: { trigger: ".clubhouse", start: "top bottom", end: "bottom top", scrub: true }
  });
})();
