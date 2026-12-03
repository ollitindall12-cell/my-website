(() => {
  "use strict";

  const CFG = window.OLLIOATS;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const money = (n) => "£" + n.toFixed(2);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const numberWords = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];

  /* ---------- Pot illustration ---------- */
  let jarId = 0;
  function jarSVG(c, { label = true } = {}) {
    const id = "jar" + (++jarId);
    // Speckles in the oat layers, deterministic per jar
    let seed = jarId * 9301;
    const rand = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    let oats = "";
    for (let i = 0; i < 26; i++) {
      const x = 40 + rand() * 120, y = 150 + rand() * 62;
      oats += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(2 + rand() * 2.2).toFixed(1)}" ry="1.4" fill="#D9BF8E" transform="rotate(${(rand() * 180).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
    }
    let bits = "";
    for (let i = 0; i < 9; i++) {
      const x = 52 + rand() * 96, y = 66 + rand() * 12;
      bits += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(3.5 + rand() * 3.5).toFixed(1)}" fill="${c.bits}"/>`;
    }
    return `
<svg viewBox="0 0 200 240" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
  <defs><clipPath id="${id}"><rect x="30" y="52" width="140" height="174" rx="30"/></clipPath></defs>
  <g clip-path="url(#${id})">
    <rect x="30" y="52" width="140" height="174" fill="#F4E7CC"/>
    ${oats}
    <path d="M30 118 C 60 108, 90 128, 120 116 S 160 110, 170 118 V 150 C 140 142, 110 160, 80 150 S 40 144, 30 150 Z" fill="${c.layer}"/>
    <path d="M30 150 C 40 144, 60 156, 80 150 S 140 142, 170 150 V 156 C 140 150, 110 166, 80 158 S 40 152, 30 158 Z" fill="${c.layer}" opacity=".55"/>
    <path d="M30 70 C 60 62, 100 80, 130 70 S 165 66, 170 70 V 96 C 140 90, 110 104, 80 96 S 40 92, 30 96 Z" fill="${c.top}"/>
    ${bits}
    <rect x="30" y="96" width="140" height="22" fill="#F4E7CC"/>
    <path d="M30 96 C 60 90, 100 104, 130 96 S 165 92, 170 96" stroke="${c.top}" stroke-width="5" fill="none" opacity=".6"/>
  </g>
  <rect x="30" y="52" width="140" height="174" rx="30" fill="none" stroke="#1E2B22" stroke-width="4"/>
  <path d="M48 80 V 196" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".55"/>
  <rect x="22" y="26" width="156" height="34" rx="14" fill="#1E2B22"/>
  <rect x="34" y="34" width="132" height="6" rx="3" fill="#fff" opacity=".14"/>
  ${label ? `<g><rect x="62" y="164" width="96" height="34" rx="17" fill="#FFFDF8" stroke="#1E2B22" stroke-width="3"/>
  <text x="110" y="187" text-anchor="middle" font-family="Bricolage Grotesque, sans-serif" font-weight="800" font-size="17" fill="#1E2B22" letter-spacing="-0.5">ollioats</text></g>` : ""}
</svg>`;
  }

  /* ---------- Config text ---------- */
  function applyConfig() {
    const set = (key, val) => $$(`[data-cfg="${key}"]`).forEach((el) => (el.textContent = val));
    set("cutoffLine", CFG.cutoffLine);
    set("deliveryInfo", CFG.deliveryInfo);
    set("deliveryArea", CFG.deliveryArea);
    set("shelfLife", CFG.shelfLife);
    set("minPots", String(CFG.minPots));
    set("flavourCount", numberWords[CFG.flavours.length] || String(CFG.flavours.length));
    const save = Math.round((1 - CFG.prices.weekly / CFG.prices.oneOff) * 100);
    set("saveLine", save > 0 ? `Save ${save}% with a weekly box` : "Weekly boxes available");
    $("#saveBadge").textContent = save > 0 ? `Save ${save}%` : "";
    $("#saveBadge").hidden = save <= 0;
    $$('[data-price="weekly"]').forEach((el) => (el.textContent = money(CFG.prices.weekly)));
    if (save <= 0) $(".hero__price").innerHTML = `Just <strong>${money(CFG.prices.oneOff)}</strong> a pot`;
    $$('[data-cfg-href="instagram"]').forEach((a) => {
      if (CFG.instagram) a.href = CFG.instagram;
      else a.closest("li").remove();
    });
    set("area", CFG.area);
    $$('[data-cfg="email"]').forEach((el) => (el.textContent = CFG.email));
    $$('[data-cfg-href="email"]').forEach((a) => (a.href = "mailto:" + CFG.email));
    $("#year").textContent = new Date().getFullYear();
    // Duplicate ticker content so the loop is seamless
    const track = $(".ticker__track");
    track.innerHTML += track.innerHTML.replace(/<span(?![^>]*aria-hidden)/g, '<span aria-hidden="true"');
  }

  /* ---------- Hero flavour switcher ---------- */
  function setupHero() {
    const jarBox = $("#heroJar"), name = $("#heroName"), picker = $(".hero__picker"), stage = $(".hero__stage");
    let current = 0, timer;

    CFG.flavours.forEach((f, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.style.setProperty("--swatch", f.colors.layer);
      b.setAttribute("aria-label", f.name);
      b.setAttribute("aria-pressed", i === 0 ? "true" : "false");
      b.addEventListener("click", () => { show(i); stopAuto(); });
      picker.appendChild(b);
    });

    function show(i, animate = true) {
      const f = CFG.flavours[i];
      current = i;
      stage.style.setProperty("--flavour-bg", f.colors.bg);
      name.textContent = f.name;
      jarBox.setAttribute("aria-label", `A pot of ${f.name} overnight oats`);
      $$("button", picker).forEach((b, j) => b.setAttribute("aria-pressed", j === i ? "true" : "false"));
      if (animate && window.gsap && !reduceMotion) {
        gsap.timeline()
          .to(jarBox, { y: 30, rotate: -8, opacity: 0, duration: 0.22, ease: "power2.in" })
          .add(() => { jarBox.innerHTML = jarSVG(f.colors); })
          .fromTo(jarBox, { y: -40, rotate: 8, opacity: 0 }, { y: 0, rotate: 0, opacity: 1, duration: 0.6, ease: "back.out(1.8)" });
      } else {
        jarBox.innerHTML = jarSVG(f.colors);
      }
    }
    function stopAuto() { clearInterval(timer); timer = null; }

    show(0, false);
    if (!reduceMotion) {
      timer = setInterval(() => show((current + 1) % CFG.flavours.length), 3800);
      stage.addEventListener("pointerenter", stopAuto);
      picker.addEventListener("focusin", stopAuto);
      document.addEventListener("visibilitychange", () => { if (document.hidden) stopAuto(); });
    }
  }

  /* ---------- Flavour cards ---------- */
  function setupFlavours() {
    const grid = $("#flavourGrid");
    grid.dataset.count = CFG.flavours.length;
    grid.innerHTML = CFG.flavours.map((f) => `
      <li class="flavour" style="--card-bg:${f.colors.bg}">
        <div class="flavour__jar">${jarSVG(f.colors)}</div>
        <h3>${f.name}</h3>
        <p class="flavour__tagline">${f.tagline}</p>
        <ul class="flavour__tags">${f.notes.map((n) => `<li>${n}</li>`).join("")}</ul>
        <p class="flavour__allergens"><strong>Allergens:</strong> ${f.allergens}</p>
        <div class="flavour__foot">
          <span class="flavour__price">${money(CFG.prices.oneOff)}</span>
          <button type="button" class="flavour__add" data-add="${f.id}" aria-label="Add ${f.name} to your box">Add to box</button>
        </div>
      </li>`).join("");
  }

  /* ---------- Build your box ---------- */
  const qty = Object.fromEntries(CFG.flavours.map((f) => [f.id, 0]));
  let plan = "weekly";

  function setupBuilder() {
    const list = $("#picker");
    list.innerHTML = CFG.flavours.map((f) => `
      <li data-id="${f.id}">
        <span class="picker__swatch" style="--card-bg:${f.colors.bg}">${jarSVG(f.colors, { label: false })}</span>
        <span>
          <span class="picker__name">${f.name}</span><br>
          <span class="picker__desc">${f.tagline}</span>
        </span>
        <span class="stepper" role="group" aria-label="${f.name} quantity">
          <button type="button" data-step="-1" aria-label="Remove one ${f.name}">−</button>
          <output aria-live="polite">0</output>
          <button type="button" data-step="1" aria-label="Add one ${f.name}">+</button>
        </span>
      </li>`).join("");

    list.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-step]");
      if (!btn) return;
      const id = btn.closest("li").dataset.id;
      qty[id] = Math.max(0, Math.min(20, qty[id] + Number(btn.dataset.step)));
      render();
    });

    $$('input[name="plan"]').forEach((r) => r.addEventListener("change", () => { plan = r.value; render(); }));

    document.addEventListener("click", (e) => {
      const add = e.target.closest("[data-add]");
      if (!add) return;
      qty[add.dataset.add] = Math.min(20, qty[add.dataset.add] + 1);
      render();
      const f = CFG.flavours.find((x) => x.id === add.dataset.add);
      toast(`${f.name} added to your box`);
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
    const total = count * unit;
    const full = count * CFG.prices.oneOff;

    $$("#picker li").forEach((li) => {
      const n = qty[li.dataset.id];
      $("output", li).textContent = n;
      $('[data-step="-1"]', li).disabled = n === 0;
      li.classList.toggle("has-qty", n > 0);
    });

    $("#sumCount").textContent = `${count} pot${count === 1 ? "" : "s"} · ${plan === "weekly" ? "every week" : "one-off"}`;
    $("#sumTotal").textContent = money(total);
    const was = $("#sumWas");
    was.hidden = !(plan === "weekly" && count > 0 && full > total);
    was.textContent = money(full);

    const note = $("#sumNote"), btn = $("#orderBtn");
    const ok = count >= CFG.minPots;
    note.classList.toggle("is-ok", ok);
    note.textContent = ok
      ? (plan === "weekly" ? `Nice. That's ${money(unit)} a pot, every week.` : `Nice. ${count} pots, coming up.`)
      : `Add ${CFG.minPots - count} more pot${CFG.minPots - count === 1 ? "" : "s"} to place an order.`;
    btn.setAttribute("aria-disabled", ok ? "false" : "true");
    btn.href = ok ? orderMailto(count, total, unit) : "#build";
  }

  function orderMailto(count, total, unit) {
    const lines = CFG.flavours.filter((f) => qty[f.id] > 0).map((f) => `- ${qty[f.id]} x ${f.name}`);
    const body = [
      "Hi Ollioats,",
      "",
      `I'd like to order a ${plan === "weekly" ? "WEEKLY" : "ONE-OFF"} box:`,
      ...lines,
      "",
      `${count} pots at ${money(unit)} each = ${money(total)}${plan === "weekly" ? " per week" : ""}`,
      "",
      "Name:",
      "Delivery address and postcode:",
      "Phone:",
      "",
      "Thanks!",
    ].join("\n");
    const subject = `Order: ${count} pots (${plan === "weekly" ? "weekly" : "one-off"})`;
    return `mailto:${CFG.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  /* ---------- Toast ---------- */
  let toastEl, toastTimer;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "toast";
      toastEl.setAttribute("role", "status");
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-on"), 2200);
  }

  /* ---------- Smooth scroll + animation ---------- */
  function setupMotion() {
    const nav = $(".nav");
    const onScroll = (y) => nav.classList.toggle("is-scrolled", y > 8);

    if (!window.gsap || !window.ScrollTrigger || !window.Lenis) {
      window.addEventListener("scroll", () => onScroll(window.scrollY), { passive: true });
      return;
    }
    gsap.registerPlugin(ScrollTrigger);

    // Lenis on GSAP's ticker (one driver), ScrollTrigger synced to it
    const lenis = new Lenis({ autoRaf: false, anchors: { offset: -80 } });
    lenis.on("scroll", ScrollTrigger.update);
    lenis.on("scroll", ({ scroll }) => onScroll(scroll));
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // Hero entrance
      gsap.timeline({ defaults: { ease: "power4.out" } })
        .from(".hero__title .line > span", { yPercent: 110, duration: 1.1, stagger: 0.1 })
        .from([".hero .eyebrow", ".hero__lede", ".hero__ctas", ".hero__price"], { y: 24, opacity: 0, duration: 0.8, stagger: 0.08 }, "-=0.7")
        .from(".hero__blob", { scale: 0.6, opacity: 0, duration: 1.2, ease: "elastic.out(1, 0.7)" }, 0.2)
        .from(".hero__jar", { y: 80, rotate: -10, opacity: 0, duration: 1.1, ease: "back.out(1.6)" }, 0.4)
        .from([".hero__sticker", ".hero__picker", ".hero__flavour-name"], { scale: 0.7, opacity: 0, duration: 0.6, stagger: 0.08, ease: "back.out(2)" }, 0.8);

      // Gentle float on the hero pot
      gsap.to(".hero__jar", { y: -12, duration: 2.6, ease: "sine.inOut", yoyo: true, repeat: -1, delay: 1.6 });

      // Section headings
      gsap.utils.toArray(".section-head, .build__intro, .cta__title").forEach((el) => {
        gsap.from(el, { y: 50, opacity: 0, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 85%" } });
      });

      // Perks, cards, steps, FAQ rows
      [".perks li", ".flavour", ".picker li", ".step", ".faq details"].forEach((sel) => {
        ScrollTrigger.batch(sel, {
          start: "top 88%",
          once: true,
          onEnter: (els) => gsap.from(els, { y: 60, opacity: 0, duration: 0.8, ease: "power3.out", stagger: 0.08, overwrite: true }),
        });
      });

      // Story: words light up as you scroll
      const quote = $(".story__quote");
      wrapWords(quote);
      gsap.fromTo($$(".word", quote), { opacity: 0.18 }, {
        opacity: 1, stagger: 0.05, ease: "none",
        scrollTrigger: { trigger: quote, start: "top 80%", end: "bottom 45%", scrub: true },
      });

      // Big footer wordmark drifts up
      gsap.from(".footer__word", { yPercent: 40, ease: "none", scrollTrigger: { trigger: ".footer", start: "top bottom", end: "bottom bottom", scrub: true } });
    });
  }

  function wrapWords(el) {
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            const s = document.createElement("span");
            s.className = "word";
            s.textContent = part;
            frag.appendChild(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) {
          walk(n);
        }
      });
    };
    walk(el);
  }

  applyConfig();
  setupHero();
  setupFlavours();
  setupBuilder();
  setupMotion();
})();
