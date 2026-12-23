/* Área da loja: abas extras do painel.
   - Avisos de chegada: quem pediu para ser avisado quando um produto esgotado voltar.
   - Banner da home: campanha que entra como primeiro destaque da página inicial.
   - Relatório: produtos mais vistos, mais postos no carrinho e mais pedidos.
   - Importar planilha: cadastra ou atualiza produtos a partir de um Excel (.xlsx) ou CSV.
   Chamado por admin.js (UF.initAdminExtra) depois do login. */
window.UF = window.UF || {};

UF.initAdminExtra = function ({ refresh }) {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const { brl, img, esc, productUrl } = UF.fmt;
  const icon = UF.icon;
  const C = UF.catalog;
  const S = UF.STORE;
  const byId = (id) => UF.products.find((p) => p.id === id);
  const shortName = (n) => String(n || "").split("|")[0].trim();
  const z = (n) => String(n).padStart(2, "0");
  const toLocalInput = (iso) => { const d = new Date(iso); return isNaN(d) ? "" : `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}T${z(d.getHours())}:${z(d.getMinutes())}`; };
  const dateBR = (iso) => new Date(iso).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "2-digit", hour: "2-digit", minute: "2-digit" });
  const phoneBR = (d) => { const s = String(d).replace(/^55/, ""); return s.length === 11 ? `(${s.slice(0, 2)}) ${s.slice(2, 7)}-${s.slice(7)}` : s.length === 10 ? `(${s.slice(0, 2)}) ${s.slice(2, 6)}-${s.slice(6)}` : d; };
  const siteUrl = (path) => new URL(path, location.href).href;
  const norm = (s) => String(s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

  /* ---------- Abas ---------- */
  const TITLES = {
    produtos: ["Produtos", "Cadastre produtos com foto, preço e promoção. O que você salva aparece na hora no site."],
    avisos: ["Avisos de chegada", "Clientes que pediram para ser avisados quando um produto esgotado voltar."],
    banner: ["Banner da home", "A campanha que aparece em primeiro lugar na página inicial."],
    relatorio: ["Relatório", "O que os clientes mais olham, colocam no carrinho e pedem pelo WhatsApp."],
    importar: ["Importar planilha", "Cadastre ou atualize vários produtos de uma vez com uma planilha do Excel."]
  };
  const tabs = $$("[data-admin-tab]");
  const loaded = {};
  function openTab(name, focus) {
    tabs.forEach((t) => { const on = t.dataset.adminTab === name; t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); });
    $$("[data-admin-panel]").forEach((p) => (p.hidden = p.dataset.adminPanel !== name));
    $("[data-admin-h1]").textContent = TITLES[name][0];
    $("[data-admin-sub]").textContent = TITLES[name][1];
    $("[data-admin-new]").hidden = name !== "produtos";
    if (name === "avisos") renderAlerts();
    if (name === "banner" && !loaded.banner) { loaded.banner = true; renderBannerForm(); }
    if (name === "relatorio") renderReport();
    if (name === "importar" && !loaded.importar) { loaded.importar = true; renderImport(); }
    history.replaceState(null, "", name === "produtos" ? location.pathname : `${location.pathname}?aba=${name}`);
  }
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => openTab(t.dataset.adminTab));
    t.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") openTab(tabs[(i + 1) % tabs.length].dataset.adminTab, true);
      if (e.key === "ArrowLeft") openTab(tabs[(i - 1 + tabs.length) % tabs.length].dataset.adminTab, true);
    });
  });

  /* =================== Avisos de chegada =================== */
  const alertsBox = $("[data-admin-panel=avisos]");
  let alertRows = [];
  async function loadAlerts() {
    const res = await C.alerts.list();
    alertRows = res.ok ? res.rows : [];
    const ready = alertRows.filter((a) => { const p = byId(a.product_id); return p && !p.out && !(a.variant && ((p.variants || []).find((v) => v.name === a.variant) || {}).out); });
    const badge = $("[data-alerts-count]");
    badge.textContent = ready.length;
    badge.hidden = !ready.length;
    badge.title = `${ready.length} pedido(s) de aviso de produtos que já voltaram ao estoque`;
    return res;
  }
  async function renderAlerts() {
    alertsBox.innerHTML = `<p class="admin-loading">Carregando avisos…</p>`;
    const res = await loadAlerts();
    if (!res.ok) { alertsBox.innerHTML = `<p class="form-error">${esc(res.error || "Não foi possível carregar os avisos.")}</p>`; return; }
    if (!alertRows.length) {
      alertsBox.innerHTML = `<div class="admin-empty">${icon("bell")}<p><strong>Nenhum aviso pendente.</strong><br>Quando um cliente pedir para ser avisado num produto esgotado, o pedido aparece aqui.</p></div>`;
      return;
    }
    const groups = new Map();
    alertRows.forEach((a) => {
      const k = `${a.product_id}|${a.variant || ""}`;
      if (!groups.has(k)) groups.set(k, { product: byId(a.product_id), id: a.product_id, variant: a.variant, people: [] });
      groups.get(k).people.push(a);
    });
    const list = [...groups.values()].map((g) => {
      const p = g.product;
      const vOut = p && g.variant ? ((p.variants || []).find((v) => v.name === g.variant) || {}).out : false;
      g.back = !!p && !p.out && !vOut;
      return g;
    }).sort((a, b) => Number(b.back) - Number(a.back) || b.people.length - a.people.length);
    alertsBox.innerHTML = `
      <p class="admin-hint">${icon("bell")} Quando o produto voltar, toque em <strong>Avisar no WhatsApp</strong>: abre a conversa com a mensagem pronta. Depois de avisar, remova o pedido.</p>
      ${list.map((g) => {
        const p = g.product;
        const name = p ? p.name : `Produto ${g.id} (excluído)`;
        const label = p && g.variant ? `${(p.variantLabel || "Opção")}: ${g.variant}` : "";
        return `<article class="alert-group${g.back ? " is-back" : ""}">
          <header class="alert-head">
            ${p ? `<img src="${img(p.img, 100)}" alt="">` : ""}
            <div><strong>${esc(shortName(name))}</strong>${label ? `<small>${esc(label)}</small>` : ""}
              <span class="achip ${g.back ? "achip--back" : ""}">${g.back ? "Voltou ao estoque: avise os clientes" : "Ainda esgotado"}</span></div>
            <span class="alert-count">${g.people.length} ${g.people.length === 1 ? "pessoa" : "pessoas"}</span>
          </header>
          <ul class="alert-people">${g.people.map((a) => {
            const msg = `Olá, ${a.name.split(" ")[0]}! Aqui é da ${S.name}. ${shortName(name)}${label ? ` (${label})` : ""} chegou! Veja aqui: ${siteUrl(productUrl(g.id))}`;
            return `<li><span><strong>${esc(a.name)}</strong><small>${esc(phoneBR(a.phone))} · pediu em ${esc(dateBR(a.created_at))}</small></span>
              <a class="btn btn--wa btn--sm" href="https://wa.me/${esc(a.phone)}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">${icon("whatsapp")} Avisar no WhatsApp</a>
              <button class="btn btn--ghost btn--sm" type="button" data-alert-del="${esc(String(a.id))}">Remover</button></li>`;
          }).join("")}</ul>
        </article>`;
      }).join("")}`;
  }
  alertsBox.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-alert-del]");
    if (!b) return;
    b.disabled = true;
    const id = isNaN(+b.dataset.alertDel) ? b.dataset.alertDel : +b.dataset.alertDel;
    const res = await C.alerts.remove(id);
    if (!res.ok) { b.disabled = false; return UF.toast(`<span><strong>Não foi possível remover.</strong><br>${esc(res.error || "")}</span>`); }
    renderAlerts();
  });

  /* =================== Banner da home =================== */
  const bannerBox = $("[data-admin-panel=banner]");
  let bannerImg = "";
  function resizeImage(file, max) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const im = new Image();
      im.onload = () => {
        const scale = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight));
        const cv = document.createElement("canvas");
        cv.width = Math.round(im.naturalWidth * scale); cv.height = Math.round(im.naturalHeight * scale);
        const ctx = cv.getContext("2d"); ctx.fillStyle = "#000"; ctx.fillRect(0, 0, cv.width, cv.height);
        ctx.drawImage(im, 0, 0, cv.width, cv.height);
        URL.revokeObjectURL(url);
        resolve(cv.toDataURL("image/jpeg", 0.8));
      };
      im.onerror = () => { URL.revokeObjectURL(url); reject(new Error("imagem inválida")); };
      im.src = url;
    });
  }
  function renderBannerForm() {
    const b = (UF.settings && UF.settings.banner) || {};
    bannerImg = b.img || "";
    const links = [["categoria.html?ofertas=1", "Página de ofertas"], ["pesca.html", "Monte seu kit"], ["categoria.html", "Catálogo completo"],
      ...UF.categories.map((c) => [`categoria.html?cat=${c.slug}`, `Categoria: ${c.name}`]), ...(UF.species || []).map((s) => [`pesca.html?especie=${s.slug}`, `Kit para ${s.name}`])];
    const custom = b.link && !links.some(([v]) => v === b.link);
    bannerBox.innerHTML = `
      <div class="banner-edit">
        <form class="admin-form banner-form" novalidate data-banner-form>
          <fieldset class="admin-group">
            <legend>Campanha</legend>
            <label class="switch"><input type="checkbox" name="active"${b.active ? " checked" : ""}><span class="switch-ui"></span><span><strong>Mostrar o banner na página inicial</strong><small>Entra como o primeiro destaque do carrossel. Desligado, a home volta ao normal.</small></span></label>
            <label class="field-row"><span>Chamada pequena</span><input name="kicker" maxlength="40" placeholder="Ex.: Só nesta semana" value="${esc(b.kicker || "")}"></label>
            <label class="field-row"><span>Título *</span><input name="title" maxlength="70" placeholder="Ex.: Semana do Tucunaré: até 20% OFF" value="${esc(b.title || "")}"></label>
            <label class="field-row"><span>Texto</span><textarea name="text" rows="2" maxlength="160" placeholder="Ex.: Iscas de superfície e carretilhas com desconto no PIX.">${esc(b.text || "")}</textarea></label>
            <div class="field-grid">
              <label class="field-row"><span>Texto do botão</span><input name="button" maxlength="30" placeholder="Ex.: Ver ofertas" value="${esc(b.button || "")}"></label>
              <label class="field-row"><span>O botão leva para</span><select name="linkSel">
                ${links.map(([v, l]) => `<option value="${esc(v)}"${b.link === v ? " selected" : ""}>${esc(l)}</option>`).join("")}
                <option value="custom"${custom ? " selected" : ""}>Outro link…</option></select></label>
            </div>
            <label class="field-row" ${custom ? "" : "hidden"} data-banner-custom><span>Link</span><input name="linkCustom" placeholder="produto.html?id=... ou https://..." value="${esc(custom ? b.link : "")}"></label>
          </fieldset>
          <fieldset class="admin-group">
            <legend>Imagem de fundo</legend>
            <p class="admin-hint">Foto na horizontal (ex.: 1600 × 900). O texto fica sobre ela, então prefira fotos mais escuras ou com espaço livre à esquerda.</p>
            <div class="banner-img" data-banner-img></div>
            <label class="btn btn--ghost btn--sm">${icon("upload")} Escolher foto<input type="file" accept="image/*" hidden data-banner-file></label>
          </fieldset>
          <fieldset class="admin-group">
            <legend>Período (opcional)</legend>
            <div class="field-grid">
              <label class="field-row"><span>Começa em</span><input name="start" type="datetime-local" value="${esc(b.start ? toLocalInput(b.start) : "")}"></label>
              <label class="field-row"><span>Termina em</span><input name="end" type="datetime-local" value="${esc(b.end ? toLocalInput(b.end) : "")}"></label>
            </div>
            <p class="admin-hint">Com datas, o banner aparece e some sozinho. Sem datas, fica até você desligar.</p>
          </fieldset>
          <p class="form-error" hidden data-banner-error></p>
          <div class="banner-actions"><button class="btn btn--primary" type="submit" data-icon="check">Salvar banner</button><span class="admin-hint" data-banner-status></span></div>
        </form>
        <aside class="banner-preview" aria-label="Prévia do banner"><p class="admin-preview-title">Prévia</p><div class="hero hero--preview"><div class="hero-frame" data-banner-preview></div></div></aside>
      </div>`;
    UF.hydrateIcons(bannerBox);
    const form = $("[data-banner-form]");
    const read = () => {
      const f = form.elements;
      const link = f.linkSel.value === "custom" ? f.linkCustom.value.trim() : f.linkSel.value;
      const toIso = (v) => (v ? new Date(v).toISOString() : null);
      return { active: f.active.checked, kicker: f.kicker.value.trim(), title: f.title.value.trim(), text: f.text.value.trim(), button: f.button.value.trim(), link, img: bannerImg, start: toIso(f.start.value), end: toIso(f.end.value) };
    };
    const paint = () => {
      const b2 = read();
      $("[data-banner-img]").innerHTML = bannerImg ? `<img src="${esc(img(bannerImg, 600))}" alt="Imagem do banner"><button type="button" class="btn btn--ghost btn--sm" data-banner-noimg>Tirar foto</button>` : `<p class="admin-hint">Sem foto: o banner usa o fundo escuro da loja.</p>`;
      $("[data-banner-preview]").innerHTML = UF.bannerSlideHTML({ ...b2, title: b2.title || "Título do banner" }, true);
      const st = $("[data-banner-status]");
      st.textContent = !b2.active ? "Desligado: não aparece no site." : UF.bannerActive({ ...b2, title: b2.title || "x" }) ? "Ligado: aparece no site." : "Ligado, mas fora do período escolhido.";
    };
    form.addEventListener("input", (e) => { if (e.target.name === "linkSel") $("[data-banner-custom]").hidden = e.target.value !== "custom"; paint(); });
    form.addEventListener("change", paint);
    bannerBox.addEventListener("click", (e) => { if (e.target.closest("[data-banner-noimg]")) { bannerImg = ""; paint(); } });
    $("[data-banner-file]").addEventListener("change", async (e) => {
      const file = e.target.files[0]; e.target.value = "";
      if (!file) return;
      try { bannerImg = await resizeImage(file, 1600); paint(); } catch { UF.toast(`<span><strong>Não consegui abrir a foto.</strong><br>Use JPG ou PNG.</span>`); }
    });
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const err = $("[data-banner-error]");
      const fail = (m) => { err.textContent = m; err.hidden = !m; };
      const b2 = read();
      if (b2.active && !b2.title) { form.elements.title.focus(); return fail("Dê um título ao banner."); }
      if (b2.start && b2.end && Date.parse(b2.end) <= Date.parse(b2.start)) return fail("O fim precisa ser depois do começo.");
      if (b2.link && !/^(https?:\/\/|[\w-]+\.html)/i.test(b2.link)) return fail("Link inválido. Use um endereço do site (ex.: produto.html?id=...) ou começando com https://");
      fail("");
      const btn = form.querySelector("[type=submit]");
      btn.disabled = true;
      try {
        if (/^data:/.test(bannerImg) && C.online) { bannerImg = await C.uploadPhoto(bannerImg); b2.img = bannerImg; }
        const res = await C.setSetting("banner", b2);
        if (!res.ok) throw new Error(res.error || "Não foi possível salvar.");
        UF.toast(`${icon("check")}<span><strong>Banner salvo.</strong><br>${b2.active ? "Já aparece na página inicial." : "Está desligado."}</span><a href="index.html" target="_blank" rel="noopener">Ver</a>`);
      } catch (er) { fail(er.message || String(er)); }
      btn.disabled = false;
      paint();
    });
    paint();
  }

  /* =================== Relatório =================== */
  const reportBox = $("[data-admin-panel=relatorio]");
  let reportDays = 30;
  async function renderReport() {
    reportBox.innerHTML = `<p class="admin-loading">Calculando…</p>`;
    const res = await C.report(reportDays);
    if (!res.ok) { reportBox.innerHTML = `<p class="form-error">${esc(res.error || "Não foi possível carregar o relatório.")}</p>`; return; }
    const rows = res.rows.map((r) => ({ ...r, p: byId(r.product_id) })).filter((r) => r.p);
    const sum = (k) => rows.reduce((t, r) => t + (r[k] || 0), 0);
    const top = (k) => rows.filter((r) => r[k] > 0).sort((a, b) => b[k] - a[k]).slice(0, 10);
    const bars = (k, unit) => {
      const list = top(k);
      if (!list.length) return `<p class="admin-hint">Ainda sem dados neste período.</p>`;
      const max = list[0][k];
      return `<ol class="report-list">${list.map((r) => `<li>
        <a href="${productUrl(r.p.id)}" target="_blank" rel="noopener"><img src="${img(r.p.img, 120)}" alt=""><span>${esc(shortName(r.p.name))}</span></a>
        <span class="report-bar"><span style="width:${Math.max(4, Math.round((r[k] / max) * 100))}%"></span></span>
        <strong>${r[k]} ${unit === "visitas" && r[k] === 1 ? "visita" : unit}</strong></li>`).join("")}</ol>`;
    };
    // Muito visto e pouco pedido: candidato a rever preço, foto ou descrição
    const look = rows.filter((r) => r.views >= 5 && r.orders === 0).sort((a, b) => b.views - a.views).slice(0, 5);
    const views = sum("views"), carts = sum("carts"), orders = sum("orders");
    reportBox.innerHTML = `
      <div class="report-head">
        <label>Período <select data-report-days>${[7, 30, 90].map((d) => `<option value="${d}"${d === reportDays ? " selected" : ""}>Últimos ${d} dias</option>`).join("")}</select></label>
        <button class="btn btn--ghost btn--sm" type="button" data-report-reload>Atualizar</button>
      </div>
      <section class="admin-stats" aria-label="Totais do período">
        <div class="astat"><span class="astat-icon">${icon("search")}</span><strong>${views}</strong><span>Visitas a produtos</span></div>
        <div class="astat"><span class="astat-icon">${icon("bag")}</span><strong>${carts}</strong><span>Itens postos no carrinho</span></div>
        <div class="astat"><span class="astat-icon">${icon("whatsapp")}</span><strong>${orders}</strong><span>Itens pedidos no WhatsApp</span></div>
        <div class="astat"><span class="astat-icon">${icon("chart")}</span><strong>${views ? Math.min(100, Math.round((carts / views) * 100)) : 0}%</strong><span>Das visitas viram carrinho</span></div>
      </section>
      <div class="report-grid">
        <section class="report-card"><h2>${icon("search")} Mais vistos</h2>${bars("views", "visitas")}</section>
        <section class="report-card"><h2>${icon("bag")} Mais postos no carrinho</h2>${bars("carts", "un.")}</section>
        <section class="report-card"><h2>${icon("whatsapp")} Mais pedidos no WhatsApp</h2>${bars("orders", "un.")}</section>
        <section class="report-card"><h2>${icon("support")} Muito vistos, sem pedido</h2>${look.length
          ? `<ul class="report-look">${look.map((r) => `<li><a href="${productUrl(r.p.id)}" target="_blank" rel="noopener">${esc(shortName(r.p.name))}</a><small>${r.views} visitas · ${r.carts} no carrinho</small></li>`).join("")}</ul><p class="admin-hint">Vale conferir preço, foto e descrição desses produtos.</p>`
          : `<p class="admin-hint">Nenhum produto com muitas visitas e sem pedidos.</p>`}</section>
      </div>
      <p class="admin-hint report-note">"Pedidos" conta os itens enviados ao WhatsApp pelo carrinho; a venda em si é confirmada na conversa. As contagens não guardam quem visitou.</p>`;
  }
  reportBox.addEventListener("change", (e) => { if (e.target.matches("[data-report-days]")) { reportDays = +e.target.value; renderReport(); } });
  reportBox.addEventListener("click", (e) => { if (e.target.closest("[data-report-reload]")) renderReport(); });

  /* =================== Importar planilha =================== */
  const importBox = $("[data-admin-panel=importar]");
  const COLS = [
    ["codigo", "Código (deixe vazio para produto novo; use o código do painel para atualizar)"],
    ["nome", "Nome do produto *"], ["marca", "Marca"], ["categoria", `Categoria * (${UF.categories.map((c) => c.name).join(", ")})`],
    ["tipo", "Tipo (ex.: Superfície, Carretilha, Água doce)"], ["preco", "Preço no cartão *"], ["preco_promocional", "Preço promocional (opcional)"],
    ["desconto_pix", "Desconto no PIX em % (opcional, padrão da loja se vazio)"], ["foto", "Link da foto (https://...) * para produto novo"],
    ["estoque", "Disponível? (sim/não)"], ["destaque", "Destacar na home? (sim/não)"], ["descricao", "Descrição"]
  ];
  const ALIASES = { codigo: ["codigo", "cod", "id", "sku"], nome: ["nome", "produto", "name"], marca: ["marca", "brand"], categoria: ["categoria", "category"], tipo: ["tipo", "type", "subcategoria"],
    preco: ["preco", "preco cartao", "preco_cartao", "valor", "price"], preco_promocional: ["preco_promocional", "preco promocional", "promocao", "promo"], desconto_pix: ["desconto_pix", "desconto pix", "pix"],
    foto: ["foto", "imagem", "image", "foto_url", "link da foto"], estoque: ["estoque", "disponivel", "em estoque"], destaque: ["destaque", "destacar"], descricao: ["descricao", "description"] };
  let parsed = [];
  function csvParse(text) {
    text = text.replace(/^﻿/, "");
    const first = text.split(/\r?\n/)[0] || "";
    const sep = (first.match(/;/g) || []).length >= (first.match(/,/g) || []).length ? ";" : ",";
    const rows = []; let row = [], cell = "", q = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (q) { if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; continue; }
      if (ch === '"') q = true;
      else if (ch === sep) { row.push(cell); cell = ""; }
      else if (ch === "\n" || ch === "\r") { if (ch === "\r" && text[i + 1] === "\n") i++; row.push(cell); rows.push(row); row = []; cell = ""; }
      else cell += ch;
    }
    if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
    return rows.filter((r) => r.some((c) => String(c).trim() !== ""));
  }
  const money = (v) => {
    if (typeof v === "number") return Math.round(v * 100) / 100;
    let t = String(v || "").trim().replace(/[^\d,.]/g, "");
    if (!t) return NaN;
    if (t.includes(",")) t = t.replace(/\./g, "").replace(",", ".");
    return Math.round(parseFloat(t) * 100) / 100;
  };
  const yes = (v, d) => { const s = norm(v); if (!s) return d; return ["sim", "s", "1", "true", "x", "disponivel", "yes"].includes(s) ? true : ["nao", "n", "0", "false", "esgotado", "no"].includes(s) ? false : d; };
  function toProducts(rows) {
    if (rows.length < 2) return [];
    const head = rows[0].map(norm);
    const col = {};
    Object.entries(ALIASES).forEach(([k, names]) => { const i = head.findIndex((h) => names.includes(h)); if (i >= 0) col[k] = i; });
    const get = (r, k) => (col[k] === undefined ? "" : r[col[k]] ?? "");
    return rows.slice(1).map((r, n) => {
      const line = n + 2;
      const errors = [];
      const code = norm(get(r, "codigo"));
      const existing = code ? byId(code) : null;
      const base = existing ? JSON.parse(JSON.stringify(existing)) : {};
      const name = String(get(r, "nome")).trim() || base.name || "";
      if (!name) errors.push("sem nome");
      const catTxt = norm(get(r, "categoria"));
      const cat = catTxt ? (UF.categories.find((c) => norm(c.slug) === catTxt || norm(c.name) === catTxt || norm(c.name).startsWith(catTxt)) || {}).slug : base.cat;
      if (!cat) errors.push(catTxt ? `categoria "${get(r, "categoria")}" não existe` : "sem categoria");
      const priceRaw = get(r, "preco");
      const price = priceRaw === "" && existing ? (existing.list || existing.card) : money(priceRaw);
      if (!(price > 0)) errors.push("preço inválido");
      const promoRaw = get(r, "preco_promocional");
      const promo = promoRaw === "" ? NaN : money(promoRaw);
      if (promoRaw !== "" && !(promo > 0 && promo < price)) errors.push("preço promocional precisa ser menor que o preço");
      const photo = String(get(r, "foto")).trim();
      if (photo && !/^https?:\/\/\S+$/i.test(photo)) errors.push("link da foto inválido");
      if (!photo && !existing) errors.push("produto novo precisa do link da foto");
      if (code && !existing) errors.push(`código ${code.toUpperCase()} não existe no catálogo`);
      const p = { ...base, name, cat };
      const brand = String(get(r, "marca")).trim(); if (brand) p.brand = brand; else if (!existing) p.brand = S.name;
      const type = String(get(r, "tipo")).trim(); if (type) p.type = type;
      if (price > 0) {
        if (promo > 0 && promo < price) { p.card = promo; p.list = price; }
        else if (promoRaw !== "" || priceRaw !== "") { p.card = price; delete p.list; delete p.promoEnd; delete p.promoQty; }
      }
      const pixTxt = String(get(r, "desconto_pix")).replace("%", "").replace(",", ".").trim();
      if (pixTxt !== "") { const v = parseFloat(pixTxt); if (v >= 0 && v <= 90) p.pix = v; else errors.push("desconto no PIX fora de 0 a 90"); }
      if (photo) { p.img = photo; if (p.imgs && p.imgs.length) p.imgs = [photo, ...p.imgs.filter((x) => x !== photo)].slice(0, 4); }
      const st = yes(get(r, "estoque"), existing ? !existing.out : true); if (st) delete p.out; else p.out = true;
      const ft = yes(get(r, "destaque"), existing ? !!existing.featured : false); if (ft) p.featured = true; else delete p.featured;
      const desc = String(get(r, "descricao")).trim(); if (desc) p.desc = desc;
      return { line, p, existing: !!existing, errors };
    });
  }
  function renderImport() {
    importBox.innerHTML = `
      <div class="import-intro">
        <ol class="import-steps">
          <li><strong>Baixe o modelo</strong> e abra no Excel (ou Google Planilhas).</li>
          <li><strong>Preencha uma linha por produto.</strong> Para atualizar um produto que já existe, coloque o código dele (aparece no painel, ex.: R-STICK).</li>
          <li><strong>Salve</strong> como Excel (.xlsx) ou CSV e envie aqui. Antes de gravar, você confere tudo.</li>
        </ol>
        <div class="import-actions">
          <button class="btn btn--ghost" type="button" data-import-model>${icon("arrow-down")} Baixar modelo</button>
          <label class="btn btn--primary">${icon("upload")} Enviar planilha<input type="file" accept=".xlsx,.xls,.csv,text/csv" hidden data-import-file></label>
        </div>
        <details class="import-cols"><summary>Colunas da planilha</summary><ul>${COLS.map(([k, d]) => `<li><code>${k}</code> ${esc(d)}</li>`).join("")}</ul></details>
      </div>
      <div data-import-result></div>`;
    UF.hydrateIcons(importBox);
  }
  importBox.addEventListener("click", (e) => {
    if (e.target.closest("[data-import-model]")) {
      const ex = [
        ["", "Isca Exemplo Popper 9cm | Azul", "Rassi", "Iscas Artificiais", "Superfície", "59,90", "", "5", "https://exemplo.com/foto-popper.jpg", "sim", "não", "Popper com nado barulhento."],
        ["R-STICK", "", "", "", "", "79,90", "69,90", "", "", "sim", "", ""]
      ];
      const csv = "﻿" + [COLS.map((c) => c[0]), ...ex].map((r) => r.map((c) => (/[;"\n]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c)).join(";")).join("\r\n");
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
      a.download = "modelo-produtos-rassi.csv";
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    }
    if (e.target.closest("[data-import-go]")) runImport();
  });
  importBox.addEventListener("change", async (e) => {
    if (!e.target.matches("[data-import-file]")) return;
    const file = e.target.files[0]; e.target.value = "";
    if (!file) return;
    const out = $("[data-import-result]");
    out.innerHTML = `<p class="admin-loading">Lendo ${esc(file.name)}…</p>`;
    let rows;
    try {
      if (/\.(xlsx|xls)$/i.test(file.name)) {
        // Leitor de Excel (SheetJS), baixado só quando precisa
        const XLSX = await import("https://cdn.sheetjs.com/xlsx-0.20.3/package/xlsx.mjs");
        const wb = XLSX.read(await file.arrayBuffer(), { type: "array" });
        rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, raw: true, defval: "" });
      } else rows = csvParse(await file.text());
    } catch (err) {
      out.innerHTML = `<p class="form-error">Não consegui ler a planilha (${esc(err.message || String(err))}). Salve como .xlsx ou CSV e tente de novo.</p>`;
      return;
    }
    parsed = toProducts(rows).slice(0, 500);
    if (!parsed.length) { out.innerHTML = `<p class="form-error">A planilha está vazia ou sem a linha de títulos (codigo, nome, categoria, preco...). Use o modelo.</p>`; return; }
    const ok = parsed.filter((r) => !r.errors.length);
    out.innerHTML = `
      <div class="import-summary"><strong>${parsed.length} linhas</strong> · ${((n) => `${n} ${n === 1 ? "novo" : "novos"}`)(ok.filter((r) => !r.existing).length)} · ${((n) => `${n} ${n === 1 ? "atualização" : "atualizações"}`)(ok.filter((r) => r.existing).length)} · <span class="${parsed.length - ok.length ? "is-bad" : ""}">${parsed.length - ok.length} com erro</span></div>
      <div class="import-table-wrap"><table class="import-table">
        <thead><tr><th>Linha</th><th>Produto</th><th>Categoria</th><th>Preço</th><th>Situação</th></tr></thead>
        <tbody>${parsed.map((r) => `<tr class="${r.errors.length ? "is-bad" : ""}">
          <td>${r.line}</td><td>${esc(shortName(r.p.name) || "—")}</td><td>${esc((UF.categories.find((c) => c.slug === r.p.cat) || {}).name || "—")}</td>
          <td>${r.p.card ? `${r.p.list ? `<s>${brl(r.p.list)}</s> ` : ""}${brl(r.p.card)}` : "—"}</td>
          <td>${r.errors.length ? `Erro: ${esc(r.errors.join("; "))}` : r.existing ? "Atualiza o produto" : "Novo produto"}</td></tr>`).join("")}</tbody>
      </table></div>
      ${ok.length ? `<button class="btn btn--primary" type="button" data-import-go>${icon("check")} Gravar ${ok.length} ${ok.length === 1 ? "produto" : "produtos"}</button>` : ""}
      ${parsed.length - ok.length ? `<p class="admin-hint">As linhas com erro ficam de fora. Corrija na planilha e envie de novo quando quiser.</p>` : ""}
      <p class="admin-hint" data-import-progress></p>`;
  });
  async function runImport() {
    const ok = parsed.filter((r) => !r.errors.length);
    const btn = $("[data-import-go]");
    const prog = $("[data-import-progress]");
    btn.disabled = true;
    let done = 0; const fails = [];
    for (const r of ok) {
      const p = r.p;
      if (!p.id) p.id = C.newId(p.name);
      prog.textContent = `Gravando ${done + 1} de ${ok.length}…`;
      const res = await C.save(p);
      if (res.ok) done += 1; else fails.push(`linha ${r.line}: ${res.error || "erro"}`);
    }
    refresh();
    prog.innerHTML = `<strong>${done} de ${ok.length} gravados.</strong>${fails.length ? `<br>Não gravados: ${esc(fails.join(" | "))}` : " Já estão no site."}`;
    btn.hidden = true;
    UF.toast(`${icon("check")}<span><strong>Planilha importada</strong><br>${done} produtos gravados.</span>`);
  }

  /* ---------- Começo ---------- */
  loadAlerts();
  const start = new URLSearchParams(location.search).get("aba");
  if (start && TITLES[start]) openTab(start);
};
