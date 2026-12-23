/* Página de produto (produto.html?id=...): monta tudo a partir de data.js.
   Galeria com zoom, quantidade, adicionar ao carrinho, comprar agora pelo WhatsApp,
   descrição e ficha técnica, relacionados e barra de compra fixa no mobile. */
window.UF = window.UF || {};

UF.initProduct = function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const { brl, pix, pixPct, pctLabel, installments, img, esc, catUrl, isPhoto } = UF.fmt;
  const icon = UF.icon;
  const S = UF.STORE;
  const id = new URLSearchParams(location.search).get("id");
  const p = UF.products.find((x) => x.id === id) || UF.products[0];
  const cat = UF.categories.find((c) => c.slug === p.cat);

  document.title = `${p.name} · Rassi Pesca`;

  /* ---------- Cabeçalho do produto ---------- */
  $("[data-crumbs]").innerHTML = `<a href="index.html">Início</a>${icon("chev-right")}<a href="${catUrl(cat.slug)}">${esc(cat.name)}</a>${icon("chev-right")}<span aria-current="page">${esc(p.name)}</span>`;
  const mainImg = $("[data-main-img]");
  mainImg.src = img(p.img, 800);
  mainImg.alt = p.name;
  if (isPhoto(p)) $("[data-gallery-main]").classList.add("is-photo");
  const photos = (p.imgs && p.imgs.length ? p.imgs : [p.img]).filter(Boolean);
  if (photos.length > 1) {
    $("[data-gallery-main]").insertAdjacentHTML("afterend", `<div class="gallery-thumbs" role="group" aria-label="Fotos do produto">${photos.map((src, i) =>
      `<button type="button" class="gallery-thumb${i ? "" : " is-on"}" aria-label="Foto ${i + 1}" aria-pressed="${!i}" data-thumb="${i}"><img src="${img(src, 160)}" alt=""></button>`).join("")}</div>`);
    $$("[data-thumb]").forEach((b) => b.addEventListener("click", () => {
      mainImg.src = img(photos[+b.dataset.thumb], 800);
      $$("[data-thumb]").forEach((x) => { x.classList.toggle("is-on", x === b); x.setAttribute("aria-pressed", x === b); });
    }));
  }
  $("[data-badges]").innerHTML = UF.badgeHTML(p);
  $$("[data-fav]").forEach((b) => (b.dataset.fav = p.id));
  const brandEl = $("[data-brand]");
  brandEl.textContent = p.brand;
  brandEl.href = `categoria.html?q=${encodeURIComponent(p.brand)}`;
  $("[data-title]").textContent = p.name;
  $("[data-code]").textContent = `Cód. ${p.id.toUpperCase()}`;

  const inst = installments(p.card);
  $("[data-list]").textContent = p.list ? `de ${brl(p.list)}` : "";
  $("[data-pix]").textContent = brl(pix(p.card, p));
  const pct = pixPct(p);
  if (pct > 0) $(".price-box .pix-chip").lastChild.textContent = ` no PIX · ${pctLabel(pct)}% OFF`;
  else $(".price-box .pix-chip").hidden = true;
  $(".price-box").insertAdjacentHTML("afterend", UF.promoBoxHTML(p));
  $("[data-card]").innerHTML = `ou <strong>${brl(p.card)}</strong> em até <strong>${inst.n}x de ${brl(inst.v)}</strong> sem juros no cartão`;

  /* ---------- Especificações ---------- */
  const specs = [];
  specs.push(["Marca", p.brand]);
  specs.push(["Categoria", cat.name]);
  if (p.type) specs.push([p.cat === "varas" ? "Uso" : "Tipo", p.cat === "varas" ? `Para ${p.type.toLowerCase()}` : p.type]);
  if (p.len) specs.push(["Comprimento", `${p.len.toLocaleString("pt-BR", { minimumFractionDigits: 2 })} m`]);
  if (p.parts) specs.push(["Partes", p.parts === 1 ? "1 (inteiriça)" : `${p.parts} partes`]);
  const lb = p.name.match(/(\d+(?:-\d+)?)\s?lbs?\b/i);
  if (lb) specs.push(["Linha", `${lb[1].replace("-", " – ")} lb`]);
  const drag = p.name.match(/drag\s([\d,]+)\s?kg/i);
  if (drag) specs.push(["Drag", `${drag[1]} kg`]);
  const ratio = p.name.match(/(\d\.\d):1/);
  if (ratio) specs.push(["Recolhimento", `${ratio[1].replace(".", ",")}:1`]);
  const size = p.name.match(/(\d+)\s?cm/);
  if (size && !p.len) specs.push(["Tamanho", `${size[1]} cm`]);
  const weight = p.name.match(/(\d+)\s?g\b/);
  if (weight && p.cat !== "varas") specs.push(["Peso", `${weight[1]} g`]);

  $("[data-specs]").innerHTML = specs.slice(1, 7).map(([k, v]) => `<li class="spec-chip"><small>${k}</small><strong>${esc(v)}</strong></li>`).join("");
  $("[data-spec-table]").innerHTML = specs.map(([k, v]) => `<tr><th scope="row">${k}</th><td>${esc(v)}</td></tr>`).join("")
    + `<tr><th scope="row">Disponibilidade</th><td>${p.out ? "Esgotado no momento" : "Confirmada pela loja no WhatsApp"}</td></tr>`;

  const DESC = {
    varas: "Vara escolhida a dedo para quem quer sensibilidade na fisgada e força na briga. Na loja você pode pegar na mão, sentir a ação e conferir o equilíbrio com o seu molinete ou carretilha antes de levar.",
    molinetes: "Molinete com bom acabamento, recolhimento suave e freio confiável. Se tiver dúvida sobre o tamanho ideal para a sua vara e linha, chame a gente no WhatsApp que a gente ajuda a montar o conjunto.",
    carretilhas: "Carretilha para quem quer arremesso preciso e controle total. Ajustamos o freio e o sistema de frenagem com você na retirada.",
    iscas: "Isca com nado atrativo e garatéias afiadas. Funciona bem em rios, represas e pesqueiros. Muitas das nossas iscas ficam expostas na vitrine: vale a visita para ver as cores de perto.",
    jigs: "Jig com pintura resistente e ótimo trabalho na coluna d'água, para pesca vertical e arremesso em embarcação.",
    linhas: "Linha resistente à abrasão e com baixa memória, para mais distância no arremesso e segurança na briga.",
    acessorios: "Acessório para completar o seu equipamento e evitar surpresa na beira d'água."
  };
  const descText = p.desc ? String(p.desc).split(/\n{2,}/).map((t) => `<p>${esc(t).replace(/\n/g, "<br>")}</p>`).join("") : `<p>${esc(DESC[p.cat] || "")}</p>`;
  $("[data-desc]").innerHTML = `${descText}
    <h3>Como comprar</h3>
    <ul><li>Adicione ao carrinho e finalize: o pedido chega pronto no WhatsApp da loja.</li>
    <li>Retire na loja (${esc(S.address)}) ou receba em casa, com frete combinado.</li>
    <li>${pct > 0 ? `Pague no PIX com ${pctLabel(pct)}% de desconto ou parcele` : "Parcele"} em até ${S.maxInstallments}x sem juros.</li></ul>
    ${p.desc ? "" : `<p class="ship-note">Texto e preço de demonstração. No site da loja, cada produto traz a descrição do fabricante.</p>`}`;

  /* ---------- Galeria com zoom ---------- */
  const main = $("[data-gallery-main]");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const setOrigin = (e) => {
    const r = main.getBoundingClientRect();
    mainImg.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
  };
  if (finePointer) {
    main.addEventListener("mouseenter", () => main.classList.add("is-zoom"));
    main.addEventListener("mousemove", setOrigin);
    main.addEventListener("mouseleave", () => main.classList.remove("is-zoom"));
  } else {
    $(".gallery-hint", main).lastChild.textContent = "Toque para ampliar";
    main.addEventListener("click", (e) => { if (e.target.closest("button")) return; setOrigin(e); main.classList.toggle("is-zoom"); });
  }

  /* ---------- Quantidade e compra ---------- */
  const qty = $("[data-qty]");
  const clamp = (v) => Math.min(99, Math.max(1, v || 1));
  $("[data-qty-minus]").addEventListener("click", () => (qty.value = clamp(+qty.value - 1)));
  $("[data-qty-plus]").addEventListener("click", () => (qty.value = clamp(+qty.value + 1)));
  qty.addEventListener("change", () => (qty.value = clamp(parseInt(qty.value, 10))));
  $$("[data-buy]").forEach((b) => b.addEventListener("click", () => UF.addToCart(p.id, clamp(+qty.value))));
  $("[data-buy-now]").addEventListener("click", () => { UF.addToCart(p.id, clamp(+qty.value)); if (!p.out) UF.openCart(); });
  if (p.out) {
    const v = $(".pdp-meta .verified");
    if (v) { v.classList.add("is-out"); v.lastChild.textContent = "Esgotado no momento"; }
    $$("[data-buy], [data-buy-now], [data-qty-minus], [data-qty-plus], [data-qty]").forEach((b) => (b.disabled = true));
    $$("[data-buy]").forEach((b) => (b.lastChild.textContent = " Esgotado"));
    $("[data-ask]").lastChild.textContent = " Avisar quando chegar";
  }

  const ask = $("[data-ask]");
  ask.href = UF.waLink(`Olá! Tenho uma dúvida sobre este produto: ${p.name}`);
  ask.target = "_blank"; ask.rel = "noopener";

  $("[data-share]").addEventListener("click", async () => {
    try {
      if (navigator.share) await navigator.share({ title: document.title, url: location.href });
      else { await navigator.clipboard.writeText(location.href); UF.toast(`${icon("check")}<span>Link copiado.</span>`); }
    } catch { /* compartilhamento cancelado */ }
  });

  /* ---------- Abas ---------- */
  const tabs = $$("[role=tab]");
  const select = (tab, focus) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute("aria-selected", on);
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
    });
    if (focus) tab.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => select(t));
    t.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") select(tabs[(i + 1) % tabs.length], true);
      if (e.key === "ArrowLeft") select(tabs[(i - 1 + tabs.length) % tabs.length], true);
    });
  });

  /* ---------- Relacionados ---------- */
  UF.collections.related = UF.products.filter((x) => x.cat === p.cat && x.id !== p.id).slice(0, 10).map((x) => x.id);
  $("[data-related-kicker]").textContent = `Mais em ${cat.name}`;
  $("[data-related-link]").href = catUrl(cat.slug);

  /* ---------- Barra fixa (mobile) ---------- */
  $("[data-sticky-name]").textContent = p.name;
  $("[data-sticky-price]").textContent = brl(pix(p.card, p));
  const sticky = $(".sticky-buy");
  const buyRow = $(".buy-row");
  document.body.classList.add("has-sticky-buy");
  const updateSticky = () => sticky.classList.toggle("is-visible", buyRow.getBoundingClientRect().bottom < 0);
  window.addEventListener("scroll", updateSticky, { passive: true });
  updateSticky();
};
