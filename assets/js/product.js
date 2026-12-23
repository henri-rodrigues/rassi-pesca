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

  /* ---------- Estatística: produto visto (uma vez por visita) ---------- */
  try {
    const seen = JSON.parse(sessionStorage.getItem("rassi-viewed") || "[]");
    if (!seen.includes(p.id)) { UF.catalog.track && UF.catalog.track(p.id, "view"); sessionStorage.setItem("rassi-viewed", JSON.stringify([...seen, p.id].slice(-200))); }
  } catch { /* sem sessionStorage: não conta */ }

  /* ---------- Variações ---------- */
  const V = UF.variants;
  const variants = V.of(p);
  let chosen = null; // nome da variação escolhida
  if (variants.length) {
    const label = V.label(p);
    $(".buy-row").insertAdjacentHTML("beforebegin", `
      <div class="variant-pick" role="radiogroup" aria-label="${esc(label)}">
        <p class="variant-pick-head">${esc(label)}: <strong data-var-name></strong></p>
        <div class="variant-chips">${variants.map((v) => `
          <button type="button" class="variant-chip${v.out ? " is-out" : ""}${Number.isInteger(v.photo) ? " has-photo" : ""}" role="radio" aria-checked="false" data-var="${esc(v.name)}" title="${esc(v.name)}${v.out ? " (esgotado)" : ""}">
            ${Number.isInteger(v.photo) && V.photos(p)[v.photo] ? `<img src="${img(V.photos(p)[v.photo], 120)}" alt="">` : ""}<span>${esc(v.name)}</span>
          </button>`).join("")}
        </div>
      </div>`);
  }
  function choose(name) {
    const v = variants.find((x) => x.name === name);
    if (!v) return;
    chosen = v.name;
    $("[data-var-name]").textContent = v.name + (v.out ? " · esgotado" : "");
    $$("[data-var]").forEach((b) => { const on = b.dataset.var === v.name; b.classList.toggle("is-on", on); b.setAttribute("aria-checked", on); });
    if (Number.isInteger(v.photo) && V.photos(p)[v.photo]) {
      mainImg.src = img(V.photos(p)[v.photo], 800);
      $$("[data-thumb]").forEach((x) => { const on = +x.dataset.thumb === v.photo; x.classList.toggle("is-on", on); x.setAttribute("aria-pressed", on); });
    }
    updateBuy();
  }
  $$("[data-var]").forEach((b) => b.addEventListener("click", () => choose(b.dataset.var)));

  /* ---------- Quantidade e compra ---------- */
  const qty = $("[data-qty]");
  const clamp = (v) => Math.min(99, Math.max(1, v || 1));
  $("[data-qty-minus]").addEventListener("click", () => (qty.value = clamp(+qty.value - 1)));
  $("[data-qty-plus]").addEventListener("click", () => (qty.value = clamp(+qty.value + 1)));
  qty.addEventListener("change", () => (qty.value = clamp(parseInt(qty.value, 10))));
  $$("[data-buy]").forEach((b) => b.addEventListener("click", () => UF.addToCart(p.id, clamp(+qty.value), chosen)));
  $("[data-buy-now]").addEventListener("click", () => { if (unavailable()) return; UF.addToCart(p.id, clamp(+qty.value), chosen); UF.openCart(); });
  const unavailable = () => p.out || (chosen && (variants.find((x) => x.name === chosen) || {}).out);
  const buyLabels = $$("[data-buy]").map((b) => b.lastChild.textContent);
  function updateBuy() {
    const off = unavailable();
    const v = $(".pdp-meta .verified");
    if (v) { v.classList.toggle("is-out", !!off); v.lastChild.textContent = off ? (p.out ? "Esgotado no momento" : `${V.label(p)} esgotada`) : "Disponível na loja"; }
    $$("[data-buy], [data-buy-now], [data-qty-minus], [data-qty-plus], [data-qty]").forEach((b) => (b.disabled = !!off));
    $$("[data-buy]").forEach((b, k) => (b.lastChild.textContent = off ? " Esgotado" : buyLabels[k]));
    $("[data-ask]").lastChild.textContent = off ? " Avisar quando chegar" : " Tirar dúvida";
    renderNotify(off);
  }

  /* ---------- Me avise quando chegar ---------- */
  const me = (() => { try { return JSON.parse(localStorage.getItem("rassi-user") || "null") || {}; } catch { return {}; } })();
  $(".pdp-wa").insertAdjacentHTML("afterend", `<div class="notify" hidden data-notify></div>`);
  const notifyBox = $("[data-notify]");
  const doneKey = () => `${p.id}|${chosen || ""}`;
  const alreadyAsked = () => { try { return JSON.parse(localStorage.getItem("rassi-alerts-sent") || "[]").includes(doneKey()); } catch { return false; } };
  function renderNotify(off) {
    notifyBox.hidden = !off;
    if (!off) return;
    const what = chosen && !p.out ? `${V.label(p).toLowerCase()} ${chosen}` : "este produto";
    notifyBox.innerHTML = alreadyAsked()
      ? `<p class="notify-head">${icon("check")} Aviso registrado</p><p>Quando ${esc(what)} chegar, a loja te chama no WhatsApp.</p>`
      : `<p class="notify-head">${icon("bell")} Avise-me quando chegar</p>
        <p>Deixe seu nome e WhatsApp: a ${esc(S.name)} te chama quando ${esc(what)} voltar ao estoque.</p>
        <form class="notify-form" novalidate data-notify-form>
          <label class="field-row"><span>Seu nome</span><input name="nome" autocomplete="name" maxlength="80" required value="${esc(me.nome || "")}"></label>
          <label class="field-row"><span>WhatsApp com DDD</span><input name="whatsapp" type="tel" inputmode="tel" autocomplete="tel" placeholder="(16) 99999-9999" required value="${esc(me.whatsapp || "")}"></label>
          <p class="form-error" hidden data-notify-error></p>
          <button class="btn btn--dark btn--block" type="submit" data-icon="bell">Quero ser avisado</button>
          <small class="notify-legal">Usamos seu número só para este aviso.</small>
        </form>`;
    UF.hydrateIcons && UF.hydrateIcons(notifyBox);
  }
  notifyBox.addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = e.target;
    const nome = form.elements.nome.value.trim();
    let phone = form.elements.whatsapp.value.replace(/\D/g, "");
    const err = $("[data-notify-error]", form);
    const fail = (m) => { err.textContent = m; err.hidden = false; };
    if (nome.length < 2) return fail("Informe seu nome.");
    if (phone.length === 10 || phone.length === 11) phone = "55" + phone;
    if (!/^55\d{10,11}$/.test(phone)) return fail("Informe o WhatsApp com DDD, ex.: (16) 99999-9999.");
    const btn = form.querySelector("button[type=submit]");
    btn.disabled = true;
    const res = await UF.catalog.alerts.add({ productId: p.id, variant: chosen && !p.out ? chosen : null, name: nome, phone });
    btn.disabled = false;
    if (!res.ok) return fail(res.error || "Não foi possível registrar agora.");
    try { const list = JSON.parse(localStorage.getItem("rassi-alerts-sent") || "[]"); localStorage.setItem("rassi-alerts-sent", JSON.stringify([...list, doneKey()].slice(-100))); } catch { /* ignora */ }
    renderNotify(true);
    UF.toast(`${icon("check")}<span><strong>Pronto!</strong><br>Vamos te avisar no WhatsApp.</span>`);
  });

  const ask = $("[data-ask]");
  ask.href = UF.waLink(`Olá! Tenho uma dúvida sobre este produto: ${p.name}`);
  ask.target = "_blank"; ask.rel = "noopener";
  ask.addEventListener("click", (e) => {
    if (!unavailable()) return;
    e.preventDefault();
    notifyBox.scrollIntoView({ behavior: "smooth", block: "center" });
    const first = notifyBox.querySelector("input"); if (first) first.focus({ preventScroll: true });
  });
  if (variants.length) choose((variants.find((x) => !x.out) || variants[0]).name);
  else updateBuy();

  /* ---------- Kit: o que vem nele / Compre junto ---------- */
  const K = UF.kits;
  const short = (n) => esc(n.split("|")[0].trim());
  const kitItems = K.items(p);
  if (kitItems.length) {
    const sum = kitItems.reduce((s, x) => s + x.card, 0);
    $(".pdp-actions").insertAdjacentHTML("afterend", `
      <section class="kit-box" aria-labelledby="kit-title">
        <h2 class="kit-title" id="kit-title">${icon("bag")} O que vem neste kit</h2>
        <ul class="kit-list">${kitItems.map((x) => `
          <li><a href="${UF.fmt.productUrl(x.id)}"><img src="${img(x.img, 120)}" alt=""><span>${short(x.name)}</span></a><small>${brl(x.card)}</small></li>`).join("")}
        </ul>
        <p class="kit-sum">Separados: <s>${brl(sum)}</s> · no kit: <strong>${brl(p.card)}</strong>${sum > p.card ? ` · você economiza <strong>${brl(sum - p.card)}</strong>` : ""}</p>
      </section>`);
  }
  const combos = K.with(p.id).filter((k) => !k.out && k.id !== p.id);
  if (combos.length) {
    $(".pdp-actions").insertAdjacentHTML("afterend", combos.slice(0, 2).map((k) => {
      const items = K.items(k);
      const sum = items.reduce((s, x) => s + x.card, 0);
      return `<section class="combo" aria-label="Compre junto">
        <p class="combo-head">${icon("bolt")} Compre junto e economize${sum > k.card ? ` ${brl(sum - k.card)}` : ""}</p>
        <div class="combo-items">${items.map((x, n) => `${n ? `<span class="combo-plus" aria-hidden="true">+</span>` : ""}<a href="${UF.fmt.productUrl(x.id)}" title="${esc(x.name)}"><img src="${img(x.img, 120)}" alt="${esc(x.name)}"></a>`).join("")}</div>
        <p class="combo-name"><a href="${UF.fmt.productUrl(k.id)}">${esc(k.name)}</a></p>
        <div class="combo-foot">
          <div><small>${sum > k.card ? `de <s>${brl(sum)}</s> por` : "por"}</small><strong>${brl(pix(k.card, k))}</strong><small>no PIX</small></div>
          <button class="btn btn--primary btn--sm" type="button" data-add="${k.id}">${icon("bag")} Adicionar o kit</button>
        </div>
      </section>`;
    }).join(""));
  }

  // Link de compartilhar: p/<id>.html é gerada na publicação com foto, nome e preço (Open Graph),
  // então o WhatsApp mostra a prévia do produto. Quem abre o link cai nesta página.
  const shareUrl = /^https?:/.test(location.protocol) && !/^(localhost|127\.)/.test(location.hostname)
    ? new URL(`p/${encodeURIComponent(p.id)}.html`, location.href).href : location.href;
  $("[data-share]").addEventListener("click", async () => {
    try {
      if (navigator.share) await navigator.share({ title: p.name, text: `${p.name} na ${UF.STORE.name}`, url: shareUrl });
      else { await navigator.clipboard.writeText(shareUrl); UF.toast(`${icon("check")}<span>Link copiado.</span>`); }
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
