/*
 * Ollioats pot renderer: draws a clear tub of overnight oats with the
 * flavour's sauce and toppings as an SVG string.
 * If a flavour has a `photo` in config.js, the site shows the photo instead.
 */
(function () {
  "use strict";
  let uid = 0;

  // Small seeded random so each pot looks the same on every load
  function rng(seed) {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  }
  const f1 = (n) => n.toFixed(1);

  // Irregular crumb polygon
  function crumb(r, x, y, size, fill) {
    const pts = [];
    const n = 5 + Math.floor(r() * 3);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + r() * 0.5;
      const d = size * (0.6 + r() * 0.5);
      pts.push(f1(x + Math.cos(a) * d) + "," + f1(y + Math.sin(a) * d * 0.75));
    }
    return `<polygon points="${pts.join(" ")}" fill="${fill}"/>`;
  }

  // Points inside the top surface ellipse, sorted back-to-front
  function scatter(r, count, cx, cy, rx, ry, pad = 0.82) {
    const out = [];
    for (let i = 0; i < count; i++) {
      const a = r() * Math.PI * 2;
      const d = Math.sqrt(r()) * pad;
      out.push({ x: cx + Math.cos(a) * rx * d, y: cy + Math.sin(a) * ry * d });
    }
    return out.sort((p, q) => p.y - q.y);
  }

  /* ---------- Toppings ---------- */
  function biscuit(id, x, y, w, h, rot, tilt) {
    // A caramelised biscuit lying on the oats, slightly tilted up
    const ridges = [];
    for (let i = 1; i < 6; i++) {
      const yy = -h / 2 + (h / 6) * i;
      ridges.push(`<line x1="${f1(-w / 2 + 10)}" y1="${f1(yy)}" x2="${f1(w / 2 - 10)}" y2="${f1(yy)}" stroke="#9A5A22" stroke-width="1.4" opacity=".35"/>`);
    }
    let scallop = "";
    const n = 14;
    for (let i = 0; i < n; i++) {
      const t = i / n;
      const px = -w / 2 + w * t + w / n / 2;
      scallop += `<circle cx="${f1(px)}" cy="${f1(-h / 2)}" r="${f1(w / n / 1.6)}"/><circle cx="${f1(px)}" cy="${f1(h / 2)}" r="${f1(w / n / 1.6)}"/>`;
    }
    return `
    <g transform="translate(${x} ${y}) rotate(${rot}) scale(1 ${tilt})">
      <rect x="${-w / 2}" y="${-h / 2 + 8}" width="${w}" height="${h}" rx="9" fill="#5C2F10" opacity=".35"/>
      <g fill="url(#${id}-bisc)">${scallop}<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="8"/></g>
      <rect x="${-w / 2 + 7}" y="${-h / 2 + 7}" width="${w - 14}" height="${h - 14}" rx="5" fill="none" stroke="#A8642A" stroke-width="2" opacity=".55"/>
      ${ridges.join("")}
      <ellipse cx="0" cy="0" rx="${f1(w * 0.26)}" ry="${f1(h * 0.2)}" fill="none" stroke="#9A5A22" stroke-width="2" opacity=".45"/>
      <rect x="${-w / 2 + 4}" y="${-h / 2 + 3}" width="${w * 0.55}" height="5" rx="2.5" fill="#FFE2B0" opacity=".45"/>
    </g>`;
  }

  function cookie(id, x, y, rad, rot, tilt, broken) {
    // Dark sandwich cookie with embossed rings
    let pattern = "";
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      pattern += `<circle cx="${f1(Math.cos(a) * rad * 0.72)}" cy="${f1(Math.sin(a) * rad * 0.72)}" r="${f1(rad * 0.09)}" fill="#3B3230"/>`;
    }
    const clip = broken ? `<clipPath id="${id}-br${x | 0}"><path d="M${-rad - 2} ${-rad - 2} H${rad + 2} V${rad * 0.15} L${rad * 0.3} ${rad * 0.35} L${-rad * 0.1} ${rad * 0.05} L${-rad * 0.5} ${rad * 0.4} L${-rad - 2} ${rad * 0.2} Z"/></clipPath>` : "";
    return `
    <g transform="translate(${x} ${y}) rotate(${rot}) scale(1 ${tilt})">
      ${clip}
      <g ${broken ? `clip-path="url(#${id}-br${x | 0})"` : ""}>
        <circle r="${rad}" cy="7" fill="#120E0D" opacity=".35"/>
        <circle r="${rad}" cy="4" fill="#F4EFE6"/>
        <circle r="${rad}" fill="url(#${id}-cook)"/>
        <circle r="${f1(rad * 0.86)}" fill="none" stroke="#3B3230" stroke-width="2"/>
        ${pattern}
        <circle r="${f1(rad * 0.4)}" fill="none" stroke="#3B3230" stroke-width="2"/>
        <path d="M${f1(-rad * 0.7)} ${f1(-rad * 0.5)} A ${rad} ${rad} 0 0 1 ${f1(rad * 0.4)} ${f1(-rad * 0.85)}" stroke="#6B5F5B" stroke-width="3" fill="none" stroke-linecap="round" opacity=".6"/>
      </g>
    </g>`;
  }

  function raspberry(id, x, y, s, rot) {
    // One raspberry: a dark body covered in small glossy drupelets
    let cells = "";
    const pts = [];
    for (let row = -3; row <= 3; row++) {
      const n = 4 - Math.abs(row) * 0.5;
      for (let k = 0; k < Math.round(n * 2); k++) {
        const t = (k + 0.5) / Math.round(n * 2) - 0.5;
        const xx = t * s * 2.1 * Math.cos((row / 3.6) * Math.PI / 2) * 1.9;
        const yy = row * s * 0.62;
        pts.push([xx, yy]);
      }
    }
    pts.sort((a, b) => a[1] - b[1]);
    // jitter each drupelet so the berry doesn't look like a grid
    const j = rng(Math.round(x * 13 + y * 7));
    for (const p of pts) {
      const xx = p[0] + (j() - 0.5) * s * 0.35, yy = p[1] + (j() - 0.5) * s * 0.3;
      const rr = s * (0.5 + j() * 0.12);
      cells += `<circle cx="${f1(xx)}" cy="${f1(yy)}" r="${f1(rr)}" fill="url(#${id}-drup)"/>`;
      if (j() > 0.35) cells += `<ellipse cx="${f1(xx - rr * 0.3)}" cy="${f1(yy - rr * 0.35)}" rx="${f1(rr * 0.28)}" ry="${f1(rr * 0.18)}" fill="#fff" opacity=".38"/>`;
    }
    return `
    <g transform="translate(${x} ${y}) rotate(${rot})">
      <ellipse cx="0" cy="${f1(s * 2.1)}" rx="${f1(s * 2.3)}" ry="${f1(s * 0.8)}" fill="#4A0717" opacity=".35"/>
      <ellipse cx="0" cy="0" rx="${f1(s * 2)}" ry="${f1(s * 2.15)}" fill="#7E0B27"/>
      ${cells}
    </g>`;
  }

  /* ---------- Pot ---------- */
  function potSVG(fl, opts = {}) {
    const id = "pot" + ++uid;
    const c = fl.colors;
    const r = rng(fl.id.split("").reduce((a, ch) => a + ch.charCodeAt(0) * 31, 7));
    const label = opts.label !== false;

    // Geometry
    const TOP = { cx: 200, cy: 150, rx: 162, ry: 58 };
    const BOT = { cx: 200, cy: 352, rx: 138, ry: 40 };
    const SURF = { cx: 200, cy: 158, rx: 152, ry: 52 };
    const front = `M${TOP.cx - TOP.rx} ${TOP.cy} L${BOT.cx - BOT.rx} ${BOT.cy} A${BOT.rx} ${BOT.ry} 0 0 0 ${BOT.cx + BOT.rx} ${BOT.cy} L${TOP.cx + TOP.rx} ${TOP.cy} A${TOP.rx} ${TOP.ry} 0 0 1 ${TOP.cx - TOP.rx} ${TOP.cy} Z`;
    const body = `M${TOP.cx - TOP.rx} ${TOP.cy} L${BOT.cx - BOT.rx} ${BOT.cy} A${BOT.rx} ${BOT.ry} 0 0 0 ${BOT.cx + BOT.rx} ${BOT.cy} L${TOP.cx + TOP.rx} ${TOP.cy} A${TOP.rx} ${TOP.ry} 0 0 0 ${TOP.cx - TOP.rx} ${TOP.cy} Z`;

    // Oat flakes and chia seeds seen through the side of the tub
    let oats = "";
    for (let i = 0; i < 60; i++) {
      const y = 205 + r() * 190;
      const t = (y - TOP.cy) / (BOT.cy - TOP.cy);
      const half = TOP.rx + (BOT.rx - TOP.rx) * t;
      const x = 200 + (r() * 2 - 1) * half * 0.95;
      const w = 7 + r() * 7;
      oats += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(w)}" ry="${f1(w * 0.45)}" fill="${r() > 0.5 ? "#EBD7AE" : "#C9A86E"}" transform="rotate(${f1(r() * 180)} ${f1(x)} ${f1(y)})" opacity=".75"/>`;
    }
    let seeds = "";
    for (let i = 0; i < 40; i++) {
      const y = 210 + r() * 180;
      const t = (y - TOP.cy) / (BOT.cy - TOP.cy);
      const half = TOP.rx + (BOT.rx - TOP.rx) * t;
      const x = 200 + (r() * 2 - 1) * half * 0.95;
      seeds += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="2" ry="1.4" fill="#4A3B2E" opacity=".7"/>`;
    }

    // Sauce running down the inside of the tub
    let drips = "";
    const dripX = [92, 150, 236, 300];
    for (const x0 of dripX) {
      const x = x0 + r() * 14, w = 9 + r() * 8, len = 18 + r() * 42, y0 = 214;
      drips += `<path d="M${f1(x - w)} ${y0} C ${f1(x - w)} ${f1(y0 + len * 0.6)}, ${f1(x - w * 0.55)} ${f1(y0 + len)}, ${f1(x)} ${f1(y0 + len)} C ${f1(x + w * 0.55)} ${f1(y0 + len)}, ${f1(x + w)} ${f1(y0 + len * 0.6)}, ${f1(x + w)} ${y0} Z" fill="${c.sauce}" opacity=".88"/>`;
    }

    // Toppings on the surface
    let top = "";
    // a raised dollop of sauce in the middle
    top += `<ellipse cx="200" cy="150" rx="118" ry="38" fill="url(#${id}-sauce)"/><ellipse cx="176" cy="138" rx="58" ry="12" fill="#fff" opacity=".16"/>`;
    if (fl.topping === "biscuit") {
      const pts = scatter(r, 40, SURF.cx, SURF.cy, SURF.rx, SURF.ry);
      for (const p of pts.slice(0, 22)) top += crumb(r, p.x, p.y, 5 + r() * 6, r() > 0.5 ? "#D49A55" : "#B87734");
      top += biscuit(id, 204, 138, 160, 104, -10, 0.74);
      for (const p of pts.slice(22)) top += crumb(r, p.x, p.y + 6, 6 + r() * 7, r() > 0.5 ? "#DDA761" : "#C17F3B");
    } else if (fl.topping === "cookie") {
      const pts = scatter(r, 46, SURF.cx, SURF.cy, SURF.rx, SURF.ry);
      for (const p of pts.slice(0, 28)) top += crumb(r, p.x, p.y, 3 + r() * 5, r() > 0.4 ? "#2A2220" : "#3F3532");
      top += cookie(id, 146, 132, 56, -12, 0.62, false);
      top += cookie(id, 262, 130, 52, 24, 0.8, true);
      for (const p of pts.slice(28)) top += crumb(r, p.x, p.y + 6, 4 + r() * 5, "#2A2220");
    } else if (fl.topping === "raspberry") {
      for (const p of scatter(r, 34, SURF.cx, SURF.cy, SURF.rx, SURF.ry)) top += `<ellipse cx="${f1(p.x)}" cy="${f1(p.y)}" rx="1.8" ry="1.2" fill="#F7D3A0" opacity=".85"/>`;
      const spots = [[204, 108, 12, 5], [144, 120, 12, -12], [262, 120, 12, 18], [100, 148, 10.5, 30], [302, 148, 10.5, -25], [168, 152, 12.5, 8], [238, 154, 12.5, -10]];
      spots.sort((a, b) => a[1] - b[1]);
      for (const [x, y, sz, rot] of spots) top += raspberry(id, x, y, sz, rot);
    }

    const shadow = opts.shadow !== false ? `<ellipse cx="200" cy="384" rx="158" ry="22" fill="#2A1A14" opacity=".28" filter="url(#${id}-blur)"/>` : "";

    return `
<svg viewBox="0 0 400 420" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
  <defs>
    <clipPath id="${id}-body"><path d="${body}"/></clipPath>
    <clipPath id="${id}-surf"><ellipse cx="${SURF.cx}" cy="${SURF.cy}" rx="${SURF.rx}" ry="${SURF.ry}"/></clipPath>
    <filter id="${id}-blur" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>
    <linearGradient id="${id}-oat" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#E7D1A3"/><stop offset="1" stop-color="#CFAE74"/>
    </linearGradient>
    <linearGradient id="${id}-shade" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#3A2414" stop-opacity=".38"/>
      <stop offset=".18" stop-color="#3A2414" stop-opacity="0"/>
      <stop offset=".72" stop-color="#3A2414" stop-opacity="0"/>
      <stop offset="1" stop-color="#3A2414" stop-opacity=".42"/>
    </linearGradient>
    <linearGradient id="${id}-gloss" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#fff" stop-opacity=".05"/>
      <stop offset=".1" stop-color="#fff" stop-opacity=".55"/>
      <stop offset=".16" stop-color="#fff" stop-opacity=".08"/>
      <stop offset=".8" stop-color="#fff" stop-opacity="0"/>
      <stop offset=".88" stop-color="#fff" stop-opacity=".35"/>
      <stop offset=".93" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="${id}-sauce" cx=".42" cy=".35" r=".75">
      <stop offset="0" stop-color="${c.sauceLight}"/><stop offset=".6" stop-color="${c.sauce}"/><stop offset="1" stop-color="${c.sauceDark}"/>
    </radialGradient>
    <linearGradient id="${id}-bisc" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#DB9A52"/><stop offset=".55" stop-color="#C47A35"/><stop offset="1" stop-color="#A65F22"/>
    </linearGradient>
    <radialGradient id="${id}-cook" cx=".4" cy=".35" r=".8">
      <stop offset="0" stop-color="#4A403D"/><stop offset="1" stop-color="#1E1817"/>
    </radialGradient>
    <radialGradient id="${id}-drup" cx=".35" cy=".3" r=".8">
      <stop offset="0" stop-color="#F04A6E"/><stop offset=".6" stop-color="#C81E45"/><stop offset="1" stop-color="#7E0B27"/>
    </radialGradient>
  </defs>

  ${shadow}

  <!-- contents seen through the tub -->
  <g clip-path="url(#${id}-body)">
    <rect x="0" y="100" width="400" height="300" fill="url(#${id}-oat)"/>
    ${oats}${seeds}
    <path d="M30 150 H370 V214 C 320 204, 280 224, 230 212 S 120 222, 30 210 Z" fill="${c.sauce}"/>
    <path d="M30 196 C 120 206, 280 190, 370 200" stroke="#fff" stroke-opacity=".12" stroke-width="6" fill="none"/>
    ${drips}
    <rect x="0" y="100" width="400" height="300" fill="url(#${id}-shade)"/>
  </g>

  <!-- top surface -->
  <ellipse cx="${SURF.cx}" cy="${SURF.cy}" rx="${SURF.rx}" ry="${SURF.ry}" fill="url(#${id}-sauce)"/>
  <g clip-path="url(#${id}-surf)">
    <ellipse cx="${SURF.cx - 30}" cy="${SURF.cy - 12}" rx="70" ry="10" fill="#fff" opacity=".18"/>
  </g>
  <path d="M${TOP.cx - TOP.rx} ${TOP.cy} A${TOP.rx} ${TOP.ry} 0 0 1 ${TOP.cx + TOP.rx} ${TOP.cy}" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="5"/>
  ${top}

  <!-- plastic tub (front) -->
  <path d="${front}" fill="url(#${id}-gloss)"/>
  <path d="M${TOP.cx - TOP.rx} ${TOP.cy} L${BOT.cx - BOT.rx} ${BOT.cy} M${TOP.cx + TOP.rx} ${TOP.cy} L${BOT.cx + BOT.rx} ${BOT.cy}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2"/>
  <path d="M${TOP.cx + TOP.rx} ${TOP.cy} A${TOP.rx} ${TOP.ry} 0 0 1 ${TOP.cx - TOP.rx} ${TOP.cy}" fill="none" stroke="#fff" stroke-opacity=".95" stroke-width="5"/>
  <path d="M${TOP.cx + TOP.rx - 2} ${TOP.cy + 3} A${TOP.rx - 2} ${TOP.ry - 1} 0 0 1 ${TOP.cx - TOP.rx + 2} ${TOP.cy + 3}" fill="none" stroke="#2A1A14" stroke-opacity=".16" stroke-width="1.5"/>
  <path d="M${BOT.cx - BOT.rx} ${BOT.cy} A${BOT.rx} ${BOT.ry} 0 0 0 ${BOT.cx + BOT.rx} ${BOT.cy}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3"/>

  ${label ? `
  <g transform="rotate(-2 200 300)">
    <rect x="128" y="274" width="144" height="54" rx="10" fill="#FFFBF4" opacity=".93"/>
    <text x="200" y="310" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-weight="800" font-size="27" fill="#2A1A14" letter-spacing="-.5">ollioats</text>
  </g>` : ""}
</svg>`;
  }

  // Photo if one is set, otherwise the drawing
  function potHTML(fl, opts) {
    if (fl.photo) return `<img src="${fl.photo}" alt="" loading="lazy" decoding="async">`;
    return potSVG(fl, opts);
  }

  window.OlliPot = { svg: potSVG, html: potHTML };
})();
