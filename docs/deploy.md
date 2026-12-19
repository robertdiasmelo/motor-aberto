# Deploy e operação — Cloudflare Pages

O site é 100% estático (Vite build em `apps/web/dist`) e é publicado no **Cloudflare Pages** pelo workflow [`.github/workflows/deploy-pages.yml`](../.github/workflows/deploy-pages.yml). Não há backend, banco ou variável de runtime: conteúdo, catálogo e GLBs vão no build.

## Pré-requisitos (uma vez por conta/repositório)

1. Criar o projeto `motor-aberto` no Cloudflare Pages (Direct Upload) — o workflow usa `wrangler pages deploy`, então não é necessário conectar o repositório pelo dashboard.
2. GitHub → Settings → Secrets and variables → Actions:
   - `CLOUDFLARE_API_TOKEN`: token com permissão **Accounts → Cloudflare Pages → Edit**.
   - `CLOUDFLARE_ACCOUNT_ID`: ID da conta Cloudflare.
3. Branch de produção do projeto: `main`. Pull requests e branches geram deployments de preview com URL própria; `main` publica produção.
4. Opcional: domínio próprio em **Pages → Custom domains**. Ao mudar o domínio, atualize `canonical`, Open Graph, `robots.txt` e `sitemap.xml` em `apps/web/index.html` e `apps/web/public/`.

Sem os segredos configurados o job de deploy falha e não afeta o CI de qualidade (`.github/workflows/ci.yml`).

## Fluxo

- **Push/PR:** o workflow de deploy roda `pnpm install --frozen-lockfile` e `pnpm build` e publica `apps/web/dist` com `--branch=<branch>`.
- **Produção:** `main` → `--branch=main`; o Cloudflare Pages associa a `main` ao ambiente de produção.
- **Rollback:** no dashboard do Pages, abrir **Deployments**, escolher uma publicação anterior e **Rollback**. Como o service worker é versionado pelo hash dos assets, clientes que já têm o app recebem a atualização na próxima visita e veem o aviso “Nova versão disponível”.
- **Preview local do build:** `pnpm build && pnpm --filter @motor-aberto/web preview --host 127.0.0.1 --port 4173`.

## Headers, cache e CSP

`apps/web/public/_headers` é copiado para `dist/_headers` e aplicado pelo Cloudflare Pages:

- CSP restritiva: scripts apenas do próprio domínio + `'wasm-unsafe-eval'` (necessário para o decoder Meshopt em WebAssembly); estilos inline permitidos para os estilos dinâmicos do React/R3F; `connect-src 'self' blob:` e `img-src 'self' data: blob:` porque o GLTFLoader converte as texturas embutidas dos GLBs em URLs `blob:` (sem `blob:` em `connect-src` os pneus e demais superfícies texturizadas ficam brancos só em produção); `frame-ancestors 'none'`; `object-src 'none'`. Se um novo recurso precisar de terceiro (analytics, fonte externa, CDN), a CSP **precisa** ser revista e justificada.
- HSTS, `X-Content-Type-Options`, `X-Frame-Options`, `Cross-Origin-Opener-Policy`, `Cross-Origin-Resource-Policy`, `Referrer-Policy` e `Permissions-Policy` (câmera/microfone/geolocalização bloqueados até existir AR/uso real).
- Cache: `assets/*` e `fonts/*` com hash no nome são `immutable` por 1 ano; `/sw.js` nunca é cacheado; `/models/*` revalida no HTTP (o cache offline fica por conta do service worker versionado); HTML revalida.

> Observação: `vite preview` não aplica `_headers`; para conferir headers use `pnpm dlx wrangler pages dev apps/web/dist` ou o preview do Cloudflare Pages. Não há como testar CSP só pelo servidor local do Vite.

## PWA e service worker

- `dist/sw.js` é gerado no build pelo plugin em `apps/web/vite.config.ts`: precache versionado de HTML, JS, CSS, fontes e ícones; cache em runtime dos GLBs em `/models/` e do índice OEM Nível 3 em `/catalog/` (carregado só ao abrir a consulta no modo Oficina).
- O registro ocorre só em produção (`import.meta.env.PROD`) em `apps/web/src/pwa.ts`.
- Testes E2E rodam contra o build de preview (não o dev server) para validar o service worker de verdade, incluindo recarga offline.
- Se o app mudar de estratégia de cache, incremente a lógica do plugin — o nome dos caches inclui o hash do build e limpa versões antigas no `activate`.

## Checklist rápido de release

1. `pnpm lint && pnpm typecheck && pnpm test && pnpm content:lint && pnpm test:e2e`
2. Confirmar que `pnpm build` gerou `apps/web/dist/sw.js`, `_headers`, `robots.txt` e `sitemap.xml`.
3. Abrir o preview do PR no celular e testar offline (avião) após a primeira visita.
4. Fazer merge em `main` e conferir o deployment de produção no Cloudflare Pages.
