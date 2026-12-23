/* Rassi Pesca: catálogo com carrinho e pedido pelo WhatsApp
   Monta header, rodapé, cards, carrinho, cadastro do cliente e a finalização no WhatsApp
   (body[data-page] = home | category | product).
   Sem servidor: carrinho, cadastro e pedidos ficam no navegador do cliente (localStorage). */
(() => {
  "use strict";
  const UF = window.UF;
  const S = UF.STORE;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Utilidades ---------- */
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const brl = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  // Desconto no PIX: cada produto pode ter o seu (campo "pix", em %, definido no painel);
  // sem ele vale o padrão da loja (S.pixDiscount).
  const pixRate = (p) => {
    const v = p && p.pix;
    return v === undefined || v === null || v === "" || isNaN(v) ? S.pixDiscount : Math.min(90, Math.max(0, Number(v))) / 100;
  };
  const pixPct = (p) => Math.round(pixRate(p) * 1000) / 10;
  const pix = (card, p) => Math.round(card * (1 - pixRate(p)) * 100 + 1e-6) / 100;
  const pctLabel = (n) => String(n).replace(".", ",");
  const installments = (card) => { const n = Math.max(1, Math.min(S.maxInstallments, Math.floor(card / S.minInstallment))); return { n, v: card / n }; };
  const discount = (p) => (p.list ? Math.round((1 - p.card / p.list) * 100) : 0);
  // Fotos da loja: arquivos locais (assets/), enviadas pelo painel (data:) ou links completos.
  const isOwn = (path) => /^(assets\/|data:|https?:|blob:)/.test(path || "");
  const img = (path, size = 400) => isOwn(path) ? path : `${UF.CDN}${path}?ims=fit-in/${size}x${size}/filters:fill(fff)`;
  // "Foto de ambiente" (preenche o quadro, pode cortar as bordas): só as fotos que vêm junto com o site
  // (assets/). Fotos enviadas pelo painel ou por link aparecem inteiras, ajustadas ao card.
  const isPhoto = (p) => /^assets\//.test(p.img || "");
  const byId = (id) => UF.products.find((p) => p.id === id);
  const catBySlug = (slug) => UF.categories.find((c) => c.slug === slug);
  const productUrl = (id) => `produto.html?id=${encodeURIComponent(id)}`;
  const catUrl = (slug, extra = "") => `categoria.html?cat=${encodeURIComponent(slug)}${extra}`;
  const digits = (s) => String(s || "").replace(/\D/g, "");
  const firstName = (n) => String(n || "").trim().split(/\s+/)[0] || "";
  const store = {
    get(k, d) { try { const v = localStorage.getItem("rassi-" + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem("rassi-" + k, JSON.stringify(v)); } catch { /* sem storage: segue sem persistir */ } }
  };
  UF.categories.forEach((c) => (c.count = UF.products.filter((p) => p.cat === c.slug).length));
  UF.fmt = { brl, pix, pixRate, pixPct, pctLabel, installments, discount, img, esc, productUrl, catUrl, isPhoto, isOwn };

  /* ---------- Ícones (sprite inline) ---------- */
  const ICONS = {
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
    heart: '<path d="M12 20.5s-7.5-4.4-9.3-9.3C1.4 7.6 3.8 4.5 7.2 4.5c2 0 3.6 1 4.8 2.7 1.2-1.7 2.8-2.7 4.8-2.7 3.4 0 5.8 3.1 4.5 6.7-1.8 4.9-9.3 9.3-9.3 9.3z"/>',
    bag: '<path d="M5 8h14l-1.2 12.1a1 1 0 0 1-1 .9H7.2a1 1 0 0 1-1-.9z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    "chev-right": '<path d="m9 6 6 6-6 6"/>',
    "chev-left": '<path d="m15 6-6 6 6 6"/>',
    "chev-down": '<path d="m6 9 6 6 6-6"/>',
    "arrow-right": '<path d="M5 12h14M13 6l6 6-6 6"/>',
    "arrow-down": '<path d="M12 4v14M6 12l6 6 6-6"/>',
    truck: '<path d="M3 6h11v10H3zM14 9h4l3 3.5V16h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
    card: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19M6 15h4"/>',
    support: '<path d="M4 13v-1a8 8 0 0 1 16 0v1"/><rect x="3" y="13" width="4" height="6" rx="1.5"/><rect x="17" y="13" width="4" height="6" rx="1.5"/><path d="M19 19c0 1.5-2 2.5-5 2.5"/>',
    store: '<path d="M4 9.5 5.5 4h13L20 9.5"/><path d="M4 9.5a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0"/><path d="M5 12v8h14v-8M10 20v-5h4v5"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    chart: '<path d="M4 20V4M4 20h16"/><path d="M8 16v-5M12 16V8M16 16v-3"/>',
    upload: '<path d="M12 15V4M7.5 8.5 12 4l4.5 4.5"/><path d="M5 15v4h14v-4"/>',
    image: '<rect x="3.5" y="5" width="17" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="m20.5 16-5-5L6 19"/>',
    award: '<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 7 5-2.5 5 2.5-1.5-7"/>',
    star: '<path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z"/>',
    pix: '<path d="M12 2.5 21.5 12 12 21.5 2.5 12z"/>',
    bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
    phone: '<path d="M5 3.5h3.5l1.7 4.3-2.2 1.4a11 11 0 0 0 6.8 6.8l1.4-2.2 4.3 1.7V19a1.5 1.5 0 0 1-1.6 1.5C10.6 20 4 13.4 3.5 5.1A1.5 1.5 0 0 1 5 3.5z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6.5 8.5 6 8.5-6"/>',
    share: '<circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="m8.2 10.8 7.6-4M8.2 13.2l7.6 4"/>',
    filter: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    trash: '<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/>',
    logout: '<path d="M14 4h4.5a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H14"/><path d="M10 16.5 5.5 12 10 7.5M5.5 12H15"/>',
    zoom: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M11 8v6M8 11h6"/>',
    grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',
    fish: '<path d="M2.5 12c2.3-3.7 5.8-5.5 9.5-5.5 3.2 0 6 1.6 7.5 3.3L22 7.5v9l-2.5-2.3c-1.5 1.7-4.3 3.3-7.5 3.3-3.7 0-7.2-1.8-9.5-5.5z"/><circle cx="7.5" cy="11" r=".9"/>',
    receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
    // Símbolo do WhatsApp (Simple Icons, licença CC0)
    whatsapp: '<path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>',
    instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6"/>'
  };
  const FILLED = new Set(["star", "pix", "whatsapp"]);
  const icon = (name, cls = "") => `<svg class="icon${FILLED.has(name) ? " icon--fill" : ""}${cls ? " " + cls : ""}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  UF.icon = icon;
  function injectSprite() {
    const symbols = Object.entries(ICONS).map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 24 24">${v}</symbol>`).join("");
    document.body.insertAdjacentHTML("afterbegin", `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${symbols}</svg>`);
  }
  function hydrateIcons(root = document) {
    $$("[data-icon]", root).forEach((el) => {
      el.insertAdjacentHTML(el.dataset.iconPos === "end" ? "beforeend" : "afterbegin", icon(el.dataset.icon, el.dataset.iconClass || ""));
      el.removeAttribute("data-icon");
    });
  }
  UF.hydrateIcons = hydrateIcons;

  const waLink = (text = "") => `https://wa.me/${S.whatsapp}${text ? "?text=" + encodeURIComponent(text) : ""}`;
  UF.waLink = waLink;
  const logoHTML = (cls = "") => `<span class="brandmark ${cls}"><img src="${S.logo}" alt="${esc(S.fullName)}" width="150" height="150"></span>`;

  /* ---------- Preço ---------- */
  function priceBlock(p) {
    const i = installments(p.card);
    const pct = pixPct(p);
    return `<div class="price-pix-row"><span class="price-pix">${brl(pix(p.card, p))}</span>${pct > 0 ? `<span class="pix-chip">${icon("pix")} no PIX</span>` : ""}</div>
      <span class="price-inst">ou ${i.n}x de ${brl(i.v)} sem juros</span>`;
  }
  UF.priceBlock = priceBlock;

  /* ---------- Header ---------- */
  function brandsOf(slug) { return [...new Set(UF.products.filter((p) => p.cat === slug).map((p) => p.brand))].sort(); }

  function megaHTML(cat) {
    const feature = cat.feature && byId(cat.feature);
    const brands = brandsOf(cat.slug);
    return `<div class="mega"><div class="container mega-inner">
      <div class="mega-col">
        <p class="mega-title">${esc(cat.name)}</p>
        <ul>${cat.subs.map((s) => `<li><a href="${catUrl(cat.slug, "&tipo=" + encodeURIComponent(s))}">${esc(cat.subLabel ? cat.subLabel + s.toLowerCase() : s)}</a></li>`).join("")}
          <li><a href="${catUrl(cat.slug)}"><strong>Ver tudo em ${esc(cat.name)} (${cat.count})</strong></a></li></ul>
      </div>
      <div class="mega-col">
        ${brands.length > 1 ? `<p class="mega-title">Marcas</p><ul class="mega-brands">${brands.map((b) => `<li><a href="${catUrl(cat.slug, "&marca=" + encodeURIComponent(b))}">${esc(b)}</a></li>`).join("")}</ul>` : ""}
      </div>
      ${feature ? `<a class="mega-feature${isPhoto(feature) ? " is-photo" : ""}" href="${productUrl(feature.id)}">
        <img src="${img(feature.img, 300)}" alt="" loading="lazy">
        <div><span class="pcard-brand">Destaque · ${esc(feature.brand)}</span><h4>${esc(feature.name)}</h4>${priceBlock(feature)}</div>
      </a>` : "<div></div>"}
    </div></div>`;
  }

  function allCatsMega() {
    return `<div class="mega"><div class="container" style="padding-block:28px 32px">
      <p class="mega-title">Todas as categorias</p>
      <ul class="mega-allcats">
        ${UF.categories.map((c) => `<li class="mega-col"><a href="${catUrl(c.slug)}">${esc(c.name)} <small>${c.count}</small></a></li>`).join("")}
      </ul></div></div>`;
  }

  function headerHTML() {
    return `
    <div class="topbar"><div class="container"><ul>
      <li>${icon("whatsapp")}<span>Pedido direto pelo <strong>WhatsApp</strong></span></li>
      <li>${icon("pix")}<span><strong>${Math.round(S.pixDiscount * 100)}% OFF</strong> no PIX</span></li>
      <li>${icon("card")}<span>Até <strong>${S.maxInstallments}x sem juros</strong></span></li>
      <li>${icon("store")}<span>Retire na loja em <strong>Ribeirão Preto</strong></span></li>
    </ul></div></div>
    <header class="site-header" id="top">
      <div class="header-bar"><div class="container header-main">
        <button class="icon-btn menu-toggle" type="button" aria-label="Abrir menu" aria-controls="menu-drawer" aria-expanded="false" data-open-drawer="menu-drawer">${icon("menu")}</button>
        <a class="logo" href="index.html" aria-label="${esc(S.name)}: página inicial">${logoHTML()}</a>
        <form class="search" role="search" action="categoria.html">
          <label class="sr-only" for="q">Buscar produtos</label>
          <input id="q" name="q" type="search" placeholder="Busque por vara, molinete, isca, marca…" autocomplete="off">
          <button type="submit" aria-label="Buscar">${icon("search")}</button>
        </form>
        <nav class="header-actions" aria-label="Conta e carrinho">
          <button class="hact" type="button" data-account>${icon("user")}<span class="hact-label" data-account-label></span></button>
          <button class="hact" type="button" data-cart-open aria-label="Abrir carrinho">${icon("bag")}<span class="cart-count" data-cart-count>0</span><span class="hact-label">Carrinho<strong data-cart-label>0 itens</strong></span></button>
        </nav>
      </div></div>
      <nav class="catnav" aria-label="Categorias">
        <div class="container"><ul class="catnav-list">
          <li class="catnav-item"><a class="catnav-link catnav-link--all" href="categoria.html">${icon("grid")} Todas as categorias</a>${allCatsMega()}</li>
          <li class="catnav-item"><a class="catnav-link catnav-link--deal" href="categoria.html?ofertas=1">${icon("bolt")} Ofertas</a></li>
          <li class="catnav-item"><a class="catnav-link catnav-link--kit" href="pesca.html">${icon("fish")} Monte seu kit</a></li>
          ${UF.categories.map((c) => `<li class="catnav-item"><a class="catnav-link" href="${catUrl(c.slug)}">${esc(c.name)} ${icon("chev-down")}</a>${megaHTML(c)}</li>`).join("")}
        </ul></div>
      </nav>
    </header>
    <div class="drawer" id="menu-drawer" aria-hidden="true">
      <div class="drawer-panel" role="dialog" aria-modal="true" aria-label="Menu">
        <div class="drawer-head"><h2>Menu</h2><button class="icon-btn" type="button" aria-label="Fechar menu" data-close-drawer>${icon("x")}</button></div>
        <div class="drawer-account" data-drawer-account></div>
        <div class="drawer-body">
          <a class="drawer-cat drawer-cat--deal" href="categoria.html?ofertas=1"><span>${icon("bolt")} Ofertas</span>${icon("chev-right")}</a>
          <a class="drawer-cat" href="pesca.html"><span>${icon("fish")} Monte seu kit por espécie</span>${icon("chev-right")}</a>
          ${UF.categories.map((c) => `<a class="drawer-cat" href="${catUrl(c.slug)}"><span>${esc(c.name)} <small>${c.count}</small></span>${icon("chev-right")}</a>`).join("")}
        </div>
        <div class="drawer-foot"><a class="btn btn--ghost btn--block btn--sm" href="${waLink()}" target="_blank" rel="noopener">${icon("whatsapp")} ${S.whatsappLabel}</a></div>
      </div>
    </div>
    <div class="drawer drawer--right" id="cart-drawer" aria-hidden="true">
      <div class="drawer-panel cart-panel" role="dialog" aria-modal="true" aria-label="Carrinho">
        <div class="drawer-head"><h2>Seu carrinho <span data-cart-head></span></h2><button class="icon-btn" type="button" aria-label="Fechar carrinho" data-close-drawer>${icon("x")}</button></div>
        <div class="cart-content" data-cart-content></div>
      </div>
    </div>
    <dialog class="modal" id="account-modal" aria-labelledby="account-title">
      <div class="modal-box" data-account-box></div>
    </dialog>`;
  }

  /* ---------- Rodapé ---------- */
  function footerHTML() {
    return `
    <footer class="site-footer">
      <div class="container footer-grid">
        <div>
          <a class="footer-logo" href="index.html">${logoHTML("brandmark--lg")}</a>
          <p class="footer-about">${esc(S.tagline)}. Loja de artigos de pesca em Ribeirão Preto: varas, molinetes, carretilhas, iscas, linhas e acessórios, com atendimento de quem pesca.</p>
          <div class="social">
            <a href="https://www.instagram.com/${S.instagram}/" target="_blank" rel="noopener" aria-label="Instagram">${icon("instagram")}</a>
            <a href="${waLink()}" target="_blank" rel="noopener" aria-label="WhatsApp">${icon("whatsapp")}</a>
          </div>
        </div>
        <div>
          <p class="footer-title">Categorias</p>
          <ul class="footer-links">
            ${UF.categories.map((c) => `<li><a href="${catUrl(c.slug)}">${esc(c.name)}</a></li>`).join("")}
            <li><a href="categoria.html?ofertas=1">Ofertas</a></li>
          </ul>
        </div>
        <div>
          <p class="footer-title">Atendimento</p>
          <ul class="footer-contact">
            <li>${icon("whatsapp")}<a href="${waLink()}" target="_blank" rel="noopener">${S.whatsappLabel}</a></li>
            <li>${icon("instagram")}<a href="https://www.instagram.com/${S.instagram}/" target="_blank" rel="noopener">@${S.instagram}</a></li>
            <li>${icon("pin")}<a href="${S.mapsUrl}" target="_blank" rel="noopener">${esc(S.address)}<br>${esc(S.city)}</a></li>
            ${S.hours.map(([d, h]) => `<li>${icon("clock")}<span>${d}<br>${h}</span></li>`).join("")}
          </ul>
        </div>
        <div>
          <p class="footer-title">Como comprar</p>
          <ol class="footer-steps">
            <li><span>1</span>Faça seu cadastro</li>
            <li><span>2</span>Adicione os produtos ao carrinho</li>
            <li><span>3</span>Finalize: o pedido chega pronto no nosso WhatsApp</li>
          </ol>
          <p class="footer-title">Pagamento</p>
          <div class="pay-chips"><span>${icon("pix")} PIX</span><span>${icon("card")} Crédito</span><span>${icon("card")} Débito</span><span>Dinheiro</span></div>
        </div>
      </div>
      <div class="container footer-bottom">
        <span>© ${new Date().getFullYear()} ${esc(S.fullName)} · Ribeirão Preto – SP</span>
        <span>Preços e disponibilidade confirmados no atendimento pelo WhatsApp. · <a href="painel.html">Área da loja</a></span>
      </div>
    </footer>
    <a class="wa-float" href="${waLink("Olá! Vim pelo site da Rassi Pesca.")}" target="_blank" rel="noopener" aria-label="Falar no WhatsApp">${icon("whatsapp")}<span>Fale com a gente</span></a>
    <div class="toast" role="status" aria-live="polite"></div>`;
  }

  /* ---------- Variações (cor, tamanho, gramatura...) e kits ----------
     p.variants = [{ name, photo?: índice da foto, out?: true }], p.variantLabel = "Cor" | "Tamanho" | ...
     p.kitItems = [ids]: o produto é um kit com esses itens, vendido pelo preço dele (combo). */
  const variantsOf = (p) => (p && Array.isArray(p.variants) ? p.variants.filter((v) => v && v.name) : []);
  const variantLabel = (p) => (p && p.variantLabel) || "Opção";
  const PLURAL = { Cor: "cores", Tamanho: "tamanhos", Gramatura: "gramaturas", Modelo: "modelos", "Opção": "opções" };
  const variantPlural = (p) => PLURAL[variantLabel(p)] || "opções";
  const photosOf = (p) => (p.imgs && p.imgs.length ? p.imgs : [p.img]).filter(Boolean);
  const variantImg = (p, name) => {
    const v = variantsOf(p).find((x) => x.name === name);
    const ph = photosOf(p);
    return v && Number.isInteger(v.photo) && ph[v.photo] ? ph[v.photo] : p.img;
  };
  const kitItemsOf = (p) => (p && Array.isArray(p.kitItems) ? p.kitItems.map(byId).filter(Boolean) : []);
  const kitsWith = (id) => UF.products.filter((k) => Array.isArray(k.kitItems) && k.kitItems.includes(id));
  UF.variants = { of: variantsOf, label: variantLabel, plural: variantPlural, img: variantImg, photos: photosOf };
  UF.kits = { items: kitItemsOf, with: kitsWith };
  // Regras automáticas nas páginas do site (não no painel): variação e kit decidem o "esgotado",
  // e o kit mostra como preço "de" a soma dos itens comprados separados.
  function settleVariantsAndKits() {
    UF.products.forEach((p) => {
      const vs = variantsOf(p);
      if (vs.length && vs.every((v) => v.out)) p.out = true;
    });
    UF.products.forEach((p) => {
      const items = kitItemsOf(p);
      if (!items.length) return;
      if (items.some((x) => x.out)) p.out = true;
      const sum = Math.round(items.reduce((s, x) => s + x.card, 0) * 100) / 100;
      if (!p.list && sum > p.card) { p.list = sum; p._kitList = true; }
    });
  }

  /* ---------- Promoção com limite (por tempo ou por quantidade) ----------
     p.promoEnd = data/hora ISO em que a promoção termina; p.promoQty = unidades que restam na oferta.
     Quando acaba, o produto volta ao preço normal sozinho (settlePromos, nas páginas do site). */
  const onSale = (p) => !!(p.list && p.list > p.card);
  const promoEndAt = (p) => { if (!onSale(p) || !p.promoEnd) return null; const d = new Date(p.promoEnd); return isNaN(d) ? null : d; };
  const promoLeft = (p) => (onSale(p) && p.promoQty !== undefined && p.promoQty !== null && p.promoQty !== "" ? Math.max(0, parseInt(p.promoQty, 10) || 0) : null);
  const promoEnded = (p) => { const e = promoEndAt(p); return (!!e && e <= Date.now()) || promoLeft(p) === 0; };
  UF.promo = { end: promoEndAt, left: promoLeft, ended: promoEnded };
  function settlePromos() {
    UF.products.forEach((p) => { if (promoEnded(p)) { p.card = p.list; delete p.list; p._promoEnded = true; } });
    if (UF.collections.ofertas) UF.collections.ofertas = UF.collections.ofertas.filter((id) => { const p = byId(id); return p && onSale(p); });
  }
  const pad2 = (n) => String(n).padStart(2, "0");
  const splitLeft = (ms) => { const s = Math.max(0, Math.floor(ms / 1000)); return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 }; };
  const fmtLeft = (ms) => { const t = splitLeft(ms); return t.d > 0 ? `${t.d}d ${pad2(t.h)}h ${pad2(t.m)}m` : `${pad2(t.h)}:${pad2(t.m)}:${pad2(t.s)}`; };
  // Card: uma linha com o contador e/ou as unidades restantes
  function promoLimitHTML(p) {
    if (!onSale(p)) return "";
    const e = promoEndAt(p), q = promoLeft(p);
    let out = "";
    if (e) out += e <= Date.now()
      ? `<div class="promo-timer is-over">${icon("clock")}<span>Oferta encerrada</span></div>`
      : `<div class="promo-timer" data-ends="${e.toISOString()}">${icon("clock")}<span>Termina em <strong data-countdown>${fmtLeft(e - Date.now())}</strong></span></div>`;
    if (q !== null) out += `<div class="promo-qty${q <= 3 ? " is-low" : ""}">${icon("bolt")}<span>${q === 0 ? "Oferta esgotada" : q === 1 ? "<strong>Última unidade</strong> na oferta" : `Restam <strong>${q}</strong> unidades na oferta`}</span></div>`;
    return out;
  }
  // Página do produto: contador grande (dias, horas, minutos, segundos)
  function promoBoxHTML(p) {
    if (!onSale(p)) return "";
    const e = promoEndAt(p), q = promoLeft(p);
    let out = "";
    if (e && e > Date.now()) {
      const t = splitLeft(e - Date.now());
      const unit = (k, label) => `<span class="promo-unit"><b data-u="${k}">${pad2(t[k])}</b><small>${label}</small></span>`;
      out += `<div class="promo-box" data-ends="${e.toISOString()}" role="timer" aria-label="Tempo restante da oferta">
        <p class="promo-box-head">${icon("clock")} Oferta por tempo limitado. Termina em:</p>
        <div class="promo-count">${unit("d", "dias")}${unit("h", "horas")}${unit("m", "min")}${unit("s", "seg")}</div>
      </div>`;
    }
    if (q !== null && q > 0) out += `<div class="promo-box promo-box--qty${q <= 3 ? " is-low" : ""}">${icon("bolt")}<span>${q === 1 ? "<strong>Última unidade</strong> com este preço" : `Restam só <strong>${q}</strong> unidades com este preço`}</span></div>`;
    return out;
  }
  UF.promoBoxHTML = promoBoxHTML;
  // Atualiza todos os contadores da página uma vez por segundo
  let promoTicker = null;
  function startPromoTicker() {
    if (promoTicker) return;
    promoTicker = setInterval(() => {
      $$("[data-ends]").forEach((el) => {
        const ms = new Date(el.dataset.ends) - Date.now();
        if (ms <= 0) {
          el.removeAttribute("data-ends");
          el.classList.add("is-over");
          if (el.classList.contains("promo-box")) el.innerHTML = `<p class="promo-box-head">${icon("clock")} Esta oferta terminou. Atualize a página para ver o preço atual.</p>`;
          else el.innerHTML = `${icon("clock")}<span>Oferta encerrada</span>`;
          return;
        }
        const c = el.querySelector("[data-countdown]");
        if (c) c.textContent = fmtLeft(ms);
        const t = splitLeft(ms);
        el.querySelectorAll("[data-u]").forEach((u) => { u.textContent = pad2(t[u.dataset.u]); });
      });
    }, 1000);
  }

  /* ---------- Card de produto ---------- */
  function badgeHTML(p) {
    const off = discount(p);
    let out = p.out ? `<span class="badge badge--out">Esgotado</span>` : "";
    if (off) out += `<span class="badge badge--off">-${off}%</span>`;
    if (p.tag === "Novidade") out += `<span class="badge badge--new">Novidade</span>`;
    else if (p.tag === "Vitrine") out += `<span class="badge badge--tag">Na vitrine</span>`;
    return out;
  }
  UF.badgeHTML = badgeHTML;

  function cardHTML(p) {
    const favs = store.get("favs", []);
    const on = favs.includes(p.id);
    const url = productUrl(p.id);
    return `<article class="pcard" data-id="${p.id}">
      <a class="pcard-media${isPhoto(p) ? " is-photo" : ""}" href="${url}" tabindex="-1" aria-hidden="true">
        <img src="${img(p.img)}" alt="" loading="lazy" width="400" height="400">
        <span class="pcard-badges">${badgeHTML(p)}</span>
      </a>
      <button class="pcard-fav${on ? " is-on" : ""}" type="button" aria-pressed="${on}" aria-label="Favoritar ${esc(p.name)}" data-fav="${p.id}">${icon("heart")}</button>
      <div class="pcard-body">
        <span class="pcard-brand">${esc(p.brand)}</span>
        <h3 class="pcard-title"><a href="${url}">${esc(p.name)}</a></h3>
        <div class="pcard-price">
          <span class="price-list">${p.list ? "de " + brl(p.list) : ""}</span>
          ${priceBlock(p)}
        </div>
        ${promoLimitHTML(p)}
        ${variantsOf(p).length > 1 ? `<span class="pcard-variants">${variantsOf(p).length} ${variantPlural(p)}</span>` : ""}
        ${p.kitItems && p.kitItems.length ? `<span class="pcard-variants">Kit com ${p.kitItems.length} itens</span>` : ""}
        ${p.out
          ? `<button class="btn btn--ghost pcard-cta" type="button" disabled>Esgotado</button>`
          : variantsOf(p).length > 1
            ? `<a class="btn btn--ghost pcard-cta" href="${url}">${icon("bag")} Escolher ${esc(variantLabel(p).toLowerCase())}</a>`
            : `<button class="btn btn--ghost pcard-cta" type="button" data-add="${p.id}">${icon("bag")} Adicionar</button>`}
      </div>
    </article>`;
  }
  UF.cardHTML = cardHTML;

  /* ---------- Trilhos ---------- */
  function setupRail(rail, itemsHTML) {
    rail.innerHTML = `
      <button class="rail-btn rail-btn--prev" type="button" aria-label="Anterior">${icon("chev-left")}</button>
      <div class="rail-track">${itemsHTML}</div>
      <button class="rail-btn rail-btn--next" type="button" aria-label="Próximo">${icon("chev-right")}</button>`;
    const track = $(".rail-track", rail);
    const prev = $(".rail-btn--prev", rail);
    const next = $(".rail-btn--next", rail);
    const update = () => {
      prev.disabled = track.scrollLeft < 8;
      next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 8;
    };
    prev.addEventListener("click", () => track.scrollBy({ left: -track.clientWidth, behavior: reduceMotion ? "auto" : "smooth" }));
    next.addEventListener("click", () => track.scrollBy({ left: track.clientWidth, behavior: reduceMotion ? "auto" : "smooth" }));
    track.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  }
  UF.setupRail = setupRail;

  function renderRails() {
    $$("[data-rail]").forEach((rail) => {
      const key = rail.dataset.rail;
      const ids = UF.collections[key] || [];
      setupRail(rail, ids.map(byId).filter(Boolean).map(cardHTML).join(""));
    });
  }

  /* ---------- Toast ---------- */
  let toastTimer;
  function toast(html) {
    const t = $(".toast");
    if (!t) return;
    t.innerHTML = html;
    t.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("is-visible"), 3200);
  }
  UF.toast = toast;

  /* ==========================================================================
     Carrinho
     ========================================================================== */
  const getCart = () => store.get("cart", []).filter((i) => byId(i.id) && i.qty > 0);
  const lineKey = (i) => `${i.id}|${i.v || ""}`;
  const setCart = (c) => { store.set("cart", c); updateCartBadge(); renderCart(); };
  const cartCount = () => getCart().reduce((s, i) => s + i.qty, 0);
  const cartTotals = () => getCart().reduce((t, i) => {
    const p = byId(i.id);
    t.card += p.card * i.qty;
    t.pix += pix(p.card, p) * i.qty;
    return t;
  }, { card: 0, pix: 0 });
  const checkout = store.get("checkout", { delivery: "retirada", payment: "PIX", note: "" });
  let lastOrder = null;

  function updateCartBadge(bump) {
    const n = cartCount();
    $$("[data-cart-count]").forEach((el) => {
      el.textContent = n;
      el.hidden = n === 0;
      if (bump) { el.classList.remove("is-bump"); void el.offsetWidth; el.classList.add("is-bump"); }
    });
    $$("[data-cart-label]").forEach((el) => (el.textContent = `${n} ${n === 1 ? "item" : "itens"}`));
    $$("[data-cart-head]").forEach((el) => (el.textContent = n ? `(${n})` : ""));
  }

  function addToCart(id, qty = 1, variant) {
    const p = byId(id);
    if (!p) return;
    if (p.out) { toast(`<span><strong>Produto esgotado</strong><br>Toque em "Avisar quando chegar" na página do produto.</span>`); return; }
    const vs = variantsOf(p);
    if (vs.length) {
      // Sem variação escolhida (ex.: botão de um card): usa a primeira disponível
      const v = vs.find((x) => x.name === variant) || vs.find((x) => !x.out);
      if (!v || v.out) { toast(`<span><strong>${esc(variantLabel(p))} esgotada</strong><br>Escolha outra opção ou peça para avisar quando chegar.</span>`); return; }
      variant = v.name;
    } else variant = undefined;
    const cart = getCart();
    const line = cart.find((i) => i.id === id && (i.v || "") === (variant || ""));
    if (line) line.qty = Math.min(99, line.qty + qty); else cart.push(variant ? { id, qty, v: variant } : { id, qty });
    lastOrder = null;
    store.set("cart", cart);
    updateCartBadge(true);
    renderCart();
    if (UF.catalog && UF.catalog.track) UF.catalog.track(id, "cart", qty);
    const pic = variant ? variantImg(p, variant) : p.img;
    toast(`<img src="${img(pic, 100)}" alt=""><span><strong>Adicionado ao carrinho</strong><br>${esc(p.name.slice(0, 48))}${p.name.length > 48 ? "…" : ""}${variant ? ` · ${esc(variant)}` : ""}</span><button type="button" data-cart-open>Ver carrinho</button>`);
  }
  UF.addToCart = addToCart;
  UF.openCart = () => openDrawer($("#cart-drawer"));

  function renderCart() {
    const box = $("[data-cart-content]");
    if (!box) return;
    const user = store.get("user", null);

    if (lastOrder) {
      box.innerHTML = `
        <div class="cart-done">
          <span class="cart-done-icon">${icon("check")}</span>
          <h3>Pedido ${esc(lastOrder.code)} pronto!</h3>
          <p>Abrimos o WhatsApp da ${esc(S.name)} com o seu pedido pronto. É só tocar em <strong>enviar</strong> por lá: a loja confirma o estoque, o frete e o pagamento com você.</p>
          <a class="btn btn--wa btn--block" href="${esc(lastOrder.url)}" target="_blank" rel="noopener">${icon("whatsapp")} O WhatsApp não abriu? Toque aqui</a>
          <button class="btn btn--ghost btn--block" type="button" data-new-order>Começar um novo pedido</button>
        </div>`;
      return;
    }

    const cart = getCart();
    if (!cart.length) {
      box.innerHTML = `
        <div class="cart-empty">
          <span class="cart-empty-icon">${icon("bag")}</span>
          <h3>Seu carrinho está vazio</h3>
          <p>Navegue pelo catálogo e toque em “Adicionar” nos produtos que quiser.</p>
          <a class="btn btn--dark" href="categoria.html">Ver produtos</a>
        </div>`;
      return;
    }

    const t = cartTotals();
    const isPix = checkout.payment === "PIX";
    const inst = installments(t.card);
    // Etiqueta do PIX: mostra a % quando todos os itens têm o mesmo desconto
    const pcts = [...new Set(cart.map((i) => pixPct(byId(i.id))))];
    const pixTag = pcts.length === 1 ? (pcts[0] > 0 ? `-${pctLabel(pcts[0])}%` : "") : "com desconto";
    box.innerHTML = `
      <div class="cart-body">
        <ul class="cart-items">
          ${cart.map((i) => {
            const p = byId(i.id);
            const kit = kitItemsOf(p);
            return `<li class="cart-item" data-line="${esc(lineKey(i))}">
              <a class="cart-item-media${isPhoto(p) && !i.v ? " is-photo" : ""}" href="${productUrl(p.id)}"><img src="${img(i.v ? variantImg(p, i.v) : p.img, 160)}" alt=""></a>
              <div class="cart-item-info">
                <a class="cart-item-name" href="${productUrl(p.id)}">${esc(p.name)}</a>
                ${i.v ? `<span class="cart-item-var">${esc(variantLabel(p))}: <strong>${esc(i.v)}</strong></span>` : ""}
                ${kit.length ? `<span class="cart-item-var">Inclui: ${kit.map((x) => esc(x.name.split("|")[0].trim())).join(" + ")}</span>` : ""}
                <span class="cart-item-unit">${brl(pix(p.card, p))} no PIX · ${brl(p.card)} no cartão</span>
                <div class="cart-item-row">
                  <div class="qty qty--sm">
                    <button type="button" aria-label="Diminuir quantidade" data-line-qty="-1">${icon("minus")}</button>
                    <span aria-live="polite">${i.qty}</span>
                    <button type="button" aria-label="Aumentar quantidade" data-line-qty="1">${icon("plus")}</button>
                  </div>
                  <strong>${brl((isPix ? pix(p.card, p) : p.card) * i.qty)}</strong>
                </div>
              </div>
              <button class="cart-item-remove" type="button" aria-label="Remover ${esc(p.name)}" data-line-remove>${icon("trash")}</button>
            </li>`;
          }).join("")}
        </ul>

        <fieldset class="cart-opt">
          <legend>Como prefere receber?</legend>
          <label class="opt"><input type="radio" name="delivery" value="retirada" ${checkout.delivery === "retirada" ? "checked" : ""}><span>${icon("store")}<span><strong>Retirar na loja</strong><small>${esc(S.address)} · sem custo</small></span></span></label>
          <label class="opt"><input type="radio" name="delivery" value="entrega" ${checkout.delivery === "entrega" ? "checked" : ""}><span>${icon("truck")}<span><strong>Receber em casa</strong><small>Frete combinado no WhatsApp</small></span></span></label>
        </fieldset>

        <fieldset class="cart-opt">
          <legend>Forma de pagamento</legend>
          <div class="pay-select">
            ${["PIX", "Cartão de crédito", "Cartão de débito", "Dinheiro"].map((m) => `<label class="pay-opt"><input type="radio" name="payment" value="${m}" ${checkout.payment === m ? "checked" : ""}><span>${m === "PIX" ? `PIX${pixTag ? ` <em>${pixTag}</em>` : ""}` : m}</span></label>`).join("")}
          </div>
        </fieldset>

        <label class="cart-note"><span>Observação (opcional)</span>
          <textarea rows="2" maxlength="300" placeholder="Ex.: cor preferida, horário para retirar…" data-note>${esc(checkout.note)}</textarea>
        </label>
      </div>

      <div class="cart-foot">
        <div class="cart-total">
          <span>Total ${isPix ? "no PIX" : ""}</span>
          <strong>${brl(isPix ? t.pix : t.card)}</strong>
        </div>
        <p class="cart-total-sub">${isPix ? `Economia de ${brl(t.card - t.pix)} · no cartão: ${brl(t.card)}` : checkout.payment === "Cartão de crédito" ? `em até ${inst.n}x de ${brl(inst.v)} sem juros` : `no PIX sai por ${brl(t.pix)}`}</p>
        <div class="cart-who">${user
          ? `${icon("user")}<span>Pedido em nome de <strong>${esc(user.nome)}</strong></span><button type="button" data-account>Alterar</button>`
          : `${icon("user")}<span>No próximo passo você faz um cadastro rápido.</span>`}</div>
        <button class="btn btn--wa btn--lg btn--block" type="button" data-checkout>${icon("whatsapp")} Finalizar pelo WhatsApp</button>
        <p class="cart-legal">O pedido vai pronto para o WhatsApp da loja, que confirma estoque, frete e pagamento com você.</p>
      </div>`;
  }

  function onCartClick(e) {
    const line = e.target.closest("[data-line]");
    if (line && e.target.closest("[data-line-qty]")) {
      const d = +e.target.closest("[data-line-qty]").dataset.lineQty;
      const cart = getCart();
      const it = cart.find((i) => lineKey(i) === line.dataset.line);
      it.qty = Math.min(99, it.qty + d);
      setCart(cart.filter((i) => i.qty > 0));
      return;
    }
    if (line && e.target.closest("[data-line-remove]")) {
      setCart(getCart().filter((i) => lineKey(i) !== line.dataset.line));
      return;
    }
    if (e.target.closest("[data-checkout]")) { startCheckout(); return; }
    if (e.target.closest("[data-new-order]")) { lastOrder = null; renderCart(); }
  }
  function onCartChange(e) {
    const t = e.target;
    if (t.name === "delivery" || t.name === "payment") { checkout[t.name] = t.value; store.set("checkout", checkout); renderCart(); }
  }
  function onCartInput(e) {
    if (e.target.matches("[data-note]")) { checkout.note = e.target.value; store.set("checkout", checkout); }
  }

  /* ---------- Finalizar pelo WhatsApp ---------- */
  function startCheckout() {
    if (!getCart().length) return;
    const user = store.get("user", null);
    if (!user) { openAccount("signup", { checkout: true }); return; }
    if (checkout.delivery === "entrega" && !user.endereco) {
      openAccount("edit", { checkout: true, needAddress: true });
      return;
    }
    sendOrder(user);
  }

  function buildMessage(user, code) {
    const cart = getCart();
    const t = cartTotals();
    const isPix = checkout.payment === "PIX";
    const lines = cart.map((i, k) => {
      const p = byId(i.id);
      const unit = isPix ? pix(p.card, p) : p.card;
      const kit = kitItemsOf(p);
      return `${k + 1}. ${i.qty}x ${p.name}${i.v ? ` (${variantLabel(p)}: ${i.v})` : ""}\n`
        + (kit.length ? `    Kit com: ${kit.map((x) => x.name).join(" + ")}\n` : "")
        + `    ${brl(unit)} cada = *${brl(unit * i.qty)}*`;
    });
    const addr = [user.endereco, user.bairro, user.cidade, user.cep && `CEP ${user.cep}`].filter(Boolean).join(", ");
    const out = [
      `Olá, ${S.name}! Quero fazer um pedido pelo site.`,
      ``,
      `*Pedido ${code}*`,
      `*Cliente:* ${user.nome}`,
      `*WhatsApp:* ${user.whatsapp}`,
      user.email ? `*E-mail:* ${user.email}` : null,
      ``,
      `*Itens*`,
      ...lines,
      ``,
      `*Total${isPix ? " no PIX" : ""}: ${brl(isPix ? t.pix : t.card)}*`,
      isPix ? `(no cartão: ${brl(t.card)})` : null,
      `*Pagamento:* ${checkout.payment}`,
      checkout.delivery === "retirada" ? `*Recebimento:* vou retirar na loja` : `*Recebimento:* entrega no endereço\n${addr}`,
      checkout.note.trim() ? `*Observação:* ${checkout.note.trim()}` : null
    ];
    return out.filter((l) => l !== null).join("\n");
  }

  function sendOrder(user) {
    const code = "#" + Date.now().toString().slice(-6);
    const msg = buildMessage(user, code);
    const url = waLink(msg);
    const t = cartTotals();
    const orders = store.get("orders", []);
    orders.unshift({ code, date: new Date().toISOString(), total: checkout.payment === "PIX" ? t.pix : t.card, items: cartCount() });
    if (UF.catalog && UF.catalog.track) getCart().forEach((i) => UF.catalog.track(i.id, "order", i.qty));
    store.set("orders", orders.slice(0, 10));
    window.open(url, "_blank", "noopener");
    lastOrder = { code, url };
    store.set("cart", []);
    updateCartBadge();
    renderCart();
    openDrawer($("#cart-drawer"));
  }
  UF.buildMessage = buildMessage;

  /* ==========================================================================
     Cadastro do cliente
     ========================================================================== */
  const maskPhone = (v) => {
    const d = digits(v).slice(0, 11);
    if (d.length <= 2) return d.length ? `(${d}` : "";
    if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  };
  const maskCep = (v) => { const d = digits(v).slice(0, 8); return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d; };

  let accountCtx = {};
  function openAccount(mode, ctx = {}) {
    const user = store.get("user", null);
    accountCtx = ctx;
    if (!mode || (user && mode !== "edit")) mode = user ? "profile" : "signup";
    renderAccount(mode);
    const dlg = $("#account-modal");
    if (!dlg.open) dlg.showModal();
    setTimeout(() => { const f = $("input:not([type=hidden]), button.btn", $("[data-account-box]")); f && f.focus(); }, 30);
  }
  UF.openAccount = openAccount;

  function field(name, label, value, attrs = "") {
    return `<label class="field-row"><span>${label}</span><input name="${name}" value="${esc(value)}" ${attrs}></label>`;
  }

  function renderAccount(mode) {
    const box = $("[data-account-box]");
    const user = store.get("user", null) || {};
    const close = `<button class="icon-btn modal-close" type="button" aria-label="Fechar" data-modal-close>${icon("x")}</button>`;
    const intro = accountCtx.checkout
      ? `<p class="modal-note">${icon("whatsapp")}<span>${accountCtx.needAddress ? "Para entregar, precisamos do seu endereço. Depois disso o pedido segue para o WhatsApp." : "Falta pouco! Com o cadastro, o pedido chega no WhatsApp da loja já com o seu nome."}</span></p>`
      : "";

    if (mode === "profile") {
      const orders = store.get("orders", []);
      box.innerHTML = `${close}
        <div class="modal-head">${logoHTML("brandmark--modal")}<h2 id="account-title">Olá, ${esc(firstName(user.nome))}!</h2><p>Seus dados para os pedidos pelo WhatsApp.</p></div>
        <dl class="profile">
          <div><dt>Nome</dt><dd>${esc(user.nome)}</dd></div>
          <div><dt>WhatsApp</dt><dd>${esc(user.whatsapp)}</dd></div>
          ${user.email ? `<div><dt>E-mail</dt><dd>${esc(user.email)}</dd></div>` : ""}
          <div><dt>Endereço</dt><dd>${esc([user.endereco, user.bairro, user.cidade].filter(Boolean).join(", ") || "Não informado")}</dd></div>
        </dl>
        ${orders.length ? `<p class="mega-title" style="margin-top:20px">Últimos pedidos</p><ul class="orders">${orders.slice(0, 4).map((o) => `<li>${icon("receipt")}<span><strong>${esc(o.code)}</strong><small>${new Date(o.date).toLocaleDateString("pt-BR")} · ${o.items} ${o.items === 1 ? "item" : "itens"}</small></span><strong>${brl(o.total)}</strong></li>`).join("")}</ul>` : ""}
        <div class="modal-actions">
          <button class="btn btn--dark" type="button" data-account-mode="edit">Editar dados</button>
          <button class="btn btn--ghost" type="button" data-logout>${icon("logout")} Sair</button>
        </div>`;
      return;
    }

    if (mode === "login") {
      box.innerHTML = `${close}
        <div class="modal-head">${logoHTML("brandmark--modal")}<h2 id="account-title">Entrar</h2><p>Digite o WhatsApp que você usou no cadastro.</p></div>
        ${intro}
        <form class="account-form" data-login-form novalidate>
          ${field("whatsapp", "WhatsApp", "", 'inputmode="tel" autocomplete="tel" placeholder="(16) 99999-9999" required data-mask="phone"')}
          <p class="form-error" data-form-error hidden></p>
          <button class="btn btn--primary btn--lg btn--block" type="submit">Entrar</button>
        </form>
        <p class="modal-switch">Ainda não tem cadastro? <button type="button" data-account-mode="signup">Cadastre-se</button></p>`;
      return;
    }

    const editing = mode === "edit";
    box.innerHTML = `${close}
      <div class="modal-head">${logoHTML("brandmark--modal")}<h2 id="account-title">${editing ? "Meus dados" : "Crie seu cadastro"}</h2><p>${editing ? "Atualize seus dados de contato e entrega." : "Leva menos de 1 minuto. Usamos seus dados só para montar e entregar o pedido."}</p></div>
      ${intro}
      <form class="account-form" data-signup-form novalidate>
        ${field("nome", "Nome completo *", user.nome, 'autocomplete="name" required placeholder="Seu nome e sobrenome"')}
        <div class="field-grid">
          ${field("whatsapp", "WhatsApp *", user.whatsapp, 'inputmode="tel" autocomplete="tel" placeholder="(16) 99999-9999" required data-mask="phone"')}
          ${field("email", "E-mail", user.email, 'type="email" autocomplete="email" placeholder="nome@email.com"')}
        </div>
        <p class="field-group-title">Endereço para entrega ${accountCtx.needAddress ? "*" : "<small>(opcional se for retirar na loja)</small>"}</p>
        <div class="field-grid field-grid--cep">
          ${field("cep", "CEP", user.cep, 'inputmode="numeric" autocomplete="postal-code" placeholder="00000-000" data-mask="cep"')}
          ${field("endereco", "Rua e número", user.endereco, `autocomplete="street-address" placeholder="Rua, nº, complemento" ${accountCtx.needAddress ? "required" : ""}`)}
        </div>
        <div class="field-grid">
          ${field("bairro", "Bairro", user.bairro, 'placeholder="Bairro"')}
          ${field("cidade", "Cidade", user.cidade, 'autocomplete="address-level2" placeholder="Ribeirão Preto – SP"')}
        </div>
        <label class="check"><input type="checkbox" name="novidades" ${user.novidades ? "checked" : ""}><span>Quero receber novidades e ofertas da ${esc(S.name)} pelo WhatsApp</span></label>
        <p class="form-error" data-form-error hidden></p>
        <button class="btn btn--primary btn--lg btn--block" type="submit">${accountCtx.checkout ? `${icon("whatsapp")} Salvar e enviar pedido` : editing ? "Salvar alterações" : "Criar cadastro"}</button>
      </form>
      ${editing ? "" : `<p class="modal-switch">Já tem cadastro? <button type="button" data-account-mode="login">Entrar</button></p>`}`;
  }

  function saveUser(u) {
    store.set("user", u);
    const users = store.get("users", []).filter((x) => digits(x.whatsapp) !== digits(u.whatsapp));
    users.push(u);
    store.set("users", users);
    renderAccountLabels();
    renderCart();
  }

  function afterAuth(user) {
    const dlg = $("#account-modal");
    dlg.close();
    if (accountCtx.checkout) {
      accountCtx = {};
      startCheckout();
    } else {
      toast(`${icon("check")}<span>Pronto, ${esc(firstName(user.nome))}! Agora é só montar o carrinho.</span>`);
    }
  }

  function onAccountSubmit(e) {
    const form = e.target;
    e.preventDefault();
    const err = $("[data-form-error]", form);
    const showErr = (msg, input) => { err.textContent = msg; err.hidden = false; input && input.focus(); };
    const data = Object.fromEntries(new FormData(form).entries());

    if (form.matches("[data-login-form]")) {
      const found = store.get("users", []).find((u) => digits(u.whatsapp) === digits(data.whatsapp));
      if (digits(data.whatsapp).length < 10) return showErr("Digite o WhatsApp com DDD.", form.whatsapp);
      if (!found) return showErr("Não encontramos esse número neste aparelho. Faça seu cadastro, é rapidinho.", form.whatsapp);
      store.set("user", found);
      renderAccountLabels(); renderCart();
      afterAuth(found);
      return;
    }

    const nome = (data.nome || "").trim().replace(/\s+/g, " ");
    if (nome.split(" ").length < 2) return showErr("Digite seu nome e sobrenome.", form.nome);
    if (digits(data.whatsapp).length < 10) return showErr("Digite o WhatsApp com DDD.", form.whatsapp);
    if (data.email && !/^\S+@\S+\.\S+$/.test(data.email)) return showErr("Confira o e-mail digitado.", form.email);
    if (accountCtx.needAddress && !(data.endereco || "").trim()) return showErr("Para entrega, informe rua e número.", form.endereco);
    const user = {
      nome, whatsapp: maskPhone(data.whatsapp), email: (data.email || "").trim(),
      cep: data.cep || "", endereco: (data.endereco || "").trim(), bairro: (data.bairro || "").trim(), cidade: (data.cidade || "").trim(),
      novidades: !!data.novidades, desde: (store.get("user", null) || {}).desde || new Date().toISOString()
    };
    saveUser(user);
    afterAuth(user);
  }

  // Preenche rua, bairro e cidade pelo CEP (ViaCEP, serviço público dos Correios).
  async function lookupCep(input) {
    const d = digits(input.value);
    if (d.length !== 8) return;
    try {
      const r = await fetch(`https://viacep.com.br/ws/${d}/json/`);
      const j = await r.json();
      if (j.erro) return;
      const f = input.form;
      if (!f.endereco.value) f.endereco.value = j.logradouro ? `${j.logradouro}, ` : "";
      if (!f.bairro.value) f.bairro.value = j.bairro || "";
      if (!f.cidade.value) f.cidade.value = j.localidade ? `${j.localidade} – ${j.uf}` : "";
      f.endereco.focus();
    } catch { /* sem internet: o cliente digita */ }
  }

  function renderAccountLabels() {
    const user = store.get("user", null);
    $$("[data-account-label]").forEach((el) => (el.innerHTML = user
      ? `Olá, ${esc(firstName(user.nome))}<strong>Minha conta</strong>`
      : `Olá, visitante<strong>Entrar / Cadastrar</strong>`));
    // No celular o texto do botão some: o nome fica no aria-label para leitores de tela
    $$(".hact[data-account]").forEach((b) => b.setAttribute("aria-label", user ? `Minha conta (${firstName(user.nome)})` : "Entrar ou cadastrar"));
    $$("[data-drawer-account]").forEach((el) => (el.innerHTML = user
      ? `<span class="drawer-hello">${icon("user")} Olá, <strong>${esc(firstName(user.nome))}</strong></span><button class="btn btn--ghost btn--sm" type="button" data-account>Minha conta</button>`
      : `<button class="btn btn--dark btn--sm" type="button" data-account data-account-start="signup">Criar cadastro</button><button class="btn btn--ghost btn--sm" type="button" data-account data-account-start="login">Entrar</button>`));
  }

  /* ---------- Favoritos ---------- */
  function toggleFav(btn) {
    const id = btn.dataset.fav;
    const favs = new Set(store.get("favs", []));
    const on = !favs.has(id);
    on ? favs.add(id) : favs.delete(id);
    store.set("favs", [...favs]);
    $$(`[data-fav="${id}"]`).forEach((b) => { b.classList.toggle("is-on", on); b.setAttribute("aria-pressed", on); });
    toast(`${icon("heart")}<span>${on ? "Salvo nos favoritos" : "Removido dos favoritos"}</span>`);
  }

  /* ---------- Eventos globais ---------- */
  document.addEventListener("click", (e) => {
    const add = e.target.closest("[data-add]");
    if (add) { e.preventDefault(); addToCart(add.dataset.add); return; }
    const fav = e.target.closest("[data-fav]");
    if (fav) { e.preventDefault(); toggleFav(fav); return; }
    if (e.target.closest("[data-cart-open]")) {
      e.preventDefault();
      if (activeDrawer && activeDrawer.id !== "cart-drawer") closeDrawer(false);
      openDrawer($("#cart-drawer"));
      return;
    }
    const acc = e.target.closest("[data-account]");
    if (acc) {
      e.preventDefault();
      if (activeDrawer && activeDrawer.id === "menu-drawer") closeDrawer(false);
      openAccount(acc.dataset.accountStart || null);
      return;
    }
    const mode = e.target.closest("[data-account-mode]");
    if (mode) { renderAccount(mode.dataset.accountMode); return; }
    if (e.target.closest("[data-modal-close]")) { $("#account-modal").close(); return; }
    if (e.target.closest("[data-logout]")) {
      store.set("user", null); renderAccountLabels(); renderCart();
      $("#account-modal").close();
      toast(`${icon("logout")}<span>Você saiu da sua conta.</span>`);
      return;
    }
    if (e.target.id === "account-modal") { e.target.close(); return; }
    const open = e.target.closest("[data-open-drawer]");
    if (open) { openDrawer(document.getElementById(open.dataset.openDrawer), open); return; }
    if (e.target.closest("[data-close-drawer]") || e.target.classList.contains("drawer")) closeDrawer();
  });

  /* ---------- Drawer ---------- */
  let activeDrawer = null, drawerTrigger = null;
  function openDrawer(d, trigger) {
    if (!d) return;
    if (activeDrawer === d) return;
    if (activeDrawer) closeDrawer(false);
    activeDrawer = d; drawerTrigger = trigger || document.activeElement;
    if (d.id === "cart-drawer") renderCart();
    d.dispatchEvent(new CustomEvent("drawer:open"));
    d.classList.add("is-open");
    d.setAttribute("aria-hidden", "false");
    trigger && trigger.setAttribute && trigger.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
    // Foco vai para o próprio painel: o leitor de tela anuncia o diálogo e o Tab segue para os controles.
    setTimeout(() => { const panel = $(".drawer-panel", d); panel.tabIndex = -1; panel.focus({ preventScroll: true }); }, 50);
  }
  function closeDrawer(restoreFocus = true) {
    if (!activeDrawer) return;
    const d = activeDrawer;
    d.classList.remove("is-open");
    d.setAttribute("aria-hidden", "true");
    drawerTrigger && drawerTrigger.setAttribute && drawerTrigger.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
    d.dispatchEvent(new CustomEvent("drawer:close"));
    if (restoreFocus && drawerTrigger && drawerTrigger.focus) drawerTrigger.focus();
    activeDrawer = null;
  }
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("#account-modal")?.open) closeDrawer(); });
  UF.closeDrawer = closeDrawer;

  /* ---------- Home ---------- */
  function initHero() {
    const slides = $$(".hero-slide");
    const dots = $$(".hero-dot");
    if (!slides.length) return;
    let i = 0, timer;
    const go = (n) => {
      i = (n + slides.length) % slides.length;
      slides.forEach((s, k) => { s.classList.toggle("is-active", k === i); s.setAttribute("aria-hidden", k !== i); s.inert = k !== i; });
      dots.forEach((d, k) => { d.classList.toggle("is-active", k === i); d.setAttribute("aria-current", k === i ? "true" : "false"); });
    };
    const play = () => { if (!reduceMotion) { clearInterval(timer); timer = setInterval(() => go(i + 1), 7000); } };
    const stop = () => clearInterval(timer);
    dots.forEach((d, k) => d.addEventListener("click", () => { go(k); play(); }));
    $(".hero-arrow--prev")?.addEventListener("click", () => { go(i - 1); play(); });
    $(".hero-arrow--next")?.addEventListener("click", () => { go(i + 1); play(); });
    const frame = $(".hero-frame");
    frame.addEventListener("mouseenter", stop);
    frame.addEventListener("mouseleave", play);
    frame.addEventListener("focusin", stop);
    let x0 = null;
    frame.addEventListener("touchstart", (e) => (x0 = e.touches[0].clientX), { passive: true });
    frame.addEventListener("touchend", (e) => {
      if (x0 == null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) { go(i + (dx < 0 ? 1 : -1)); play(); }
      x0 = null;
    });
    const start = parseInt(new URLSearchParams(location.search).get("slide"), 10);
    go(Number.isFinite(start) ? start - 1 : 0);
    if (!Number.isFinite(start)) play();
  }

  function renderCatGrid() {
    const grid = $("[data-cat-grid]");
    if (!grid) return;
    grid.innerHTML = UF.categories.map((c) => `
      <a class="cat-tile${isOwn(c.img) ? " is-photo" : ""}" href="${catUrl(c.slug)}">
        <span class="cat-tile-media"><img src="${img(c.img, 300)}" alt="" loading="lazy" width="300" height="300"></span>
        <span class="cat-tile-name">${esc(c.name)}</span>
        <span class="cat-tile-count">${c.count} produtos</span>
      </a>`).join("");
  }

  /* ---------- Banner de campanha (editado na Área da loja) ----------
     UF.settings.banner = { active, kicker, title, text, button, link, img, start, end }.
     Quando ativo (e dentro das datas, se tiver), entra como primeiro destaque do carrossel. */
  function bannerActive(b) {
    if (!b || !b.active || !b.title) return false;
    const now = Date.now();
    if (b.start && Date.parse(b.start) > now) return false;
    if (b.end && Date.parse(b.end) < now) return false;
    return true;
  }
  UF.bannerActive = bannerActive;
  function bannerSlideHTML(b, preview) {
    const link = b.link || "categoria.html?ofertas=1";
    const ext = /^https?:/i.test(link);
    return `<article class="hero-slide hero-slide--store hero-slide--campaign${preview ? " is-active" : ""}" aria-roledescription="slide">
      ${b.img ? `<img class="hero-bg" src="${esc(img(b.img, 1600))}" alt="" aria-hidden="true">` : ""}
      <div class="hero-copy">
        ${b.kicker ? `<span class="hero-eyebrow">${icon("bolt")}${esc(b.kicker)}</span>` : ""}
        <h2 class="hero-title">${esc(b.title)}</h2>
        ${b.text ? `<p class="hero-text">${esc(b.text)}</p>` : ""}
        ${b.button ? `<div class="hero-actions"><a class="btn btn--primary btn--lg" href="${esc(link)}"${ext ? ` target="_blank" rel="noopener"` : ""}>${esc(b.button)} ${icon("arrow-right")}</a></div>` : ""}
      </div>
    </article>`;
  }
  UF.bannerSlideHTML = bannerSlideHTML;
  function renderBanner() {
    const b = UF.settings && UF.settings.banner;
    const frame = $(".hero-frame");
    if (!frame || !bannerActive(b)) return;
    const first = $(".hero-slide", frame);
    first.classList.remove("is-active");
    first.insertAdjacentHTML("beforebegin", bannerSlideHTML(b));
    $(".hero-slide", frame).classList.add("is-active");
    const dots = $(".hero-dots");
    if (dots) dots.insertAdjacentHTML("afterbegin", `<button class="hero-dot" type="button"></button>`);
    const slides = $$(".hero-slide", frame);
    slides.forEach((s, k) => s.setAttribute("aria-label", `${k + 1} de ${slides.length}`));
    $$(".hero-dot").forEach((d, k) => d.setAttribute("aria-label", `Ir para o destaque ${k + 1}`));
    // A primeira dobra deixa de ser o h1 da loja: o h1 do slide original continua no HTML
  }

  function renderSpeciesHome() {
    const grid = $("[data-species-home]");
    if (grid && UF.speciesTiles && UF.species) grid.innerHTML = UF.speciesTiles(UF.species);
  }

  function renderStoreInfo() {
    $$("[data-store-hours]").forEach((el) => (el.innerHTML = S.hours.map(([d, h]) => `<li><span>${d}</span><strong>${h}</strong></li>`).join("")));
    $$("[data-store-address]").forEach((el) => (el.textContent = `${S.address} · ${S.city}`));
    $$("[data-maps]").forEach((a) => (a.href = S.mapsUrl));
    $$("[data-wa]").forEach((a) => { a.href = waLink(a.dataset.wa || ""); a.target = "_blank"; a.rel = "noopener"; });
    $$("[data-ig]").forEach((a) => { a.href = `https://www.instagram.com/${S.instagram}/`; a.target = "_blank"; a.rel = "noopener"; });
    const ig = $("[data-ig-grid]");
    if (ig) ig.innerHTML = UF.instagram.map((src) => `<a href="https://www.instagram.com/${S.instagram}/" target="_blank" rel="noopener" class="ig-tile"><img src="${src}" alt="Foto do Instagram da ${esc(S.name)}" loading="lazy"><span>${icon("instagram")}</span></a>`).join("");
  }

  /* ---------- Boot ---------- */
  function boot() {
    if (document.body.dataset.page !== "admin") { settlePromos(); settleVariantsAndKits(); }
    startPromoTicker();
    if (UF.SITE && UF.SITE.demo && !$(".demo-bar")) {
      document.body.insertAdjacentHTML("afterbegin", `<div class="demo-bar">Demonstração · proposta de site para a ${esc(S.name)}</div>`);
    }
    injectSprite();
    $("[data-header]")?.insertAdjacentHTML("afterend", headerHTML());
    $("[data-header]")?.remove();
    $("[data-footer]")?.insertAdjacentHTML("afterend", footerHTML());
    $("[data-footer]")?.remove();
    hydrateIcons();
    renderAccountLabels();
    updateCartBadge();

    const cartDrawer = $("#cart-drawer");
    cartDrawer.addEventListener("click", onCartClick);
    cartDrawer.addEventListener("change", onCartChange);
    cartDrawer.addEventListener("input", onCartInput);

    const modal = $("#account-modal");
    modal.addEventListener("submit", onAccountSubmit);
    modal.addEventListener("input", (e) => {
      const m = e.target.dataset.mask;
      if (m === "phone") e.target.value = maskPhone(e.target.value);
      if (m === "cep") { e.target.value = maskCep(e.target.value); lookupCep(e.target); }
      const err = $("[data-form-error]", modal); if (err) err.hidden = true;
    });
    modal.addEventListener("close", () => { accountCtx = {}; });

    const page = document.body.dataset.page;
    if (page === "home") { renderCatGrid(); renderBanner(); initHero(); renderSpeciesHome(); }
    if (page === "species" && UF.initSpecies) UF.initSpecies();
    if (page === "category" && UF.initCategory) UF.initCategory();
    if (page === "product" && UF.initProduct) UF.initProduct();
    if (page === "admin" && UF.initAdmin) UF.initAdmin();
    renderStoreInfo();
    renderRails();
    hydrateIcons();

    const favs = store.get("favs", []);
    $$("[data-fav]").forEach((b) => { const on = favs.includes(b.dataset.fav); b.classList.toggle("is-on", on); b.setAttribute("aria-pressed", on); });

    const header = $(".site-header");
    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

    // Atalhos para a demonstração: ?carrinho=1 abre o carrinho, ?cadastro=1 abre o cadastro.
    const qs = new URLSearchParams(location.search);
    // ?demo=1 coloca alguns itens de exemplo no carrinho (para apresentar o site).
    if (qs.has("demo") && !getCart().length) {
      store.set("cart", [{ id: "r-stick", qty: 1 }, { id: "r-popper", qty: 2 }, { id: "m-safyre-1000", qty: 1 }]);
      updateCartBadge();
    }
    if (qs.has("carrinho")) openDrawer(cartDrawer);
    if (qs.has("cadastro")) openAccount("signup");
  }

  // Espera o catálogo (no modo Supabase ele vem do banco) antes de montar a página
  const start = () => Promise.resolve(UF.catalog && UF.catalog.ready).then(boot);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
