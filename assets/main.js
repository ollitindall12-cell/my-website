(() => {
  "use strict";

  const CFG = window.OLLIOATS;
  const FL = CFG.flavours;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const money = (n) => "£" + n.toFixed(2);
  const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const words = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];
  const pot = (f, o) => window.OlliPot.html(f, o);
  const hasMotion = () => window.gsap && !reduce;
  const arrow = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 4v12M4 10h12"/></svg>';

  /* ---------- Settings into the page ---------- */
  function applyConfig() {
    const set = (k, v) => $$(`[data-cfg="${k}"]`).forEach((el) => (el.textContent = v));
    set("cutoffLine", CFG.cutoffLine);
    set("deliveryInfo", CFG.deliveryInfo);
    set("deliveryArea", CFG.deliveryArea);
    set("shelfLife", CFG.shelfLife);
    set("area", CFG.area);
    set("email", CFG.email);
    set("protein", FL[0].protein);
    set("kcal", FL[0].kcal);
    set("flavourCount", words[FL.length] || String(FL.length));
    $$("[data-price]").forEach((el) => (el.textContent = money(Math.min(CFG.prices.oneOff, CFG.prices.weekly))));
    $$('[data-cfg-href="email"]').forEach((a) => (a.href = "mailto:" + CFG.email));
    $$('[data-cfg-href="instagram"]').forEach((a) => (CFG.instagram ? (a.href = CFG.instagram) : a.closest("li").remove()));
    const save = Math.round((1 - CFG.prices.weekly / CFG.prices.oneOff) * 100);
    const badge = $("#saveBadge");
    badge.hidden = save <= 0;
    badge.textContent = `Save ${save}% weekly`;
    $("#year").textContent = new Date().getFullYear();
    const track = $(".ticker__track");
    track.insertAdjacentHTML("beforeend", track.innerHTML);
    [...track.children].slice(track.children.length / 2).forEach((el) => el.setAttribute("aria-hidden", "true"));
  }

  /* ---------- Hero ---------- */
  let current = 0, autoTimer = null;
  function setupHero() {
    const sw = $(".hero__switch");
    sw.innerHTML = FL.map((f, i) => `
      <button type="button" aria-pressed="${i === 0}" data-i="${i}">
        <span class="mini" aria-hidden="true">${pot(f, { label: false, shadow: false })}</span>${esc(f.name)}
      </button>`).join("");
    sw.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      stopAuto();
      showFlavour(+b.dataset.i);
    });
    showFlavour(0, false);
    $("#footerPot").innerHTML = pot(FL[FL.length - 1], { shadow: false });
    $("#stackA").innerHTML = pot(FL[1 % FL.length], { shadow: false });
    $("#stackB").innerHTML = pot(FL[2 % FL.length] || FL[0], { shadow: false });

    if (!reduce && FL.length > 1) {
      autoTimer = setInterval(() => showFlavour((current + 1) % FL.length), 4500);
      const stop = () => stopAuto();
      $(".hero__stage").addEventListener("pointerenter", stop);
      sw.addEventListener("focusin", stop);
      document.addEventListener("visibilitychange", () => document.hidden && stop());
    }
  }
  function stopAuto() { clearInterval(autoTimer); autoTimer = null; }

  function splitChars(el, text) {
    el.innerHTML = [...text].map((c) => (c === " " ? " " : `<span class="ch">${esc(c)}</span>`)).join("");
    el.setAttribute("aria-label", text);
    el.style.setProperty("--len", Math.max(text.length, 5));
  }

  function showFlavour(i, animate = true) {
    const f = FL[i];
    current = i;
    const root = document.documentElement;
    root.style.setProperty("--flavour", f.colors.bg);
    root.style.setProperty("--flavour-soft", f.colors.soft);
    $('meta[name="theme-color"]').setAttribute("content", f.colors.bg);
    $$(".bit").forEach((b, k) => b.style.setProperty("--bit", k % 2 ? f.colors.sauceLight : f.colors.sauce));
    $$(".hero__switch button").forEach((b, k) => b.setAttribute("aria-pressed", String(k === i)));
    $("#heroPot").setAttribute("aria-label", `A pot of ${f.name} overnight oats`);
    $("#heroProtein").textContent = f.protein;
    $("#heroKcal").textContent = f.kcal;
    $("#sealProtein").textContent = f.protein;

    const name = $("#heroName"), tag = $("#heroTagline"), potEl = $("#heroPot");
    if (animate && hasMotion()) {
      gsap.timeline()
        .to(name.querySelectorAll(".ch"), { yPercent: -110, opacity: 0, duration: 0.35, stagger: 0.02, ease: "power2.in" }, 0)
        .to(tag, { opacity: 0, y: -8, duration: 0.25 }, 0)
        .to(potEl, { y: 60, rotate: 6, opacity: 0, duration: 0.35, ease: "power2.in" }, 0)
        .add(() => {
          splitChars(name, f.name);
          tag.textContent = f.tagline;
          potEl.innerHTML = pot(f);
        })
        .from(() => name.querySelectorAll(".ch"), { yPercent: 110, opacity: 0, duration: 0.7, stagger: 0.035, ease: "power4.out" })
        .to(tag, { opacity: 0.92, y: 0, duration: 0.5 }, "<0.1")
        .fromTo(potEl, { y: -50, rotate: -8, opacity: 0 }, { y: 0, rotate: 0, opacity: 1, duration: 0.9, ease: "back.out(1.5)" }, "<");
    } else {
      splitChars(name, f.name);
      tag.textContent = f.tagline;
      potEl.innerHTML = pot(f);
    }
  }

  /* ---------- Flavour tiles ---------- */
  function setupTiles() {
    const tiles = $("#tiles");
    tiles.style.setProperty("--n", Math.min(FL.length, 3));
    tiles.innerHTML = FL.map((f) => `
      <li class="tile" style="--soft:${f.colors.soft};--deep:${f.colors.bg}">
        <div class="tile__pot">${pot(f, { shadow: false })}</div>
        <h3>${esc(f.name)}</h3>
        <p class="tile__tagline">${esc(f.tagline)}</p>
        <ul class="tile__macros" aria-label="Per pot"><li><strong>${esc(f.protein)}</strong><span>protein</span></li><li><strong>${esc(f.kcal)}</strong><span>calories</span></li></ul>
        <ul class="tile__tags">${f.notes.map((n) => `<li>${esc(n)}</li>`).join("")}</ul>
        <p class="tile__allergens"><strong>Allergens:</strong> ${esc(f.allergens)}</p>
        <div class="tile__foot">
          <span class="tile__price">${money(CFG.prices.oneOff)}</span>
          <button type="button" class="tile__add" data-add="${esc(f.id)}" aria-label="Add ${esc(f.name)} to your box">${arrow} Add to box</button>
        </div>
      </li>`).join("");
  }

  /* ---------- Box builder ---------- */
  const qty = Object.fromEntries(FL.map((f) => [f.id, 0]));
  let plan = "weekly";

  function setupBuilder() {
    const rows = $("#rows");
    rows.innerHTML = FL.map((f) => `
      <li data-id="${esc(f.id)}" style="--soft:${f.colors.soft}">
        <span class="rows__thumb" aria-hidden="true">${pot(f, { label: false, shadow: false })}</span>
        <span><span class="rows__name">${esc(f.name)}</span><br><span class="rows__price">${money(CFG.prices.oneOff)} a pot</span><span class="rows__macro"> · ${esc(f.protein)} protein</span></span>
        <span class="stepper" role="group" aria-label="${esc(f.name)} quantity">
          <button type="button" data-step="-1" aria-label="Remove one ${esc(f.name)}">−</button>
          <output aria-live="polite">0</output>
          <button type="button" data-step="1" aria-label="Add one ${esc(f.name)}">+</button>
        </span>
      </li>`).join("");

    rows.addEventListener("click", (e) => {
      const b = e.target.closest("[data-step]");
      if (!b) return;
      const id = b.closest("li").dataset.id;
      qty[id] = Math.max(0, Math.min(30, qty[id] + +b.dataset.step));
      render();
    });
    $$('input[name="plan"]').forEach((r) => r.addEventListener("change", () => { plan = r.value; render(); }));

    document.addEventListener("click", (e) => {
      const add = e.target.closest("[data-add]");
      if (!add) return;
      qty[add.dataset.add] = Math.min(30, qty[add.dataset.add] + 1);
      render();
      const f = FL.find((x) => x.id === add.dataset.add);
      toast(`${f.name} added`, true);
      if (hasMotion()) gsap.fromTo("#navCount", { scale: 1.6 }, { scale: 1, duration: 0.5, ease: "back.out(3)" });
    });

    $("#orderBtn").addEventListener("click", (e) => {
      if (e.currentTarget.getAttribute("aria-disabled") === "true") {
        e.preventDefault();
        toast(`Add at least ${CFG.minPots} pots first`);
      }
    });
    render();
  }

  function render() {
    const count = Object.values(qty).reduce((a, b) => a + b, 0);
    const unit = plan === "weekly" ? CFG.prices.weekly : CFG.prices.oneOff;
    const total = count * unit, full = count * CFG.prices.oneOff;

    $$("#rows li").forEach((li) => {
      const n = qty[li.dataset.id];
      $("output", li).textContent = n;
      $('[data-step="-1"]', li).disabled = n === 0;
      $(".rows__price", li).textContent = `${money(unit)} a pot`;
    });
    $("#sumCount").textContent = `${count} pot${count === 1 ? "" : "s"} · ${plan === "weekly" ? "every week" : "one-off"}`;
    $("#sumTotal").textContent = money(total);
    const was = $("#sumWas");
    was.hidden = !(count > 0 && full > total);
    was.textContent = money(full);

    const nav = $("#navCount");
    nav.hidden = count === 0;
    nav.textContent = count;

    const ok = count >= CFG.minPots, need = CFG.minPots - count;
    const note = $("#sumNote"), btn = $("#orderBtn");
    note.classList.toggle("is-ok", ok);
    note.textContent = ok
      ? (plan === "weekly" ? `Lovely. ${count} pots, every week.` : `Lovely. ${count} pots, coming up.`)
      : count === 0 ? `Add at least ${CFG.minPots} pots to order.` : `Add ${need} more pot${need === 1 ? "" : "s"} to order.`;
    btn.setAttribute("aria-disabled", String(!ok));
    btn.href = ok ? mailto(count, total, unit) : "#build";
  }

  function mailto(count, total, unit) {
    const lines = FL.filter((f) => qty[f.id] > 0).map((f) => `- ${qty[f.id]} x ${f.name}`);
    const body = [
      "Hi Ollioats,", "",
      `I'd like to order a ${plan === "weekly" ? "WEEKLY" : "ONE-OFF"} box:`, ...lines, "",
      `${count} pots at ${money(unit)} each = ${money(total)}${plan === "weekly" ? " per week" : ""}`, "",
      "Name:", "Delivery address and postcode:", "Phone:", "", "Thanks!",
    ].join("\n");
    const subject = `Order: ${count} pots (${plan === "weekly" ? "weekly" : "one-off"})`;
    return `mailto:${CFG.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  /* ---------- Toast ---------- */
  let toastEl, toastTimer;
  function toast(msg, withLink) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "toast";
      toastEl.setAttribute("role", "status");
      document.body.appendChild(toastEl);
    }
    toastEl.innerHTML = `<span>${esc(msg)}</span>${withLink ? '<a href="#build">View box</a>' : ""}`;
    toastEl.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-on"), 2600);
  }

  /* ---------- Scroll + motion ---------- */
  function setupMotion() {
    const nav = $(".nav"), hero = $(".hero");
    const navState = () => nav.classList.toggle("is-solid", hero.getBoundingClientRect().bottom < 90);
    navState();

    if (!window.gsap || !window.ScrollTrigger || !window.Lenis) {
      window.addEventListener("scroll", navState, { passive: true });
      return;
    }
    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis({ autoRaf: false, anchors: { offset: -80 } });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    ScrollTrigger.create({ trigger: hero, start: "bottom top+=90", onToggle: (s) => nav.classList.toggle("is-solid", s.isActive || s.progress > 0), onUpdate: navState });
    // Toast "View box" link uses smooth scroll too
    document.addEventListener("click", (e) => {
      const a = e.target.closest('.toast a[href^="#"]');
      if (a) { e.preventDefault(); lenis.scrollTo(a.getAttribute("href"), { offset: -80 }); }
    });

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // Entrance
      gsap.timeline({ defaults: { ease: "power4.out" } })
        .from("#heroName .ch", { yPercent: 110, opacity: 0, duration: 1, stagger: 0.04 })
        .from([".hero__eyebrow", ".hero__tagline", ".hero__buy", ".hero__switch button"], { y: 24, opacity: 0, duration: 0.8, stagger: 0.07 }, "-=0.7")
        .from("#heroPot", { y: 120, rotate: -10, opacity: 0, duration: 1.2, ease: "back.out(1.3)" }, 0.15)
        .from(".hero__seal", { scale: 0, rotate: -90, duration: 0.8, ease: "back.out(2)" }, 0.7)
        .from(".bit", { scale: 0, duration: 0.6, stagger: 0.08, ease: "back.out(3)" }, 0.8);

      // Pot bobs gently; crumbs drift
      gsap.to("#heroPot", { y: -14, duration: 2.8, ease: "sine.inOut", yoyo: true, repeat: -1 });
      $$(".bit").forEach((b, k) => gsap.to(b, { y: k % 2 ? 16 : -18, x: k % 2 ? -8 : 10, rotate: "+=40", duration: 3 + k * 0.6, ease: "sine.inOut", yoyo: true, repeat: -1 }));

      // Pot follows the pointer a little
      const stage = $(".hero__stage");
      const qx = gsap.quickTo("#heroPot", "rotationY", { duration: 0.8, ease: "power3" });
      const qr = gsap.quickTo("#heroPot", "rotate", { duration: 0.8, ease: "power3" });
      const fx = gsap.quickTo(".hero__float", "x", { duration: 1, ease: "power3" });
      const fy = gsap.quickTo(".hero__float", "y", { duration: 1, ease: "power3" });
      const onMove = (e) => {
        const r = stage.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
        qx(nx * 14); qr(nx * 4); fx(nx * -30); fy(ny * -30);
      };
      window.addEventListener("pointermove", onMove);

      // Hero pot sinks as you scroll away
      gsap.to(".hero__stage", { yPercent: 14, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });

      // Section titles rise in
      $$(".range__intro, .build__intro, .how__grid > .title, .faq__grid > div:first-child, .footer__top").forEach((el) =>
        gsap.from(el, { y: 60, opacity: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 85%" } }));

      // Tiles: pots drop in, cards rise
      ScrollTrigger.batch(".tile", {
        start: "top 85%", once: true,
        onEnter: (els) => {
          gsap.from(els, { y: 80, opacity: 0, duration: 1, stagger: 0.12, ease: "power3.out" });
          gsap.from(els.map((el) => $(".tile__pot", el)), { y: -60, rotate: -12, duration: 1.2, stagger: 0.12, ease: "bounce.out" });
        },
      });

      // Builder
      gsap.from(".card", { y: 80, opacity: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: ".card", start: "top 85%" } });
      gsap.from(".build__pot--a", { x: -80, rotate: -30, opacity: 0, duration: 1.2, ease: "back.out(1.4)", scrollTrigger: { trigger: ".build__stack", start: "top 90%" } });
      gsap.from(".build__pot--b", { x: 80, rotate: 30, opacity: 0, duration: 1.2, ease: "back.out(1.4)", delay: 0.1, scrollTrigger: { trigger: ".build__stack", start: "top 90%" } });
      ScrollTrigger.batch(".rows li", { start: "top 92%", once: true, onEnter: (els) => gsap.from(els, { x: 30, opacity: 0, duration: 0.7, stagger: 0.08, ease: "power3.out" }) });

      // Steps and FAQ
      ScrollTrigger.batch(".steps li, .faq details", { start: "top 90%", once: true, onEnter: (els) => gsap.from(els, { y: 40, opacity: 0, duration: 0.8, stagger: 0.1, ease: "power3.out" }) });

      // Footer wordmark slides up, pot tips in
      gsap.from(".footer__word", { yPercent: 50, ease: "none", scrollTrigger: { trigger: ".footer", start: "top bottom", end: "bottom bottom", scrub: true } });
      gsap.from(".footer__pot", { y: 120, rotate: 40, ease: "none", scrollTrigger: { trigger: ".footer", start: "top bottom", end: "bottom bottom", scrub: true } });

      return () => window.removeEventListener("pointermove", onMove);
    });
  }

  applyConfig();
  setupHero();
  setupTiles();
  setupBuilder();
  setupMotion();
})();
