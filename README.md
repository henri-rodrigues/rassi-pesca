# Rassi Pesca · catálogo com pedido pelo WhatsApp

Site estático (HTML, CSS e JS, sem build) para a Rassi | Artigos para Pesca, de Ribeirão Preto.
O cliente navega pelo catálogo, monta o carrinho e finaliza no WhatsApp da loja com o pedido pronto.
A equipe da loja cadastra os produtos na **Área da loja** (`painel.html`), com login.

## Como funciona

| Parte | Onde |
|---|---|
| Páginas | `index.html`, `categoria.html`, `produto.html`, `painel.html` (Área da loja) |
| Dados da loja (WhatsApp, endereço, PIX, parcelas) e catálogo inicial | `assets/js/data.js` |
| Conexão com o banco | `assets/js/config.js` |
| Catálogo (banco ou navegador) | `assets/js/catalog.js` |
| Área da loja | `assets/js/admin.js` |
| Banco (Supabase) | `supabase/schema.sql`, `supabase/seed.sql`, `supabase/equipe.sql` |
| Publicação | `.github/workflows/pages.yml` (GitHub Pages) |

O site tem dois modos, escolhidos pelo `config.js`:

- **Supabase** (`UF.SUPABASE` preenchido): os produtos vêm do banco, a Área da loja pede e-mail e senha de alguém da equipe, e as fotos vão para o Storage.
- **Demonstração** (`config.js` vazio): sem login, o que se cadastra fica só no navegador.

Carrinho e cadastro de clientes continuam no navegador de cada cliente (por enquanto).

## Banco de dados (Supabase)

Um projeto para desenvolvimento agora; outro, igual, para produção depois.

1. Em supabase.com, crie um projeto (ex.: `rassi-pesca-dev`), região São Paulo.
2. **SQL Editor > New query**: cole e rode `supabase/schema.sql`. Depois, rode `supabase/seed.sql` (56 produtos iniciais).
3. **Authentication > Users > Add user > Create new user**: e-mail e senha de quem vai usar a Área da loja, com "Auto Confirm User" marcado.
4. Edite o e-mail em `supabase/equipe.sql` e rode no SQL Editor: isso dá acesso de equipe a esse usuário.
5. **Authentication > Sign In / Providers**: desligue "Allow new users to sign up" (só a loja cria usuários).
6. Copie para `assets/js/config.js` a **Project URL** e a chave **anon / publishable**. Essa chave é pública e pode ficar no código. A chave **service_role / secret** nunca vai para o site.

Segurança: quem protege os dados são as regras do banco (RLS em `schema.sql`). Qualquer pessoa lê os produtos; só usuários da tabela `staff` cadastram, editam, excluem e enviam fotos.

## Rodar no computador

```powershell
powershell -ExecutionPolicy Bypass -File .claude/serve.ps1
```

Depois abra http://127.0.0.1:5510.

## Publicar (GitHub Pages)

1. No repositório: **Settings > Pages > Build and deployment > Source: GitHub Actions**.
2. Cada push na branch `main` publica o site em `https://<usuario>.github.io/<repositorio>/`.
3. Enquanto for demonstração, o site sai com a faixa "Demonstração" e com `noindex`, para não aparecer no Google.

### Produção

1. Crie outro projeto no Supabase (ex.: `rassi-pesca`) e repita os passos do banco.
2. Em **Settings > Secrets and variables > Actions > Variables**, crie `SUPABASE_URL` e `SUPABASE_ANON_KEY` com os dados do projeto de produção, e `SITE_MODE` = `producao`.
3. A publicação passa a usar o banco de produção, sem a faixa e liberada para o Google. O `config.js` do repositório continua apontando para o banco de desenvolvimento.

## Ferramentas

- `.claude/build-seed.ps1`: gera `supabase/seed.sql` a partir de `data.js`.
- `.claude/build-single.ps1`: gera uma demonstração em arquivo único (offline, sem banco).
- `.claude/test-admin.html`: teste automático da Área da loja no modo demonstração.
- `.claude/gen-demo.mjs`: gera o catálogo de demonstração (255 produtos fictícios com fotos ilustradas em `assets/img/demo/`), o bloco DEMO de `data.js` e `supabase/demo.sql` (produtos, visitas, pedidos, avisos e banner de exemplo). Na versão final, com os produtos da loja, apague o bloco DEMO e essas fotos.
