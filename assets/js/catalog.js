/* Catálogo: de onde vêm os produtos do site e para onde vão as alterações da Área da loja.
   Dois modos, escolhidos por assets/js/config.js:
   - Supabase (UF.SUPABASE com url e anonKey): produtos lidos do banco; a Área da loja exige login
     de alguém da equipe e grava no banco. Fotos vão para o Storage (bucket "produtos").
   - Demonstração (sem config, como no arquivo único): catálogo de data.js + alterações guardadas
     no navegador (localStorage "rassi-admin" = { products: [...], removed: [ids] }).
   Além dos produtos: avisos de chegada (alerts), configurações do site (settings, ex.: banner)
   e estatísticas (track/report). No modo demonstração tudo isso fica no localStorage.
   As páginas esperam UF.catalog.ready antes de montar a tela.
   Carregar depois de data.js (e config.js) e antes de main.js. */
window.UF = window.UF || {};

(() => {
  "use strict";
  const KEY = "rassi-admin";
  const SB = UF.SUPABASE || {};
  const ONLINE = !!(SB.url && SB.anonKey);
  const BUCKET = "produtos";
  const clone = (v) => JSON.parse(JSON.stringify(v));
  const base = { products: clone(UF.products), collections: clone(UF.collections) };
  const baseIds = new Set(base.products.map((p) => p.id));
  UF.settings = UF.settings || {};
  const ls = {
    get(k, d) { try { const v = localStorage.getItem("rassi-" + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem("rassi-" + k, JSON.stringify(v)); return true; } catch { return false; } }
  };
  // Resumo das estatísticas: { product_id, views, carts, orders }
  const summarize = (events, days) => {
    const since = Date.now() - days * 864e5;
    const map = new Map();
    events.filter((e) => Date.parse(e.created_at) > since).forEach((e) => {
      const r = map.get(e.product_id) || { product_id: e.product_id, views: 0, carts: 0, orders: 0 };
      if (e.kind === "view") r.views += 1;
      if (e.kind === "cart") r.carts += e.qty || 1;
      if (e.kind === "order") r.orders += e.qty || 1;
      map.set(e.product_id, r);
    });
    return [...map.values()];
  };

  /* ---------- Produto do site <-> linha da tabela products ---------- */
  const MAPPED = ["id", "name", "brand", "cat", "type", "img", "imgs", "card", "list", "tag", "featured", "out", "desc", "len", "parts"];
  const num = (v) => (v == null || v === "" ? null : Number(v));
  function toRow(p) {
    const extra = {};
    Object.keys(p).forEach((k) => { if (!MAPPED.includes(k) && !k.startsWith("_")) extra[k] = p[k]; });
    return {
      id: p.id, name: p.name, brand: p.brand || null, category: p.cat, type: p.type || null,
      image: p.img, images: p.imgs && p.imgs.length > 1 ? p.imgs : null,
      price: p.card, list_price: p.list > p.card ? p.list : null, tag: p.tag || null,
      featured: !!p.featured, sold_out: !!p.out, description: p.desc || null,
      length_m: num(p.len), parts: num(p.parts), extra
    };
  }
  function fromRow(r) {
    const p = {
      ...(r.extra || {}),
      id: r.id, name: r.name, brand: r.brand, cat: r.category, type: r.type,
      img: r.image, imgs: r.images, card: num(r.price), list: num(r.list_price), tag: r.tag,
      featured: r.featured, out: r.sold_out, desc: r.description, len: num(r.length_m), parts: num(r.parts)
    };
    Object.keys(p).forEach((k) => { if (p[k] === null || p[k] === undefined || p[k] === "" || p[k] === false) delete p[k]; });
    // Editado no painel: atualizado bem depois de criado (o seed cria e atualiza no mesmo instante)
    Object.defineProperty(p, "_edited", { value: Date.parse(r.updated_at) - Date.parse(r.created_at) > 5000 });
    return p;
  }

  /* ---------- Monta UF.products, UF.collections e as contagens das categorias ---------- */
  // products: lista final; created: ids novos (mais novos primeiro); offers: ids postos em promoção
  // pelo painel (vão para o começo de Ofertas). Destaques vêm do campo featured.
  function publish(products, created, offers) {
    const exists = new Set(products.map((p) => p.id));
    const byId = new Map(products.map((p) => [p.id, p]));
    const cols = clone(base.collections);
    const front = (key, ids) => { cols[key] = [...new Set([...ids, ...(cols[key] || [])])]; };
    front("lancamentos", created);
    front("vitrine", products.filter((p) => p.featured).map((p) => p.id));
    front("ofertas", offers);
    Object.keys(cols).forEach((k) => {
      cols[k] = cols[k].filter((id) => exists.has(id));
      if (k === "ofertas") cols[k] = cols[k].filter((id) => byId.get(id).list > byId.get(id).card);
    });
    UF.products.length = 0;
    UF.products.push(...products);
    Object.keys(UF.collections).forEach((k) => delete UF.collections[k]);
    Object.assign(UF.collections, cols);
    UF.categories.forEach((c) => (c.count = products.filter((p) => p.cat === c.slug).length));
  }

  const newId = (name) => {
    const slug = String(name).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 28);
    return `n-${slug || "produto"}-${Date.now().toString(36).slice(-4)}`;
  };

  /* =================== Modo demonstração (navegador) =================== */
  function demoCatalog() {
    function read() {
      try {
        const v = JSON.parse(localStorage.getItem(KEY) || "null");
        if (v && Array.isArray(v.products) && Array.isArray(v.removed)) return v;
      } catch { /* dado inválido: ignora */ }
      return { products: [], removed: [] };
    }
    function apply() {
      const saved = read();
      const removed = new Set(saved.removed);
      const edits = new Map(saved.products.map((p) => [p.id, p]));
      const created = saved.products.filter((p) => !baseIds.has(p.id));
      const products = [...created, ...base.products.map((p) => edits.get(p.id) || p)].filter((p) => !removed.has(p.id));
      publish(products, created.map((p) => p.id), saved.products.filter((p) => p.list > p.card).map((p) => p.id));
    }
    function write(data) {
      try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { return false; }
      apply();
      return true;
    }
    apply();
    UF.settings = ls.get("settings", {});
    return {
      online: false,
      ready: Promise.resolve(),
      alerts: {
        async add(a) {
          const list = ls.get("alerts", []);
          list.unshift({ id: Date.now(), product_id: a.productId, variant: a.variant || null, name: a.name, phone: a.phone, created_at: new Date().toISOString() });
          return { ok: ls.set("alerts", list.slice(0, 500)) };
        },
        async list() { return { ok: true, rows: ls.get("alerts", []) }; },
        async remove(id) { ls.set("alerts", ls.get("alerts", []).filter((x) => x.id !== id)); return { ok: true }; }
      },
      async setSetting(key, value) { UF.settings[key] = value; return { ok: ls.set("settings", UF.settings) }; },
      track(productId, kind, qty = 1) {
        const list = ls.get("events", []);
        list.push({ product_id: productId, kind, qty, created_at: new Date().toISOString() });
        ls.set("events", list.slice(-3000));
      },
      async report(days = 30) { return { ok: true, rows: summarize(ls.get("events", []), days) }; },
      isEdited: (id) => read().products.some((p) => p.id === id),
      async save(product) {
        const data = read();
        data.products = [product, ...data.products.filter((p) => p.id !== product.id)];
        data.removed = data.removed.filter((id) => id !== product.id);
        return write(data) ? { ok: true } : { ok: false, error: "O navegador ficou sem espaço para as fotos. Use menos fotos ou exclua produtos que você cadastrou." };
      },
      async remove(id) {
        const data = read();
        data.products = data.products.filter((p) => p.id !== id);
        if (baseIds.has(id)) data.removed = [...new Set([...data.removed, id])];
        write(data);
        return { ok: true };
      },
      async uploadPhoto(dataUrl) { return dataUrl; }, // na demonstração a foto fica no próprio produto
      reset() { localStorage.removeItem(KEY); apply(); },
      exportData: async () => ({ app: "rassi-catalogo", version: 1, exportedAt: new Date().toISOString(), ...read() }),
      async importData(obj) {
        if (!obj || !Array.isArray(obj.products) || !Array.isArray(obj.removed)) return { ok: false };
        return { ok: write({ products: obj.products, removed: obj.removed }) };
      }
    };
  }

  /* =================== Modo Supabase =================== */
  function onlineCatalog() {
    const url = SB.url.replace(/\/+$/, "");
    let clientPromise = null;
    // supabase-js só é baixado quando precisa (login e gravação, na Área da loja)
    const client = () => (clientPromise ||= import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm")
      .then((m) => m.createClient(url, SB.anonKey, { auth: { persistSession: true, storageKey: "rassi-auth" } })));

    let rows = [];
    function apply() {
      const products = rows.map(fromRow);
      const created = rows.filter((r) => !baseIds.has(r.id)).map((r) => r.id);
      const offers = products.filter((p) => p.list > p.card && (p._edited || !baseIds.has(p.id))).map((p) => p.id);
      publish(products, created, offers);
    }
    // Leitura pública: chamadas simples à API do banco, sem baixar a biblioteca
    const H = { apikey: SB.anonKey };
    const settingsReady = fetch(`${url}/rest/v1/site_settings?select=key,value`, { headers: H })
      .then((r) => (r.ok ? r.json() : []))
      .then((list) => { list.forEach((s) => { UF.settings[s.key] = s.value; }); })
      .catch(() => { /* sem configurações: o site usa o padrão */ });
    // Envio público (aviso de chegada, estatística): grava sem ler de volta
    const post = (table, body, keepalive) => fetch(`${url}/rest/v1/${table}`, {
      method: "POST", keepalive: !!keepalive,
      headers: { ...H, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify(body)
    });
    const ready = fetch(`${url}/rest/v1/products?select=*&order=created_at.desc`, { headers: H })
      .then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
      .then((data) => { rows = data; apply(); return settingsReady; })
      .catch((err) => {
        // Sem banco (fora do ar, chave errada): mostra o catálogo de data.js para o site não ficar vazio
        console.warn("[catálogo] não consegui ler o Supabase, usando data.js:", err);
        api.error = err;
        publish(clone(base.products), [], []);
      });

    const friendly = (error) => {
      const m = String(error && (error.message || error.error_description || error) || "");
      if (/row-level security|permission|not authorized|403|401|JWT/i.test(m)) return "Sem permissão. Entre de novo com um usuário da equipe da loja.";
      if (/fetch|network/i.test(m)) return "Sem conexão com o banco. Confira a internet e tente de novo.";
      return `Não foi possível salvar: ${m}`;
    };
    const upsertLocal = (row) => { rows = [row, ...rows.filter((r) => r.id !== row.id)]; apply(); };

    const api = {
      online: true,
      ready,
      error: null,
      client,
      isEdited: (id) => !!(UF.products.find((p) => p.id === id) || {})._edited,
      alerts: {
        async add(a) {
          try {
            const r = await post("stock_alerts", { product_id: a.productId, variant: a.variant || null, name: a.name, phone: a.phone });
            return r.ok ? { ok: true } : { ok: false, error: "Não foi possível registrar agora. Tente de novo ou chame a loja no WhatsApp." };
          } catch { return { ok: false, error: "Sem conexão. Confira a internet e tente de novo." }; }
        },
        async list() {
          try {
            const sb = await client();
            const { data, error } = await sb.from("stock_alerts").select("*").order("created_at", { ascending: false });
            return error ? { ok: false, error: friendly(error) } : { ok: true, rows: data };
          } catch (e) { return { ok: false, error: friendly(e) }; }
        },
        async remove(id) {
          try {
            const sb = await client();
            const { error } = await sb.from("stock_alerts").delete().eq("id", id);
            return error ? { ok: false, error: friendly(error) } : { ok: true };
          } catch (e) { return { ok: false, error: friendly(e) }; }
        }
      },
      async setSetting(key, value) {
        try {
          const sb = await client();
          const { error } = await sb.from("site_settings").upsert({ key, value, updated_at: new Date().toISOString() });
          if (error) return { ok: false, error: friendly(error) };
          UF.settings[key] = value;
          return { ok: true };
        } catch (e) { return { ok: false, error: friendly(e) }; }
      },
      track(productId, kind, qty = 1) { post("product_events", { product_id: productId, kind, qty: Math.min(99, Math.max(1, qty)) }, true).catch(() => {}); },
      async report(days = 30) {
        try {
          const sb = await client();
          const { data, error } = await sb.rpc("product_report", { days });
          return error ? { ok: false, error: friendly(error) } : { ok: true, rows: data.map((r) => ({ ...r, views: +r.views, carts: +r.carts, orders: +r.orders })) };
        } catch (e) { return { ok: false, error: friendly(e) }; }
      },
      async signIn(email, password) {
        const sb = await client();
        const { error } = await sb.auth.signInWithPassword({ email: email.trim(), password });
        if (error) {
          if (/invalid/i.test(error.message)) return { ok: false, error: "E-mail ou senha incorretos." };
          if (/fetch|network/i.test(error.message) || !error.status) return { ok: false, error: "Sem conexão com o banco. Confira a internet e tente de novo." };
          if (/confirm/i.test(error.message)) return { ok: false, error: "Este e-mail ainda não foi confirmado no Supabase." };
          return { ok: false, error: error.message };
        }
        return api.session();
      },
      async signOut() { const sb = await client(); await sb.auth.signOut(); },
      // { ok, user, staff }: staff = está na tabela staff (só a própria linha é visível pela regra)
      async session() {
        const sb = await client();
        const { data } = await sb.auth.getSession();
        const user = data.session && data.session.user;
        if (!user) return { ok: false };
        const { data: s } = await sb.from("staff").select("name").eq("user_id", user.id).maybeSingle();
        return { ok: true, user, staff: !!s, name: (s && s.name) || user.email };
      },
      async save(product) {
        try {
          const sb = await client();
          const { data, error } = await sb.from("products").upsert(toRow(product)).select().single();
          if (error) return { ok: false, error: friendly(error) };
          upsertLocal(data);
          return { ok: true };
        } catch (e) { return { ok: false, error: friendly(e) }; }
      },
      async remove(id) {
        try {
          const sb = await client();
          const { error } = await sb.from("products").delete().eq("id", id);
          if (error) return { ok: false, error: friendly(error) };
          rows = rows.filter((r) => r.id !== id); apply();
          return { ok: true };
        } catch (e) { return { ok: false, error: friendly(e) }; }
      },
      // Recebe a foto já reduzida (data:image/jpeg) e devolve o link público no Storage
      async uploadPhoto(dataUrl) {
        if (!/^data:/.test(dataUrl)) return dataUrl;
        const sb = await client();
        const blob = await (await fetch(dataUrl)).blob();
        const path = `${new Date().toISOString().slice(0, 7)}/${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}.jpg`;
        const { error } = await sb.storage.from(BUCKET).upload(path, blob, { contentType: "image/jpeg", cacheControl: "31536000" });
        if (error) throw new Error(friendly(error));
        return sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
      },
      exportData: async () => ({ app: "rassi-catalogo", version: 2, exportedAt: new Date().toISOString(), rows }),
      // Aceita backup do banco ({ rows }) ou da demonstração ({ products, removed }): grava tudo no banco
      async importData(obj) {
        let list = null;
        if (obj && Array.isArray(obj.rows)) list = obj.rows.map(({ created_at, updated_at, ...r }) => r);
        else if (obj && Array.isArray(obj.products)) list = obj.products.map(toRow);
        if (!list) return { ok: false };
        try {
          const sb = await client();
          const { data, error } = await sb.from("products").upsert(list).select();
          if (error) return { ok: false, error: friendly(error) };
          data.forEach((r) => { rows = [r, ...rows.filter((x) => x.id !== r.id)]; });
          apply();
          return { ok: true, count: data.length };
        } catch (e) { return { ok: false, error: friendly(e) }; }
      }
    };
    return api;
  }

  // Object.assign (e não spread) para continuar o mesmo objeto que o modo atualiza (ex.: api.error)
  UF.catalog = Object.assign(ONLINE ? onlineCatalog() : demoCatalog(), {
    isBase: (id) => baseIds.has(id),
    isCustom: (id) => !baseIds.has(id),
    newId,
    toRow,
    fromRow
  });
})();
