# Arquitetura

## Visão geral

```text
content/ (JSON versionado, um bundle por veículo)
   │  vehicles/catalog.json (ativos; planejados internos opcionais)
   │  vehicles/<vehicleId>/{vehicle,sources,systems,parts,procedures}
   │
   ├─ Zod schemas (packages/schema) — multi-trem de força
   │
   ├─ Loader + validador (packages/content)
   │     ├─ tools/content-lint (todos os ativos + manifesto)
   │     ├─ tools/content-tree
   │     ├─ tools/content-coverage (cobertura + inventário de lacunas)
   │     └─ testes (Vitest)
   │
   └─ apps/web (React + Vite, PWA)
         ├─ catálogo multi-veículo (?veiculo=<id>, seletor só com >1 ativo)
         ├─ onboarding guiado e ficha de peça
         ├─ viewer 3D por perfil de veículo (motor + carro, lazy)
         ├─ procedimentos guiados + lista de peças
         ├─ trilha em missões com prática obrigatória e mapa de competências
         ├─ Desafio de Raciocínio (banco curado + revisão espaçada)
         └─ sobre, privacidade, créditos e gestão do progresso local
```

O conteúdo é a fonte da verdade. O app descobre os veículos ativos pelo manifesto e pelas pastas de conteúdo, valida com Zod no carregamento e no CI (`content:lint` + testes de schema/conteúdo). O CI bloqueia merge se `content:lint` ou os testes de schema/conteúdo falharem. Veículos novos entram como bundle + manifesto + (quando houver 3D) perfil de cena — sem espalhar `if (veiculo === "gol")` pelo app.

Carregamento multi-veículo: apenas os `vehicle.json` (metadados leves) entram no shell para o seletor de coleção (exibido só quando há mais de um veículo ativo; hoje o Gol G2 é o único e o planejamento de futuros laboratórios fica fora do app/manifesto); fontes, sistemas, peças e procedimentos são carregados sob demanda em chunks separados por veículo (`loadVehicleCatalog` em `apps/web/src/content.ts`), com cache em memória e tela de carregamento/erro acessível no `App`. O shell ficou em ~146 KB gzip; o conteúdo do Gol sob demanda soma ~240 KB gzip em 57 chunks.

Detalhes da coleção, schema de powertrain, rota, armazenamento por veículo e checklist de novo veículo: [vehicles.md](vehicles.md).

## Stack

| Camada      | Escolha                             | Motivo                                                                                 |
| ----------- | ----------------------------------- | -------------------------------------------------------------------------------------- |
| Linguagem   | TypeScript estrito                  | Contratos e refatoração segura                                                         |
| Schema      | Zod                                 | Validação em runtime + tipos                                                           |
| Frontend    | React + Vite                        | Ecossistema, velocidade, PWA                                                           |
| 3D          | Three.js + React Three Fiber + Drei | Melhor ecossistema web 3D                                                              |
| Estilo      | CSS próprio (por enquanto)          | Controle visual e zero dependência                                                     |
| Testes      | Vitest + cobertura v8               | Rápido, integrado ao Vite, com gate no CI                                              |
| E2E         | Playwright + axe-core               | Fluxos reais, acessibilidade automatizada, PWA/offline e resiliência                   |
| Conteúdo 3D | Blender + gltfpack (Meshopt)        | Pipeline reproduzível por script                                                       |
| CI/CD       | GitHub Actions + Dependabot         | Qualidade, cobertura, budgets, axe e deploy                                            |
| Deploy      | Cloudflare Pages                    | CDN global, preview por PR e headers próprios (`_headers`); ver [deploy.md](deploy.md) |

## Por que web/PWA primeiro

- Funciona em qualquer celular sem instalação.
- Link compartilhável e atualização instantânea.
- Custo de distribuição próximo de zero.
- Offline com service worker (shell, catálogo, fontes e GLBs já visitados).
- O mesmo código serve desktop e mobile.

Unity/Unreal entram apenas se um dia precisarmos de física real de montagem ou de um “modo jogo” separado. Para o núcleo educacional, web 3D é mais acessível e mais barato.

## Fluxo de conteúdo

1. Pesquisar a peça/sistema em fontes primárias.
2. Preencher o JSON com nome, função, localização, ferramentas, avisos e fontes.
3. Marcar `review.status` como `draft`.
4. Revisar com o mecânico parceiro.
5. Marcar como `reviewed` ou `verified`.
6. Rodar `pnpm content:lint` e os testes.
7. Abrir PR; o CI valida e o preview mostra o resultado. O checklist de conferência física e promoção para `verified` está em [verification-checklist.md](verification-checklist.md).

## Viewer 3D

- Estado atual: GLB próprio do motor AP-1600 (25 peças, ~463 mil triângulos), GLB licenciado do Gol G2, acabamentos próprios (`gol-details.glb`, com bancos/volante/acabamento interno reaproveitados por prefixo na prévia), underbody próprio com 46 nós `part.*`, catálogo de rodas em `wheel-catalog.glb` (3 nós) e peças de catálogo em `catalog-parts.glb` (24 nós) das cinco ondas 3D — **174/174 peças** com prévia 3D detalhada (25 motor + 139 cena + 10 reuso de nó, sem GLBs novos nos Lotes 4–8); perfis por veículo em `apps/web/src/viewer/vehicleProfiles.ts`.
- Veículos ativos sem perfil 3D mostram estado “Modelo 3D em preparação” sem quebrar catálogo/procedimentos/quiz.
- Carregamento lazy em chunk separado (`LazyEngineViewer`), comprimido com Meshopt.
- Assets por veículo em `apps/web/public/models/vehicles/<vehicleId>/`.
- Contrato de peças: nós nomeados pelo `partId` no GLB + manifesto do perfil (`partModelsById`, `partViewsById`); acessórios visuais ficam agrupados nesses nós.
- Acabamento: materiais PBR reprocessados por peça (`engineFinish.ts`), micro-relevo procedural sem UVs (`surfaceDetail.ts`), N8AO, ACES e sombras PCF no caminho GPU; modo `lowPower` reservado a renderizador software (sem sombras direcionais, N8AO desligado no composer, câmera instantânea, `multisampling=0`); telas compactas (< 600 px) ou ponteiro coarse iniciam em `medium` com DPR até 1,5 e o tier `low` mantém DPR até 1,25.
- Resiliência: overlay de carregamento com progresso (`useProgress`), error boundary com “Tentar novamente” (limpa o cache do GLTF e remonta o canvas) e boundary próprio para falha do chunk lazy.
- Acessibilidade e performance: cena focável com câmera por teclado (setas giram, +/− aproximam com `CameraControls`), `AdaptiveDpr` no caminho GPU, foco visível na cena, perfis de qualidade (`viewerQuality.ts`: `high`/`medium`/`low`), preferência local de qualidade na Ajuda (`viewerPreferences.ts`, `motor-aberto:viewer-v1`; fallback automático por software/FPS ou escolha fixa do usuário; vale também para a prévia 3D da peça) e painel “Desempenho do 3D” com resolução interna × CSS, densidade e FPS; o probe de FPS expõe a última amostra em `window.__motorAberto.getState().fps` para medição em dispositivo real.
- Vista explodida: vetor `explode` por peça + animação.
- Labels: overlay HTML.
- Foco de procedimento: peças fora do passo ficam esmaecidas; peças do passo recebem contorno vermelho.
- Corte: planos de clipping e materiais fantasma (próximo).
- Performance: `AdaptiveDpr` ativo no caminho GPU, degradação automática `high → medium → low` por FPS (DPR 1,75 / 1,5 / 1,25) e N8AO desligado no tier `low`; telas compactas/ponteiro coarse começam em `medium` para manter nitidez em celulares high-DPI; próximos passos são LOD geométrico, instancing, lazy loading por sistema e KTX2 quando houver texturas reais (hoje só o `gol-g2.glb` tem 5 texturas pequenas em JPEG/PNG).

## Procedimentos guiados

- `apps/web/src/procedures/ProceduresView.tsx` consome o JSON de procedimentos e integra decisões críticas (Guiado, Desafio de execução com dicas progressivas e Revisão), com `DecisionCard`/`ProcedureDecisionReport`/`ProcedureSkills` e o adaptador do motor de aprendizagem em chunks lazy (`apps/web/src/learning/procedureAdapter.ts`).
- O player controla etapa atual, progresso, navegação e conclusão.
- O viewer recebe `focusPartIds` da etapa e destaca as peças correspondentes.
- Peças internas ativam a transparência automaticamente.
- O progresso é salvo em `localStorage` com namespace por veículo (`motor-aberto:<vehicleId>:...`); não há backend nem dado pessoal.
- Os procedimentos atuais foram revisados contra manuais; a conferência física no veículo ainda está pendente.

## Quiz e lista de peças

- A aba **Quiz** é o **Desafio de Raciocínio** (`apps/web/src/quiz/QuizView.tsx`, chunk lazy): usa o banco curado de `content/vehicles/<id>/learning/` carregado sob demanda por `apps/web/src/learning/content.ts`, com motor puro de seleção/domínio/revisão espaçada em `apps/web/src/learning/engine.ts` e `LearnerModel` v1 em `apps/web/src/learning/storage.ts`. O gerador antigo foi aposentado; `quiz-best` é migrado para `legacyQuizBest` e atualizado quando o novo desafio bate o recorde. O shell fica em ~149,9 KB gzip (limite 150 KB) com QuizView, GuidedPathView, DecisionCard e o adaptador de aprendizagem sob demanda; conteúdo sob demanda em ~300,3 KB gzip (limite 305 KB, justificado com GuidedPath/Quiz/DecisionCard e banco por veículo) e CSS em ~18,8 KB (limite 19 KB).
- Tipos: função → peça, peça → montagem, apelido → peça e “qual não pertence”.
- O melhor resultado fica em `localStorage` com namespace por veículo (migração das chaves antigas do Gol).
- A lista de peças do procedimento usa os OEMs do catálogo, copia texto e gera CSV.
- A busca do catálogo é normalizada (sem acento/caixa) por `apps/web/src/search.ts`.

## Onboarding, ajuda e transparência

- Primeira visita ao catálogo mostra um tour guiado em 3 etapas com ilustrações SVG, prática (abrir peça de exemplo, vista 3D, procedimentos), navegação e opção de pular; a conclusão fica salva no armazenamento local e o tour pode ser revisto.
- O rodapé abre diálogos acessíveis (foco preso, fundo `inert`, fecha com Esc, devolve o foco) de **Sobre**, **Privacidade** e **Créditos e licenças**, com atribuição CC BY do modelo externo do Gol e contato público.
- O diálogo de privacidade permite exportar o progresso em JSON, importar um backup validado, apagar somente os dados do Motor Aberto (preservando outras chaves do navegador) ou limpar pelo navegador.
- Diagnóstico local privacy-first: `diagnostics.ts` captura erros globais (`error`/`unhandledrejection`) e boundaries de renderização em um ring buffer de até 10 entradas no `localStorage` (sem stack trace e sem envio automático). O link “Relatar um problema técnico” apenas monta um `mailto:` com resumo revisável pelo usuário.
- Feedback multissensorial: sons curtos via WebAudio e vibração (`navigator.vibrate`) em acertos, erros e conclusões do quiz/desafio/procedimentos; preferências de som e vibração ficam em `motor-aberto:feedback-v1`, com toggles em **Ajuda**, e entram no backup local.
- Não há recursos de terceiros em runtime: fontes Saira, Saira Condensed e JetBrains Mono são auto-hospedadas em `public/fonts/` com licenças OFL.

## PWA e offline

- Service worker gerado no build pelo plugin em `apps/web/vite.config.ts` (`dist/sw.js`), versionado pelo hash dos assets.
- Precache: HTML, JS, CSS, fontes, ícones, manifest, SVG de marca e imagem social; **não** entram GLBs (`/models/`), que são cacheados em runtime na primeira visita a cada cena.
- Navegação: network-first com fallback para o `index.html` em cache e página offline mínima de emergência.
- Registro só em produção (`import.meta.env.PROD`) em `apps/web/src/pwa.ts`; aviso de “Nova versão disponível” com atualização controlada pelo usuário e indicador de modo offline.
- Assets em `public/models/`, `public/fonts/` e `_headers` (CSP, HSTS, cache) são copiados para o build; `sw.js` nunca é cacheado no HTTP.

## Testes e qualidade

- **Lint/format:** Biome (`pnpm lint`).
- **Tipos:** TypeScript estrito (`pnpm typecheck`).
- **Conteúdo:** `pnpm content:lint` (referências, IDs, ciclo, fontes, privacidade, manifesto, veículos ativos e banco de aprendizagem); `pnpm learning:lint` valida habilidades, itens, anti-vazamento, plausibilidade e balanceamento.
- **Cobertura:** `pnpm content:coverage --check` valida o inventário de lacunas contra o conteúdo/IDs e o snapshot do catálogo G2, e falha se [coverage-gol-g2.md](coverage-gol-g2.md), [plan-cobertura-gol-g2.md](plan-cobertura-gol-g2.md) ou [coverage-catalogo-gol-g2-2008.md](coverage-catalogo-gol-g2-2008.md) estiverem desatualizados; `--write` regenera os três.
- **Unitários (Vitest):** schema, conteúdo (incluindo learning-lint e lint de decisões), mapeamento 3D, storage, motor de aprendizagem/desafio/decisões de procedimento (seleção, domínio, revisão espaçada, relatório, migração e backup), missões/recomendação da trilha, procedimentos/dicas, progresso/backup e utilidades de veículo; cobertura v8 mínima de 60% statements/lines/functions e 45% branches sobre `packages/*/src` e `apps/web/src/**/*.ts` (`pnpm test:coverage`).
- **E2E (Playwright, build de produção em `vite preview`):** catálogo, viewer 3D (incluindo câmera por teclado), exploração, procedimentos, desafio, Desafio de Raciocínio (acerto/erro, feedback, competências, revisão, persistência, backup e migração), mobile, coleção de veículos, acessibilidade por teclado, PWA/offline real, fontes locais, resiliência de carregamento/falha com retry, onboarding, feedback, privacidade/créditos e backup local.
- **Regressão visual:** snapshots do catálogo inicial, da cena 3D do motor e do carro completo (sólido, explodido e sistema em foco) em câmera fixa (`e2e/visual.spec.ts`), com tolerância pequena para evitar ruído de rasterização.
- **Acessibilidade automatizada:** `@axe-core/playwright` com tags WCAG 2.0/2.1 A/AA + best-practice; falha se houver violação séria ou crítica em catálogo, 3D, procedimentos, quiz, diálogos e mobile. Contrastes e nomes acessíveis corrigidos; fundo `inert` em modais.
- **Budgets:** `pnpm check:budgets` valida artefatos obrigatórios do build (`sw.js`, `_headers`, `robots.txt`, `sitemap.xml`, manifest) e tamanhos (gzip/KB/MB) de catálogo, viewer, CSS e GLBs.
- **Cross-browser:** smoke em Firefox e WebKit no CI (`e2e/smoke.spec.ts` em projetos próprios, sem depender de WebGL), validados contra o build de produção.
- **Performance de runtime (próximo):** FPS/long tasks em dispositivo real, Lighthouse e monitoramento privacy-first.

## Privacidade e segurança

- Nenhum identificador do veículo no conteúdo público.
- `vehicle.private.json` é ignorado pelo Git; o lint falha se encontrar `vin`, `plate`, `renavam` ou `engineNumber` no bundle público.
- Sem backend/login/analytics/cookies de terceiros; o progresso fica somente no `localStorage` e pode ser exportado, importado ou apagado pelo próprio app.
- URLs de fontes restritas a `http:`/`https:` e mídias restritas a `http:`/`https:` ou caminhos locais seguros `/part-illustrations/...svg` (bloqueia `javascript:`, `data:`, `file:`, `//` e `..`).
- Links externos abrem com `rel="noopener noreferrer"` e aviso de nova aba.
- Deploy com CSP restritiva (`script-src 'self' 'wasm-unsafe-eval'` para o decoder Meshopt), HSTS, `frame-ancestors 'none'`, `nosniff`, `Permissions-Policy` restritiva e cache imutável para assets/fontes com hash.
- Actions do GitHub fixadas por commit SHA; Dependabot agrupado; `pnpm audit --prod --audit-level high` e `dependency-review` no CI.

## Orçamento de performance (gate atual)

Valores medidos no build de referência e verificados por `pnpm check:budgets`:

| Item                   | Limite do gate | Estado de referência |
| ---------------------- | -------------- | -------------------- |
| JS inicial do catálogo | 150 KB gzip    | ~148,5 KB gzip       |
| Chunks de conteúdo     | 255 KB gzip    | ~243,9 KB gzip       |
| Chunk lazy do viewer   | 465 KB gzip    | ~452,3 KB gzip       |
| CSS total              | 18,0 KB gzip   | ~17,5 KB gzip        |
| Índice OEM Nível 3     | 3,5 MB         | ~2,59 MB             |
| Total de GLBs          | 5 MB           | ~4,59 MB             |
| Maior GLB individual   | 2 MB           | ~1,77 MB (`ap1600`)  |
| GLBs versionados       | 8              | 7                    |

Carregamento por veículo já está dividido em chunks e o viewer reduz qualidade sozinho (`high → medium → low`) após janelas sustentadas abaixo de 24 fps durante interação, desligando N8AO e sombras direcionais no tier `low`; a última amostra de FPS fica em `window.__motorAberto.getState().fps`. Metas aspiracionais para os próximos ciclos: LOD geométrico, KTX2 quando houver texturas reais, 60 fps em Android intermediário e fallback 2.5D abaixo disso.
