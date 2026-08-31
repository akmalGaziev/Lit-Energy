/**
 * Фоновые визуалы Lit Energy — абстрактная графика вместо фотостока.
 *
 * От внешних снимков отказался сознательно: их содержимое нельзя проверить из
 * кода, и alt легко расходится с картинкой (фото «кубиков льда» по ссылке
 * оказалось розовым пейзажем). Собственная графика гарантирует, что подпись
 * соответствует изображению, держит единую палитру и не тянет внешний домен.
 *
 * Все сцены — чистый SVG, детерминированный псевдослучайный генератор даёт
 * одинаковый результат при каждом запуске.
 */

/** Детерминированный ГПСЧ: одно зерно — одна и та же картинка. */
export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const defs = (accent, extra = "") => `
  <defs>
    <linearGradient id="base" x1="0" y1="0" x2="0.4" y2="1">
      <stop offset="0" stop-color="#061513"/>
      <stop offset="0.5" stop-color="#04110f"/>
      <stop offset="1" stop-color="#020a09"/>
    </linearGradient>
    <radialGradient id="halo" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="${accent}" stop-opacity="0.32"/>
      <stop offset="1" stop-color="${accent}" stop-opacity="0"/>
    </radialGradient>
    <filter id="soft" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="42"/>
    </filter>
    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="14" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <filter id="grain">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" stitchTiles="stitch"/>
      <feColorMatrix type="saturate" values="0"/>
    </filter>
    ${extra}
  </defs>`;

const vignette = (w, h) => `
  <radialGradient id="vig" cx="0.5" cy="0.5" r="0.75">
    <stop offset="0.45" stop-color="#000" stop-opacity="0"/>
    <stop offset="1" stop-color="#000" stop-opacity="0.72"/>
  </radialGradient>
  <rect width="${w}" height="${h}" fill="url(#vig)"/>
  <rect width="${w}" height="${h}" filter="url(#grain)" opacity="0.06"/>`;

/**
 * Лёд: крупные полупрозрачные грани с холодной подсветкой по рёбрам.
 */
export function iceScene({ w = 1600, h = 1000, accent = "#0fe9c0" } = {}) {
  const r = rng(7);
  const shards = [];

  for (let i = 0; i < 26; i += 1) {
    const cx = r() * w;
    const cy = r() * h;
    const size = 90 + r() * 260;
    const rot = r() * Math.PI;
    // Четырёхугольная грань со скошенными углами — читается как скол льда
    const pts = [
      [0, -size * (0.5 + r() * 0.4)],
      [size * (0.4 + r() * 0.3), -size * 0.1],
      [size * (0.1 + r() * 0.2), size * (0.5 + r() * 0.3)],
      [-size * (0.35 + r() * 0.3), size * 0.15],
    ]
      .map(([x, y]) => {
        const rx = x * Math.cos(rot) - y * Math.sin(rot) + cx;
        const ry = x * Math.sin(rot) + y * Math.cos(rot) + cy;
        return `${rx.toFixed(1)},${ry.toFixed(1)}`;
      })
      .join(" ");

    const fillOpacity = (0.04 + r() * 0.09).toFixed(3);
    const strokeOpacity = (0.18 + r() * 0.4).toFixed(3);
    shards.push(
      `<polygon points="${pts}" fill="#bffff0" fill-opacity="${fillOpacity}" stroke="${accent}" stroke-opacity="${strokeOpacity}" stroke-width="${(0.8 + r() * 1.8).toFixed(1)}"/>`,
    );
  }

  // Морозная крошка
  const specks = Array.from({ length: 160 }, () => {
    const x = (r() * w).toFixed(1);
    const y = (r() * h).toFixed(1);
    const rad = (0.6 + r() * 2.2).toFixed(1);
    return `<circle cx="${x}" cy="${y}" r="${rad}" fill="#eafff9" opacity="${(0.1 + r() * 0.5).toFixed(2)}"/>`;
  }).join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    ${defs(accent)}
    <rect width="${w}" height="${h}" fill="url(#base)"/>
    <ellipse cx="${w * 0.34}" cy="${h * 0.3}" rx="${w * 0.42}" ry="${h * 0.5}" fill="url(#halo)"/>
    <g filter="url(#glow)" opacity="0.9">${shards.join("")}</g>
    <g>${specks}</g>
    ${vignette(w, h)}
  </svg>`;
}

/**
 * Скорость: длинные световые следы по диагонали — городская динамика.
 */
export function motionScene({ w = 1600, h = 1000, accent = "#a8ff3e" } = {}) {
  const r = rng(23);
  const trails = Array.from({ length: 34 }, () => {
    const y = r() * h;
    const len = w * (0.25 + r() * 0.7);
    const x = -200 + r() * w;
    const thick = (1 + r() * 5).toFixed(1);
    const op = (0.08 + r() * 0.5).toFixed(2);
    const skew = (r() - 0.5) * 160;
    return `<path d="M${x.toFixed(0)} ${y.toFixed(0)} L${(x + len).toFixed(0)} ${(y + skew).toFixed(0)}"
      stroke="${r() > 0.7 ? "#eafff9" : accent}" stroke-opacity="${op}" stroke-width="${thick}" stroke-linecap="round" fill="none"/>`;
  }).join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    ${defs(accent)}
    <rect width="${w}" height="${h}" fill="url(#base)"/>
    <ellipse cx="${w * 0.6}" cy="${h * 0.55}" rx="${w * 0.5}" ry="${h * 0.55}" fill="url(#halo)"/>
    <g filter="url(#glow)">${trails}</g>
    ${vignette(w, h)}
  </svg>`;
}

/**
 * Ночная трасса: перспективные линии, сходящиеся к горизонту, и туман.
 */
export function nightScene({ w = 1600, h = 1000, accent = "#9b7bff" } = {}) {
  const r = rng(101);
  const horizon = h * 0.46;
  const vx = w * 0.5;

  const rails = Array.from({ length: 22 }, (_, i) => {
    const spread = (i - 11) * 0.14;
    const x2 = vx + spread * w * 1.6;
    const op = (0.06 + Math.abs(spread) * 0.55).toFixed(2);
    return `<path d="M${vx} ${horizon} L${x2.toFixed(0)} ${h + 60}" stroke="${accent}" stroke-opacity="${op}" stroke-width="${(0.8 + Math.abs(spread) * 5).toFixed(1)}" fill="none"/>`;
  }).join("");

  const lamps = Array.from({ length: 9 }, (_, i) => {
    const t = (i + 1) / 10;
    const y = horizon + t * t * (h - horizon);
    const rad = 4 + t * 26;
    const off = 0.18 * w * t;
    return `<circle cx="${(vx - off).toFixed(0)}" cy="${y.toFixed(0)}" r="${rad.toFixed(0)}" fill="#f3eaff" opacity="${(0.12 + t * 0.5).toFixed(2)}"/>
            <circle cx="${(vx + off).toFixed(0)}" cy="${y.toFixed(0)}" r="${rad.toFixed(0)}" fill="${accent}" opacity="${(0.1 + t * 0.45).toFixed(2)}"/>`;
  }).join("");

  const fog = Array.from({ length: 5 }, () => {
    const y = horizon - 40 + r() * 160;
    return `<ellipse cx="${(r() * w).toFixed(0)}" cy="${y.toFixed(0)}" rx="${(240 + r() * 380).toFixed(0)}" ry="${(30 + r() * 60).toFixed(0)}" fill="${accent}" opacity="0.1" filter="url(#soft)"/>`;
  }).join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    ${defs(accent)}
    <rect width="${w}" height="${h}" fill="url(#base)"/>
    <ellipse cx="${vx}" cy="${horizon}" rx="${w * 0.45}" ry="${h * 0.34}" fill="url(#halo)"/>
    <g filter="url(#glow)">${rails}</g>
    <g>${lamps}</g>
    <g>${fog}</g>
    <rect x="0" y="${horizon}" width="${w}" height="1.5" fill="${accent}" opacity="0.35"/>
    ${vignette(w, h)}
  </svg>`;
}

/**
 * Линия розлива: ряды банок в перспективе, хромовый ритм.
 */
export function lineScene({ w = 1600, h = 1000, accent = "#0fe9c0" } = {}) {
  const cans = [];
  const rows = 5;

  for (let row = 0; row < rows; row += 1) {
    const t = row / (rows - 1);
    const scale = 0.36 + t * 0.92;
    const y = h * (0.24 + t * 0.62);
    const cw = 78 * scale;
    const ch = 210 * scale;
    const gap = cw * 1.55;
    const count = Math.ceil(w / gap) + 2;
    const offset = (row % 2) * gap * 0.5;
    const op = 0.16 + t * 0.72;

    for (let i = 0; i < count; i += 1) {
      const x = -gap + i * gap + offset;
      cans.push(`<g opacity="${op.toFixed(2)}">
        <rect x="${(x - cw / 2).toFixed(1)}" y="${(y - ch).toFixed(1)}" width="${cw.toFixed(1)}" height="${ch.toFixed(1)}" rx="${(cw * 0.3).toFixed(1)}" fill="url(#canG)"/>
        <rect x="${(x - cw / 2).toFixed(1)}" y="${(y - ch * 0.78).toFixed(1)}" width="${cw.toFixed(1)}" height="${(ch * 0.1).toFixed(1)}" fill="#cfe4e0" opacity="0.5"/>
        <ellipse cx="${x.toFixed(1)}" cy="${(y - ch).toFixed(1)}" rx="${(cw / 2).toFixed(1)}" ry="${(cw * 0.16).toFixed(1)}" fill="#dfecea" opacity="0.75"/>
      </g>`);
    }
  }

  const canGradient = `
    <linearGradient id="canG" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#04413a"/>
      <stop offset="0.22" stop-color="${accent}"/>
      <stop offset="0.45" stop-color="#9dffe8"/>
      <stop offset="0.72" stop-color="${accent}"/>
      <stop offset="1" stop-color="#033029"/>
    </linearGradient>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    ${defs(accent, canGradient)}
    <rect width="${w}" height="${h}" fill="url(#base)"/>
    <ellipse cx="${w * 0.5}" cy="${h * 0.72}" rx="${w * 0.5}" ry="${h * 0.4}" fill="url(#halo)"/>
    <g>${cans.join("")}</g>
    ${vignette(w, h)}
  </svg>`;
}
