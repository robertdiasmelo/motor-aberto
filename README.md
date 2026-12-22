# Motor Aberto

**Abra o carro. Entenda cada peça.**

Motor Aberto é um laboratório aberto de mecânica automotiva. A ideia é permitir que qualquer pessoa explore um veículo por dentro — peça por peça, sistema por sistema — antes de tocar em um carro real. Vista explodida, nomes, funções, procedimentos guiados, ferramentas, torques e diagnóstico.

O primeiro veículo é o **Volkswagen Gol CLi 1.6 1995 (G2/AB9, “Gol Bola”)**, motor **AP-1600 código UNC**, injeção eletrônica monoponto (CFI/TBI), 81 cv. É o carro do pai do autor, usado como objeto de estudo — sem desmontar o carro de uso diário.

**Status:** o primeiro vertical slice (motor AP-1600 + carro completo do Gol) está funcional e o app agora é um **PWA offline de verdade** (service worker versionado, fontes auto-hospedadas, aviso de atualização e cache dos modelos visitados). A base multi-veículo está preparada — manifesto `content/vehicles/catalog.json`, schema de powertrain (combustão/carburado, híbrido, elétrico), rota `?veiculo=<id>`, storage isolado por veículo e perfis 3D. O **Gol G2 é o foco único no momento**: o planejamento de novos laboratórios fica interno e fora do app até o G2 ficar 100%. Ver [docs/vehicles.md](docs/vehicles.md).

A auditoria geral do projeto (pontos fortes, lacunas e acompanhamento das correções) está em [docs/audit.md](docs/audit.md).

## Por que

Aprender mecânica é caro e arriscado: ferramentas, espaço, medo de quebrar a única peça que faz o carro rodar. O Motor Aberto fecha essa lacuna com:

- **Explorar** — mapa do veículo: sistema → montagem → peça.
- **Entender** — o que é, para que serve, onde fica, como funciona.
- **Praticar** — desmontagem/montagem guiada, ferramentas, torque, segurança.
- **Diagnosticar** — sintoma → teste → conclusão.
- **Aplicar no carro real** — mapa do cofre e, no futuro, AR.

## O que já está no repositório

- **174 peças no conteúdo em 17 sistemas (156 de serviço + 18 fichas Nível 2/Oficina exibidas ao ativar a densidade Oficina)**: motor (24 fichas, incluindo filtro de ar, retentores, anéis e polia), lubrificação (9), arrefecimento (10), ignição/injeção CFI (16), alimentação e escape (10), transmissão e embreagem (9), rodas e pneus (6), suspensão e direção (14), freios (13), carroceria e chassi (9, incluindo capô/dobradiças/trava, grade/emblema/frisos e para-lamas dianteiros), elétrica/partida/carga (8, incluindo correia Poly-V, solenoide e buzina), iluminação e sinalização (10, incluindo chave de seta, luz interna, setas laterais e opcionais condicionais), painel e instrumentação (5, incluindo boia de combustível), ventilação e aquecimento (5, incluindo resistência do soprador e válvula de água quente), limpadores e lavador (8, incluindo braços, temporizador/relé e traseiro condicional), cabine/segurança/acabamento (10, incluindo para-sóis/espelho interno, forro do teto, forros de porta e console central) e travas/vidros/retrovisores/áudio (8, incluindo fechadura da tampa, antena e alto-falantes traseiros condicionais), com fontes, ocorrências, relações mecânicas, kits de micro-peças e dados revisados contra manuais (em revisão). As 18 fichas Nível 2/oficina (bronzinas, válvulas/internos de bomba, câmbio, geometria, freios, refletor, odômetro, motor do limpador, estrutura/teto/bancos etc.) ficam ocultas no catálogo Essencial e aparecem ao ativar a densidade **Oficina**; os itens condicionais (A/C, vidros/travas elétricas, alto-falantes traseiros/tweeters, válvula reguladora etc.) trazem `applicability` e exigem confirmação na unidade.
- **Ficha de peça com prévia 3D interativa**: ao clicar em qualquer peça do catálogo, a lateral mostra um viewer 3D no mesmo tamanho da antiga imagem. As **174 peças** usam malha 3D detalhada: as **25 peças base do motor** na mesma malha do AP-1600 (`ap1600.glb`), mais **10 fichas que reaproveitam nós existentes na prévia** (serviço do motor/lubrificação e CFI e Nível 2) e **139 peças de cena** em `underbody.glb` (mesma geometria do carro completo), `gol-details.glb` (bancos, volante, acabamento interno), `wheel-catalog.glb` e `catalog-parts.glb` (elétrica, iluminação, painel, HVAC, limpadores, conforto, carroceria e cintos), via `SCENE_PART_MODEL_BY_ID` + `prepareUnderbodyPartModel`; não há mais modelos procedurais de peça; dá para **girar em todos os ângulos** com mouse/toque, aproximar com roda/pinça e usar setas e +/− no teclado, com botão “Centralizar”. Se WebGL/3D falhar, há fallback para a ilustração SVG própria em `apps/web/public/part-illustrations/`. Junto aparecem **explicação detalhada em português simples e analogia do dia a dia** (`beginner.description`/`beginner.analogy`) e a ficha em três camadas — **Entender / No carro / Oficina** — com densidade **Essencial/Oficina** salva no aparelho, busca agrupada de kits/medidas e dados de manuais (notas de serviço, OEMs, ferramentas, fatos técnicos, kits de micro-peças, revisão e fontes) na camada Oficina.
- **Trilha guiada em missões de domínio**: aba **Trilha** com 10 missões em dificuldade progressiva (Nível 1 · primeiros passos, Nível 2 · entendendo o carro, Nível 3 · praticando com segurança), cada uma com leitura simples, analogia, objetivos, ações para ficha/3D/procedimento/diagnóstico, **Pense e explique** com resposta modelo, prática obrigatória de 1–2 itens curados com feedback/retry (que alimenta o `LearnerModel` e a revisão espaçada), recomendação adaptativa da próxima missão/pré-requisito, “Continuar de onde parei” e mapa de competências na conclusão com encaminhamento prático. O progresso fica salvo por veículo no `localStorage` (incluído no backup) e a tela também está disponível em `?aba=trilha`.
- **Dados técnicos consolidados** ([docs/technical-data.md](docs/technical-data.md)): torques, sequências, folgas, capacidades e fluidos com fonte e nível de confiança — cabeçote 40 Nm + 60 Nm + 180°, cárter 20 Nm, bujão 30 Nm, tampa de válvulas 10 Nm, óleo 3,5 L com filtro, arrefecimento ~6,0 L, correia dentada e sincronismo.
- **34 diagnósticos rápidos** — todos os sistemas têm ao menos uma árvore: superaquecimento, ventoinha, consumo de água, vazamento de óleo pelo motor, marcha lenta/consumo, pressão/vazamento de óleo, motor não pega, bateria não carrega, iluminação, painel, ventilação/aquecimento, limpadores/lavador, cintos/bancos, conforto, fumaça/consumo de óleo, cheiro de combustível, câmbio, ruído ao pisar a embreagem, vibração de rodas, ruído de rolamento que varia com a velocidade, luz interna/seta lateral, marcador de combustível errado, soprador só na velocidade máxima, limpador trava/posição errada, vidro manual desalinha/trava, capô ou tampa não fecha alinhado, ruído de acabamento/forro solto, suspensão/direção, puxada/vibração da direção, freios, freio de mão e água/ferrugem na carroceria com verificações ordenadas, esperado, ação se falhar e conclusão, na aba **Diagnóstico**; cada verificação pode ser marcada como concluída com progresso por árvore salvo no aparelho. Em diagnósticos que citam compressão, um **simulador de teste de compressão** (carregado sob demanda) avalia as leituras dos 4 cilindros contra 9–12 bar (novo), mínimo 7,5 bar e diferença máxima de 3 bar (Haynes 2C•2; montagem AP 1.6 8V 10–12 bar), indicando os cilindros fora da faixa e o que investigar.
- **59 procedimentos** revisados contra manuais — todos os 17 sistemas têm ao menos um guia/inspeção, com **21 decisões e consequências em 8 procedimentos-chave** (tampa de válvulas 10 Nm em cruz, cárter 20 Nm em cruz/M6, correia dentada com sincronismo/dois giros/tensor 45 Nm, óleo 30 Nm/anel novo/3,5 L, velas 1-3-4-2/folga a conferir/25 Nm, arrefecimento 40/60, pastilhas e sangria de freios).
- **Player de procedimentos** com instrução da etapa antes do 3D no celular, barra fixa de avanço/volta, ferramentas, segurança, progresso, destaque das peças e conclusão salva no navegador.
- **Decisões nos procedimentos**: **Guiado** com decisões inline (erro mostra consequência, como corrigir, fonte e tentar novamente; avanço bloqueado até acertar), **Desafio de execução** com etapas e decisões + dicas progressivas opcionais, **Revisão** só das decisões erradas (`needsReview` no `LearnerModel`), relatório de **Segurança/Especificações/Ordem/Autonomia**, competências praticadas e persistência em `motor-aberto:<veículo>:learning-v1` (30 habilidades no total). Procedimentos sem decisões continuam iguais.
- **Lista de peças** por procedimento, com OEM do catálogo VW, cópia em texto e download CSV.
- **Desafio de Raciocínio (aba Quiz)**: sessão de 10 itens curados do Gol em seis sistemas (30 habilidades/43 itens, 11 tipos de operação) com leitura de evidências, feedback por alternativa, misconceptions, links para ficha/procedimento/diagnóstico/3D, mapa de competências e próxima revisão; engine de seleção/revisão espaçada local (`motor-aberto:<veículo>:learning-v1`), modo “Revisar pendências”, migração do `quiz-best`, chunk lazy e backup local.
- **Modelo Lego embrionário**: peças-tipo, ocorrências com quantidade e relações mecânicas (fixação, vedação, encaixe e conexão); a ficha mostra “Encaixes e conexões”.
- **Vista 3D explodida e realista** com geometria detalhada e GLBs próprios: motor AP-1600 com 25 peças mapeadas, formas mecânicas (bloco com nervuras e número de fundição, cárter estampado, cabeçote com dutos/flanges/distribuidor, tampa com respiro/tampa de óleo amarela e “AP 1600”, correias e polias, alternador, motor de partida, panela do filtro de ar sobre o TBI monoponto, cabos de vela vermelhos, mangueiras com abraçadeiras, virabrequim, pistões, molas), materiais PBR diferenciados por peça com micro-acabamento procedural sem UVs (fundição porosa, pátina/ferrugem no escape, sujeira/óleo em manchas, poeira em faces superiores, desgaste sutil de arestas e variação de rugosidade), iluminação de estúdio de alto contraste com softbox, luz principal com sombras, luz de recorte fria, oclusão ambiental de tela (N8AO), piso de estúdio com sombra de contato, tone mapping ACES e acabamento fosco/oxidado realista; controle “Separar peças”, rótulos, seleção, transparência para ver internos e 4 câmeras. O mesmo viewer alterna para o **carro completo** (GLB do Gol G2 com pintura clearcoat e **vidros fumê translúcidos** + acabamentos próprios de faixas laterais, placas, emblemas cromados, maçanetas, para-barros, limpadores, lavadores, **rodas detalhadas** (banda de rodagem, flancos, aro, cubo, porcas 4×100 e válvulas) e **interior modelado** com bancos, cintos, rádio, painel, volante, console e forrações + underbody próprio com assoalho, escape, tanque/linhas, transmissão, suspensão, freios, **arrefecimento, lubrificação e ignição/elétrica detalhados com parafusos, abraçadeiras, cabos e conectores**), com **18 sistemas selecionáveis** (todos os 17 sistemas do catálogo, com Alimentação e Escape separados no 3D; sete sistemas auxiliares — elétrica/partida/carga, iluminação, painel, ventilação/aquecimento, limpadores/lavador, cabine e conforto — têm malhas procedurais próprias carregadas sob demanda no chunk do viewer), **foco isolado com carroceria fantasma e enquadramento automático**, **vista explodida do carro inteiro em camadas** (controle “Explodir carro”, rodas separadas nos quatro cantos, sub-explosão e sub-rótulos de freios/suspensão, e botão contextual **“Ocultar nomes”** para esconder os 18 rótulos quando o carro está explodido e inspecionar cada sistema sem sobreposição) e câmeras “Embaixo” e “Traseira” dedicadas ao underbody e à traseira.
- **Fallback 2.5D**: quando o WebGL/GLB falha, o viewer oferece “Abrir esquema 2D” com um diagrama SVG interativo — motor com as 19 peças externas selecionáveis ou carro com os 18 sistemas — mantendo exploração, seleção e o botão “Tentar 3D novamente”.
- **Viewer resiliente e acessível**: chunk lazy separado, overlay de carregamento com progresso, erro com “Tentar novamente” (limpa cache GLTF e remonta), boundary próprio do chunk e boundary global da aplicação; modo `lowPower` reservado ao renderizador software, telas compactas/ponteiro coarse iniciam em `medium` com DPR até 1,5 e o tier `low` mantém DPR até 1,25 para não borrar telas high-DPI, `AdaptiveDpr` no caminho GPU, degradação automática de qualidade (`high → medium → low`) quando o FPS fica sustentadamente baixo durante a interação, câmera operável por teclado (setas giram, +/− aproximam), preferência local de qualidade do 3D (`Automático`, `Alta qualidade`, `Equilibrada` ou `Econômica`) na Ajuda — aplicada também à prévia 3D da peça — e painel “Desempenho do 3D” com perfil efetivo, resolução interna × CSS, densidade de pixels e FPS local.
- **PWA offline**: service worker gerado no build, precache do shell (HTML/JS/CSS/fontes/ícones), cache em runtime dos GLBs visitados, página de fallback offline, indicador “Sem conexão”, aviso “Nova versão disponível” com atualização controlada e convite de instalação (`beforeinstallprompt`) com opção de dispensar.
- **Fontes auto-hospedadas**: Saira, Saira Condensed e JetBrains Mono em woff2 com licenças OFL em `apps/web/public/fonts/` — zero requisições a terceiros em uso normal.
- **Onboarding guiado**: tour em 3 etapas com ilustrações SVG, prática (abrir peça de exemplo, vista 3D, procedimentos), opção de pular e conclusão salva; pode ser revisto depois.
- **Feedback multissensorial**: sons curtos de acerto/erro/conclusão no quiz, modo desafio e procedimentos + vibração quando o aparelho permite; preferências de som e vibração ficam salvas no aparelho e podem ser desligadas em **Ajuda**.
- **Transparência no app**: diálogos acessíveis de **Sobre**, **Privacidade** e **Créditos e licenças** (com atribuição CC BY 4.0 do modelo do Gol e contato), além de **exportar, importar e apagar** o progresso local sem tocar em outras chaves do navegador.
- **Diagnóstico privacy-first**: erros globais e de renderização viram um registro local curto (últimos 10, sem stack trace nem envio automático) e alimentam o link “Relatar um problema técnico” no e-mail com resumo revisável; nada sai do aparelho sem o usuário enviar.
- **Diário de manutenção local-first**: aberto pelo painel “Sua trilha” ou pelo botão “Registrar no diário” ao concluir um procedimento (já com o procedimento selecionado), permite registrar data, quilometragem, procedimento e observação, listar/remover entradas, mostrar a última troca de óleo com a próxima referência de 10.000 km (5.000 km em uso severo), exportar CSV (`motor-aberto-diario-manutencao.csv`), conta no progresso/conquistas e persiste no `localStorage` do aparelho (incluído no backup).
- **Deep links leves**: `?aba=catalogo|trilha|3d|procedimentos|diagnostico|quiz`, `?peca=<partId>`, `?sistema=<id>` no carro 3D, `?procedimento=<id>&etapa=<n>` (procedimento guiado), `?diagnostico=<id>` e `?trilha=<stepId>` (etapa da trilha) abrem direto o estado correspondente, preservando `?veiculo=`; a URL é sincronizada com `replaceState`.
- **Busca ampliada**: o campo de busca do catálogo continua filtrando peças e também mostra atalhos para procedimentos e diagnósticos que contenham o termo pesquisado (título, passos, ferramentas, sintomas ou verificações), abrindo direto o player/árvore.
- **Catálogo OEM Nível 3 (modo Oficina)**: no modo **Oficina** o botão “Consultar catálogo OEM · Nível 3” abre uma busca sob demanda por número OEM/descrição/aplicação no índice do catálogo Gol/Saveiro G2 2008 (14.770 entradas, 267 grupos, 703 citam a aplicação 505), carregado sob demanda de `/catalog/gol-g2-2008-oem.json` e fora da navegação padrão. O índice é gerado por `tools/extract_oem_catalog.py` (fatos de página/grupo/OEM/denominação/aplicações, sem desenhos/pranchas) e nunca substitui a conferência na unidade.
- **Integração catálogo ↔ 3D ↔ procedimentos ↔ diagnósticos**: peças sem malha própria abrem o sistema no carro completo; no carro 3D o sistema selecionado lista suas peças, procedimentos e diagnósticos; a ficha da peça abre procedimentos/diagnósticos relacionados e o diagnóstico abre a ficha das peças citadas.
- **Trilha de progresso e conquistas local-first**: painel na barra lateral com peças exploradas, procedimentos concluídos, diagnósticos consultados e melhor pontuação do quiz, além de 14 conquistas (incluindo checklist iniciado e checklist completo) salvas apenas no `localStorage` do aparelho e incluídas automaticamente no backup.
- **Mapa de domínio por sistema**: a barra lateral mostra os estados **explorado / entendido / praticado** de cada sistema e o botão **“Continuar de onde parei”**, que abre a próxima peça ou leva ao próximo procedimento/diagnóstico pendente; o estado “entendido” é registrado ao abrir a camada Entender da ficha.
- **Acessibilidade**: skip link, logo como link para início, abas com setas, foco preso/devolvido em diálogos, fundo `inert` em modais, alvos de toque ≥ 44 px, contraste corrigido, links externos identificados e `prefers-reduced-motion`; `@axe-core/playwright` no E2E com zero violações sérias/críticas.
- **Schema Zod** para veículo, sistema, montagem, peça e procedimento, com trem de força multi-tipo (combustão/carburado, híbrido e elétrico) e tipos de peça para bateria, motor elétrico, inversor e controlador; URLs de fontes restritas a `http(s)`; mídias aceitam `http(s)` ou caminhos locais seguros validados (`/part-illustrations/...svg`).
- **Base multi-veículo preparada e sob demanda**: manifesto `content/vehicles/catalog.json` (só o Gol G2 ativo; laboratórios futuros ficam no planejamento interno, fora da UI e do manifesto por enquanto), carregamento lazy dos bundles de conteúdo por veículo em chunks próprios (metadados leves ficam no shell), rota `?veiculo=<id>` com fallback seguro, seletor de coleção no cabeçalho exibido apenas quando há mais de um veículo ativo, progresso/quiz isolados por veículo (com migração do Gol) e perfis 3D por veículo. Novos veículos ativos sem modelo 3D mostram “Modelo 3D em preparação” sem quebrar catálogo, procedimentos ou quiz. Detalhes em [docs/vehicles.md](docs/vehicles.md).
- **Content lint** que valida referências, IDs, ciclo da árvore, fontes, privacidade, manifesto da coleção e todos os veículos ativos.
- **Testes e gates**: Vitest com cobertura v8 mínima, Playwright contra o build de produção (incluindo PWA offline real, resiliência de rede, onboarding, backup local, axe, mobile e regressão visual do catálogo/cena 3D/carro completo) + smoke em Firefox e WebKit, `pnpm check:budgets` para artefatos/tamanhos de bundles e GLBs, CI com Actions fixadas por SHA, `pnpm audit`, `dependency-review`, Dependabot agrupado e cache do Playwright.
- **Entrega**: workflow de deploy no **Cloudflare Pages** (produção em `main` e preview por PR), `_headers` com CSP restritiva, HSTS, `nosniff`, `Permissions-Policy` e cache imutável para assets/fontes, além de `robots.txt`, `sitemap.xml`, Open Graph/Twitter e imagem social própria. Ver [docs/deploy.md](docs/deploy.md).
- **Identidade visual própria**: símbolo “Pistão em blocos”, logotipo vetorial, favicon/app icons, manifest, fontes Saira / Saira Condensed / JetBrains Mono e design system documentado em `brand/`.
- **Navegador de catálogo** em React + Vite.
- **Roteamento de modelos** e monitor de usage do Go (`docs/model-routing.md`).
- **Documentação** de visão, arquitetura, viewer, modelo de conteúdo, roadmap, referências, dados técnicos, deploy, auditoria e perguntas em aberto.

## Como rodar

Requisitos: Node 22+ e pnpm 11+.

```bash
corepack enable
pnpm install

pnpm content:lint    # valida o conteúdo (inclui banco de aprendizagem)
pnpm learning:lint   # valida habilidades e itens de aprendizagem (anti-vazamento/plausibilidade)
pnpm content:tree    # imprime a árvore do motor
pnpm content:coverage        # valida inventário de cobertura e imprime o resumo
pnpm content:coverage --write # regenera os relatórios de cobertura e o plano
pnpm test            # testes de schema, conteúdo, lógica e mapeamento 3D
pnpm test:coverage   # testes + gate de cobertura
pnpm typecheck       # TypeScript estrito
pnpm lint            # Biome (lint + format)
pnpm dev             # catálogo + viewer 3D em http://localhost:5173

pnpm exec playwright install chromium firefox webkit   # uma vez, para E2E
pnpm test:e2e        # build de produção + Playwright (PWA, axe, resiliência, fluxos)

pnpm build           # gera apps/web/dist (inclui sw.js e _headers)
pnpm check:budgets   # valida artefatos e orçamento de bundle/GLBs
pnpm preview         # serve o build localmente (service worker ativo)

pnpm go:usage        # percentual do plano Go (usa o OAuth do OpenCode)
pnpm model:status    # modelo atual da sessão
pnpm model:switch hard   # Step 5 para tarefas 3D
```

## Estrutura

```text
motor-aberto/
├─ apps/web/                         # catálogo + viewer 3D (React + Vite + R3F)
│  ├─ public/fonts/                  # woff2 + licenças OFL (fontes locais)
│  ├─ public/models/vehicles/        # GLBs por veículo (<vehicleId>/)
│  ├─ public/part-illustrations/      # 174 ilustrações SVG próprias das peças
│  ├─ public/_headers                # CSP, HSTS, cache e headers de segurança
│  ├─ public/robots.txt, sitemap.xml # SEO básico
│  ├─ src/viewer/                    # EngineViewer, perfis de veículo, partViews, explode
│  ├─ src/components/                # InfoSheet, OnboardingTutorial, VehicleSheet...
│  ├─ src/procedures/                # player guiado, lista de peças e testes
│  ├─ src/guided/                    # trilha guiada em 10 etapas + progresso local
│  ├─ src/quiz/                      # Desafio de Raciocínio (chunk lazy)
│  ├─ src/learning/                  # motor de seleção/domínio, storage v1 e banco sob demanda
│  ├─ src/pwa.ts, progressData.ts    # service worker/offline e backup local
│  └─ vite.config.ts                 # build + plugin do service worker
├─ content/
│  └─ vehicles/
│     ├─ catalog.json                # coleção: padrão e ativos (planejados internos opcionais)
│     └─ gol-1995-cli-16/
│        ├─ vehicle.json             # ficha pública (sem placa/VIN/RENAVAM)
│        ├─ sources.json             # fontes citadas
│        ├─ systems/<sistema>.json  # 17 sistemas (motor, elétrica, iluminação, cabine, etc.)
│        ├─ parts/<sistema>.json    # 174 peças com ilustração, texto amigável, fontes e OEMs
│        ├─ procedures/<sistema>.json # 59 procedimentos revisados contra manuais
│        ├─ learning/skills.json      # 30 habilidades (motor/arrefecimento + transmissão, alimentação, elétrica, cabine, ignição e freios)
│        ├─ learning/items/*.json     # 43 itens curados de aprendizagem
│        └─ guided-path.json         # trilha guiada do zero (10 etapas)
├─ packages/schema/                  # contratos Zod
├─ packages/content/                 # loader + validador
├─ e2e/                              # Playwright (fluxos, axe, PWA, resiliência, onboarding)
├─ tools/content-lint/               # CLI de validação
├─ tools/learning-lint/              # CLI de validação do banco de aprendizagem
├─ tools/content-tree/               # CLI de visualização da árvore
├─ tools/content-coverage/            # relatório reproduzível de cobertura + snapshot do catálogo G2 + inventário de lacunas
├─ tools/check-budgets.ts            # gate de artefatos e tamanhos do build
├─ tools/blender/                    # geração procedural dos GLBs
├─ tools/generate_part_illustrations.py # gera as ilustrações SVG do catálogo
├─ tools/go-usage.ts                 # usage do plano Go
├─ tools/model-switch.sh             # troca de modelo da sessão
├─ docs/                             # visão, arquitetura, viewer, roadmap, deploy, auditoria
└─ .github/
   ├─ workflows/ci.yml               # lint, tipos, cobertura, build, budgets, E2E
   ├─ workflows/deploy-pages.yml     # deploy Cloudflare Pages (main + previews)
   └─ dependabot.yml                 # atualizações agrupadas
```

## Referências

- [docs/audit.md](docs/audit.md) — auditoria geral do projeto e acompanhamento das melhorias.
- [docs/plano-aprendizagem.md](docs/plano-aprendizagem.md) — plano para transformar quiz, trilha, procedimentos e diagnóstico em raciocínio mecânico baseado em evidências, com **bancada interativa 3D para desmontar, substituir e remontar peças** (próximo grande ciclo).
- [docs/coverage-gol-g2.md](docs/coverage-gol-g2.md) — diagnóstico de cobertura do catálogo Gol G2 (174 peças, lacunas por sistema, arquitetura de apresentação em camadas e critérios de pronto).
- [docs/plan-cobertura-gol-g2.md](docs/plan-cobertura-gol-g2.md) — plano de continuidade em 8 lotes verticais, fundação do detalhe progressivo e checklist do próximo lote (Arrefecimento).
- [docs/coverage-catalogo-gol-g2-2008.md](docs/coverage-catalogo-gol-g2-2008.md) — apêndice com o mapa dos 234 grupos do catálogo Gol/Saveiro G2 (Edição 06/2008) por sistema.
- [docs/verification-checklist.md](docs/verification-checklist.md) — checklist para a conferência física/humana do Gol e promoção de `reviewed` para `verified`.
- [docs/architecture.md](docs/architecture.md) — arquitetura, PWA, testes, privacidade, segurança e orçamento de performance.
- [docs/deploy.md](docs/deploy.md) — Cloudflare Pages, segredos, headers/CSP, cache, rollback e checklist de release.
- [docs/references.md](docs/references.md) — catálogos, manuais e links úteis, com cobertura, preço, status e cuidados legais.
- [docs/technical-data.md](docs/technical-data.md) — dados técnicos consolidados: identificação, capacidades, fluidos, torques, sincronismo e o que ainda depende de conferência física.
- [docs/viewer.md](docs/viewer.md) — arquitetura do viewer 3D, motor/carro, perfis por veículo, eixos, peças mapeadas, debug e como trocar geometria.
- [docs/vehicles.md](docs/vehicles.md) — base multi-veículo: schema de powertrain, manifesto, rota, storage e checklist para adicionar um veículo (planejamento de futuros laboratórios fica interno e oculto do app).
- [docs/adr/0003-lego-occurrences-vehicle-scene.md](docs/adr/0003-lego-occurrences-vehicle-scene.md) — contrato de ocorrências, relações e cena única do veículo.
- [docs/ux.md](docs/ux.md) — decisões de usabilidade mobile-first, onboarding, ajuda, linguagem e acessibilidade.
- [brand/README.md](brand/README.md) e [brand/design-system.md](brand/design-system.md) — identidade visual, logotipo, favicon, tokens e regras de marca aplicados.
- [docs/procedures.md](docs/procedures.md) — player guiado, foco das peças, progresso local e lista de peças.
- [docs/quiz.md](docs/quiz.md) — Desafio de Raciocínio, domínio, revisão espaçada e migração do quiz antigo.
- [docs/model-routing.md](docs/model-routing.md) — presets de modelo, troca via API local e monitor de usage do Go.

## Princípios

1. **Conteúdo primeiro.** O software é 30%; a curadoria técnica é 70%.
2. **Fonte e revisor.** Nenhuma peça é publicada como verificada sem fonte e revisão humana.
3. **Privacidade.** Placa, VIN, RENAVAM e número do motor não são versionados. O arquivo `vehicle.private.json` é ignorado pelo Git. O progresso fica só no aparelho e pode ser exportado/importado/apagado pelo app.
4. **Aberto.** Código MIT; conteúdo original CC BY-SA 4.0.
5. **Testes de verdade.** Schema, conteúdo, mapeamento 3D, cobertura, axe, PWA/offline, resiliência e E2E no navegador.
6. **Web/PWA primeiro.** Acessível em qualquer celular, offline e sem instalação. Unity só se um dia precisarmos de física real de montagem.

## Privacidade

Os identificadores do veículo foram usados apenas para confirmar a variante. O conteúdo público usa o ID `gol-1995-cli-16`. Se você for contribuir com dados do seu carro, crie `vehicle.private.json` localmente — ele está no `.gitignore`.

```json
{
  "plate": "AAA-0000",
  "vin": "00000000000000000",
  "renavam": "00000000000",
  "engineNumber": "000000"
}
```

O app não tem cadastro, login, backend, cookies de rastreamento ou analytics de terceiros. Procedimentos concluídos, desafio, quiz e preferências ficam apenas no `localStorage` deste navegador. O diálogo **Privacidade** no rodapé explica isso e permite exportar um backup JSON, importar um backup validado ou apagar somente os dados do Motor Aberto. O contato público é `crobertdmelo+motoraberto@gmail.com`. O service worker guarda o shell e os GLBs já visitados para uso offline — também pode ser limpo nas configurações do navegador.

## Licenças

- Código: [MIT](LICENSE).
- Conteúdo original (textos, dados, diagramas próprios, modelos GLB próprios e identidade visual): [CC BY-SA 4.0](CONTENT-LICENSE.md).
- Fontes Saira, Saira Condensed e JetBrains Mono: [SIL Open Font License 1.1](apps/web/public/fonts/OFL-Saira.txt), auto-hospedadas em `apps/web/public/fonts/`.
- Modelo externo do carro (`gol-g2.glb`): “2000 Volkswagen Gol”, de Car Simulator 2-Preview, licenciado em CC BY 4.0 — atribuição completa no app em **Créditos e licenças** e em `apps/web/public/models/README.md`.
- Manuais, imagens, marcas e números de peças de terceiros pertencem aos seus donos e são citados apenas como referência educacional.
- Volkswagen, Gol e AP são marcas de seus respectivos proprietários. Este projeto é independente e não tem vínculo com a Volkswagen.

## Próximo passo

O foco é o **Gol G2**: os Níveis 1, 2 e 3 do mapa de cobertura foram concluídos (174 peças no conteúdo, 59 procedimentos, 34 diagnósticos) e três blocos de revisão dos catálogos 2008 e 1832 elevaram a cobertura de OEM de 72/174 para **152/174 peças** (311 referências): o primeiro promoveu 24 fichas com citação literal 505; o segundo, 48 fichas por aplicação/data em iluminação, limpadores, rodas, cabine, conforto, HVAC, carroceria, suspensão, freios, elétrica, instrumentação e alimentação; e o terceiro cruzou o catálogo 1832 com o 2008 e promoveu mais 8 fichas (bateria, motor de partida, solenoide, atuador CFI, sensor da borboleta, articulação de guia, fixação da roda e tampa traseira). O próximo passo é a conferência física do checklist em [docs/verification-checklist.md](docs/verification-checklist.md), revisar as 22 peças restantes sem OEM (em geral Nível 2/internas, opcionais ou sem referência isolada: tampa do radiador, válvula reguladora, pneus, correia Poly-V × trapezoidal, regulador de pressão, válvula do aquecedor, rádio, luz de placa, terceira luz de freio etc.), validar versões na unidade e polir desempenho/experiência do G2. Em paralelo, o próximo ciclo de engenharia ataca o que ficou aberto na auditoria: FPS em dispositivo real, LOD/KTX2 quando houver texturas e i18n. Veja [docs/audit.md](docs/audit.md), [docs/vehicles.md](docs/vehicles.md), [docs/viewer.md](docs/viewer.md), [docs/procedures.md](docs/procedures.md), [docs/quiz.md](docs/quiz.md) e [docs/roadmap.md](docs/roadmap.md).
