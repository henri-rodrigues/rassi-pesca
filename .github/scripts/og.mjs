// Gera, na publicação, uma página leve por produto (p/<id>.html) com as etiquetas Open Graph
// que o WhatsApp, o Facebook e o Instagram leem para mostrar foto, nome e preço quando alguém
// compartilha o link. Quem abre a página é levado na hora para produto.html?id=<id>.
// Também coloca as etiquetas nas páginas principais (início, catálogo, monte seu kit).
// Uso: node .github/scripts/og.mjs <pasta do site>   (variáveis: SITE_URL, DEMO)
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const dir = process.argv[2] || "_site";
const base = (process.env.SITE_URL || "").replace(/\/?$/, "/");
const demo = process.env.DEMO !== "false";
if (!/^https?:\/\//.test(base)) { console.log("og: SITE_URL ausente, nada a fazer"); process.exit(0); }

// Lê data.js e config.js do jeito que o navegador leria
const ctx = { window: {}, console };
ctx.window.UF = {}; ctx.UF = ctx.window.UF;
vm.createContext(ctx);
for (const f of ["assets/js/data.js", "assets/js/config.js"]) vm.runInContext(fs.readFileSync(path.join(dir, f), "utf8"), ctx);
const UF = ctx.UF;
const S = UF.STORE;

async function loadProducts() {
  const sb = UF.SUPABASE || {};
  if (!sb.url || !sb.anonKey) return UF.products;
  const r = await fetch(`${sb.url.replace(/\/+$/, "")}/rest/v1/products?select=*`, { headers: { apikey: sb.anonKey } });
  if (!r.ok) throw new Error(`Supabase respondeu ${r.status}`);
  return (await r.json()).map((x) => ({ ...(x.extra || {}), id: x.id, name: x.name, brand: x.brand, cat: x.category, img: x.image, card: +x.price, list: x.list_price ? +x.list_price : null, out: x.sold_out, desc: x.description }));
}

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const brl = (v) => "R$ " + v.toFixed(2).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const rate = (p) => (p.pix === undefined || p.pix === null || p.pix === "" || isNaN(p.pix) ? S.pixDiscount : Math.min(90, Math.max(0, +p.pix)) / 100);
const pix = (p) => Math.round(p.card * (1 - rate(p)) * 100 + 1e-6) / 100;
const absImg = (src) => {
  if (!src) return base + S.logo;
  if (/^https?:/i.test(src)) return src;
  if (/^assets\//.test(src)) return base + src;
  if (/^data:/.test(src)) return base + S.logo;
  return `${UF.CDN}${src}?ims=fit-in/800x800/filters:fill(fff):format(jpeg)`; // foto do CDN do fabricante, em JPEG
};
const robots = demo ? `\n  <meta name="robots" content="noindex, nofollow">` : "";
const tags = ({ title, desc, image, url, type = "website" }) => `
  <meta property="og:type" content="${type}">
  <meta property="og:site_name" content="${esc(S.name)}">
  <meta property="og:locale" content="pt_BR">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:image" content="${esc(image)}">
  <meta property="og:url" content="${esc(url)}">
  <meta name="twitter:card" content="summary_large_image">`;

const products = await loadProducts();
fs.mkdirSync(path.join(dir, "p"), { recursive: true });
let n = 0;
for (const p of products) {
  if (!/^[\w-]+$/.test(p.id)) continue;
  // Promoção que já acabou (por data ou quantidade) volta ao preço normal, como no site
  if (p.list > p.card && ((p.promoEnd && Date.parse(p.promoEnd) <= Date.now()) || p.promoQty === 0)) { p.card = p.list; p.list = null; }
  const target = `../produto.html?id=${encodeURIComponent(p.id)}`;
  const price = p.out ? "Esgotado no momento: peça para avisar quando chegar" : `${brl(pix(p))} no PIX${p.list > p.card ? ` (de ${brl(p.list)})` : ""} ou ${brl(p.card)} no cartão`;
  const html = `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(p.name)} · ${esc(S.name)}</title>
  <meta name="description" content="${esc(price)}. Peça pelo WhatsApp da ${esc(S.name)}.">${robots}${tags({ title: p.name, desc: `${price} · Peça pelo WhatsApp da ${S.name}, ${S.city}.`, image: absImg(p.img), url: `${base}p/${p.id}.html`, type: "product" })}
  <link rel="canonical" href="${esc(base)}produto.html?id=${encodeURIComponent(p.id)}">
  <meta http-equiv="refresh" content="0; url=${esc(target)}">
  <script>location.replace(${JSON.stringify(target)} + location.hash);</script>
</head>
<body><p><a href="${esc(target)}">Ver ${esc(p.name)}</a></p></body>
</html>
`;
  fs.writeFileSync(path.join(dir, "p", `${p.id}.html`), html);
  n += 1;
}

// Páginas principais
const pages = {
  "index.html": { title: `${S.name} · ${S.tagline}`, desc: `Varas, molinetes, carretilhas, iscas e acessórios em ${S.city}. Monte o carrinho e finalize pelo WhatsApp.`, image: base + "assets/img/rassi/fachada.jpg" },
  "categoria.html": { title: `Catálogo · ${S.name}`, desc: "Varas, molinetes, carretilhas, iscas, jigs, linhas e acessórios. Peça pelo WhatsApp.", image: base + "assets/img/rassi/fachada.jpg" },
  "pesca.html": { title: `Monte seu kit por espécie · ${S.name}`, desc: "Tucunaré, traíra, tilápia, dourado, robalo e pesca embarcada: veja o equipamento indicado para cada pescaria.", image: base + "assets/img/rassi/isca-stick-verde-rosa.jpg" }
};
for (const [file, info] of Object.entries(pages)) {
  const f = path.join(dir, file);
  if (!fs.existsSync(f)) continue;
  const html = fs.readFileSync(f, "utf8");
  if (html.includes('property="og:title"')) continue;
  fs.writeFileSync(f, html.replace("</head>", `${tags({ ...info, url: base + (file === "index.html" ? "" : file) })}\n</head>`));
}
console.log(`og: ${n} páginas de produto em ${base}p/`);
