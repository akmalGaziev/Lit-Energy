/**
 * Генератор фирменных изображений Lit Energy.
 *
 *   node scripts/generate-images.mjs
 *
 * Рисует SVG (банки в цвете каждого вкуса + фоновые визуалы) и рендерит их
 * в PNG через sharp. Никаких чужих логотипов и товарных знаков — только
 * собственная графика бренда.
 *
 * Когда появятся реальные фотостудийные снимки банок, просто положите их в
 * /public/images под теми же именами — код сайта менять не нужно.
 */

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { litText, litTextWidth, boltPath } from "./lit-glyphs.mjs";
import {
  iceScene,
  lineScene,
  motionScene,
  nightScene,
} from "./lit-scenes.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(__dirname, "..", "public", "images");
mkdirSync(OUT, { recursive: true });

/* ------------------------------------------------------------------ цвет -- */

const hexToRgb = (hex) => {
  const h = hex.replace("#", "");
  const full =
    h.length === 3
      ? h
          .split("")
          .map((c) => c + c)
          .join("")
      : h;
  return [
    parseInt(full.slice(0, 2), 16),
    parseInt(full.slice(2, 4), 16),
    parseInt(full.slice(4, 6), 16),
  ];
};

const rgbToHex = (r, g, b) =>
  "#" +
  [r, g, b]
    .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0"))
    .join("");

/** k < 1 — затемнение, k > 1 — осветление к белому. */
const shade = (hex, k) => {
  const [r, g, b] = hexToRgb(hex);
  if (k <= 1) return rgbToHex(r * k, g * k, b * k);
  const t = Math.min(1, k - 1);
  return rgbToHex(r + (255 - r) * t, g + (255 - g) * t, b + (255 - b) * t);
};

/** Относительная яркость по WCAG — решает, какой цвет текста класть на банку. */
const luminance = (hex) => {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/* ------------------------------------------------------------------ банка -- */

/**
 * SVG банки 450 мл в цвете вкуса. Прозрачный фон, 1000 x 1600.
 */
function canSvg({ accent, name, sub, volume = "450 ML" }) {
  const light = luminance(accent) > 0.42;
  const ink = light ? "#04110f" : "#f4fffd";

  const c0 = shade(accent, 0.22);
  const c1 = shade(accent, 0.45);
  const c2 = shade(accent, 1.55);
  const c3 = accent;
  const c4 = shade(accent, 0.78);
  const c5 = shade(accent, 0.34);

  // Заголовок по центру банки: переносим по словам и ужимаем под ширину корпуса.
  const MAX_W = 386; // корпус 500px минус поля и запас на наклон
  const words = name.split(/\s+/).filter(Boolean);
  const lines =
    words.length > 1 && litTextWidth(name, 90, 0.2) > MAX_W
      ? [words[0], words.slice(1).join(" ")]
      : [name];

  const fit = (line) => {
    let s = 132;
    while (s > 40 && litTextWidth(line, s, 0.2) > MAX_W) s -= 2;
    return s;
  };
  const titleSize = Math.min(...lines.map(fit));
  const lineGap = titleSize * 1.34;
  const titleTop = 690 - ((lines.length - 1) * lineGap) / 2;

  const title = {
    markup: lines
      .map(
        (line, i) =>
          litText(line, {
            x: 500 - litTextWidth(line, titleSize, 0.2) / 2,
            y: titleTop + i * lineGap,
            size: titleSize,
            color: ink,
            weight: 0.19,
            tracking: 0.2,
            slant: 8,
          }).markup,
      )
      .join(""),
  };

  const brandW = litTextWidth("LIT ENERGY", 44, 0.28);
  const brand = litText("LIT ENERGY", {
    x: 500 - brandW / 2,
    y: 470,
    size: 44,
    color: ink,
    weight: 0.2,
    tracking: 0.28,
    opacity: 0.9,
  });

  // Плашка «ZERO SUGAR» встаёт под заголовком, а не поверх него:
  // у двухстрочных названий блок заголовка опускается ниже.
  const titleBottom = titleTop + (lines.length - 1) * lineGap + titleSize;
  const subY = Math.max(900, Math.round(titleBottom + 44));

  const subW = litTextWidth(sub, 34, 0.3);
  const subMark = litText(sub, {
    x: 500 - subW / 2,
    y: subY,
    size: 34,
    color: ink,
    weight: 0.2,
    tracking: 0.3,
    opacity: 0.85,
  });

  const volW = litTextWidth(volume, 30, 0.3);
  const vol = litText(volume, {
    x: 500 - volW / 2,
    y: 1258,
    size: 30,
    color: ink,
    weight: 0.2,
    tracking: 0.3,
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1600" viewBox="0 0 1000 1600">
  <defs>
    <linearGradient id="body" x1="250" y1="0" x2="750" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="${c0}"/>
      <stop offset="0.06" stop-color="${c1}"/>
      <stop offset="0.24" stop-color="${c2}"/>
      <stop offset="0.36" stop-color="${c3}"/>
      <stop offset="0.6" stop-color="${c3}"/>
      <stop offset="0.78" stop-color="${c4}"/>
      <stop offset="0.93" stop-color="${c1}"/>
      <stop offset="1" stop-color="${c5}"/>
    </linearGradient>
    <linearGradient id="chrome" x1="250" y1="0" x2="750" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#4a5a58"/>
      <stop offset="0.14" stop-color="#9fb4b0"/>
      <stop offset="0.3" stop-color="#eef6f4"/>
      <stop offset="0.46" stop-color="#b9cbc7"/>
      <stop offset="0.66" stop-color="#dfeeeb"/>
      <stop offset="0.86" stop-color="#7d918e"/>
      <stop offset="1" stop-color="#3d4b49"/>
    </linearGradient>
    <linearGradient id="lidG" x1="304" y1="0" x2="696" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#5d6d6b"/>
      <stop offset="0.28" stop-color="#e8f2f0"/>
      <stop offset="0.55" stop-color="#a8bab7"/>
      <stop offset="0.8" stop-color="#dfeae8"/>
      <stop offset="1" stop-color="#4f5e5c"/>
    </linearGradient>
    <linearGradient id="spec" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#ffffff" stop-opacity="0"/>
      <stop offset="0.5" stop-color="#ffffff" stop-opacity="0.55"/>
      <stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="${accent}" stop-opacity="0.55"/>
      <stop offset="1" stop-color="${accent}" stop-opacity="0"/>
    </radialGradient>
    <filter id="soft" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="26"/>
    </filter>
    <clipPath id="bodyClip">
      <path d="M304 186 C268 232 250 276 250 330 L250 1372 C250 1418 348 1444 500 1444 C652 1444 750 1418 750 1372 L750 330 C750 276 732 232 696 186 Z"/>
    </clipPath>
  </defs>

  <!-- ореол вкуса -->
  <ellipse cx="500" cy="820" rx="470" ry="720" fill="url(#glow)" opacity="0.5"/>

  <!-- тень под банкой -->
  <ellipse cx="500" cy="1478" rx="250" ry="42" fill="#000" opacity="0.5" filter="url(#soft)"/>

  <!-- корпус -->
  <path d="M304 186 C268 232 250 276 250 330 L250 1372 C250 1418 348 1444 500 1444 C652 1444 750 1418 750 1372 L750 330 C750 276 732 232 696 186 Z" fill="url(#body)"/>

  <g clip-path="url(#bodyClip)">
    <!-- хромовые пояса -->
    <rect x="240" y="300" width="520" height="86" fill="url(#chrome)" opacity="0.95"/>
    <rect x="240" y="1338" width="520" height="112" fill="url(#chrome)" opacity="0.95"/>
    <rect x="240" y="386" width="520" height="6" fill="${shade(accent, 0.3)}" opacity="0.7"/>
    <rect x="240" y="1332" width="520" height="6" fill="${shade(accent, 0.3)}" opacity="0.7"/>

    <!-- диагональная молния-подложка -->
    <path d="${boltPath(300, 520, 400, 620)}" fill="${ink}" opacity="0.07"/>
    <g opacity="0.14" stroke="${ink}" stroke-width="3" fill="none">
      <path d="M250 1020 L750 900"/>
      <path d="M250 1080 L750 960"/>
      <path d="M250 1140 L750 1020"/>
    </g>

    <!-- бликовая полоса -->
    <rect x="272" y="180" width="86" height="1280" fill="url(#spec)" opacity="0.22"/>
    <rect x="666" y="180" width="40" height="1280" fill="url(#spec)" opacity="0.16"/>

    <!-- надписи -->
    ${brand.markup}
    <path d="${boltPath(468, 500, 64, 96)}" fill="${ink}" opacity="0.92"/>
    ${title.markup}
    <rect x="${500 - subW / 2 - 26}" y="${subY - 36}" width="${subW + 52}" height="82" rx="41" fill="${ink}" opacity="0.1"/>
    ${subMark.markup}
    ${vol.markup}
  </g>

  <!-- обводка корпуса -->
  <path d="M304 186 C268 232 250 276 250 330 L250 1372 C250 1418 348 1444 500 1444 C652 1444 750 1418 750 1372 L750 330 C750 276 732 232 696 186 Z" fill="none" stroke="${shade(accent, 0.3)}" stroke-width="3" opacity="0.6"/>

  <!-- крышка -->
  <ellipse cx="500" cy="186" rx="196" ry="34" fill="url(#lidG)"/>
  <ellipse cx="500" cy="188" rx="172" ry="25" fill="#8fa19e"/>
  <ellipse cx="500" cy="190" rx="150" ry="19" fill="#6f807d"/>
  <path d="M446 190 q54 -22 108 0" fill="none" stroke="#cddedb" stroke-width="7" stroke-linecap="round"/>
  <circle cx="500" cy="190" r="9" fill="#4c5b59"/>
</svg>`;
}

/* ------------------------------------------------------------------- фоны -- */

/**
 * Язык пламени: кривая Безье в нормированном боксе, чтобы силуэт был
 * органическим, а не гранёным. `lean` уводит верхушку вбок.
 */
const flame = (x, y, w, h, lean = 0) => {
  const X = (u) => (x + u * w).toFixed(1);
  const Y = (v) => (y + v * h).toFixed(1);
  const tip = 0.5 + lean;
  return [
    `M${X(tip)} ${Y(0)}`,
    // правое плечо: от острого кончика к самой широкой части
    `C${X(tip + 0.2)} ${Y(0.24)} ${X(0.8)} ${Y(0.38)} ${X(0.8)} ${Y(0.6)}`,
    // округлое основание
    `C${X(0.8)} ${Y(0.86)} ${X(0.67)} ${Y(1)} ${X(0.5)} ${Y(1)}`,
    `C${X(0.33)} ${Y(1)} ${X(0.2)} ${Y(0.86)} ${X(0.2)} ${Y(0.6)}`,
    // левое плечо обратно к кончику
    `C${X(0.2)} ${Y(0.38)} ${X(tip - 0.2)} ${Y(0.24)} ${X(tip)} ${Y(0)}`,
    "Z",
  ].join(" ");
};

/** Внутренний, более горячий язычок — та же логика, но уже и ниже. */
const flameCore = (x, y, w, h) => {
  const X = (u) => (x + u * w).toFixed(1);
  const Y = (v) => (y + v * h).toFixed(1);
  return [
    `M${X(0.5)} ${Y(0)}`,
    `C${X(0.68)} ${Y(0.28)} ${X(0.76)} ${Y(0.46)} ${X(0.76)} ${Y(0.64)}`,
    `C${X(0.76)} ${Y(0.88)} ${X(0.65)} ${Y(1)} ${X(0.5)} ${Y(1)}`,
    `C${X(0.35)} ${Y(1)} ${X(0.24)} ${Y(0.88)} ${X(0.24)} ${Y(0.64)}`,
    `C${X(0.24)} ${Y(0.46)} ${X(0.32)} ${Y(0.28)} ${X(0.5)} ${Y(0)}`,
    "Z",
  ].join(" ");
};

/**
 * Тёмный чёрно-хромовый фон с неоново-мятным пламенем.
 * Используется как bgImageSrc в hero и как визуал секции коллабораций.
 */
function bgSvg({ width = 2400, height = 1350, accent = "#0fe9c0", emblem = false }) {
  const streaks = Array.from({ length: 16 }, (_, i) => {
    const x = -400 + i * 190;
    const w = 26 + ((i * 37) % 90);
    const o = 0.015 + ((i * 13) % 7) / 170;
    return `<path d="M${x} ${height + 200} L${x + 620} -200 L${x + 620 + w} -200 L${x + w} ${height + 200} Z" fill="#c8dcd8" opacity="${o.toFixed(3)}"/>`;
  }).join("");

  const emblemMarkup = emblem
    ? `<g transform="translate(${width / 2}, ${height / 2 - 40})">
         <circle r="250" fill="none" stroke="url(#chromeRing)" stroke-width="16"/>
         <circle r="212" fill="none" stroke="${accent}" stroke-width="2" opacity="0.55"/>
         <circle r="196" fill="#04110f" opacity="0.55"/>
         <path d="${boltPath(-92, -150, 184, 300)}" fill="${accent}" opacity="0.95" filter="url(#neon)"/>
       </g>`
    : "";

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <linearGradient id="base" x1="0" y1="0" x2="0.6" y2="1">
      <stop offset="0" stop-color="#050f0e"/>
      <stop offset="0.45" stop-color="#04110f"/>
      <stop offset="1" stop-color="#010807"/>
    </linearGradient>
    <linearGradient id="chromeRing" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#3f4d4b"/>
      <stop offset="0.3" stop-color="#e6f1ef"/>
      <stop offset="0.55" stop-color="#8c9d9a"/>
      <stop offset="0.8" stop-color="#dfeae8"/>
      <stop offset="1" stop-color="#384644"/>
    </linearGradient>
    <radialGradient id="halo" cx="0.5" cy="0.62" r="0.5">
      <stop offset="0" stop-color="${accent}" stop-opacity="0.2"/>
      <stop offset="0.4" stop-color="${accent}" stop-opacity="0.05"/>
      <stop offset="1" stop-color="${accent}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="haloSide" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="${shade(accent, 1.35)}" stop-opacity="0.1"/>
      <stop offset="1" stop-color="${accent}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="flameG" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#eafff9"/>
      <stop offset="0.28" stop-color="${shade(accent, 1.5)}"/>
      <stop offset="0.62" stop-color="${accent}"/>
      <stop offset="1" stop-color="${shade(accent, 0.45)}"/>
    </linearGradient>
    <filter id="neon" x="-60%" y="-60%" width="220%" height="220%">
      <feGaussianBlur stdDeviation="26" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <filter id="blurBig" x="-60%" y="-60%" width="220%" height="220%">
      <feGaussianBlur stdDeviation="80"/>
    </filter>
    <filter id="grain">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" stitchTiles="stitch"/>
      <feColorMatrix type="saturate" values="0"/>
    </filter>
    <pattern id="grid" width="120" height="120" patternUnits="userSpaceOnUse">
      <path d="M120 0 L0 0 0 120" fill="none" stroke="#ffffff" stroke-width="1" opacity="0.045"/>
    </pattern>
  </defs>

  <rect width="${width}" height="${height}" fill="url(#base)"/>
  <g>${streaks}</g>
  <rect width="${width}" height="${height}" fill="url(#grid)"/>

  <ellipse cx="${width * 0.5}" cy="${height * 0.68}" rx="${width * 0.42}" ry="${height * 0.5}" fill="url(#halo)"/>
  <ellipse cx="${width * 0.14}" cy="${height * 0.2}" rx="${width * 0.16}" ry="${height * 0.24}" fill="url(#haloSide)"/>
  <ellipse cx="${width * 0.88}" cy="${height * 0.8}" rx="${width * 0.15}" ry="${height * 0.22}" fill="url(#haloSide)"/>

  ${
    emblem
      ? ""
      : `<g filter="url(#blurBig)" opacity="0.45">
           <path d="${flame(width * 0.42, height * 0.2, width * 0.16, height * 0.6)}" fill="${accent}"/>
         </g>
         <g filter="url(#neon)" opacity="0.4">
           <path d="${flame(width * 0.475, height * 0.34, width * 0.075, height * 0.42, -0.16)}" fill="${shade(accent, 1.25)}"/>
           <path d="${flame(width * 0.452, height * 0.38, width * 0.062, height * 0.38, 0.18)}" fill="${shade(accent, 1.25)}"/>
         </g>
         <g filter="url(#neon)" opacity="0.95">
           <path d="${flame(width * 0.447, height * 0.26, width * 0.106, height * 0.5, 0.02)}" fill="url(#flameG)"/>
           <path d="${flameCore(width * 0.475, height * 0.45, width * 0.05, height * 0.29)}" fill="#f4fffc" opacity="0.8"/>
         </g>`
  }

  ${emblemMarkup}

  <!-- горизонт-блик -->
  <rect x="0" y="${height * 0.72}" width="${width}" height="2" fill="${accent}" opacity="0.18"/>
  <rect x="0" y="${height * 0.755}" width="${width}" height="1" fill="#ffffff" opacity="0.06"/>

  <!-- виньетка -->
  <rect width="${width}" height="${height}" fill="url(#vig)"/>
  <defs>
    <radialGradient id="vig" cx="0.5" cy="0.5" r="0.75">
      <stop offset="0.5" stop-color="#000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity="0.75"/>
    </radialGradient>
  </defs>

  <!-- зерно -->
  <rect width="${width}" height="${height}" filter="url(#grain)" opacity="0.05"/>
</svg>`;
}

/** Плоский логотип-молния для og-картинки и фавикона. */
function markSvg(size = 512, accent = "#0fe9c0") {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#7fffe4"/>
      <stop offset="1" stop-color="${accent}"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" rx="112" fill="#04110f"/>
  <path d="${boltPath(146, 76, 220, 360)}" fill="url(#g)"/>
</svg>`;
}

/* ------------------------------------------------------------------ сборка -- */

const README = `# /public/images

Все файлы здесь сгенерированы скриптом \`node scripts/generate-images.mjs\`
из собственной векторной графики бренда. Чужих логотипов и товарных знаков
в них нет.

| Файл | Что это |
| --- | --- |
| \`can-original.png\` | Мятная банка Lit Energy Original, 450 мл, Zero Sugar |
| \`can-frost-berry.png\` | Банка Frost Berry |
| \`can-citrus-shock.png\` | Банка Citrus Shock |
| \`can-chrome-night.png\` | Банка Chrome Night (лимитка) |
| \`can-arctic-lime.png\` | Банка Arctic Lime |
| \`hero-bg.png\` | Тёмный чёрно-хромовый фон с неоново-мятным пламенем (bgImageSrc hero) |
| \`collab-chrome.png\` | Визуал секции коллабораций — собственная эмблема-молния в хромовом кольце |
| \`brand-flame.png\` | Фоновый визуал для внутренних страниц |
| \`lit-mark.png\` | Логотип-молния (og-картинка, иконки) |

## Замена на реальную съёмку

Положите свои фото под теми же именами — код сайта менять не нужно.
Банки ждут PNG с прозрачным фоном, пропорция примерно 1000 x 1600.

## Про чужие товарные знаки

Исходное ТЗ предполагало визуал с логотипом BMW / M. Логотип BMW —
зарегистрированный товарный знак третьего лица. Без официального соглашения
его нельзя размещать на публичном сайте и нельзя заявлять BMW партнёром
бренда. Поэтому секция коллабораций собрана на собственной графике
(\`collab-chrome.png\`), а тексты не называют реальных чужих брендов.
`;

const CANS = [
  { file: "can-original.png", accent: "#0fe9c0", name: "ORIGINAL", sub: "ZERO SUGAR" },
  { file: "can-frost-berry.png", accent: "#ff3b6b", name: "FROST BERRY", sub: "ZERO SUGAR" },
  { file: "can-citrus-shock.png", accent: "#ffb020", name: "CITRUS", sub: "CLASSIC" },
  { file: "can-chrome-night.png", accent: "#9b7bff", name: "CHROME", sub: "LIMITED" },
  { file: "can-arctic-lime.png", accent: "#a8ff3e", name: "ARCTIC", sub: "ZERO SUGAR" },
];

const jobs = [];

for (const can of CANS) {
  const svg = canSvg(can);
  jobs.push(
    sharp(Buffer.from(svg))
      .png({ compressionLevel: 9 })
      .toFile(resolve(OUT, can.file))
      .then(() => console.log("✓", can.file)),
  );
}

jobs.push(
  sharp(Buffer.from(bgSvg({ accent: "#0fe9c0" })))
    .jpeg({ quality: 86, mozjpeg: true })
    .toFile(resolve(OUT, "hero-bg.jpg"))
    .then(() => console.log("✓ hero-bg.jpg")),
);

jobs.push(
  sharp(Buffer.from(bgSvg({ accent: "#9b7bff", emblem: true, width: 2000, height: 1250 })))
    .jpeg({ quality: 88, mozjpeg: true })
    .toFile(resolve(OUT, "collab-chrome.jpg"))
    .then(() => console.log("✓ collab-chrome.jpg")),
);

jobs.push(
  sharp(Buffer.from(bgSvg({ accent: "#0fe9c0", width: 1600, height: 1000 })))
    .jpeg({ quality: 86, mozjpeg: true })
    .toFile(resolve(OUT, "brand-flame.jpg"))
    .then(() => console.log("✓ brand-flame.jpg")),
);

/**
 * Картинка для соцсетей и apple-icon.
 *
 * Собирается композитом: фон рисуем SVG, банку накладываем готовым PNG —
 * так не нужно встраивать растр в разметку и картинка всегда совпадает с той,
 * что на сайте.
 */
const OG_W = 1200;
const OG_H = 630;

function ogBackdrop() {
  // Ширина заголовка подобрана так, чтобы он не заезжал под банку (left: 700).
  const brandW = litTextWidth("LIT ENERGY", 84, 0.22);
  const brand = litText("LIT ENERGY", {
    x: 80,
    y: 225,
    size: 84,
    color: "#f4fffd",
    weight: 0.2,
    tracking: 0.22,
    slant: 8,
  });
  const tag = litText("ZERO SUGAR · 450 ML", {
    x: 80,
    y: 158,
    size: 26,
    color: "#0fe9c0",
    weight: 0.2,
    tracking: 0.3,
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${OG_W}" height="${OG_H}" viewBox="0 0 ${OG_W} ${OG_H}">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="0.6" y2="1">
        <stop offset="0" stop-color="#071b18"/>
        <stop offset="0.55" stop-color="#04110f"/>
        <stop offset="1" stop-color="#010807"/>
      </linearGradient>
      <radialGradient id="halo" cx="0.72" cy="0.55" r="0.5">
        <stop offset="0" stop-color="#0fe9c0" stop-opacity="0.32"/>
        <stop offset="1" stop-color="#0fe9c0" stop-opacity="0"/>
      </radialGradient>
      <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse">
        <path d="M60 0 L0 0 0 60" fill="none" stroke="#ffffff" stroke-width="1" opacity="0.05"/>
      </pattern>
    </defs>
    <rect width="${OG_W}" height="${OG_H}" fill="url(#bg)"/>
    <rect width="${OG_W}" height="${OG_H}" fill="url(#grid)"/>
    <ellipse cx="${OG_W * 0.74}" cy="${OG_H * 0.55}" rx="380" ry="330" fill="url(#halo)"/>
    ${tag.markup}
    ${brand.markup}
    <rect x="80" y="348" width="${Math.round(brandW)}" height="3" fill="#0fe9c0" opacity="0.55"/>
    ${litText("LITENERGY.RU", { x: 80, y: 386, size: 24, color: "#8fa8a3", weight: 0.2, tracking: 0.3 }).markup}
    <path d="${boltPath(80, 456, 44, 70)}" fill="#0fe9c0"/>
  </svg>`;
}

jobs.push(
  (async () => {
    const can = await sharp(resolve(OUT, "can-original.png"))
      .resize({ height: 560, fit: "inside" })
      .toBuffer();
    await sharp(Buffer.from(ogBackdrop()))
      .composite([{ input: can, top: 40, left: 700 }])
      .jpeg({ quality: 88, mozjpeg: true })
      .toFile(resolve(OUT, "og.jpg"));
    console.log("✓ og.jpg");
  })(),
);

jobs.push(
  sharp(Buffer.from(markSvg(512)))
    .resize(180, 180)
    .png({ compressionLevel: 9 })
    .toFile(resolve(__dirname, "..", "app", "apple-icon.png"))
    .then(() => console.log("✓ app/apple-icon.png")),
);

/* --- Сцены вместо фотостока --- */
const SCENES = [
  ["scene-ice.jpg", iceScene()],
  ["scene-motion.jpg", motionScene()],
  ["scene-night.jpg", nightScene()],
  ["scene-line.jpg", lineScene()],
];

for (const [file, svg] of SCENES) {
  jobs.push(
    sharp(Buffer.from(svg))
      .jpeg({ quality: 84, mozjpeg: true })
      .toFile(resolve(OUT, file))
      .then(() => console.log("✓", file)),
  );
}

jobs.push(
  sharp(Buffer.from(markSvg()))
    .png({ compressionLevel: 9 })
    .toFile(resolve(OUT, "lit-mark.png"))
    .then(() => console.log("✓ lit-mark.png")),
);

writeFileSync(resolve(OUT, "README.md"), README, "utf8");

await Promise.all(jobs);
console.log("\nГотово. Изображения в /public/images");
