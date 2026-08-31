/**
 * Проверка контраста фирменных токенов по WCAG.
 *
 *   node scripts/check-contrast.mjs
 *
 * Читает app/globals.css и считает контраст всех пар «текст на поверхности»
 * для каждого набора токенов: тёмная тема, светлая и «тёмная полоса».
 * Заодно следит, чтобы светлая тема и тёмная полоса не забыли переопределить
 * ни один из фирменных токенов: пропущенный токен молча остался бы тёмным.
 *
 * Выходит с кодом 1, если хоть одна пара не дотягивает до 4.5:1, — так
 * проверку можно повесить в CI.
 */

import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const css = readFileSync(resolve(here, "..", "app", "globals.css"), "utf8");

/** Содержимое CSS-блока по селектору, с учётом вложенных скобок. */
function block(selector) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = css.match(new RegExp(`(^|\\n)${escaped}\\s*\\{`));
  if (!match) return null;

  let i = css.indexOf("{", match.index);
  const start = i;
  let depth = 0;
  for (; i < css.length; i += 1) {
    if (css[i] === "{") depth += 1;
    else if (css[i] === "}") {
      depth -= 1;
      if (depth === 0) break;
    }
  }
  return css.slice(start + 1, i);
}

function value(text, name) {
  if (!text) return null;
  const m = text.match(new RegExp(`(^|\\n)\\s*${name}\\s*:\\s*([^;]+);`));
  return m ? m[2].trim() : null;
}

function luminance(hex) {
  let h = hex.replace("#", "");
  if (h.length === 3)
    h = h
      .split("")
      .map((c) => c + c)
      .join("");
  const n = parseInt(h, 16);
  const ch = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return (
    0.2126 * ch((n >> 16) & 255) +
    0.7152 * ch((n >> 8) & 255) +
    0.0722 * ch(n & 255)
  );
}

function ratio(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return Number(((hi + 0.05) / (lo + 0.05)).toFixed(2));
}

const AA = 4.5;
const rootBlock = block(":root");
const brandTokens = [
  ...new Set(
    [...rootBlock.matchAll(/(^|\n)\s*(--lit-[a-z-]+)\s*:/g)].map((m) => m[2]),
  ),
].filter((t) => /mint|aqua|ink|graphite|steel|white/.test(t));

let failed = false;

/* --- 1. Полнота переопределения --- */
for (const [label, selector] of [
  ["светлая тема", ".light"],
  ["тёмная полоса", ".lit-dark-band"],
]) {
  const b = block(selector);
  const missing = brandTokens.filter((t) => value(b, t) === null);
  if (missing.length) {
    failed = true;
    console.log(`✗ ${label}: не переопределены ${missing.join(", ")}`);
  } else {
    console.log(`✓ ${label}: переопределены все ${brandTokens.length} токенов`);
  }
}

/* --- 2. Контраст пар --- */
const SETS = [
  ["ТЁМНАЯ (по умолчанию)", ":root"],
  ["СВЕТЛАЯ", ".light"],
  ["ТЁМНАЯ ПОЛОСА внутри светлой", ".lit-dark-band"],
];

for (const [label, selector] of SETS) {
  const b = block(selector);
  const get = (name) => value(b, name) ?? value(rootBlock, name);

  const pairs = {
    "заголовок / фон": ratio(get("--lit-white"), get("--lit-ink")),
    "вторичный текст / фон": ratio(get("--lit-steel"), get("--lit-ink")),
    "акцент / фон": ratio(get("--lit-mint"), get("--lit-ink")),
    "заголовок / карточка": ratio(get("--lit-white"), get("--lit-graphite")),
    "вторичный / карточка": ratio(get("--lit-steel"), get("--lit-graphite")),
    "акцент / карточка": ratio(get("--lit-mint"), get("--lit-graphite")),
    "текст на мятной кнопке": ratio(get("--lit-ink"), get("--lit-mint")),
  };

  const worst = Math.min(...Object.values(pairs));
  if (worst < AA) failed = true;
  console.log(`\n${label} — худшая пара ${worst} ${worst >= AA ? "✓" : "✗"}`);
  for (const [k, v] of Object.entries(pairs)) {
    console.log(`   ${k.padEnd(24)} ${String(v).padStart(6)} ${v >= AA ? "" : "  ✗"}`);
  }
}

/* --- 3. Цвет текста на акцентах вкусов --- */
const INK = luminance("#04110F");
const PAPER = luminance("#F4FFFD");
const contrastInk = (hex) => {
  const a = luminance(hex);
  return (a + 0.05) / (INK + 0.05) >= (PAPER + 0.05) / (a + 0.05)
    ? "#04110F"
    : "#F4FFFD";
};

console.log("\nТЕКСТ НА АКЦЕНТАХ ВКУСОВ");
for (const accent of [
  "#0FE9C0",
  "#FF3B6B",
  "#FFB020",
  "#9B7BFF",
  "#A8FF3E",
  "#FF7A1A",
]) {
  const ink = contrastInk(accent);
  const r = ratio(ink, accent);
  if (r < AA) failed = true;
  console.log(
    `   ${accent} -> ${ink}  ${String(r).padStart(6)} ${r >= AA ? "" : "  ✗"}`,
  );
}

console.log(
  failed ? "\nЕсть пары ниже 4.5:1" : "\nВсе пары проходят AA (4.5:1)",
);
process.exit(failed ? 1 : 0);
