// Gera o catálogo de DEMONSTRAÇÃO da Rassi Pesca (produtos fictícios para encher o site).
//   node .claude/gen-demo.mjs
// Saídas:
//   assets/img/demo/*.svg          fotos ilustradas dos produtos gerados
//   assets/js/data.js              bloco entre /* DEMO:INICIO */ e /* DEMO:FIM */ (produtos) e
//                                  entre /* DEMO-COLECOES:INICIO */ e /* DEMO-COLECOES:FIM */ (vitrines)
//   supabase/demo.sql              os mesmos produtos para o banco + visitas, pedidos, avisos e banner
// Marcas das ilustrações (Correnteza, Piracema, Remanso, Mata Ciliar, Mar Aberto) são fictícias.
// Rodar de novo gera exatamente o mesmo resultado (sorteio com semente fixa).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const IMG_DIR = path.join(ROOT, "assets", "img", "demo");
const IMG_URL = "assets/img/demo/";

/* ---------------- sorteio com semente ---------------- */
let seed = 20261223;
const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pick = (a) => a[Math.floor(rnd() * a.length)];
const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const price = (min, max) => Math.floor(min + rnd() * (max - min + 1)) + 0.9;
const slug = (s) => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const f1 = (n) => String(n).replace(".", ",");

/* ---------------- cores ---------------- */
const hex2 = (h) => { h = h.replace("#", ""); if (h.length === 3) h = h.split("").map((c) => c + c).join(""); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };
const shade = (h, a) => { const c = hex2(h).map((v) => Math.round(a < 0 ? v * (1 + a) : v + (255 - v) * a)); return "#" + c.map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, "0")).join(""); };
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/* ---------------- moldura comum das ilustrações ---------------- */
const FONT = "Arial, Helvetica, sans-serif";
const svgDoc = (inner, defs = "", vb = "0 0 800 800") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="800" height="800"><defs><filter id="sh" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="16"/></filter>${defs}</defs><rect x="-2000" y="-2000" width="5000" height="5000" fill="#fff"/>${inner}</svg>`;
// enquadramento quadrado em volta do objeto (pad = margem em fração do lado)
const fit = (x0, y0, x1, y1, pad = 0.1) => { const s = Math.max(x1 - x0, y1 - y0) * (1 + 2 * pad), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; return `${Math.round(cx - s / 2)} ${Math.round(cy - s / 2)} ${Math.round(s)} ${Math.round(s)}`; };
const shadow = (cx, cy, rx, ry, op = 0.16) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#1c1c1c" opacity="${op}" filter="url(#sh)"/>`;
const metal = (id, light = "#eef1f4", mid = "#9aa3ad", dark = "#5b636c") => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${light}"/><stop offset=".5" stop-color="${mid}"/><stop offset="1" stop-color="${dark}"/></linearGradient>`;

/* ---------------- iscas duras ---------------- */
const PAL = {
  "Tucunaré": { back: "#2f6b2a", side: "#9cc43c", belly: "#f2e7a0", pat: "bars", eye: "#d9301f" },
  "Fire Tiger": { back: "#2e7d32", side: "#f5d21b", belly: "#ff7a1a", pat: "bars" },
  "Sardinha": { back: "#2a4d7a", side: "#b9c7d6", belly: "#f5f7fa", pat: "scales" },
  "Azul e Prata": { back: "#1f5fbf", side: "#cfd8e3", belly: "#ffffff", pat: "scales" },
  "Cabeça Vermelha": { back: "#f4f4f4", side: "#fbfbfb", belly: "#ffffff", pat: "redhead" },
  "Preto e Dourado": { back: "#1b1b1b", side: "#c9a227", belly: "#f3dc7a", pat: "scales" },
  "Rosa Choque": { back: "#e91e8c", side: "#ff8cc6", belly: "#ffe3f1", pat: "glitter" },
  "Chartreuse": { back: "#93ad00", side: "#e2f25a", belly: "#ffffd0", pat: "stripe" },
  "Pérola": { back: "#c9ced6", side: "#f1efea", belly: "#ffffff", pat: "glitter" },
  "Laranja Neon": { back: "#ff5a00", side: "#ff9a3c", belly: "#ffe0b8", pat: "none" },
  "Roxo Glitter": { back: "#4b1f7a", side: "#9b59d0", belly: "#e8d5ff", pat: "glitter" },
  "Lambari": { back: "#5f7434", side: "#d9d3b0", belly: "#ffffff", pat: "stripe" },
  "Traíra": { back: "#3b3a1f", side: "#857a4c", belly: "#e0d7aa", pat: "dots" },
  "Bone": { back: "#e6dcc4", side: "#f3ecdc", belly: "#fffaf0", pat: "none" },
  "Verde e Rosa": { back: "#19a974", side: "#9ae6c5", belly: "#ff7fb8", pat: "none" },
  "Holográfico": { back: "#5c7fa6", side: "#e2e8f0", belly: "#ffffff", pat: "holo" },
  "Amarelo Ouro": { back: "#d39e00", side: "#ffd54a", belly: "#fff3c4", pat: "scales" },
  "Preta": { back: "#151515", side: "#3a3a3a", belly: "#5a5a5a", pat: "glitter" }
};

function bodyPath(x0, L, cy, hT, hB, tH) {
  const x1 = x0 + L;
  return `M${x0},${cy} C${x0},${cy - hT * 0.75} ${x0 + L * 0.14},${cy - hT} ${x0 + L * 0.4},${cy - hT} C${x0 + L * 0.72},${cy - hT} ${x1 - L * 0.06},${cy - tH} ${x1},${cy - tH} L${x1},${cy + tH} C${x1 - L * 0.06},${cy + tH} ${x0 + L * 0.72},${cy + hB} ${x0 + L * 0.4},${cy + hB} C${x0 + L * 0.14},${cy + hB} ${x0},${cy + hB * 0.75} ${x0},${cy} Z`;
}
const bellyY = (s, f) => { const { cy, hB } = s; const k = f < 0.4 ? 0.78 + 0.22 * (f / 0.4) : 1 - 0.75 * ((f - 0.4) / 0.6); return cy + hB * k - 6; };

function treble(x, y, s = 1, col = "#4a4f57") {
  const r = 9 * s, sh = 44 * s, yb = y + r * 2 + sh;
  return `<g fill="none" stroke="${col}" stroke-linecap="round">
<circle cx="${x}" cy="${y + r}" r="${r}" stroke-width="${3.5 * s}"/>
<line x1="${x}" y1="${y + r * 2}" x2="${x}" y2="${yb}" stroke-width="${5 * s}"/>
<path d="M${x},${yb - 2} C${x},${yb + 24 * s} ${x - 32 * s},${yb + 24 * s} ${x - 32 * s},${yb - 4 * s} l${5 * s},${-9 * s}" stroke-width="${5 * s}"/>
<path d="M${x},${yb - 2} C${x},${yb + 24 * s} ${x + 32 * s},${yb + 24 * s} ${x + 32 * s},${yb - 4 * s} l${-5 * s},${-9 * s}" stroke-width="${5 * s}"/>
<path d="M${x},${yb - 2} C${x + 2 * s},${yb + 18 * s} ${x + 16 * s},${yb + 20 * s} ${x + 14 * s},${yb + 4 * s}" stroke-width="${4 * s}" opacity=".55"/>
</g>`;
}

function patternLayer(s, p) {
  const { x0, L, cy, hT, hB } = s;
  const dark = shade(p.back, -0.55);
  let out = "";
  if (p.pat === "bars") for (let i = 0; i < 6; i++) { const x = x0 + L * (0.24 + i * 0.105); out += `<path d="M${x},${cy - hT - 5} l${L * 0.05},0 l${-L * 0.012},${hT * 1.35} l${-L * 0.05},0 Z" fill="${dark}" opacity=".5"/>`; }
  if (p.pat === "dots") for (let i = 0; i < 34; i++) out += `<circle cx="${x0 + L * (0.18 + rnd() * 0.78)}" cy="${cy - hT * (0.9 - rnd() * 1.1)}" r="${4 + rnd() * 7}" fill="${dark}" opacity=".55"/>`;
  if (p.pat === "redhead") out += `<rect x="${x0 - 10}" y="${cy - hT - 10}" width="${L * 0.3}" height="${hT + hB + 20}" fill="url(#rh)"/>`;
  if (p.pat === "scales" || p.pat === "holo") out += `<rect x="${x0}" y="${cy - hT}" width="${L}" height="${hT * 1.25}" fill="url(#sc)"/>`;
  if (p.pat === "holo") out += `<rect x="${x0}" y="${cy - hT * 0.4}" width="${L}" height="${hT * 0.7}" fill="url(#hl)" opacity=".55"/>`;
  if (p.pat === "glitter") for (let i = 0; i < 140; i++) out += `<circle cx="${x0 + rnd() * L}" cy="${cy - hT + rnd() * (hT + hB)}" r="${1.2 + rnd() * 2.2}" fill="${rnd() < 0.7 ? "#fff" : shade(p.side, 0.5)}" opacity="${0.45 + rnd() * 0.45}"/>`;
  if (p.pat === "stripe") out += `<path d="M${x0 + L * 0.2},${cy - hT * 0.12} C${x0 + L * 0.5},${cy - hT * 0.2} ${x0 + L * 0.8},${cy - hT * 0.05} ${x0 + L},${cy} L${x0 + L},${cy + 6} C${x0 + L * 0.8},${cy + hT * 0.08} ${x0 + L * 0.5},${cy - hT * 0.02} ${x0 + L * 0.2},${cy + hT * 0.08} Z" fill="${dark}" opacity=".55"/>`;
  return out;
}

const LURE = {
  stick: { x0: 140, L: 520, cy: 380, hT: 54, hB: 58, tH: 15, hooks: [0.3, 0.68], tail: true },
  popper: { x0: 200, L: 400, cy: 370, hT: 74, hB: 74, tH: 22, hooks: [0.34], tail: true, cup: true },
  helice: { x0: 175, L: 450, cy: 380, hT: 50, hB: 52, tH: 15, hooks: [0.4], tail: true, props: true },
  minnow: { x0: 190, L: 460, cy: 360, hT: 46, hB: 50, tH: 13, hooks: [0.3, 0.66], tail: true, lip: "long" },
  shad: { x0: 210, L: 400, cy: 350, hT: 82, hB: 88, tH: 17, hooks: [0.3, 0.68], tail: false, lip: "short" },
  crank: { x0: 260, L: 320, cy: 340, hT: 108, hB: 108, tH: 24, hooks: [0.3, 0.72], tail: false, lip: "big" },
  lipless: { x0: 200, L: 400, cy: 360, hT: 92, hB: 82, tH: 16, hooks: [0.3, 0.7], tail: false, tie: true }
};

function lureSVG(kind, palName) {
  const s = LURE[kind], p = PAL[palName];
  const { x0, L, cy, hT, hB, tH } = s;
  const x1 = x0 + L;
  const d = bodyPath(x0, L, cy, hT, hB, tH);
  const defs = `<linearGradient id="bf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.back}"/><stop offset=".48" stop-color="${p.side}"/><stop offset="1" stop-color="${p.belly}"/></linearGradient>
<linearGradient id="gl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<linearGradient id="bs" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient>
<linearGradient id="rh" x1="0" y1="0" x2="1" y2="0"><stop offset=".7" stop-color="#d6202a"/><stop offset="1" stop-color="#d6202a" stop-opacity="0"/></linearGradient>
<linearGradient id="hl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff9ad5"/><stop offset=".3" stop-color="#9ad8ff"/><stop offset=".6" stop-color="#b6ff9a"/><stop offset="1" stop-color="#ffe49a"/></linearGradient>
<pattern id="sc" width="22" height="15" patternUnits="userSpaceOnUse"><path d="M0,15 A11,11 0 0 1 22,15" fill="none" stroke="#fff" stroke-opacity=".38" stroke-width="1.6"/><path d="M-11,7.5 A11,11 0 0 1 11,7.5 M11,7.5 A11,11 0 0 1 33,7.5" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="1.4"/></pattern>
${metal("mt")}
<clipPath id="bc"><path d="${d}"/></clipPath>`;
  let lip = "";
  if (s.lip) {
    const L2 = { long: [[18, 0.35], [-80, 1.55], [-58, 1.95], [40, 0.72]], short: [[22, 0.4], [-34, 0.95], [-18, 1.2], [46, 0.72]], big: [[30, 0.3], [-70, 0.85], [-44, 1.25], [66, 0.75]] }[s.lip];
    const pts = L2.map(([dx, k]) => `${x0 + dx},${cy + hB * k}`).join(" ");
    const tip = L2[2];
    lip = `<polygon points="${pts}" fill="#d7e6f0" fill-opacity=".6" stroke="#8fa9bb" stroke-width="2.5" stroke-linejoin="round"/><circle cx="${x0 + tip[0] + 10}" cy="${cy + hB * tip[1] - 8}" r="7" fill="none" stroke="#5b636c" stroke-width="3"/>`;
  }
  const hooks = s.hooks.map((f) => treble(x0 + L * f, bellyY(s, f), kind === "crank" ? 1.05 : 1)).join("");
  const tail = s.tail ? `<circle cx="${x1 + 8}" cy="${cy}" r="8" fill="none" stroke="#5b636c" stroke-width="3.5"/>${treble(x1 + 8, cy + 6, 0.95)}` : "";
  const props = s.props ? [x0 - 26, x1 + 26].map((px) => `<line x1="${px - 22}" y1="${cy}" x2="${px + 22}" y2="${cy}" stroke="#5b636c" stroke-width="4"/><ellipse cx="${px}" cy="${cy - 26}" rx="9" ry="26" fill="url(#mt)" transform="rotate(25 ${px} ${cy})"/><ellipse cx="${px}" cy="${cy + 26}" rx="9" ry="26" fill="url(#mt)" transform="rotate(25 ${px} ${cy})"/><circle cx="${px}" cy="${cy}" r="6" fill="#7a828b"/>`).join("") : "";
  const tie = s.tie ? `<circle cx="${x0 + L * 0.17}" cy="${cy - hT - 6}" r="8" fill="none" stroke="#5b636c" stroke-width="3.5"/>` : (!s.lip && !s.props ? `<circle cx="${x0 - 9}" cy="${cy - 2}" r="8" fill="none" stroke="#5b636c" stroke-width="3.5"/>` : "");
  const er = Math.max(15, hT * 0.27), ex = x0 + L * (s.cup ? 0.13 : 0.1), ey = cy - hT * 0.22;
  const cup = s.cup ? `<ellipse cx="${x0 + 12}" cy="${cy}" rx="17" ry="${hT * 0.7}" fill="${shade(p.back, -0.55)}" opacity=".85"/><ellipse cx="${x0 + 15}" cy="${cy}" rx="9" ry="${hT * 0.5}" fill="${shade(p.side, -0.3)}" opacity=".7"/>` : "";
  const hookBottom = Math.max(...s.hooks.map((f) => bellyY(s, f) + 100), s.tail ? cy + 100 : 0);
  const left = x0 - (s.lip ? (s.lip === "long" ? 90 : 60) : s.props ? 60 : 25), right = x1 + (s.tail ? 50 : s.props ? 55 : 15);
  const inner = `${shadow((left + right) / 2, hookBottom + 22, (right - left) * 0.45, 18)}
${lip}${props}
<path d="${d}" fill="url(#bf)"/>
<g clip-path="url(#bc)">${patternLayer(s, p)}
<rect x="${x0}" y="${cy - hT}" width="${L}" height="${hT + hB}" fill="url(#bs)"/>
<ellipse cx="${x0 + L * 0.46}" cy="${cy - hT * 0.55}" rx="${L * 0.38}" ry="${hT * 0.3}" fill="url(#gl)"/></g>
<path d="${d}" fill="none" stroke="${shade(p.back, -0.4)}" stroke-width="2.5" stroke-opacity=".5"/>
<path d="M${x0 + L * 0.19},${cy - hT * 0.62} Q${x0 + L * 0.235},${cy} ${x0 + L * 0.19},${cy + hB * 0.62}" fill="none" stroke="${shade(p.side, -0.45)}" stroke-width="3" stroke-opacity=".45"/>
${cup}
<circle cx="${ex}" cy="${ey}" r="${er}" fill="${p.eye || "#f5c518"}" stroke="#2b2b2b" stroke-width="2"/><circle cx="${ex - er * 0.08}" cy="${ey}" r="${er * 0.55}" fill="#111"/><circle cx="${ex - er * 0.3}" cy="${ey - er * 0.3}" r="${er * 0.22}" fill="#fff"/>
${tie}${hooks}${tail}`;
  return svgDoc(inner, defs, fit(left, cy - hT - 24, right, hookBottom + 44, 0.08));
}

/* ---------------- iscas soft ---------------- */
const SOFT = {
  "Motor Oil": ["#5d4a1c", "#8a7438", "#b8a466"], "Pumpkin": ["#a8531b", "#d9822b", "#f2b46a"],
  "Branco Pérola": ["#d9dce2", "#f2f2f0", "#ffffff"], "Chartreuse Glitter": ["#9bb800", "#d6ef3a", "#f6ffb0"],
  "Camarão Natural": ["#c9a27a", "#e8cfb2", "#f8eee2"], "Roxo": ["#3d1a6e", "#7b3fbf", "#c6a3f0"],
  "Verde Musgo": ["#3c4f1e", "#6e8a3a", "#b2c47a"], "Azul Noite": ["#10244d", "#2c5aa0", "#9cc0f0"],
  "Rosa Chiclete": ["#d8448f", "#f590c3", "#ffd9ec"], "Sal e Pimenta": ["#77736a", "#b9b4a8", "#ece9e2"]
};
function softSVG(kind, colorName, jighead) {
  const [back, side, belly] = SOFT[colorName];
  const cy = 380;
  let d, x0, ribsFrom, ribsTo;
  if (kind === "shad") {
    x0 = 160;
    d = `M${x0},${cy} C${x0},${cy - 62} ${x0 + 60},${cy - 76} ${x0 + 150},${cy - 74} C${x0 + 260},${cy - 70} ${x0 + 330},${cy - 30} ${x0 + 372},${cy - 20} C${x0 + 392},${cy - 16} ${x0 + 404},${cy - 22} ${x0 + 414},${cy - 40} C${x0 + 432},${cy - 86} ${x0 + 474},${cy - 96} ${x0 + 486},${cy - 72} L${x0 + 486},${cy + 82} C${x0 + 474},${cy + 104} ${x0 + 432},${cy + 92} ${x0 + 414},${cy + 40} C${x0 + 404},${cy + 22} ${x0 + 392},${cy + 18} ${x0 + 372},${cy + 22} C${x0 + 330},${cy + 34} ${x0 + 260},${cy + 76} ${x0 + 150},${cy + 78} C${x0 + 60},${cy + 80} ${x0},${cy + 64} ${x0},${cy} Z`;
    ribsFrom = x0 + 170; ribsTo = x0 + 360;
  } else {
    x0 = 150;
    const x1 = x0 + 330;
    d = `M${x0},${cy} C${x0},${cy - 36} ${x0 + 30},${cy - 40} ${x0 + 70},${cy - 40} L${x1 - 30},${cy - 30} C${x1 + 110},${cy - 60} ${x1 + 190},${cy + 70} ${x1 + 90},${cy + 140} C${x1 + 40},${cy + 172} ${x1 - 10},${cy + 150} ${x1 + 6},${cy + 120} C${x1 + 70},${cy + 120} ${x1 + 100},${cy + 40} ${x1 - 30},${cy + 30} L${x0 + 70},${cy + 40} C${x0 + 30},${cy + 40} ${x0},${cy + 36} ${x0},${cy} Z`;
    ribsFrom = x0 + 80; ribsTo = x1 - 40;
  }
  const defs = `<linearGradient id="bf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${back}"/><stop offset=".5" stop-color="${side}"/><stop offset="1" stop-color="${belly}"/></linearGradient>
<linearGradient id="gl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<radialGradient id="jh" cx=".35" cy=".35" r=".7"><stop offset="0" stop-color="#ffffff" stop-opacity=".7"/><stop offset=".4" stop-color="${jighead || "#999"}"/><stop offset="1" stop-color="${shade(jighead || "#999", -0.45)}"/></radialGradient>
<clipPath id="bc"><path d="${d}"/></clipPath>`;
  let ribs = "";
  for (let x = ribsFrom; x < ribsTo; x += 16) ribs += `<path d="M${x},${cy - 90} q-8,90 0,180" fill="none" stroke="${shade(back, -0.5)}" stroke-opacity=".18" stroke-width="3"/>`;
  let flakes = "";
  for (let i = 0; i < 90; i++) flakes += `<circle cx="${x0 + rnd() * 470}" cy="${cy - 70 + rnd() * 140}" r="${1 + rnd() * 2}" fill="${rnd() < 0.5 ? "#fff" : shade(side, -0.4)}" opacity=".55"/>`;
  const head = jighead ? `<path d="M${x0 + 40},${cy - 40} C${x0 + 90},${cy - 120} ${x0 + 190},${cy - 120} ${x0 + 230},${cy - 66}" fill="none" stroke="#4a4f57" stroke-width="7" stroke-linecap="round"/><path d="M${x0 + 230},${cy - 66} l-6,-22" stroke="#4a4f57" stroke-width="6" stroke-linecap="round"/><circle cx="${x0 + 8}" cy="${cy}" r="62" fill="url(#jh)"/><circle cx="${x0 - 12}" cy="${cy - 14}" r="15" fill="#f5c518" stroke="#222" stroke-width="2"/><circle cx="${x0 - 14}" cy="${cy - 14}" r="8" fill="#111"/><circle cx="${x0 - 2}" cy="${cy - 62}" r="9" fill="none" stroke="#5b636c" stroke-width="4"/>` : `<circle cx="${x0 + 40}" cy="${cy - 12}" r="12" fill="#1a1a1a" opacity=".75"/><circle cx="${x0 + 36}" cy="${cy - 16}" r="4" fill="#fff"/>`;
  const bottom = kind === "shad" ? cy + 110 : cy + 185;
  const inner = `${shadow(x0 + 250, bottom, 240, 18)}<path d="${d}" fill="url(#bf)" opacity=".96"/><g clip-path="url(#bc)">${ribs}${flakes}<ellipse cx="${x0 + 200}" cy="${cy - 46}" rx="200" ry="24" fill="url(#gl)"/></g><path d="${d}" fill="none" stroke="${shade(back, -0.35)}" stroke-opacity=".45" stroke-width="2.5"/>${head}`;
  return svgDoc(inner, defs, fit(x0 - (jighead ? 75 : 10), cy - (jighead ? 125 : 100), x0 + (kind === "shad" ? 495 : 525), bottom + 20, 0.08));
}

/* ---------------- colher ---------------- */
const SPOON = {
  "Dourada": ["#fff4b8", "#d9a514", "#7d5d07", null], "Prateada": ["#ffffff", "#b9c2cc", "#5f6873", null],
  "Dourada e Vermelha": ["#fff4b8", "#d9a514", "#7d5d07", "#d62828"], "Prata e Azul": ["#ffffff", "#b9c2cc", "#5f6873", "#1f5fbf"],
  "Cobre": ["#ffd9c0", "#c56a35", "#6b3314", null], "Prata e Laranja": ["#ffffff", "#b9c2cc", "#5f6873", "#ff6a00"]
};
function spoonSVG(name) {
  const [l, m, dk, paint] = SPOON[name];
  const d = "M250,400 C250,330 335,296 450,316 C565,336 610,378 610,400 C610,422 565,464 450,484 C335,504 250,470 250,400 Z";
  const defs = `<linearGradient id="sp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${l}"/><stop offset=".45" stop-color="${m}"/><stop offset=".7" stop-color="${dk}"/><stop offset="1" stop-color="${m}"/></linearGradient><clipPath id="bc"><path d="${d}"/></clipPath>`;
  const stripe = paint ? `<path d="M300,330 C380,300 520,310 600,380 L600,420 C520,350 380,345 300,372 Z" fill="${paint}" opacity=".9"/><path d="M330,440 C420,470 520,460 590,420" fill="none" stroke="${paint}" stroke-width="16" opacity=".9"/>` : "";
  const dots = Array.from({ length: 28 }, () => `<circle cx="${300 + rnd() * 280}" cy="${330 + rnd() * 140}" r="${2 + rnd() * 3}" fill="#fff" opacity="${0.25 + rnd() * 0.35}"/>`).join("");
  const inner = `${shadow(440, 540, 210, 18)}<g transform="rotate(-14 430 400)"><path d="${d}" fill="url(#sp)"/><g clip-path="url(#bc)">${stripe}${dots}<ellipse cx="400" cy="350" rx="150" ry="20" fill="#fff" opacity=".45"/></g><path d="${d}" fill="none" stroke="${dk}" stroke-width="3" stroke-opacity=".6"/><circle cx="270" cy="400" r="7" fill="#fff" stroke="${dk}" stroke-width="2"/><circle cx="246" cy="400" r="14" fill="none" stroke="#5b636c" stroke-width="4"/><circle cx="596" cy="400" r="6" fill="#fff" stroke="${dk}" stroke-width="2"/><circle cx="620" cy="404" r="12" fill="none" stroke="#5b636c" stroke-width="4"/></g>${treble(632, 400, 1.05)}`;
  return svgDoc(inner, defs, fit(225, 270, 680, 560, 0.08));
}

/* ---------------- jigs metálicos ---------------- */
const JIGPAL = {
  "Azul Holo": ["#1d4ed8", "#e9eef3", "#dbeafe"], "Verde Holo": ["#15803d", "#e9f3ec", "#dcfce7"],
  "Rosa Glow": ["#db2777", "#fde7f3", "#d9ffc8"], "Sardinha Holo": ["#1e3a5f", "#e6ebf1", "#ffffff"],
  "Dourado": ["#9a6b00", "#ffe08a", "#fff3c4"], "Prata": ["#6b7682", "#f3f5f7", "#ffffff"],
  "Roxo Holo": ["#6d28d9", "#efe7ff", "#e9d5ff"], "Laranja Glow": ["#ea580c", "#ffedd5", "#d9ffc8"]
};
function jigSVG(form, colorName) {
  const [back, mid, belly] = JIGPAL[colorName];
  const cy = 380;
  const F = { slim: [160, 520, 72, 58], leaf: [190, 440, 120, 96], micro: [240, 320, 66, 52] }[form];
  const [x0, L, hT, hB] = F, x1 = x0 + L;
  const d = form === "leaf"
    ? `M${x0},${cy} C${x0 + 40},${cy - hT} ${x0 + L * 0.45},${cy - hT * 1.1} ${x1 - 40},${cy - 20} L${x1},${cy} L${x1 - 40},${cy + 18} C${x0 + L * 0.5},${cy + hB} ${x0 + 40},${cy + hB} ${x0},${cy} Z`
    : `M${x0},${cy - 6} C${x0 + 20},${cy - hT} ${x0 + L * 0.5},${cy - hT} ${x1 - 30},${cy - 12} L${x1},${cy} L${x1 - 30},${cy + 12} C${x0 + L * 0.55},${cy + hB} ${x0 + 30},${cy + hB} ${x0},${cy + 6} Z`;
  const defs = `<linearGradient id="bf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(back, -0.2)}"/><stop offset=".3" stop-color="${back}"/><stop offset=".55" stop-color="${mid}"/><stop offset=".7" stop-color="${shade(back, 0.45)}"/><stop offset="1" stop-color="${belly}"/></linearGradient>
<linearGradient id="hl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff9ad5"/><stop offset=".33" stop-color="#9ad8ff"/><stop offset=".66" stop-color="#b6ff9a"/><stop offset="1" stop-color="#ffe49a"/></linearGradient>
<pattern id="hx" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><rect width="7" height="14" fill="#fff" opacity=".22"/></pattern>
<clipPath id="bc"><path d="${d}"/></clipPath>`;
  const ex = x0 + L * 0.12, ey = cy - 4, er = form === "leaf" ? 20 : 15;
  const inner = `${shadow((x0 + x1) / 2, cy + 200, L * 0.5, 16)}
<path d="${d}" fill="url(#bf)"/><g clip-path="url(#bc)"><rect x="${x0}" y="${cy - 14}" width="${L}" height="26" fill="url(#hl)" opacity=".55"/><rect x="${x0}" y="${cy - 120}" width="${L}" height="240" fill="url(#hx)"/><ellipse cx="${x0 + L * 0.45}" cy="${cy - hT * 0.55}" rx="${L * 0.36}" ry="${hT * 0.22}" fill="#fff" opacity=".4"/></g>
<path d="${d}" fill="none" stroke="${shade(back, -0.4)}" stroke-width="2.5" stroke-opacity=".55"/>
<circle cx="${ex}" cy="${ey}" r="${er}" fill="#fff6c8" stroke="#2b2b2b" stroke-width="2"/><circle cx="${ex}" cy="${ey}" r="${er * 0.55}" fill="#111"/><circle cx="${ex - er * 0.3}" cy="${ey - er * 0.3}" r="${er * 0.2}" fill="#fff"/>
<circle cx="${x0 - 12}" cy="${cy}" r="12" fill="none" stroke="#5b636c" stroke-width="4"/>
<path d="M${x0 - 20},${cy + 6} C${x0 - 60},${cy + 50} ${x0 - 30},${cy + 110} ${x0 + 10},${cy + 130}" fill="none" stroke="#e85d75" stroke-width="5"/>
<path d="M${x0 + 10},${cy + 130} l0,40 c0,40 -46,40 -46,8 l6,-12" fill="none" stroke="#3f454d" stroke-width="6" stroke-linecap="round"/>
<path d="M${x0 - 6},${cy + 8} C${x0 + 10},${cy + 60} ${x0 + 50},${cy + 90} ${x0 + 60},${cy + 120}" fill="none" stroke="#e85d75" stroke-width="5"/>
<path d="M${x0 + 60},${cy + 120} l0,36 c0,36 40,36 40,6 l-6,-10" fill="none" stroke="#3f454d" stroke-width="6" stroke-linecap="round"/>
<circle cx="${x1 + 10}" cy="${cy}" r="9" fill="none" stroke="#5b636c" stroke-width="3.5"/>`;
  return svgDoc(inner, defs, fit(x0 - 70, cy - hT - 16, x1 + 26, cy + 216, 0.08));
}

/* ---------------- carretéis de linha ---------------- */
function spoolSVG({ brand, brandColor, type, line, dia, len, lb, plastic }) {
  const defs = `<radialGradient id="fl" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="${shade(plastic, 0.25)}"/><stop offset="1" stop-color="${shade(plastic, -0.2)}"/></radialGradient>
<radialGradient id="hb" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="${shade(brandColor, 0.18)}"/><stop offset="1" stop-color="${shade(brandColor, -0.25)}"/></radialGradient>`;
  let ring;
  if (Array.isArray(line)) {
    ring = line.map((c, i) => { const a0 = (i / line.length) * Math.PI * 2 - Math.PI / 2, a1 = ((i + 1) / line.length) * Math.PI * 2 - Math.PI / 2; const P = (r, a) => `${400 + r * Math.cos(a)},${400 + r * Math.sin(a)}`; return `<path d="M${P(248, a0)} A248,248 0 0 1 ${P(248, a1)} L${P(150, a1)} A150,150 0 0 0 ${P(150, a0)} Z" fill="${c}"/>`; }).join("");
  } else ring = `<circle cx="400" cy="400" r="248" fill="${line}"/>`;
  let tex = "";
  for (let r = 154; r < 248; r += 5) tex += `<circle cx="400" cy="400" r="${r}" fill="none" stroke="${line === "clear" ? "#fff" : "#000"}" stroke-opacity="${line === "clear" ? 0.55 : 0.1}" stroke-width="1.4"/>`;
  if (line === "clear") ring = `<circle cx="400" cy="400" r="248" fill="#d6e9f5"/>`;
  if (line === "fluoro") { ring = `<circle cx="400" cy="400" r="248" fill="#efdbe6"/>`; tex = tex.replace(/stroke="#000" stroke-opacity="0.1"/g, 'stroke="#fff" stroke-opacity="0.6"'); }
  const holes = [45, 135, 225, 315].map((a) => { const r = 268, x = 400 + r * Math.cos((a * Math.PI) / 180), y = 400 + r * Math.sin((a * Math.PI) / 180); return `<circle cx="${x}" cy="${y}" r="7" fill="${shade(plastic, -0.4)}"/>`; }).join("");
  const inner = `${shadow(410, 712, 250, 24, 0.14)}
<circle cx="420" cy="418" r="288" fill="${shade(plastic, -0.42)}"/>
<circle cx="400" cy="400" r="288" fill="url(#fl)" stroke="${shade(plastic, -0.3)}" stroke-width="3"/>${holes}
${ring}${tex}
<circle cx="400" cy="400" r="252" fill="none" stroke="#000" stroke-opacity=".12" stroke-width="5"/>
<circle cx="400" cy="400" r="150" fill="url(#hb)" stroke="${shade(brandColor, -0.35)}" stroke-width="3"/>
<ellipse cx="370" cy="320" rx="90" ry="24" fill="#fff" opacity=".18"/>
<text x="400" y="338" text-anchor="middle" font-family="${FONT}" font-weight="700" font-size="30" letter-spacing="2" fill="#fff">${esc(brand.toUpperCase())}</text>
<text x="400" y="372" text-anchor="middle" font-family="${FONT}" font-size="19" letter-spacing="1" fill="#fff" opacity=".85">${esc(type.toUpperCase())}</text>
<text x="400" y="436" text-anchor="middle" font-family="${FONT}" font-weight="700" font-size="56" fill="#fff">${esc(f1(dia))}<tspan font-size="26"> mm</tspan></text>
<text x="400" y="478" text-anchor="middle" font-family="${FONT}" font-size="22" fill="#fff" opacity=".9">${esc(`${len} m · ${lb} lb`)}</text>`;
  return svgDoc(inner, defs);
}

/* ---------------- cartelas (anzóis, snaps, chumbadas...) ---------------- */
function blisterSVG({ brand, color, title, spec, art }) {
  const defs = `<linearGradient id="bb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f8fb"/><stop offset="1" stop-color="#e3ebf1"/></linearGradient>${metal("mt", "#f3f5f7", "#9aa3ad", "#4d555e")}`;
  const inner = `${shadow(410, 722, 210, 22, 0.14)}
<rect x="190" y="80" width="420" height="630" rx="24" fill="#fff" stroke="#e3e6ea" stroke-width="2"/>
<path d="M190,104 a24,24 0 0 1 24,-24 h372 a24,24 0 0 1 24,24 v146 h-420 Z" fill="${color}"/>
<rect x="368" y="100" width="64" height="18" rx="9" fill="#fff"/>
<text x="400" y="182" text-anchor="middle" font-family="${FONT}" font-weight="700" font-size="40" letter-spacing="2" fill="#fff">${esc(brand.toUpperCase())}</text>
<text x="400" y="222" text-anchor="middle" font-family="${FONT}" font-size="21" letter-spacing="2" fill="#fff" opacity=".9">${esc(title.toUpperCase())}</text>
<rect x="222" y="272" width="356" height="350" rx="30" fill="url(#bb)" stroke="#cfd8df" stroke-width="2"/>
<path d="M246,300 q10,-14 30,-14 h120" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".9"/>
${art}
<text x="400" y="672" text-anchor="middle" font-family="${FONT}" font-weight="700" font-size="30" fill="#22262b">${esc(spec)}</text>`;
  return svgDoc(inner, defs);
}
const ART = {
  hook: (col = "#2b2f36", circle = false) => {
    const one = (dx, dy, k, op) => {
      const P = circle
        ? `M${400 + dx},${330 + dy} l0,${120 * k} c0,${90 * k} ${-120 * k},${90 * k} ${-118 * k},${0} c0,${-40 * k} ${50 * k},${-50 * k} ${60 * k},${-20 * k}`
        : `M${400 + dx},${330 + dy} l0,${150 * k} c0,${70 * k} ${-96 * k},${70 * k} ${-96 * k},${0} l0,${-40 * k}`;
      return `<g opacity="${op}"><circle cx="${400 + dx}" cy="${318 + dy}" r="${12 * k}" fill="none" stroke="${col}" stroke-width="${8 * k}"/><path d="${P}" fill="none" stroke="${col}" stroke-width="${10 * k}" stroke-linecap="round" stroke-linejoin="round"/><path d="${P}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="${3 * k}" transform="translate(${-2 * k},${-2 * k})"/>${circle ? "" : `<path d="M${400 + dx - 96 * k},${330 + dy + 110 * k} l${16 * k},${18 * k}" stroke="${col}" stroke-width="${7 * k}" stroke-linecap="round"/>`}</g>`;
    };
    return one(60, 30, 0.8, 0.55) + one(0, 0, 1, 1);
  },
  snap: () => [-14, 0, 14].map((a, i) => `<g transform="rotate(${a} 400 450)" opacity="${i === 1 ? 1 : 0.6}"><path d="M400,318 C442,318 446,360 440,420 L430,548 C428,574 372,574 370,548 L360,420 C354,360 358,318 400,318 Z" fill="none" stroke="url(#mt)" stroke-width="8"/><path d="M386,330 L380,540" stroke="url(#mt)" stroke-width="5"/></g>`).join(""),
  swivel: () => [-18, 0, 18].map((a, i) => `<g transform="rotate(${a} 400 450)" opacity="${i === 1 ? 1 : 0.6}"><circle cx="400" cy="340" r="22" fill="none" stroke="url(#mt)" stroke-width="7"/><rect x="384" y="368" width="32" height="160" rx="16" fill="url(#mt)"/><circle cx="400" cy="560" r="22" fill="none" stroke="url(#mt)" stroke-width="7"/></g>`).join(""),
  sinker: (drop) => [[310, 380, 0.8], [420, 360, 1], [340, 500, 1], [460, 490, 0.85], [400, 580, 0.7]].map(([x, y, k]) => drop
    ? `<path d="M${x},${y - 60 * k} C${x + 40 * k},${y - 10 * k} ${x + 44 * k},${y + 40 * k} ${x},${y + 44 * k} C${x - 44 * k},${y + 40 * k} ${x - 40 * k},${y - 10 * k} ${x},${y - 60 * k} Z" fill="url(#mt)"/><circle cx="${x}" cy="${y - 72 * k}" r="${11 * k}" fill="none" stroke="#5b636c" stroke-width="4"/>`
    : `<ellipse cx="${x}" cy="${y}" rx="${54 * k}" ry="${34 * k}" fill="url(#mt)"/><ellipse cx="${x - 54 * k}" cy="${y}" rx="${5 * k}" ry="${8 * k}" fill="#3a4047"/><ellipse cx="${x - 10 * k}" cy="${y - 14 * k}" rx="${26 * k}" ry="${7 * k}" fill="#fff" opacity=".5"/>`).join(""),
  leader: () => `<circle cx="400" cy="320" r="18" fill="none" stroke="url(#mt)" stroke-width="7"/><rect x="390" y="338" width="20" height="44" rx="10" fill="url(#mt)"/>${[0, 1, 2, 3].map((i) => `<ellipse cx="400" cy="${440 + i * 18}" rx="${110 - i * 6}" ry="44" fill="none" stroke="#7a838d" stroke-width="4"/>`).join("")}<path d="M400,382 L400,400" stroke="#7a838d" stroke-width="4"/><path d="M400,560 C440,560 444,590 440,610" fill="none" stroke="url(#mt)" stroke-width="7"/>`,
  jighead: (col) => [[300, 0.8], [400, 1], [500, 0.8]].map(([x, k]) => `<path d="M${x + 10 * k},${430} l0,${120 * k} c0,${40 * k} ${50 * k},${40 * k} ${50 * k},${4 * k} l${-6 * k},${-12 * k}" fill="none" stroke="#3f454d" stroke-width="${6 * k}" stroke-linecap="round"/><circle cx="${x}" cy="430" r="${40 * k}" fill="${col}"/><circle cx="${x - 12 * k}" cy="${420}" r="${12 * k}" fill="#f5c518" stroke="#222" stroke-width="2"/><circle cx="${x - 13 * k}" cy="420" r="${6 * k}" fill="#111"/><ellipse cx="${x - 8 * k}" cy="${404}" rx="${18 * k}" ry="${7 * k}" fill="#fff" opacity=".45"/>`).join(""),
  ring: () => [[330, 380], [470, 380], [330, 520], [470, 520]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="46" fill="none" stroke="url(#mt)" stroke-width="7"/><circle cx="${x}" cy="${y}" r="38" fill="none" stroke="url(#mt)" stroke-width="5"/>`).join("")
};

/* ---------------- ferramentas, caixas, vestuário ---------------- */
function pliersSVG(color, lip) {
  const defs = metal("mt", "#f6f7f9", "#a9b1ba", "#59616a");
  const g = lip
    ? `<path d="M372,180 C340,240 360,300 392,312 L408,312 C440,300 460,240 428,180 C420,220 410,250 400,260 C390,250 380,220 372,180 Z" fill="url(#mt)"/><rect x="380" y="300" width="40" height="70" rx="8" fill="url(#mt)"/><path d="M420,330 C470,330 490,370 470,410 L440,410" fill="none" stroke="url(#mt)" stroke-width="14" stroke-linecap="round"/><rect x="372" y="360" width="56" height="290" rx="26" fill="${color}"/>${[0, 1, 2, 3, 4, 5, 6].map((i) => `<rect x="372" y="${400 + i * 34}" width="56" height="10" rx="5" fill="${shade(color, -0.3)}"/>`).join("")}<circle cx="400" cy="676" r="16" fill="none" stroke="url(#mt)" stroke-width="6"/><path d="M400,692 C360,720 440,730 400,750" fill="none" stroke="#e85d75" stroke-width="6"/>`
    : `<path d="M378,334 L394,168 Q403,140 412,168 L428,334 Z" fill="url(#mt)"/><path d="M403,150 L403,334" stroke="#59616a" stroke-width="2.5"/><circle cx="403" cy="346" r="26" fill="url(#mt)"/><circle cx="403" cy="346" r="9" fill="#5b636c"/><path d="M392,370 C380,460 360,560 336,680" fill="none" stroke="url(#mt)" stroke-width="22" stroke-linecap="round"/><path d="M414,370 C426,460 446,560 470,680" fill="none" stroke="url(#mt)" stroke-width="22" stroke-linecap="round"/><path d="M378,470 C368,540 354,610 336,690" fill="none" stroke="${color}" stroke-width="40" stroke-linecap="round"/><path d="M428,470 C438,540 452,610 470,690" fill="none" stroke="${color}" stroke-width="40" stroke-linecap="round"/><path d="M386,420 C400,445 410,445 420,420" fill="none" stroke="#7a838d" stroke-width="5"/>`;
  return svgDoc(`${shadow(400, 720, 200, 22)}<g transform="rotate(${lip ? -18 : -28} 400 420)">${g}</g>`, defs);
}
function boxSVG(color, cols, rows) {
  const x0 = 150, y0 = 230, w = 500, h = 360;
  let cells = "";
  const cw = w / cols, ch = h / rows;
  for (let i = 1; i < cols; i++) cells += `<line x1="${x0 + i * cw}" y1="${y0}" x2="${x0 + i * cw}" y2="${y0 + h}" stroke="#b8c4cc" stroke-width="5"/>`;
  for (let j = 1; j < rows; j++) cells += `<line x1="${x0}" y1="${y0 + j * ch}" x2="${x0 + w}" y2="${y0 + j * ch}" stroke="#b8c4cc" stroke-width="5"/>`;
  const lureCols = ["#ff7a1a", "#19a974", "#1f5fbf", "#e91e8c", "#f5d21b", "#c9ced6", "#2f6b2a", "#d6202a"];
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) if (rnd() < 0.7) { const cx = x0 + i * cw + cw / 2, cy = y0 + j * ch + ch / 2, c = pick(lureCols); cells += `<ellipse cx="${cx}" cy="${cy}" rx="${cw * 0.32}" ry="${ch * 0.18}" fill="${c}" transform="rotate(${-20 + rnd() * 40} ${cx} ${cy})"/><circle cx="${cx - cw * 0.18}" cy="${cy - 2}" r="3" fill="#111"/>`; }
  const inner = `${shadow(410, 660, 290, 26)}
<rect x="${x0 - 22}" y="${y0 - 22}" width="${w + 44}" height="${h + 44}" rx="22" fill="${color}"/>
<rect x="${x0}" y="${y0}" width="${w}" height="${h}" rx="8" fill="#eef3f6"/>${cells}
<rect x="${x0}" y="${y0}" width="${w}" height="${h}" rx="8" fill="#dbe8f0" opacity=".35"/>
<path d="M${x0 + 20},${y0 + 30} L${x0 + 160},${y0 + 30}" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".8"/>
<rect x="${x0 + w * 0.2 - 30}" y="${y0 + h + 10}" width="60" height="26" rx="6" fill="${shade(color, -0.35)}"/><rect x="${x0 + w * 0.8 - 30}" y="${y0 + h + 10}" width="60" height="26" rx="6" fill="${shade(color, -0.35)}"/>`;
  return svgDoc(inner);
}
function capSVG(color, mesh, logo) {
  const defs = `<clipPath id="cr"><path d="M240,470 C240,300 340,236 440,236 C550,236 610,320 610,470 Z"/></clipPath><pattern id="ms" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="6" cy="6" r="3" fill="#000" opacity=".25"/></pattern>`;
  const inner = `${shadow(420, 640, 260, 24)}
<path d="M240,470 C240,300 340,236 440,236 C550,236 610,320 610,470 Z" fill="${color}"/>
<g clip-path="url(#cr)">${mesh ? `<rect x="440" y="230" width="200" height="250" fill="${mesh}"/><rect x="440" y="230" width="200" height="250" fill="url(#ms)"/>` : ""}<path d="M440,236 C400,300 390,400 400,470" fill="none" stroke="${shade(color, -0.3)}" stroke-width="3"/><path d="M440,236 C520,300 540,400 540,470" fill="none" stroke="${shade(color, -0.3)}" stroke-width="3"/><ellipse cx="380" cy="300" rx="110" ry="40" fill="#fff" opacity=".12"/></g>
<path d="M610,470 L240,470 C160,470 120,520 176,544 C260,574 430,552 580,506 Z" fill="${shade(color, -0.12)}"/>
<path d="M240,470 C200,474 170,500 186,520" fill="none" stroke="${shade(color, -0.4)}" stroke-width="3" opacity=".6"/>
<circle cx="440" cy="238" r="12" fill="${shade(color, -0.25)}"/>
<rect x="292" y="350" width="110" height="64" rx="10" fill="${logo}"/><path d="M314,384 c20,-22 50,-22 70,0 c-20,20 -50,20 -70,0 Z M384,384 l14,-12 l0,24 Z" fill="${color}"/>`;
  return svgDoc(inner, defs);
}
function shirtSVG(color, camo) {
  const d = "M330,140 C360,168 440,168 470,140 L566,172 L694,472 L636,502 L540,300 L540,692 L260,692 L260,300 L164,502 L106,472 L234,172 Z";
  const defs = `<clipPath id="sc"><path d="${d}"/></clipPath><linearGradient id="sg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".12"/><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></linearGradient>`;
  let camoL = "";
  if (camo) for (let i = 0; i < 40; i++) camoL += `<ellipse cx="${110 + rnd() * 580}" cy="${140 + rnd() * 560}" rx="${30 + rnd() * 50}" ry="${18 + rnd() * 30}" fill="${pick(camo)}" transform="rotate(${rnd() * 180} 400 400)"/>`;
  const ink = shade(color, -0.55) === "#000000" ? "#fff" : (hex2(color).reduce((a, b) => a + b, 0) > 500 ? "#2b2f36" : "#fff");
  const inner = `${shadow(400, 724, 230, 22)}<path d="${d}" fill="${color}"/><g clip-path="url(#sc)">${camoL}<rect x="100" y="130" width="600" height="580" fill="url(#sg)"/></g>
<path d="M330,140 C360,168 440,168 470,140" fill="none" stroke="${shade(color, -0.35)}" stroke-width="10"/>
<path d="M260,300 L260,692 M540,300 L540,692" stroke="${shade(color, -0.25)}" stroke-width="2" opacity=".5"/>
<text x="470" y="262" text-anchor="middle" font-family="${FONT}" font-weight="700" font-size="22" fill="${ink}" opacity=".85">UV 50+</text>`;
  return svgDoc(inner, defs);
}
function netSVG(color) {
  const defs = `${metal("mt", "#f6f7f9", "#a9b1ba", "#59616a")}<clipPath id="nb"><path d="M215,290 C215,200 585,200 585,290 C585,360 470,560 400,600 C330,560 215,360 215,290 Z"/></clipPath>`;
  let mesh = "";
  for (let i = -20; i < 40; i++) mesh += `<line x1="${150 + i * 22}" y1="180" x2="${150 + i * 22 + 420}" y2="640" stroke="#6b7280" stroke-width="2" opacity=".5"/><line x1="${650 - i * 22}" y1="180" x2="${650 - i * 22 - 420}" y2="640" stroke="#6b7280" stroke-width="2" opacity=".5"/>`;
  const inner = `${shadow(420, 700, 260, 22)}<g transform="rotate(-12 400 420)"><g clip-path="url(#nb)">${mesh}</g><ellipse cx="400" cy="290" rx="188" ry="80" fill="none" stroke="url(#mt)" stroke-width="16"/><path d="M520,360 L700,700" stroke="url(#mt)" stroke-width="20" stroke-linecap="round"/><path d="M600,510 L700,700" stroke="${color}" stroke-width="34" stroke-linecap="round"/></g>`;
  return svgDoc(inner, defs);
}

/* =====================================================================
   PRODUTOS
   ===================================================================== */
const products = [];
const images = new Map(); // arquivo -> svg
const addImg = (file, svg) => { images.set(file, svg); return IMG_URL + file; };
const used = new Set();
const uid = (base) => { let id = `d-${slug(base)}`.slice(0, 44); let k = 2; const b = id; while (used.has(id)) id = `${b}-${k++}`; used.add(id); return id; };
function add(p) {
  // promoção: ~1/4 dos itens com preço "de"
  products.push(p);
  return p;
}
const maybeSale = (p, chance = 0.25) => { if (rnd() < chance) { p.list = Math.floor(p.card * (1.18 + rnd() * 0.35)) + 0.9; p.tag = "Oferta"; } return p; };
const maybeNew = (p, chance = 0.1) => { if (!p.tag && rnd() < chance) p.tag = "Novidade"; return p; };

/* ---- iscas duras ---- */
const LURE_INFO = {
  stick: { label: "Stick", type: "Superfície", brand: "Correnteza", sizes: [[9, 10], [11, 14], [12, 18], [13, 22]], price: [39, 79], n: 12,
    desc: (c, w) => `Isca de superfície para o trabalho em zigue-zague (walking the dog). Muito usada para tucunaré, traíra e robalo. ${c} cm, ${w} g, com garatéias reforçadas.` },
  popper: { label: "Popper", type: "Superfície", brand: "Correnteza", sizes: [[7, 11], [8, 14], [9, 17]], price: [34, 69], n: 10,
    desc: (c, w) => `Popper de boca côncava: espirra água e faz barulho a cada toque de ponta de vara. Atrai traíra e tucunaré até em água turva. ${c} cm, ${w} g.` },
  helice: { label: "Hélice", type: "Superfície", brand: "Correnteza", sizes: [[9, 12], [11, 16], [12, 20]], price: [44, 84], n: 8,
    desc: (c, w) => `Isca de hélice dupla que cria turbulência na superfície no recolhimento contínuo. Clássica para tucunaré. ${c} cm, ${w} g.` },
  minnow: { label: "Minnow", type: "Meia água", brand: "Piracema", sizes: [[9, 8], [11, 13], [13, 18]], price: [39, 89], n: 12,
    desc: (c, w) => `Minnow de meia água com barbela longa; nada de 0,5 a 1,5 m. Funciona com recolhimento contínuo ou com pausas. ${c} cm, ${w} g.` },
  shad: { label: "Shad", type: "Meia água", brand: "Piracema", sizes: [[7, 9], [8, 12], [9, 15]], price: [36, 74], n: 10,
    desc: (c, w) => `Shad de corpo alto e nado vibrante na meia água. Boa para dourado, tucunaré e robalo. ${c} cm, ${w} g.` },
  crank: { label: "Crank", type: "Fundo", brand: "Piracema", sizes: [[5, 8], [6, 11], [7, 14]], price: [32, 64], n: 8,
    desc: (c, w) => `Crank de barbela grande: mergulha rápido e bate no fundo. Para peixes encostados em pedras e galhadas. ${c} cm, ${w} g.` },
  lipless: { label: "Lipless", type: "Fundo", brand: "Piracema", sizes: [[6, 14], [7, 18], [8, 24]], price: [34, 66], n: 6,
    desc: (c, w) => `Isca sem barbela que afunda e vibra com chocalho interno. Ótima para cobrir água e achar o cardume. ${c} cm, ${w} g.` }
};
const PAL_NAMES = Object.keys(PAL);
for (const [kind, info] of Object.entries(LURE_INFO)) {
  const pals = shuffle(PAL_NAMES).slice(0, info.n);
  pals.forEach((pal, i) => {
    const [cm, g] = info.sizes[i % info.sizes.length];
    const name = `Isca ${info.label} ${info.brand} ${cm}cm ${g}g | ${pal}`;
    const id = uid(`${kind}-${cm}-${pal}`);
    const p = { id, name, brand: info.brand, cat: "iscas", type: info.type, img: addImg(`${id}.svg`, lureSVG(kind, pal)), card: price(info.price[0] + cm, info.price[1] + cm), desc: info.desc(cm, g) };
    add(maybeNew(maybeSale(p)));
  });
}
/* iscas com várias cores (variações) */
{
  const cores = ["Fire Tiger", "Sardinha", "Cabeça Vermelha", "Verde e Rosa", "Preto e Dourado"];
  const id = uid("stick-multicor-11");
  const imgs = cores.map((c, i) => addImg(`${id}-${i + 1}.svg`, lureSVG("stick", c)));
  add({ id, name: "Isca Stick Correnteza Walker 11cm 14g", brand: "Correnteza", cat: "iscas", type: "Superfície", img: imgs[0], imgs, card: 54.9, list: 69.9, tag: "Oferta",
    variantLabel: "Cor", variants: cores.map((c, i) => ({ name: c, photo: i, ...(i === 3 ? { out: true } : {}) })),
    desc: "Stick de 11 cm em 5 cores. Escolha a cor na página: cada uma tem a sua foto. Ótima para tucunaré e traíra." });
  const cores2 = ["Tucunaré", "Azul e Prata", "Laranja Neon", "Holográfico"];
  const id2 = uid("minnow-multicor-13");
  const imgs2 = cores2.map((c, i) => addImg(`${id2}-${i + 1}.svg`, lureSVG("minnow", c)));
  add({ id: id2, name: "Isca Minnow Piracema Deep 13cm 21g", brand: "Piracema", cat: "iscas", type: "Meia água", img: imgs2[0], imgs: imgs2, card: 79.9,
    variantLabel: "Cor", variants: cores2.map((c, i) => ({ name: c, photo: i })),
    desc: "Minnow de barbela longa que nada até 2 m. Disponível em 4 cores. Indicada para dourado e tucunaré." });
}
/* soft */
const SOFT_NAMES = Object.keys(SOFT);
shuffle(SOFT_NAMES).forEach((c, i) => {
  const cm = [8, 10, 12][i % 3], un = cm === 12 ? 3 : cm === 10 ? 4 : 5;
  const id = uid(`soft-shad-${cm}-${c}`);
  add(maybeSale({ id, name: `Isca Soft Shad Remanso ${cm}cm – ${un} un. | ${c}`, brand: "Remanso", cat: "iscas", type: "Soft", img: addImg(`${id}.svg`, softSVG("shad", c)), card: price(19, 36),
    desc: `Isca soft com cauda de pá (paddle tail) e nado natural. Use com jig head ou anzol offset. Pacote com ${un} unidades de ${cm} cm.` }, 0.2));
});
shuffle(SOFT_NAMES).slice(0, 6).forEach((c, i) => {
  const id = uid(`grub-${c}`);
  add({ id, name: `Isca Soft Grub Remanso 9cm – 6 un. | ${c}`, brand: "Remanso", cat: "iscas", type: "Soft", img: addImg(`${id}.svg`, softSVG("grub", c)), card: price(17, 29),
    desc: "Grub de cauda curva que vibra mesmo no recolhimento lento. Para traíra, tucunaré e robalo, com jig head. Pacote com 6 unidades de 9 cm." });
});
["#c62828", "#1f2937", "#f5d21b", "#ffffff"].forEach((jh, i) => {
  const c = ["Branco Pérola", "Chartreuse Glitter", "Motor Oil", "Camarão Natural"][i];
  const g = [7, 10, 14, 21][i];
  const id = uid(`soft-jig-${g}-${c}`);
  add(maybeNew({ id, name: `Isca Soft Shad com Jig Head Remanso ${g}g | ${c}`, brand: "Remanso", cat: "iscas", type: "Soft", img: addImg(`${id}.svg`, softSVG("shad", c, jh)), card: price(24, 39),
    desc: `Shad soft já montado em jig head de ${g} g, pronto para usar. É só amarrar e arremessar.` }, 0.4));
});
{
  const cores = ["Branco Pérola", "Chartreuse Glitter", "Motor Oil", "Pumpkin", "Roxo", "Sal e Pimenta"];
  const id = uid("soft-shad-multicor-10");
  const imgs = cores.map((c, i) => addImg(`${id}-${i + 1}.svg`, softSVG("shad", c)));
  add({ id, name: "Isca Soft Shad Remanso Paddle 10cm – 4 un.", brand: "Remanso", cat: "iscas", type: "Soft", img: imgs[0], imgs, card: 24.9,
    variantLabel: "Cor", variants: cores.map((c, i) => ({ name: c, photo: i, ...(i === 4 ? { out: true } : {}) })),
    desc: "Pacote com 4 shads de 10 cm. Seis cores para escolher, cada uma com a sua foto." });
}
/* colheres */
Object.keys(SPOON).forEach((c, i) => {
  const g = [10, 14, 18, 24, 28, 14][i];
  const id = uid(`colher-${g}-${c}`);
  add(maybeSale({ id, name: `Colher Mata Ciliar ${g}g | ${c}`, brand: "Mata Ciliar", cat: "iscas", type: "Meia água", img: addImg(`${id}.svg`, spoonSVG(c)), card: price(19, 34),
    desc: `Colher metálica que reflete a luz e balança no recolhimento. Simples e eficiente para dourado, tucunaré e trairão. ${g} g.` }));
});

/* ---- jigs ---- */
const JIG_NAMES = Object.keys(JIGPAL);
[["micro", "Micro Jig", "Micro jigs", [10, 15, 20, 30], [19, 34]], ["slim", "Jumping Jig", "Jumping jigs", [40, 60, 80, 100, 150], [34, 79]], ["leaf", "Jig Slow Pitch", "Jumping jigs", [60, 100, 150, 200], [44, 99]]]
  .forEach(([form, label, type, weights, pr]) => {
    const n = form === "micro" ? 12 : form === "slim" ? 12 : 8;
    for (let i = 0; i < n; i++) {
      const c = JIG_NAMES[(i * 3 + weights.length) % JIG_NAMES.length];
      const g = weights[i % weights.length];
      const id = uid(`${form}-${g}-${c}`);
      const base = pr[0] + (pr[1] - pr[0]) * (weights.indexOf(g) / Math.max(1, weights.length - 1));
      add(maybeNew(maybeSale({ id, name: `${label} Mar Aberto ${form === "leaf" ? "Folha " : form === "slim" ? "Lâmina " : ""}| ${c} ${g}g`, brand: "Mar Aberto", cat: "jigs", type, img: addImg(`${id}.svg`, jigSVG(form, c)), card: Math.floor(base + rnd() * 6) + 0.9,
        desc: form === "micro" ? `Micro jig de ${g} g para robalo, sororoca e pesca de costeira. Já vem com assist hook.` : form === "slim" ? `Jumping jig de ${g} g, corpo fino que desce rápido. Para olho-de-boi, anchova e bicuda. Com dois assist hooks.` : `Jig de slow pitch de ${g} g: cai planando e chama o peixe no meio da coluna d'água. Com assist hooks duplos.` }, 0.2), 0.12));
    }
  });
{
  const cores = ["Azul Holo", "Rosa Glow", "Sardinha Holo", "Dourado"];
  const id = uid("micro-jig-multicor-20");
  const imgs = cores.map((c, i) => addImg(`${id}-${i + 1}.svg`, jigSVG("micro", c)));
  add({ id, name: "Micro Jig Mar Aberto Lâmina 20g", brand: "Mar Aberto", cat: "jigs", type: "Micro jigs", img: imgs[0], imgs, card: 26.9,
    variantLabel: "Cor", variants: cores.map((c, i) => ({ name: c, photo: i })), desc: "Micro jig de 20 g em 4 cores, com assist hook. Para robalo e pesca de costeira." });
}

/* ---- linhas ---- */
const MULTI_LB = { 0.14: 12, 0.18: 20, 0.2: 25, 0.23: 30, 0.26: 35, 0.3: 40, 0.35: 50, 0.4: 65 };
const MONO_LB = { 0.2: 6, 0.25: 10, 0.3: 14, 0.35: 18, 0.4: 22, 0.45: 27, 0.5: 32, 0.6: 44 };
const FLUO_LB = { 0.26: 10, 0.33: 16, 0.4: 22, 0.47: 30, 0.52: 40, 0.57: 50 };
const lineProduct = (o) => {
  const id = uid(`linha-${o.sub}-${o.brand}-${o.colorName}-${o.dia}-${o.len}`);
  const name = `Linha ${o.typeName} ${o.brand} ${o.extra ? o.extra + " " : ""}${o.colorName} ${o.len}m ${f1(o.dia)}mm ${o.lb}lb`;
  add(maybeNew(maybeSale({ id, name, brand: o.brand, cat: "linhas", type: o.typeName, img: addImg(`${id}.svg`, spoolSVG({ brand: o.brand, brandColor: o.brandColor, type: o.typeName, line: o.line, dia: o.dia, len: o.len, lb: o.lb, plastic: o.plastic })), card: o.card, desc: o.desc }), 0.15));
};
[["Correnteza", "#0f4c81", "8X", "Verde", "#2e7d32", "#1f2937"], ["Piracema", "#b91c1c", "4X", "Amarela", "#f2c40c", "#f3f4f6"], ["Correnteza", "#0f4c81", "8X", "Cinza", "#6b7280", "#1f2937"], ["Piracema", "#b91c1c", "4X", "Laranja", "#f97316", "#f3f4f6"]]
  .forEach(([brand, bc, fios, colorName, line, plastic]) => {
    [0.18, 0.23, 0.3, 0.35].forEach((dia) => lineProduct({ sub: "multi", brand, brandColor: bc, typeName: "Multifilamento", extra: fios, colorName, line, plastic, dia, len: 150, lb: MULTI_LB[dia],
      card: Math.floor((fios === "8X" ? 79 : 49) + dia * 60 + rnd() * 10) + 0.9,
      desc: `Multifilamento de ${fios === "8X" ? "8" : "4"} fios trançados: sem elasticidade, sente cada toque e voa longe no arremesso. ${150} m, ${f1(dia)} mm, ${MULTI_LB[dia]} lb.` }));
  });
[0.2, 0.26, 0.3, 0.4].forEach((dia) => lineProduct({ sub: "multi", brand: "Correnteza", brandColor: "#0f4c81", typeName: "Multifilamento", extra: "8X", colorName: "Multicolor", line: ["#e11d48", "#2563eb", "#16a34a", "#f59e0b", "#ffffff"], plastic: "#1f2937", dia, len: 300, lb: MULTI_LB[dia],
  card: Math.floor(139 + dia * 120 + rnd() * 10) + 0.9, desc: `Multifilamento de 8 fios que muda de cor a cada 10 m: ajuda a saber a profundidade do jig e a distância do arremesso. 300 m, ${f1(dia)} mm, ${MULTI_LB[dia]} lb.` }));
[["Transparente", "clear"], ["Verde", "#5f8f3a"], ["Amarelo Fluor", "#e8f542"]].forEach(([colorName, line], k) => {
  [0.25, 0.3, 0.35, 0.4, 0.5].slice(k, k + 4).forEach((dia) => lineProduct({ sub: "mono", brand: "Mata Ciliar", brandColor: "#7c2d12", typeName: "Monofilamento", colorName, line, plastic: k === 1 ? "#1f2937" : "#f3f4f6", dia, len: 300, lb: MONO_LB[dia],
    card: Math.floor(24 + dia * 50 + rnd() * 8) + 0.9, desc: `Monofilamento macio e resistente à abrasão, com boa memória baixa. 300 m, ${f1(dia)} mm, ${MONO_LB[dia]} lb. Ótimo para pesqueiro e pesca de barranco.` }));
});
[0.26, 0.33, 0.4, 0.47, 0.52, 0.57].forEach((dia) => lineProduct({ sub: "fluoro", brand: "Piracema", brandColor: "#b91c1c", typeName: "Fluorcarbono", colorName: "Invisível", line: "fluoro", plastic: "#f3f4f6", dia, len: 50, lb: FLUO_LB[dia],
  card: Math.floor(44 + dia * 90 + rnd() * 8) + 0.9, desc: `Fluorcarbono quase invisível dentro d'água, ideal para líder. Afunda e resiste ao atrito em pedras e dentes. 50 m, ${f1(dia)} mm, ${FLUO_LB[dia]} lb.` }));

/* ---- acessórios ---- */
const acc = (sub, name, brand, img, card, desc, extra = {}) => { const id = uid(name); add(maybeNew(maybeSale({ id, name, brand, cat: "acessorios", type: sub, img: addImg(`${id}.svg`, img), card, desc, ...extra }), 0.2), 0.1); return id; };
const ids = {};
[["Chinu", "#2b2f36", false, ["1", "2", "4"], "pesca de pesqueiro, tilápia e piau"], ["Maruseigo", "#8a5a2b", false, ["8", "10", "12"], "tilápia e peixes de boca pequena"], ["Circle", "#2b2f36", true, ["2/0", "4/0", "6/0"], "pesca com isca natural, fisga no canto da boca"], ["Wide Gap", "#c62828", false, ["1/0", "2/0", "3/0"], "isca soft e pesca de traíra"], ["Offset", "#2b2f36", false, ["2/0", "4/0"], "isca soft sem enroscar"]]
  .forEach(([model, col, circle, sizes, use]) => sizes.forEach((n) => {
    const id = acc("Anzóis", `Anzol ${model} Piracema Nº ${n} – 10 un.`, "Piracema", blisterSVG({ brand: "Piracema", color: "#b91c1c", title: `Anzol ${model}`, spec: `Nº ${n} · 10 un.`, art: ART.hook(col, circle) }), price(9, 24), `Anzol ${model} de aço carbono com ponta química, muito afiado. Indicado para ${use}. Cartela com 10 unidades, Nº ${n}.`);
    if (model === "Chinu" && n === "2") ids.anzolChinu = id;
  }));
[["Snap Duplo Reforçado", "snap", "Nº 2 · 10 un.", "Snaps e girador"], ["Snap Rápido", "snap", "Nº 1 · 12 un.", "Snaps e girador"], ["Girador com Rolamento", "swivel", "Nº 4 · 6 un.", "Snaps e girador"], ["Girador Barril", "swivel", "Nº 6 · 10 un.", "Snaps e girador"], ["Argola Inox", "ring", "Nº 5 · 20 un.", "Snaps e girador"], ["Empate de Aço 30cm", "leader", "30 lb · 3 un.", "Snaps e girador"], ["Empate de Aço 20cm", "leader", "20 lb · 3 un.", "Snaps e girador"]]
  .forEach(([nm, art, spec, sub]) => { const id = acc(sub, `${nm} Remanso ${spec.replace(" · ", " – ")}`, "Remanso", blisterSVG({ brand: "Remanso", color: "#14532d", title: nm, spec, art: ART[art]() }), price(9, 22), `${nm} para trocar de isca rápido e sem torcer a linha. ${spec.replace(" · ", ", ")}.`); if (nm === "Snap Duplo Reforçado") ids.snap = id; });
[["Chumbada Oliva", false, "20 g · 5 un."], ["Chumbada Oliva", false, "40 g · 5 un."], ["Chumbada Gota", true, "15 g · 5 un."], ["Chumbada Gota", true, "30 g · 5 un."]]
  .forEach(([nm, drop, spec]) => acc("Chumbadas", `${nm} Remanso ${spec.replace(" · ", " – ")}`, "Remanso", blisterSVG({ brand: "Remanso", color: "#14532d", title: nm, spec, art: ART.sinker(drop) }), price(8, 18), `${nm} de chumbo, com acabamento liso que não machuca a linha. ${spec.replace(" · ", ", ")}.`));
[["#c62828", "Vermelho", "7 g"], ["#1f2937", "Preto", "10 g"], ["#f5d21b", "Amarelo", "14 g"]].forEach(([col, cn, g]) => acc("Anzóis", `Jig Head Remanso ${g} | ${cn} – 3 un.`, "Remanso", blisterSVG({ brand: "Remanso", color: "#14532d", title: "Jig Head", spec: `${g} · 3 un.`, art: ART.jighead(col) }), price(12, 22), `Jig head com cabeça pintada e olho 3D para montar iscas soft. ${g}, 3 unidades.`));
[["#e11d48", "Vermelho"], ["#1f2937", "Preto"], ["#0f766e", "Verde"]].forEach(([c, cn]) => acc("Ferramentas", `Alicate de Bico Longo Mata Ciliar Inox | ${cn}`, "Mata Ciliar", pliersSVG(c, false), price(49, 89), "Alicate de bico longo em aço inox para tirar anzol com segurança, cortar linha e abrir argolas."));
[["#f97316", "Laranja"], ["#1f2937", "Preto"]].forEach(([c, cn], i) => { const id = acc("Ferramentas", `Alicate de Contenção Mata Ciliar ${i ? "com Balança 20kg" : "Alumínio"} | ${cn}`, "Mata Ciliar", pliersSVG(c, true), price(i ? 129 : 59, i ? 189 : 99), `Alicate de contenção para segurar o peixe pela boca sem machucar${i ? ", com balança de até 20 kg" : ""}. Com cordão espiral.`); if (!i) ids.lipgrip = id; });
[["#1f2937", "Grande", 5, 4, "3 divisórias ajustáveis"], ["#0f766e", "Média", 4, 3, "divisórias removíveis"], ["#b91c1c", "Pequena", 3, 3, "para iscas pequenas"], ["#f97316", "Dupla Face", 6, 4, "iscas dos dois lados"], ["#2563eb", "Para Soft", 4, 2, "com tampa vedada"]]
  .forEach(([c, sz, cols, rows, extra]) => acc("Caixas", `Estojo Organizador de Iscas Remanso ${sz}`, "Remanso", boxSVG(c, cols, rows), price(29, 119), `Estojo plástico transparente para organizar iscas, ${extra}. Fecho duplo e resistente a impacto.`));
acc("Ferramentas", "Puçá Dobrável Mata Ciliar Alumínio 50cm", "Mata Ciliar", netSVG("#1f2937"), 149.9, "Puçá com aro de alumínio e rede emborrachada que não enrosca a garatéia. Cabo telescópico.");
acc("Ferramentas", "Puçá de Barco Mata Ciliar Cabo Longo 70cm", "Mata Ciliar", netSVG("#b91c1c"), 189.9, "Puçá grande para embarcar peixes pesados, com cabo longo e aro reforçado.");
[["#1e3a5f", "Azul Marinho", "#f2b46a", null], ["#d6c7a1", "Cáqui", "#3c4f1e", "#f3ecdc"], ["#1f2937", "Preto", "#f97316", "#9ca3af"], ["#3c4f1e", "Verde Musgo", "#f2e7a0", null], ["#f3f4f6", "Branco", "#0f4c81", "#cbd5e1"]]
  .forEach(([c, cn, logo, mesh]) => acc("Vestuário", `Boné Mata Ciliar ${mesh ? "Trucker" : "Aba Curva"} | ${cn}`, "Mata Ciliar", capSVG(c, mesh, logo), price(49, 79), `Boné ${mesh ? "trucker com tela respirável atrás" : "de aba curva em tecido leve"} e regulagem de tamanho. Proteção para o sol na pescaria.`));
{
  const shirts = [["#155e75", "Azul Petróleo"], ["#6b7280", "Cinza"], ["#f3f4f6", "Branca"], ["#3c4f1e", "Verde Musgo"], ["#d6c7a1", "Areia"], ["#55613a", "Camuflada", ["#3c4f1e", "#7a8450", "#2f3a1c", "#a39b6e"]]];
  shirts.forEach(([c, cn, camo]) => {
    const id = uid(`camiseta-uv-${cn}`);
    add(maybeSale({ id, name: `Camiseta UV Manga Longa Mata Ciliar | ${cn}`, brand: "Mata Ciliar", cat: "acessorios", type: "Vestuário", img: addImg(`${id}.svg`, shirtSVG(c, camo)), card: price(89, 139),
      variantLabel: "Tamanho", variants: ["P", "M", "G", "GG", "XG"].map((t) => ({ name: t, ...(rnd() < 0.15 ? { out: true } : {}) })),
      desc: "Camiseta de manga longa com proteção UV 50+, tecido leve que seca rápido. Escolha o tamanho na página." }, 0.2));
  });
}

/* ---- varas, molinetes e carretilhas: mais tamanhos dos modelos que já estão no site (mesma foto) ---- */
const R = (id, name, brand, type, img, card, extra = {}) => add(maybeSale({ id: uid(id), name, brand, cat: extra.cat || "varas", type, img, card, ...extra, cat: extra.cat || "varas" }, 0.2));
const IMG = { blast: "2025/10/produto/19232/6-0-20.jpg", stpM: "2026/09/produto/25923/6-3-20lbs.jpg", stpC: "2026/09/produto/25913/6-3-12lbs.jpg", hammer: "2025/10/produto/19747/m-cabo-inteiro-30lbs-7-0.jpg", nemesis: "2025/06/produto/16833/1.jpg", helios: "2025/10/produto/19347/6-7-8-1.jpg", tuti: "2025/10/produto/19239/7-0-14-2.jpg", lottus: "2024/04/produto/10741/1.jpg", snookLife: "2026/03/produto/21959/6-3-12lb-m.jpg", widow: "2023/06/produto/8238/1.jpg", okinawa: "2025/10/produto/19463/1.jpg" };
const vara = (key, brand, model, ft, m, lb, type, parts, card) => R(`vara-${model}-${ft}-${lb}`, `Vara ${brand} ${model} ${ft}" (${f1(m.toFixed(2))}m) ${lb}lb – ${type} (${parts} ${parts > 1 ? "partes" : "parte"})`, brand, type, IMG[key], card, { len: m, parts, desc: `Vara ${model} para ${type.toLowerCase()}, ${ft}" (${f1(m.toFixed(2))} m), linha de ${lb} lb, ${parts} ${parts > 1 ? "partes" : "parte"}. Mesma linha de outras medidas do site.` });
vara("blast", "Pioneer", "Blast", "5'8", 1.73, "10-17", "Carretilha", 1, 109.9);
vara("blast", "Pioneer", "Blast", "6'3", 1.9, "12-25", "Carretilha", 1, 119.9);
vara("stpM", "Saint", "STP", "5'6", 1.68, "6-10", "Molinete", 1, 369.9);
vara("stpM", "Saint", "STP", "6'0", 1.83, "8-14", "Molinete", 1, 384.9);
vara("stpM", "Saint", "STP", "6'6", 1.98, "10-17", "Molinete", 1, 419.9);
vara("stpC", "Saint", "STP", "6'0", 1.83, "8-17", "Carretilha", 1, 379.9);
vara("stpC", "Saint", "STP", "6'6", 1.98, "10-20", "Carretilha", 1, 409.9);
vara("hammer", "Saint", "Hammer", "6'0", 1.83, "25", "Molinete", 1, 439.9);
vara("hammer", "Saint", "Hammer", "6'6", 1.98, "30", "Molinete", 1, 459.9);
vara("hammer", "Saint", "Hammer", "7'6", 2.29, "40", "Molinete", 2, 519.9);
vara("nemesis", "Okuma", "Nemesis", "5'6", 1.68, "8-14", "Carretilha", 1, 179.9);
vara("nemesis", "Okuma", "Nemesis", "6'0", 1.83, "10-17", "Carretilha", 1, 189.9);
vara("helios", "Okuma", "Helios SX", "6'0", 1.83, "6-12", "Carretilha", 1, 289.9);
vara("tuti", "Artemis", "Tuti Especial II", "6'0", 1.83, "10", "Molinete", 2, 349.9);
vara("tuti", "Artemis", "Tuti Especial II", "6'6", 1.98, "17", "Molinete", 2, 359.9);
vara("lottus", "Rapala", "Lottus", "5'6", 1.68, "8", "Molinete", 1, 229.9);
vara("lottus", "Rapala", "Lottus", "6'6", 1.98, "12", "Molinete", 2, 249.9);
vara("snookLife", "Albatroz", "Snook Life", "6'6", 1.98, "10-17", "Molinete", 1, 329.9);
vara("widow", "Pioneer", "Black Widow", "5'8", 1.73, "4-10", "Molinete", 1, 409.9);
vara("okinawa", "Rapala", "Okinawa", "7'0", 2.13, "10-20", "Molinete", 2, 339.9);
const molinete = (img, model, spec, type, card) => R(`molinete-${model}`, `Molinete Okuma ${model} | ${spec}`, "Okuma", type, img, card, { cat: "molinetes", desc: `Molinete Okuma ${model}: ${spec}. Mesma linha de outros tamanhos do site.` });
molinete("2026/03/produto/22093/5.jpg", "Revenger RV-1000A", "1 rol. 5.0:1 drag 3kg", "Ultra light", 124.9);
molinete("2026/03/produto/22097/4.jpg", "Revenger RV-4000A", "1 rol. 5.0:1 drag 6kg", "Água doce", 149.9);
molinete("2026/03/produto/22099/01.jpg", "Revenger RV-5000A", "1 rol. 4.5:1 drag 8kg", "Água salgada", 164.9);
molinete("2026/06/produto/24939/avenger-2500b-1.jpg", "Avenger AV-2000B", "5 rol. 5.2:1 drag 5kg", "Ultra light", 419.9);
molinete("2026/06/produto/24939/avenger-2500b-1.jpg", "Avenger AV-2500B", "5 rol. 5.2:1 drag 6kg", "Água doce", 429.9);
molinete("2026/06/produto/24937/molinete-aveger-av-3000b-1.jpg", "Avenger AV-3000B", "5 rol. 5.2:1 drag 7kg", "Água doce", 439.9);
molinete("2026/06/produto/24937/molinete-aveger-av-3000b-1.jpg", "Avenger AV-4000B", "5 rol. 5.2:1 drag 8kg", "Água salgada", 459.9);
molinete("2026/06/produto/24935/5.jpg", "Safyre SF-2000HA", "8 rol. 6.0:1 drag 6kg", "Água doce", 649.9);
molinete("2026/06/produto/24935/5.jpg", "Safyre SF-3000HA", "8 rol. 6.0:1 drag 7kg", "Água doce", 669.9);
molinete("2025/10/produto/19355/c5000xa.jpg", "Safyre SF-4000HA", "8 rol. 6.2:1 drag 8kg", "Água salgada", 699.9);
molinete("2026/04/produto/22409/1.jpg", "Salina SA-6000A", "5.4:1 drag 15kg, 7 rolamentos", "Água salgada", 1649.9);
molinete("2026/04/produto/22409/1.jpg", "Salina SA-10000A", "4.9:1 drag 25kg, 7 rolamentos", "Água salgada", 1999.9);
const carretilha = (img, name, type, card) => R(`carretilha-${name}`, `Carretilha ${name}`, name.split(" ")[0], type, img, card, { cat: "carretilhas", desc: `Carretilha ${name}. Mesmo modelo de outra versão do site, com manivela do outro lado.` });
carretilha("2026/09/produto/25744/1.jpg", "Saint First OC LH | 7 rol. 8.1:1 drag 7kg – Manivela esquerda", "Alta velocidade", 729.9);
carretilha("2025/10/produto/19582/1.jpg", "Saint 25 Anos LH | 8.1:1 6+1 rol. drag 5,5kg – Manivela esquerda", "Alta velocidade", 909.9);
carretilha("2025/11/produto/20019/1.jpg", "Saint Snook Pro LH | 7.6:1 6+1 rol. drag 4kg – Manivela esquerda", "Perfil baixo", 729.9);

/* ---- promoções com limite, esgotados e kits ---- */
const sale = products.filter((p) => p.list);
sale.slice(0, 4).forEach((p) => { p.promoEnd = "2027-01-31T23:59:00-03:00"; });
sale.slice(4, 7).forEach((p, i) => { p.promoQty = [3, 5, 8][i]; });
const outPool = products.filter((p) => !p.list && !p.variants && !p.cat.match(/varas|molinetes|carretilhas/));
shuffle(outPool).slice(0, 8).forEach((p) => { p.out = true; });

const byName = (re) => (products.find((p) => re.test(p.name) && !p.out && !p.variants) || {}).id;
const kit = (name, cat, type, itemIds, card, desc) => {
  const items = itemIds.filter(Boolean);
  const id = uid(name);
  add({ id, name, brand: "Vitrine Rassi", cat, type, img: null, _items: items, card, desc });
};
kit("Kit Traíra | Popper + Stick + Alicate de contenção", "iscas", "Superfície", [byName(/^Isca Popper/), byName(/^Isca Stick/), ids.lipgrip], 0, "Kit pronto para traíra: popper e stick para a superfície e alicate de contenção para segurar o peixe com segurança.");
kit("Kit Pesqueiro | Vara + Molinete + Linha + Anzóis", "molinetes", "Água doce", ["v-lottus", "m-revenger-2000", byName(/^Linha Monofilamento .*Transparente/), ids.anzolChinu], 0, "Tudo para começar no pesqueiro: vara leve, molinete, linha monofilamento e anzóis para tilápia.");
kit("Kit Jig Embarcado | 4 jumping jigs", "jigs", "Jumping jigs", products.filter((p) => /^Jumping Jig Mar Aberto/.test(p.name) && !p.out && !p.variants).slice(0, 4).map((p) => p.id), 0, "Quatro jumping jigs de cores diferentes para testar na pesca embarcada.");
kit("Kit Tucunaré Superfície | Vara + Linha + 2 iscas + Snap", "iscas", "Superfície", ["v-blast-17", byName(/^Linha Multifilamento Correnteza 8X Verde/), byName(/^Isca Hélice/), byName(/^Isca Stick .*Fire Tiger|^Isca Stick/), ids.snap], 0, "Vara de carretilha, multifilamento e iscas de superfície para tucunaré, com snap reforçado.");

/* preço e foto dos kits: soma dos itens com desconto (itens do site + gerados) */
const fs0 = fs.readFileSync(path.join(ROOT, "assets", "js", "data.js"), "utf8");
const baseList = []; { const ctx = {}; ctx.window = ctx; const vm = await import("node:vm"); vm.runInNewContext(fs0.replace(/\/\* DEMO:INICIO \*\/[\s\S]*?\/\* DEMO:FIM \*\//, "").replace(/\/\* DEMO-COLECOES:INICIO \*\/[\s\S]*?\/\* DEMO-COLECOES:FIM \*\//, ""), ctx); baseList.push(...ctx.window.UF.products); }
const findAny = (id) => products.find((p) => p.id === id) || baseList.find((p) => p.id === id);
products.filter((p) => p._items).forEach((k) => {
  const items = k._items.map(findAny).filter(Boolean);
  k.kitItems = items.map((x) => x.id);
  const sum = items.reduce((s, x) => s + x.card, 0);
  k.card = Math.floor(sum * 0.88) + 0.9;
  k.img = items[0].img; k.imgs = items.map((x) => x.img);
  k.tag = "Oferta";
  delete k._items;
});

/* =====================================================================
   SAÍDAS
   ===================================================================== */
// 1) fotos
fs.rmSync(IMG_DIR, { recursive: true, force: true });
fs.mkdirSync(IMG_DIR, { recursive: true });
for (const [file, svg] of images) fs.writeFileSync(path.join(IMG_DIR, file), svg.replace(/\n\s*/g, ""));

// 2) data.js
const KEYS = ["id", "name", "brand", "cat", "type", "parts", "len", "img", "imgs", "list", "card", "tag", "out", "promoEnd", "promoQty", "variantLabel", "variants", "kitItems", "desc"];
const lit = (p) => "  { " + KEYS.filter((k) => p[k] !== undefined && p[k] !== null).map((k) => `${k}: ${JSON.stringify(p[k])}`).join(", ") + " }";
const block = `/* DEMO:INICIO */\n  /* Catálogo de demonstração gerado por .claude/gen-demo.mjs (${products.length} produtos). Marcas das ilustrações\n     (Correnteza, Piracema, Remanso, Mata Ciliar, Mar Aberto) são fictícias; preços ilustrativos. */\n${products.map(lit).join(",\n")}\n  /* DEMO:FIM */`;
const pick4 = (f, n) => products.filter(f).slice(0, n).map((p) => p.id);
const colBlock = `/* DEMO-COLECOES:INICIO */
UF.collections.ofertas.push(...${JSON.stringify(pick4((p) => p.list && !p.out && !p.kitItems, 8))});
UF.collections.maisVendidos.push(...${JSON.stringify(shuffle(products.filter((p) => !p.out && !p.list && /iscas|linhas|acessorios/.test(p.cat))).slice(0, 6).map((p) => p.id))});
UF.collections.lancamentos.push(...${JSON.stringify(pick4((p) => p.tag === "Novidade", 8))});
UF.collections.jigs.push(...${JSON.stringify(pick4((p) => p.cat === "jigs" && !p.out, 8))});
/* DEMO-COLECOES:FIM */`;
let data = fs0;
if (!data.includes("/* DEMO:INICIO */")) data = data.replace(/(\n  \{ id: "o-snap"[^\n]*\})\n\];/, `$1,\n  ${block}\n];`);
else data = data.replace(/\/\* DEMO:INICIO \*\/[\s\S]*?\/\* DEMO:FIM \*\//, block);
if (!data.includes("/* DEMO-COLECOES:INICIO */")) data = data.replace(/(\nUF\.brands = )/, `\n${colBlock}\n$1`);
else data = data.replace(/\/\* DEMO-COLECOES:INICIO \*\/[\s\S]*?\/\* DEMO-COLECOES:FIM \*\//, colBlock);
fs.writeFileSync(path.join(ROOT, "assets", "js", "data.js"), data);

// 3) SQL para o banco
const q = (v) => (v === null || v === undefined ? "null" : typeof v === "number" ? String(v) : typeof v === "boolean" ? String(v) : `'${String(v).replace(/'/g, "''")}'`);
const MAPPED = ["id", "name", "brand", "cat", "type", "img", "imgs", "card", "list", "tag", "featured", "out", "desc", "len", "parts"];
const t0 = Date.parse("2025-12-01T12:00:00Z");
const rows = products.map((p, i) => {
  const extra = {}; Object.keys(p).forEach((k) => { if (!MAPPED.includes(k)) extra[k] = p[k]; });
  const ts = new Date(t0 - i * 1000).toISOString();
  return `  (${[p.id, p.name, p.brand, p.cat, p.type, p.img].map(q).join(", ")}, ${p.imgs && p.imgs.length > 1 ? `array[${p.imgs.map(q).join(",")}]` : "null"}, ${q(p.card)}, ${q(p.list > p.card ? p.list : null)}, ${q(p.tag || null)}, false, ${q(!!p.out)}, ${q(p.desc || null)}, ${q(p.len ?? null)}, ${q(p.parts ?? null)}, ${q(JSON.stringify(extra))}::jsonb, '${ts}', '${ts}')`;
});
const allIds = [...baseList.map((p) => p.id), ...products.map((p) => p.id)];
const weighted = (list, maxW) => list.flatMap((id) => Array(1 + Math.floor(Math.pow(rnd(), 3) * maxW)).fill(id));
const viewIds = weighted(allIds, 14), cartIds = weighted(shuffle(allIds).slice(0, 140), 10), orderIds = weighted(shuffle(cartIds.filter((v, i, a) => a.indexOf(v) === i)).slice(0, 80), 8);
const arr = (a) => `array[${a.map(q).join(",")}]`;
const NOMES = ["Carlos Mendes", "Fernanda Lima", "Rafael Souza", "Marcos Oliveira", "Juliana Rocha", "Paulo Henrique", "Bruno Carvalho", "Ana Paula", "Diego Martins", "Tiago Ferreira", "Luciana Alves", "Rodrigo Pires"];
const alerts = products.filter((p) => p.out || (p.variants || []).some((v) => v.out)).flatMap((p) => {
  const n = 1 + Math.floor(rnd() * 3);
  const vOut = (p.variants || []).find((v) => v.out);
  return Array.from({ length: n }, () => `  (${q(p.id)}, ${q(p.out ? null : vOut.name)}, ${q(pick(NOMES))}, '1690000${String(Math.floor(rnd() * 10000)).padStart(4, "0")}', now() - interval '${Math.floor(rnd() * 20 * 24 * 60)} minutes')`);
});
const banner = { active: true, kicker: "Só nesta semana", title: "Semana do Tucunaré: iscas de superfície em oferta", text: "Stick, popper e hélice com preço especial e desconto no PIX.", button: "Ver ofertas", link: "categoria.html?ofertas=1", img: "assets/img/rassi/fachada.jpg" };
const sql = `-- Catálogo de DEMONSTRAÇÃO (gerado por .claude/gen-demo.mjs). Rode depois do schema.sql e do seed.sql.
-- Produtos fictícios para encher o site + visitas, pedidos e avisos de exemplo para o relatório e o banner.
-- Pode rodar de novo: produtos são atualizados; visitas e avisos de demonstração são refeitos.
begin;
insert into public.products (id, name, brand, category, type, image, images, price, list_price, tag, featured, sold_out, description, length_m, parts, extra, created_at, updated_at) values
${rows.join(",\n")}
on conflict (id) do update set name = excluded.name, brand = excluded.brand, category = excluded.category, type = excluded.type, image = excluded.image, images = excluded.images,
  price = excluded.price, list_price = excluded.list_price, tag = excluded.tag, sold_out = excluded.sold_out, description = excluded.description,
  length_m = excluded.length_m, parts = excluded.parts, extra = excluded.extra, created_at = excluded.created_at, updated_at = excluded.updated_at;

-- Visitas, carrinhos e pedidos de exemplo dos últimos 90 dias (relatório da Área da loja).
-- Entram uma vez só (marcador demo_events em site_settings); visitas reais continuam lá.
do $demo$ begin
if not exists (select 1 from public.site_settings where key = 'demo_events') then
insert into public.product_events (product_id, kind, qty, created_at)
  select v[1 + floor(random() * array_length(v, 1))::int], 'view', 1, now() - random() * interval '90 days'
  from (select ${arr(viewIds)} v) s, generate_series(1, 4200);
insert into public.product_events (product_id, kind, qty, created_at)
  select v[1 + floor(random() * array_length(v, 1))::int], 'cart', 1 + (random() < 0.25)::int, now() - random() * interval '90 days'
  from (select ${arr(cartIds)} v) s, generate_series(1, 900);
insert into public.product_events (product_id, kind, qty, created_at)
  select v[1 + floor(random() * array_length(v, 1))::int], 'order', 1 + (random() < 0.2)::int, now() - random() * interval '90 days'
  from (select ${arr(orderIds)} v) s, generate_series(1, 340);
insert into public.site_settings (key, value) values ('demo_events', 'true'::jsonb);
end if;
end $demo$;

-- Avisos de chegada de exemplo (telefones fictícios 16 90000-xxxx)
delete from public.stock_alerts where phone like '1690000%';
insert into public.stock_alerts (product_id, variant, name, phone, created_at) values
${alerts.join(",\n")};

-- Banner da página inicial
insert into public.site_settings (key, value) values ('banner', ${q(JSON.stringify(banner))}::jsonb)
on conflict (key) do update set value = excluded.value, updated_at = now();
commit;
`;
fs.writeFileSync(path.join(ROOT, "supabase", "demo.sql"), sql);

const byCat = products.reduce((m, p) => ((m[p.cat] = (m[p.cat] || 0) + 1), m), {});
console.log(`ok  ${products.length} produtos novos, ${images.size} fotos, ${alerts.length} avisos`);
console.log(byCat);
