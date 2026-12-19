# Auditoria geral — Motor Aberto

**Data:** 16/12/2026  
**Escopo:** código, conteúdo, arquitetura, 3D, acessibilidade, UX, performance, PWA, segurança/privacidade, licenças, testes, CI/CD, operação e documentação do repositório inteiro.  
**Perfil avaliado:** produto educacional web/PWA com catálogo técnico, procedimentos guiados, quiz e viewer 3D interativo.  
**Estado do repositório na auditoria:** `f725867` (working tree limpo), 172 arquivos versionados, 1 veículo ativo (Gol G2), 25 peças, 3 procedimentos.

---

## 0. Acompanhamento pós-auditoria (16/12/2026)

Melhorias iniciadas e concluídas logo após a auditoria:

- **Fontes locais + PWA offline real** — woff2 OFL auto-hospedados, service worker versionado com precache do shell, cache runtime de GLBs, aviso de atualização, indicador offline e testes offline reais (`afb32e4`, `5155cdd`).
- **URLs seguras** — `SourceSchema.url`/`MediaSchema.url` restritas a `http(s)` com testes de regressão (`b0dc044`).
- **Resiliência do viewer e da aplicação** — overlay de carregamento com progresso, erro com “Tentar novamente” (limpa cache GLTF e remonta), boundary do chunk lazy e boundary global (`7b3ee06`).
- **Entrega, segurança e SEO** — workflow Cloudflare Pages, `_headers` com CSP/HSTS/cache, `robots.txt`, `sitemap.xml`, metadados Open Graph/Twitter, imagem social e documentação de deploy (`df1b103`); créditos, privacidade, contato e atribuição CC BY dentro do app (`b6edf8d`).
- **Qualidade e acessibilidade** — axe-core no E2E com 0 violações sérias/críticas, correção de contraste e nomes acessíveis, fundo `inert` em modais, cobertura mínima, budget de build/performance, Actions fixadas por SHA, cache do Playwright, artefatos e Dependabot (`2c41822`, `c34f143`).
- **Onboarding e dados do usuário** — tour guiado em 3 etapas com ilustrações e prática salva localmente (`057575a`); exportar/importar/apagar progresso local com validação e preservação de outras chaves (`360089b`).

Segundo ciclo de melhorias:

- **Cena 3D por teclado e `AdaptiveDpr`** — setas giram, +/− aproximam, foco visível e instruções acessíveis; `AdaptiveDpr` no caminho GPU (`8c2d987`).
- **Feedback multissensorial com opção de desligar** — sons curtos e vibração em acertos/erros/conclusões, preferências locais e toggles em Ajuda (`e0d606b`).
- **Regressão visual** — snapshots do catálogo inicial e da cena 3D em câmera fixa no E2E (`9f8f928`).

Terceiro ciclo de melhorias:

- **Code-splitting por veículo** — metadados leves no shell, fontes/sistemas/peças/procedimentos em chunks sob demanda com cache e tela de carregamento/erro; shell caiu de ~148 KB para ~132 KB gzip e o seed de conteúdo ficou separado (~19 KB gzip) (`8327a0e`).
- **Smoke cross-browser em Firefox** — projeto Playwright separado sem depender de WebGL, rodando no CI junto com Chromium (`2bbd654`); WebKit fica pendente de bibliotecas nativas no ambiente local.
- **Observabilidade privacy-first** — registro local dos últimos erros (ring buffer sanitizado) + relato por e-mail montado com diagnóstico revisável, sem envio automático (`a9a07b2`).

Quarto ciclo de melhorias:

- **Qualidade adaptativa por FPS** — perfis `high`/`medium`/`low` (`viewerQuality.ts`), sonda de FPS em `useFrame` que degrada após janelas sustentadas abaixo de 24 fps e expõe o tier em `window.__motorAberto`/`data-quality-tier`; fallback `lowPower` continua imediato (`b46ef0e`).
- **Smoke WebKit** — projeto Playwright adicionado e validado localmente (com bibliotecas nativas extraídas sem sudo para o cache do navegador) e `--with-deps chromium firefox webkit` no CI (`e5338bb`).
- **Checklist de verificação humana** — documento com 25 peças, 3 procedimentos, dados técnicos e critérios de evidência para promover `reviewed` → `verified` sem expor identificadores privados (`a1f12ac`).

Quinto ciclo — visual 3D (em andamento):

- **Clareza do destaque de sistemas** — foco isolado com carroceria fantasma limpa (corrigido `material.needsUpdate` ao alternar transparência), sistemas não selecionados ocultos no modo foco, hover discreto, fundo sem interferência e textos de estado atualizados; `golModel` separa as quatro rodas em `wheelCorners`.
- **Vista explodida do carro inteiro** — `vehicleExplode.ts` com deslocamentos por sistema e por roda; controle “Explodir carro” no viewer; no modo explodido todos os sistemas do catálogo aparecem em camadas com rótulos e seleção mantém contexto com os demais a 36%.
- **Realismo e detalhes** — `underbody.glb` ganhou conjuntos detalhados de arrefecimento (radiador/aletas/ventoinha/hoses/abraçadeiras/reservatório/termostato), lubrificação (cárter com parafusos/bujão/filtro/vareta/sensor) e ignição/elétrica (bateria/terminais/cabos/bobina/distribuidor/velas/caixa de fusíveis/terra); `gol-details.glb` ganhou limpadores e lavadores, emblemas, maçanetas, para-barros, cintos, rádio e alto-falantes; GLBs recompactados com Meshopt.
- **Rodas detalhadas e correção da vista explodida** — novo `gol-wheels.glb` próprio com banda de rodagem em blocos, ombros, frisos de flanco, aro do talão, cubo, porcas hexagonais 4×100 e válvulas; os pares de pneus/aros do GLB base agora são divididos por lado em runtime (`splitWheelGeometryBySide`), permitindo que as quatro rodas ocupem cantos próprios na vista explodida e recebam destaque/raio-X individualmente.
- **Realismo do motor detalhado** — acabamento PBR por material/peça em `engineFinish.ts` (alumínio fundido, ferro encardido, usinados especulares, escape oxidado, plásticos/borrachas), shader procedural v4 com pátina/ferrugem variada, oxidação térmica no escape, película de óleo com brilho úmido, sujeira, poeira, pitting e arestas, iluminação de estúdio de alto contraste com softboxes e piso escuro com sombra de contato, destaque de peça mais discreto para não lavar o material; acabamentos e luz refinados (contraste maior entre fundido fosco, alumínio e aço usinado, tiras de softbox para reflexos alongados, ferro do bloco/cárter mais quente) e malha do motor simplificada com Meshopt de ~772 mil para ~424 mil triângulos (2,9 → 1,7 MB) mantendo os 25 `partId`.
- **Acabamento externo, vidros e underbody** — pintura vermelha com clearcoat e shader procedural `carFinish.ts` (flocos metálicos, variação de tonalidade, poeira baixa e sujeira nos arcos de roda), vidro fumê mais reflexivo (clearcoat/IOR), clones de acabamento para cromados/plásticos/pneus/lentes/emblemas, micro-acabamento procedural em tecidos/carpetes/painéis/volante/borrachas e pneus, ajustes de interior e tabela `UNDERBODY_FINISH` para underbody realista (chassi fosco, aço, alumínio, escape oxidado com pátina, borrachas/plásticos, pinças vermelhas) em vez do brilho uniforme; fundo de estúdio em shader de tela cheia (`StudioBackdrop`) com gradiente/halo/vinheta, piso de estúdio radial (`StudioFloor`) no carro e luzes inferiores calibradas.
- **Leveza dos assets** — `gol-g2.glb` caiu de ~2,53 MB para ~447 KB com `tools/optimize_glb_textures.py` (texturas opacas em JPEG progressivo, duplicata da lanterna deduplicada, `EXT_meshopt_compression` preservado); `underbody.glb` simplificado de ~307 mil para ~199 mil triângulos (~740 KB); `ap1600.glb` em ~424 mil triângulos (1,64 MB). Total de GLBs caiu para ~3,3 MB e o orçamento do `check:budgets` foi apertado para 4 MB totais / 2 MB por arquivo.
- **Polimento final de cena e rótulos** — piso do motor unificado com `StudioFloor` + `ShadowMaterial` (sem plano gigante iluminado, horizonte coeso com o backdrop), lentes de lanterna em `MeshPhysicalMaterial` com clearcoat, aro/porcas das rodas mais legíveis e posições de rótulo da vista explodida reposicionadas (sem sobreposição e todas dentro do canvas em 1280–1440 px), com rótulos compactos via container query em canvas < 620 px e teste E2E dedicado para layout e colisão.
- **Correção de duplicidade no underbody** — o GLB licenciado do Gol trazia uma malha de escapamento/silencioso própria (`metal`, ~96 tris, + ponta `Black`) na traseira, que era renderizada como cromada ao lado do escapamento procedural completo do `underbody.glb` (duas saídas visíveis por baixo). `prepareGolModel` passou a descartar essa malha legada via `isLegacyExhaustMesh` (com teste unitário), mantendo apenas o escapamento próprio e selecionável.
- **Diário de manutenção local-first** — diálogo acessível com foco preso/Esc aberto pelo painel de progresso ou pelo botão “Registrar no diário” na conclusão de procedimentos guiados/desafio (procedimento pré-selecionado), com contador no painel, lembrete da última troca de óleo (próxima referência 10.000 km / 5.000 km uso severo), exportação CSV e duas conquistas novas (Diário iniciado e Histórico em dia, total 12); validação, persistência por veículo em `maintenance-log`, remoção de entradas, backup automático, testes unitários e E2E de persistência após recarregar.
- **Trilha de progresso e conquistas** — painel “Sua trilha” na barra lateral com barras de peças exploradas (59), procedimentos (5), diagnósticos (6) e melhor quiz (10), 10 conquistas computadas localmente, registro de peças/diagnósticos vistos no `localStorage` por veículo com evento de atualização e integração automática ao backup/exportação; testes unitários de `computeProgress` e E2E de atualização.
- **Convite de instalação PWA** — `beforeinstallprompt` capturado em `pwa.ts` (`installAvailable`), botão “Instalar app” e dispensar no `PwaStatus`, limpeza em `appinstalled` e E2E simulando o evento nativo.
- **Fallback 2.5D** — `Viewer2DFallback` em SVG quando o 3D falha: esquema isométrico do motor com peças (inclui explosão, foco/opacidade, rótulos, seleção) e mapa superior do carro com os 18 sistemas 3D e seleção; botões acessíveis além do SVG, retry do 3D e E2E cobrindo falha do GLB → esquema 2D → peça → carro.
- **Acessibilidade automatizada ampliada** — axe-core passa a varrer também a aba Diagnóstico e o diálogo do Diário de manutenção (além de catálogo, 3D, procedimentos, quiz, ajuda, seletor de veículo, créditos e privacidade), sem violações graves/críticas.
- **Deep links leves** — parâmetros `aba`, `peca` e `sistema` lidos na carga inicial e sincronizados via `replaceState` preservando `veiculo`; `goHome` continua limpando tudo; teste E2E cobre diagnóstico, sistema no carro 3D e ficha de peça por URL.
- **Quiz por sistema** — novo tipo de pergunta “A qual sistema do veículo pertence a peça?”, com 5 tipos no total (função, montagem, apelido, qual não pertence e sistema) e teste unitário dedicado.
- **Busca ampliada** — `matchesText` normalizado busca também em procedimentos (título, ferramentas, passos, avisos, verificação) e diagnósticos (título, sintoma, resumo, verificações, conclusão), exibindo atalhos diretos na busca do catálogo; teste unitário e E2E de abertura de diagnóstico/procedimento pela busca.
- **Navegação cruzada entre camadas** — a ficha da peça lista procedimentos e diagnósticos relacionados (com abertura direta do player/árvore), as peças citadas no diagnóstico abrem a ficha e, no Carro completo 3D, selecionar um sistema mostra suas peças no catálogo, procedimentos e diagnósticos relacionados com atalho para cada um; `ProceduresView`/`DiagnosticsView` aceitam ID inicial e são reabertos por uma chave de requisição.
- **Diagnóstico interativo** — verificações podem ser marcadas como concluídas por árvore, com contador `x/y`, botão “Limpar verificações”, estado em `diagnostic-checks` no `localStorage` (incluído no backup), barra “Verificações” e conquistas “Checklist iniciado”/“Checklist completo” na trilha (total 14 conquistas), com testes unitários/E2E.
- **Prévia 3D interativa na ficha da peça** — `PartPreview`/`PartPreview3D` substituem a imagem estática da lateral por um viewer 3D girável em todos os ângulos (mouse/toque, roda/pinça, setas e +/−, botão Centralizar); as 25 peças com malha no motor usam a geometria real do `ap1600.glb` (`prepareEngineModel`), as 78 peças de cena das cinco ondas (Lubrificação/Arrefecimento, Ignição/Alimentação-Escape, Transmissão/Suspensão/Freios/Rodas, Elétrica/Iluminação/Painel/HVAC/Limpadores e Cabine/Conforto/Carroceria) usam nós `part.*` de `underbody.glb`/`wheel-catalog.glb`/`catalog-parts.glb` ou grupos de nós do `gol-details.glb`; com as 25 peças do motor, todas as 103 peças têm malha detalhada e não há mais modelos procedurais (`partPreviewModels.ts` removido). O componente é carregado no chunk lazy do `EngineViewer` (sem crescer o shell inicial), usa `frameloop="demand"` e mantém a ilustração SVG própria como fallback em falha de WebGL/chunk.
- **Catálogo amigável e ilustrado** — 103 ilustrações SVG próprias geradas por `tools/generate_part_illustrations.py` e exibidas na lateral da ficha; `beginner.description` e `beginner.analogy` em português simples para todas as 103 peças; notas de manuais, OEMs, ferramentas, fontes, revisão e identificação técnica movidos para o `<details>` “Detalhes técnicos e do manual” fechado por padrão; avisos de segurança ficam visíveis separadamente; `MediaSchema` passou a aceitar caminhos locais seguros (`/part-illustrations/...svg`) com testes de rejeição de esquemas perigosos.
- **Trilha guiada** — nova aba Trilha com 10 etapas em 3 níveis de dificuldade progressiva (`guided-path.json` + `GuidedPathSchema`), leitura amigável, analogias, objetivos, checkpoint e ações que abrem peça, 3D, procedimento, diagnóstico ou quiz; progresso persistido por veículo (`guided-path-progress`), mapa de etapas, conclusão e atalho para o quiz; componente em chunk lazy para manter o shell em 144,2 KB gzip; validação de referências no content lint; testes unitários, E2E de progresso/persistência/mobile, deep link `?aba=trilha`, axe e orçamento CSS ajustado para 17 KB gzip.
- **Sistemas completos no 3D — 18 sistemas selecionáveis** — malhas procedurais próprias em `golAuxiliarySystems.ts`, carregadas sob demanda no chunk lazy do viewer para manter o shell leve, para **Elétrica, partida e carga**, **Iluminação e sinalização**, **Painel e instrumentação**, **Ventilação e aquecimento**, **Limpadores e lavador**, **Cabine, segurança e acabamento** e **Travas, vidros, retrovisores e áudio**; `partSystemFocusById` cobre todas as 78 peças sem malha própria do motor e cada peça abre o 3D no sistema do próprio catálogo (sem redirecionar para carroceria/arrefecimento/ignição); câmeras de foco com direção interna para painel/ventilação/cabine/conforto, offsets de explosão e `labelExplodeOffset` para os 18 rótulos sem sobreposição; detalhes internos/limpadores do `gol-details.glb` ficam ocultos no foco interno/explodido para não duplicar os sistemas dedicados; diagnósticos de Alimentação e Escape passam a aparecer nos dois sistemas 3D; E2E cobre os 18 chips/rótulos, os sete sistemas auxiliares e o layout sem colisão.
- **Vista explodida sem nomes** — botão contextual “Ocultar nomes” (`aria-pressed`) na barra do carro completo quando `Explodir carro` está acima de zero, escondendo os 18 rótulos/sublabels da vista explodida inclusive com sistema selecionado ou hover, sem perder seleção/inspeção; padrão visível, reset ao redefinir/trocar de cena, `data-exploded-labels` no shell e teste E2E dedicado.
- **Cobertura de procedimentos e diagnósticos por sistema** — todos os 17 sistemas agora têm ao menos 1 procedimento e 1 diagnóstico (19 e 19 no total): 13 novos procedimentos e 13 novas árvores; 7 novos procedimentos de inspeção/manutenção (elétrica/carga, iluminação, painel, ventilação/aquecimento, limpadores, cintos/bancos e conforto) e 6 novas árvores de diagnóstico (iluminação, painel, ventilação, limpadores, cabine e conforto), com os diagnósticos de partida/carga movidos para o sistema elétrico; total 19 procedimentos e 19 diagnósticos, todos com fontes existentes e `reviewed`.
- **Catálogo completo em sistemas — 17 sistemas / 103 peças** — reclassificação de lubrificação (cárter, bomba, filtro, vareta e vedação) e bomba d’água para seus sistemas; criação de **Elétrica, partida e carga**, **Iluminação e sinalização**, **Painel e instrumentação**, **Ventilação e aquecimento**, **Limpadores e lavador**, **Cabine, segurança e acabamento** e **Travas, vidros, retrovisores e áudio**; complementos em direção (caixa, terminais, coluna e bandeja), freios hidráulicos (cilindro mestre, servo, linhas e cilindro de roda), transmissão (diferencial, semi-eixos e comando), carroceria (assoalho e portas/tampa), ignição (MAP e relé EEC-IV) e alimentação (linhas); 103 ocorrências, 93 relações, 68 montagens, sem OEM/torque inventado e com fontes existentes. `systems/cooling.json` + `parts/cooling.json` (5 peças: radiador, eletroventilador, termostato `056 121 113 D`, mangueiras e reservatório; 3 montagens, 5 ocorrências e 4 relações) e `systems/ignition.json` + `parts/ignition.json` (6 peças: central EEC-IV `377 906 021 BE`, distribuidor Bosch `026 905 215 32`, bobina `547 905 105 B`, velas NGK `026 905 999 18` com torque 25 Nm, cabos e sonda lambda `026 906 265 4`; 3 montagens, 6 ocorrências e 8 relações, incluindo ligações elétricas com corpo de borboleta e encaixe de vela no cabeçote), além de `systems/fuel-exhaust.json` + `parts/fuel-exhaust.json` (5 peças: bomba `377 919 051 AD`, filtro `325 133 511 1`, tanque de 51 L nas fichas / 47 L no manual argentino, canister `377 201 801` e catalisador `547 131 701`; 3 montagens, 5 ocorrências e 5 relações com o corpo de borboleta, admissão e coletor de escape), todas com fontes já existentes, `reviewed` e sem OEM inventado; loader ordena sistemas por `order` e além de `systems/transmission.json` + `parts/transmission.json` (3 peças: disco de embreagem 190 mm `029 141 031 13`/`029 141 031 9`, platô `029 141 117 3`/`029 141 117 7` e câmbio manual 5 marchas com 2,0 L SAE 80/80W-90 API GL-5; 3 montagens, 3 ocorrências e 3 relações com volante e caixa); completando os sistemas restantes: `wheels` (pneu 175/70 R13, roda 13" 4×100 e porcas), `suspension` (McPherson dianteiro, molas, eixo de torção e amortecedor traseiro), `brakes` (disco/pastilha dianteiros e tambor/lona traseiros, DOT 4 0,34 L), `body` (carroceria hatch 2 portas e para-choques) e `lubrication` (interruptor de pressão de óleo), com fonte `guia-tecnico-rodas-gol-g2` adicionada; a 6 árvores de **Diagnóstico rápido** (incluindo motor não pega e bateria não carrega, com alternador Bosch `026 903 015 45`/`048 903 017` no catálogo) (`diagnostics.json`, schema `DiagnosticSchema`, aba própria no app) para superaquecimento, marcha lenta irregular/consumo, pressão de óleo baixa e vazamento de óleo, com verificações ordenadas, esperado, ação se falhar, peças/ferramentas, conclusão, fontes e revisão validadas pelo content lint; procedimentos guiados para **trocar o óleo e o filtro** (7 passos, bujão 30 Nm com anel novo `N 013 849 2`, filtro `026 115 561 3` / suporte 25 Nm, 3,0–3,5 L e óleo 15W-40 ou 20W-50 API SL+), **verificar/completar o fluido de arrefecimento** (6 passos, mistura 40/60, inspeção de mangueiras/radiador/termostato) e **trocar as velas de ignição** (8 passos, ordem 1-3-4-2, torque 25 Nm em rosca M14×1,25); o catálogo do app passou a ter 103 peças em 17 sistemas e as peças sem malha própria do motor abrem o sistema correspondente no carro completo pelo botão “Ver sistema no 3D” (`partSystemFocusById`: arrefecimento, ignição, alimentação/escape, transmissão).
- **Sub-explosão de freios e suspensão** — `underbody.glb` passou a exportar subconjuntos nomeados (`suspension.front/antiroll/steering/rear` e `brakes.hydraulic/front/rear/lines`); no modo explodido cada subconjunto se afasta com `VEHICLE_SUB_EXPLODE_OFFSETS`, e ao selecionar/Passar o mouse aparecem sub-rótulos ancorados. Rótulos dos demais sistemas são ocultados quando há seleção no modo explodido, e o enquadramento de foco de suspensão/freios foi ampliado para mostrar todos os subconjuntos.
- **Piloto de padronização 3D por peça — Lubrificação + Arrefecimento** — `tools/blender/build_underbody.py` passou a agrupar objetos em `PART_PREFIXES` e exportar nós `part.*` dentro do `underbody.glb` para as 5 peças de arrefecimento (radiador com aletas/tubos/tanques/tampa, eletroventilador com cubo/parafusos/conector, mangueiras superior/inferior/bypass com abraçadeiras, reservatório com nervuras/marcas de nível/saída e termostato com carcaça/flange/prisioneiros/saída/sensor) e o interruptor de pressão de óleo (rosca/filetes, corpo sextavado, crimpagem, conector, trava e borracha); o chicote do sensor permanece em `system.lubrication.rest`. `scenePartModels.ts` guarda o manifesto de nós e giro de enquadramento para a câmera em −X do carro, `underbodyModel.ts` (`prepareUnderbodyModel`/`prepareUnderbodyPartModel`) compartilha o mesmo passe de `UNDERBODY_FINISH` + micro-relevo para prévia e carro, e `PartPreview3D` escolhe entre malha do motor, nó do underbody ou modelo procedural. O `underbody.glb` ficou em ~213 mil triângulos / 819 KB (total de GLBs 3,37 MB, dentro do orçamento), `partPreviewModels.ts` passou a cobrir exatamente as 72 peças restantes com teste unitário que valida também os nós `part.*` no GLB, e o E2E de prévia cobre giro do radiador por mouse e abertura do interruptor de pressão de óleo; acessibilidade, visual e budgets seguem verdes.
- **Segunda onda 3D — Ignição + Alimentação/Escape (14 peças)** — `PART_PREFIXES` do `build_underbody.py` passou a exportar 8 nós `part.ignition.*` (central EEC-IV com carcaça/tampa/nervuras/dois conectores com pinos e chicotes, distribuidor com tampa/abraçadeira/presilhas/conector/torres, bobina com etiqueta/cinta/conector de baixa, velas com terminal/cerâmica anelada/sextavado/rosca/eletrodos, cabos com botas nas duas pontas, sonda lambda com boss/rosca/sextavado/cerâmica/conector/chicote no escape, sensor MAP com corpo cinza/etiqueta/aba/parafuso/bocal de vácuo/conector/pinos/chicote e relé EEC-IV com base/terminais/aba/chicotes) e 6 nós `part.fuel-exhaust.*` (módulo de bomba no tanque com corpo/nervuras/ranhuras/flange/parafusos/bocais/conector/chicote/filtro, filtro inline com bocais/abraçadeiras/mangueiras/suporte, tanque com etiqueta e acessórios existentes, canister com corpo/nervuras/topos/bocais/mangueiras/suporte/etiqueta, catalisador com ressaltos/bocais/escudo térmico/boss e linhas com conectores/clipes mais legíveis); `underbody.glb` ficou em ~246 mil triângulos / 967 KB (total de GLBs 3,51 MB, dentro do orçamento), `scenePartModels.ts` ganhou giros de enquadramento e o `carFinish.ts` recebeu `Plástico cinza` e tubulações mais legíveis; `partPreviewModels.ts` passou a cobrir exatamente as 58 peças restantes (teste unitário valida os 20 nós `part.*` no GLB) e o E2E cobre bobina/bomba de combustível, mantendo giro, acessibilidade, visual e full suite verdes.
- **Terceira onda 3D — Transmissão, Suspensão, Freios e Rodas (25 peças)** — `build_underbody.py` passou a exportar os nós `part.transmission.*` (disco de embreagem com pista/lona, cubo e molas; platô com tampa/anéis/diafragma/dedos; câmbio com nervuras externas/topo, parafusos, cauda, bujões e coxim; diferencial com carcaça, coroa dentada e parafusos; semi-eixos com coifas; comando de marchas com cabos, terminais, suportes e puxador), `part.suspension.*` (bandejas com buchas/pivô/coifa, molas helicoidais, amortecedores McPherson e traseiros, eixo de torção com molas/braços/cubos, caixa de direção com buchas/tampa, terminais com foles/rotulas e coluna com camisa/suporte/juntas) e `part.brakes.*` (discos ventilados com chapéu/parafusos, pastilhas com base/lona, tambores, lonas em arco com revestimento, cilindro mestre com reservatório/marcas/saídas, servo com válvula/mangueira, linhas/mangueiras/válvula e cilindros de roda com pistões/coifas/sangria); a correção de orientação de `rod`/`cv_boot` (eixo local Z) alinhou amortecedores, semi-eixos, terminais e coluna também no carro completo; partes repetidas em pares/rodas usam uma instância representativa no nó `part.*` (esquerda) e mantêm a direita no restante do sistema/subconjunto (`*.rest`). O novo `tools/blender/build_wheel_catalog.py` gera `wheel-catalog.glb` (~195 KB) com `part.wheels.tire` (carcaça toroidal, banda em duas fileiras de blocos, ombros, frisos e talões), `part.wheels.rim` (aro, bordas, disco, cubo, furo central, sedes 4×100, furos de respiro, válvula e peso) e `part.wheels.wheel-nut` (quatro porcas com flange/corpo sextavado/capa/domo); `scenePartModels.ts` substitui o manifesto do piloto e cobre os 45 nós de cena com giros de enquadramento, `carFinish.ts` ganha acabamentos de pastilha/lona/pneu/aro/porca/cubo e o teste unitário confere os nós por URL (`underbody.glb` e `wheel-catalog.glb`). O `underbody.glb` ficou em ~1,15 MB (~290 mil triângulos) e o total de GLBs em ~3,87 MB (6 arquivos versionados, dentro do orçamento); `partPreviewModels.ts` cobre as 33 peças restantes e o E2E de prévia valida embreagem, disco, pneu com giro por mouse e roda.
- **Quarta onda 3D — Elétrica, Iluminação, Painel, HVAC e Limpadores (19 peças)** — o `underbody.glb` passou a mapear bateria (`ignicao-bateria-*`, agora com seis células, cinta, porcas de terminal e fixador), caixa de fusíveis e relés (`ignicao-caixa-fusiveis-*` com nervuras, etiqueta, travas, conector e pinos) e cabos de alimentação/terra (`ignicao-cabo-cable_*`, malha terra com trançado de cobre e cabo extra motor-caixa) no grupo `system.ignition`, além do reservatório do lavador (`arrefecimento-lavador-*` com cinta, nervuras, marcas de nível e grip na tampa) em `system.cooling`; o chicote principal e a mangueira do lavador permanecem no restante do sistema para não dominar o enquadramento. O novo `tools/blender/build_catalog_parts.py` gera `catalog-parts.glb` (~419 KB, 15 nós, grupos `system.electrical/lighting/instrumentation/hvac/wipers` ignorados pelo carro): alternador com carcaça nervurada/polia ranhurada/ventoinha/terminais, motor de partida com solenoide/pinão/flange, faróis e lanternas em par com refletores, lâmpadas, lentes translúcidas (alpha BLEND) e setas, luz da placa, interruptor de luz de freio, painel de instrumentos com dois mostradores grandes/marcas/ponteiros/hodômetro/pequenos instrumentos, chave de ignição com miolo e chave, cabo do velocímetro enrolado, núcleo do aquecedor, soprador com gaiola de pás, comandos de HVAC, palhetas do limpador, motor do limpador e bomba do lavador. `scenePartModels.ts` cobre os 64 nós de cena em três GLBs (underbody, wheel-catalog e catalog-parts), `tools/check-budgets.ts` eleva o teto total de GLBs de 4 MB para 5 MB (decisão explícita para o catálogo detalhado) e o teste unitário valida os nós por URL. O `underbody.glb` ficou em ~295 mil triângulos / ~1,17 MB, `catalog-parts.glb` em ~419 KB e o total de GLBs em ~4,30 MB (teto de 5 MB) (7 arquivos versionados, dentro do novo teto); `partPreviewModels.ts` cobre as 14 peças restantes (Cabine/Conforto/Carroceria) e o E2E de prévia valida faróis, painel, motor do limpador e alternador.
- **Quinta onda 3D — Cabine, Conforto e Carroceria (14 peças) — catálogo 103/103** — o `gol-details.glb` passou a ser reaproveitado na prévia sem duplicar geometria: `prepareUnderbodyPartModel` aceita seletor com `nodePrefixes`/`nodeExcludes`, isolando bancos dianteiros/traseiros, volante e o acabamento interno (`interior-*` menos bancos, cintos, volante, rádio e alto-falantes), com fallback de acabamento `GOL_DETAIL_FINISH` no mesmo passe de material; `part.body.floor-pan` usa `system.body` do underbody. O `catalog-parts.glb` ganhou 9 nós próprios (24 no total, ~579 KB): cinto de segurança em par (retrator, fita, fecho com botão vermelho, língua, pretensionador e fixações), fechadura/trava com garfo, atuador, alavancas e chicote, máquina de vidro manual com trilho, setor dentado, manivela e vidro translúcido, par de retrovisores externos com espelho e haste, rádio single-DIN (carcaça, display, teclas, knob, CD, conectores e chicotes), par de alto-falantes (cesto, ímã, cone, borda, capa, abas e terminais), carroceria hatch vermelha (perfil estampado com caixas de roda, teto, colunas A/B/C, vidros fumê translúcidos, grade, recortes de faróis/lanternas, frisos, maçanetas e tampa de combustível), para-choques dianteiro/traseiro com grade/placa/refletores/suportes e portas + tampa traseira com vidros, maçanetas, dobradiças, emblema e barras. O fallback procedural (`partPreviewModels.ts`) e seu chunk/teste foram removidos: `scenePartModels.test.ts` valida 103/103 peças (25 motor + 78 cena) e os nós/prefixos por URL nos quatro GLBs; `PartPreview3D` ficou só com malha do motor ou nó de cena e fallback SVG. O total de GLBs ficou em ~4,46 MB (7 arquivos, teto de 5 MB), `catalog-parts.glb` em ~579 KB e o E2E cobre rádio, portas/tampa, bancos, alto-falantes e cintos (78+ testes verdes).

**Ainda em aberto (próximos ciclos):** verificação física/revisão humana do conteúdo (`verified`, usando o checklist), fotos/mídia fotográfica real nas peças (as ilustrações vetoriais próprias já existem), LOD/KTX2 e medição de FPS em dispositivo real, i18n e deploy real (por último, conforme definido).

---

## 1. Sumário executivo

O Motor Aberto está em um estágio **muito bom para um vertical slice educativo**: a fundação de conteúdo é sólida (Zod + content lint + privacidade), a experiência mobile-first funciona de verdade, o viewer 3D entrega valor didático real e o motor AP-1600 já tem um nível de modelagem/renderização acima do que se espera de um MVP.

Ao mesmo tempo, **não está pronto para ser tratado como software profissional de produção**. As principais lacunas não estão no código do dia a dia, e sim nas camadas que transformam um protótipo forte em produto confiável e sustentável:

1. **Não há PWA offline de fato** — existe manifesto e ícones, mas não há service worker, cache de assets/GLBs nem fontes locais; o app depende de rede e de Google Fonts.
2. **Não há pipeline de entrega** — o CI valida qualidade, mas não publica deploy/preview, não aplica headers de segurança/CSP e não tem validação de budget de bundle/Lighthouse/axe.
3. **Processo de conteúdo ainda é “reviewed”, não “verified”** — 25 peças e 3 procedimentos foram conferidos por fontes, mas nenhum passou por conferência física/mecânico; o catálogo já cobre os 17 sistemas e o 3D tem 18 sistemas selecionáveis.
4. **Performance já estourou as metas documentadas** — catálogo ~144 KB gzip (meta 110 KB), viewer ~439 KB gzip (meta 265 KB) e ~6,3 MB de GLBs antes de contar texturas; falta medição contínua/FPS/LOD.
5. **Resiliência/observabilidade ausentes** — carregamento de GLB dentro de `Suspense` com fallback nulo pode deixar canvas em branco; não há telemetria de erro, métricas de aprendizado nem página de créditos/privacidade/contato no app.
6. **Escala multi-veículo já tem fundação, mas o carregamento é eager** — todos os bundles JSON ativos entram no bundle principal via `import.meta.glob`; com os 4 laboratórios planejados isso cresce linearmente.

**Conclusão:** base **B+** para MVP/vertical slice; prontidão para produto público profissional **C-/em transição**. O caminho para o próximo nível é conhecido e de baixo risco: fechar PWA+deploy+segurança, criar gates de acessibilidade/performance/cobertura, melhorar resiliência/erros, concluir verificação de conteúdo do Gol e só então escalar o carregamento multi-veículo.

---

## 2. Placar de maturidade

| Dimensão                     | Nível                       | Leitura curta                                                                                                                                                |
| ---------------------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Proposta, escopo e produto   | **Bom**                     | Proposta clara, público definido, vertical slice coerente; cobertura funcional ainda parcial (1 sistema do carro).                                           |
| Curadoria técnica e conteúdo | **Bom**                     | 25 peças com OEM/fontes, 3 procedimentos com torques e avisos, privacidade garantida por lint; falta verificação física e mídia.                             |
| Arquitetura e escalabilidade | **Razoável+**               | Monorepo limpo, schema multi-powertrain e coleção preparados; bundle eager e componentes grandes limitam escala.                                             |
| UX / mobile-first            | **Bom**                     | Navegação inferior, folhas mobile, estados vazios, onboarding inicial e ajuda; falta tutorial interativo e estados de erro/offline.                          |
| Acessibilidade               | **Bom / parcial**           | Skip link, abas por teclado, foco em diálogos, fontes de peça com links, rótulos ARIA; falta axe automatizado, teclado no 3D e auditoria de contraste/toque. |
| 3D e performance             | **Bom visual / risco alto** | GLBs próprios comprimidos com Meshopt, chunk lazy, N8AO/shadows e fallback por software; custo alto, sem LOD/KTX2/FPS/budget gate.                           |
| PWA, offline e SEO           | **Fraco**                   | Manifest e ícones existem; sem service worker, cache offline, fontes locais, OG/canonical/robots/sitemap.                                                    |
| Segurança e privacidade      | **Razoável**                | Sem backend, sem tracking, lint de dados privados, `noopener noreferrer`; faltam validação de URL, CSP/headers e política de privacidade no app.             |
| Qualidade de código          | **Bom**                     | TypeScript estrito, Biome, pacotes isolados, testes; `App.tsx`/CSS grandes, docs com drift, avisos de dependência do Three.                                  |
| Testes                       | **Bom base**                | 69 unitários + 32 E2E, testes de acessibilidade; sem cobertura/visual regression/cross-browser/caminho GPU.                                                  |
| CI/CD e entrega              | **Parcial**                 | CI roda lint/typecheck/test/content/E2E/build; sem deploy/preview, hardening de Actions, budgets ou releases.                                                |
| Operação, suporte e evolução | **Ausente/cedo**            | Sem error tracking, métricas de produto, página de créditos/privacidade/contato, feedback ou autoria assistida de conteúdo.                                  |
| Licenças e conformidade      | **Bom**                     | MIT (código), CC BY-SA 4.0 (conteúdo), CC BY 4.0 (carro) documentados; faltam créditos visíveis no app e licença explícita das fontes.                       |
| Internacionalização (i18n)   | **Ausente**                 | pt-BR hardcoded; aceitável no curto prazo, mas exige arquitetura antes de expansão.                                                                          |

---

## 3. Evidências objetivas coletadas

| Verificação                       | Resultado                                                                                                                           |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm lint` (Biome)               | 140 arquivos, 0 erros                                                                                                               |
| `pnpm typecheck` (`tsc --noEmit`) | 0 erros                                                                                                                             |
| `pnpm test` (Vitest)              | 14 arquivos, **69 testes** passando                                                                                                 |
| `pnpm content:lint`               | 1 veículo ativo, 4 planejados, 0 erros, 0 avisos                                                                                    |
| `pnpm test:e2e` (Playwright)      | **32 testes** passando (Chromium + SwiftShader)                                                                                     |
| `pnpm build`                      | sucesso em ~0,5 s; ver tamanhos abaixo                                                                                              |
| `pnpm audit --prod`               | Nenhuma vulnerabilidade conhecida reportada                                                                                         |
| Bundle catálogo                   | `index-*.js`: 493,21 KB (144,48 KB gzip)                                                                                            |
| Bundle viewer                     | `EngineViewer-*.js`: 1.438,56 KB (438,95 KB gzip)                                                                                   |
| CSS                               | 67,16 KB (11,73 KB gzip)                                                                                                            |
| GLBs                              | `gol-g2.glb` 2,6 MB; `ap1600.glb` 2,9 MB; `underbody.glb` 853 KB; `gol-details.glb` 28 KB → **~6,3 MB**                             |
| Motor AP-1600                     | 25 peças, **772.270 triângulos**, manifesto com posições/explosões/rótulos                                                          |
| Conteúdo Gol                      | 25 peças (`reviewed`), 22 fontes (17 com URL), 3 procedimentos (`reviewed`), 0 peças com mídia, 0 `verified`                        |
| Maiores fontes                    | `tools/blender/build_ap1600.py` 1.830 linhas; `App.tsx` 1.453; `partViews.ts` 1.478; `styles.css` 4.954; `build_gol_details.py` 180 |

---

## 4. O que já está forte (preservar)

- **Conteúdo como fonte da verdade**, com contratos Zod estritos (`packages/schema`), loader/validador separado (`packages/content`) e CLI de lint que percorre manifesto e todos os veículos ativos.
- **Privacidade por padrão**: identificadores privados do veículo não são versionados; `vehicle.private.json` é ignorado e o lint bloqueia chaves como VIN/placa/RENAVAM/número do motor. Não há backend, conta ou rastreamento de usuário.
- **Modelo multi-veículo já pensado**: manifesto de coleção, schema de powertrain (combustão/carburado, híbrido, elétrico), rota `?veiculo=<id>`, seletor de coleção, storage namespaced com migração do Gol e perfis de cena 3D.
- **Mobile-first real**: navegação inferior, painéis deslizantes, folha de ficha, alvos de toque, `prefers-reduced-motion`, ordem “instrução antes do 3D”.
- **Acessibilidade acima da média para um MVP**: skip link, logo como link para início, abas com setas, foco preso/devolvido em diálogos, `aria-controls`/`aria-modal`, fontes com links externos acessíveis, botão de limpar busca, rodapé com retorno.
- **Viewer 3D com boa engenharia**: chunk lazy, GLBs Meshopt, contrato `partId` → nó, fallback procedural para peças, fallback de performance para software/mobile, N8AO + ACES, sombras PCF no desktop, perfis de cena separados do catálogo.
- **Pipeline 3D reproduzível por script**: `build_ap1600.py`, `build_underbody.py`, `build_gol_details.py`; créditos e licenças de terceiros documentados.
- **Documentação rica** (18 arquivos em `docs/`), ADRs, referências, dados técnicos, roadmap, UX e modelo de conteúdo.
- **Testes de verdade**: contratos de schema, conteúdo, 3D mapping, componentes e E2E de fluxos reais; CI roda a suíte completa.

---

## 5. Achados por severidade

### P1 — Alto impacto antes de considerar “produto profissional público”

1. **PWA prometida, mas offline inexistente**  
   `apps/web/public/site.webmanifest` e ícones existem; não há service worker (`vite-plugin-pwa`, Workbox ou equivalente), cache de shell/GLB/fontes, estratégia de atualização nem tela offline. Além disso, `index.html` carrega Saira/Saira Condensed/JetBrains Mono de `fonts.googleapis.com`: sem rede o app perde tipografia e há dependência de terceiro (IP do visitante para o Google, relevante para LGPD).  
   **Ação:** self-host das fontes (subset woff2 + licença OFL no repo), service worker com precache do catálogo e cache runtime dos GLBs, fallback offline e versão/atualização visível.

2. **Sem pipeline de deploy, headers ou observabilidade de entrega**  
   Só existe `.github/workflows/ci.yml` (lint/typecheck/test/content/E2E/build). Não há workflow de deploy/preview (Cloudflare Pages é citado como “próximo”), nem `_headers`/CSP, HSTS, `X-Content-Type-Options`, cache imutável para assets hashados, compressão/Brotli ou rollback.  
   **Ação:** workflow de deploy + preview por PR, headers de segurança no host, cache correto, proteção de branch e ambiente de produção separado.

3. **URLs de conteúdo sem validação de esquema**  
   `SourceSchema.url` e `MediaSchema.url` são `z.string().min(1)`; `App.tsx` renderiza `source.url` diretamente em `<a href>`. Conteúdo malicioso/errado poderia injetar `javascript:`/`data:` (risco de XSS por clique), mesmo com o restante da renderização escapado pelo React.  
   **Ação:** restringir a `http:`/`https:` no schema/lint, validar links no content lint e adicionar CSP com `script-src 'self'`/`connect-src` compatível com o host.

4. **Metas de performance documentadas já foram ultrapassadas e não há gate**  
   `docs/architecture.md` define catálogo ~110 KB gzip e viewer ~265 KB gzip; hoje são ~144 KB e ~439 KB (+ N8AO/postprocessing/Three). Os GLBs somam ~6,3 MB e o motor tem 772 mil triângulos. Não há checagem de budget no CI, Lighthouse, medição de FPS em dispositivo real, LOD, KTX2, `AdaptiveDpr` ou fallback 2.5D. O caminho de alta qualidade (sombras/MSAA/N8AO high) não é exercitado pelo E2E, que roda em SwiftShader e ativa o modo `lowPower`.  
   **Ação:** orçamento de performance no CI (size-limit/bundle analyzer + Lighthouse), instrumentação de FPS/long tasks, `AdaptiveDpr`/LOD, compressão de textura quando houver, teste de screenshot/perf no caminho GPU e plano de fallback 2.5D.

5. **Processo de verificação de conteúdo incompleto para um produto educativo**  
   103 peças, 19 procedimentos, 19 diagnósticos e o veículo estão todos como `reviewed`; nenhum `verified` por mecânico/revisor humano, as peças têm ilustrações vetoriais próprias mas não fotos reais e a conferência física na unidade segue pendente. Para conteúdo de segurança mecânica (torques, sequências, ferramentas), “revisado contra fonte” ainda não é o mesmo que validado por profissional/unidade física.
   **Ação:** manter o roadmap Gol-primeiro; criar checklist de verificação física, registrar revisor/UA/data por peça/procedimento, separar claramente “ilustrativo” de “verificado” na UI, e concluir o Gol antes dos próximos veículos.

6. **Resiliência de carregamento e erro do 3D**  
   `EngineViewer` usa `<Suspense fallback={null}>` para carregar GLBs; enquanto o arquivo baixa (2,6–2,9 MB), o canvas fica vazio sem estado “carregando” nem progresso/erro. `ViewerErrorBoundary` cobre o Canvas, mas não há retry/fallback explícito quando o fetch do GLB falha, nem boundary global para erros de renderização do app fora do 3D.  
   **Ação:** fallback visual de carregamento com progresso, tela de erro com “tentar novamente”/continuar em 2.5D ou modo sem 3D, error boundary de aplicação e teste E2E de falha de rede.

### P2 — Importante para qualidade profissional e escala

7. **Carregamento multi-veículo é eager no bundle principal**  
   `apps/web/src/content.ts` usa `import.meta.glob(..., { eager: true })` para todos os veículos ativos. Hoje o bundle inicial já carrega o catálogo completo (~493 KB); com os 4 laboratórios planejados (carburado, Civic G10, híbrido, elétrico) o catálogo crescerá linearmente para todos os usuários, independentemente do veículo aberto.
   **Ação:** carregar bundle por veículo sob demanda (import dinâmico/globs lazy), manter manifesto leve no shell e cachear por `vehicleId`; definir budget por veículo.

8. **Componentes e CSS monolíticos**  
   `App.tsx` tem 1.453 linhas e concentra shell, catálogo, ficha, seletor, ajuda, tabs, diálogos e regras de seleção; `ProceduresView.tsx` 879; `styles.css` 4.954 linhas. Isso dificulta testes de unidade de UI, revisão e evolução multi-veículo.  
   **Ação:** extrair componentes/contextos (VehicleProvider, CatalogView, PartDetail, VehicleSheet, HelpDialog, hooks de URL/foco), dividir CSS por feature e introduzir roteamento simples (`?aba=&peca=&etapa=`) com deep links.

9. **Acessibilidade ainda sem gates automatizados e com lacunas específicas**  
   Pontos fortes já citados; faltam: `axe-core` em CI/E2E, auditoria de contraste medida, 3D 100% operável por teclado (orbitar/zoom/selecionar sem mouse; hoje há chips e câmeras, mas não navegação de câmera), `inert`/`aria-hidden` no fundo enquanto diálogo modal está aberto, foco ao mudar de aba/rota e ao concluir quiz/procedimento, alvos de toque < 44 px (ex.: `.search-clear` 34 px, `.vehicle-switcher` 42 px no mobile), `prefers-contrast`/forced-colors e textos de estado ao vivo em todas as transições.  
   **Ação:** adicionar `@axe-core/playwright` com 0 violações críticas/sérias, medir contraste via tokens, revisar alvos de toque e implementar navegação de câmera por teclado ou alternativa 2.5D acessível.

10. **Cobertura de testes e matriz de navegadores**  
    69 unitários e 32 E2E são boa base, mas não há relatório/gate de cobertura, E2E só roda Chromium em SwiftShader, não há regressão visual (screenshot/pixelmatch), testes de falha de rede/GLB, cross-browser (Firefox/WebKit), nem teste de conteúdo malformado/fuzz. O caminho de renderização de alta qualidade (sombras, MSAA, N8AO high) fica sem cobertura.  
    **Ação:** cobertura mínima por pacote, projetos Playwright para Firefox/WebKit (ao menos smoke), snapshot visual das cenas 3D em câmera fixa, testes de erro/offline e teste de contrato de schema com fixtures inválidas.

11. **CI/CD e supply chain sem hardening**  
    CI usa actions por tag (`actions/checkout@v4`, etc.) em vez de SHA fixo, sem Dependabot/Renovate, sem `dependency-review`, CodeQL/SAST, sem cache do Playwright, sem upload de relatórios/artefatos, sem verificação de bundle/perf e sem release/changelog/versionamento.  
    **Ação:** fixar actions por SHA, Dependabot/grouped updates, `pnpm audit`/review no PR, cache de browsers, artefatos de teste, budget checks e tag/release automatizada.

12. **Operação, suporte e páginas legais/de crédito no app**  
    Não há página de créditos/licenças no app (CC BY 4.0 do `gol-g2.glb` exige atribuição em redistribuição; hoje está só em docs), política de privacidade/termos, contato público nem página “sobre”. O AGENTS global recomenda e-mail `crobertdmelo+<slug>@gmail.com` e páginas públicas; o app não tem rota/rodapé para isso. Também não há feedback do usuário, telemetria de erro ou métricas de aprendizado (mesmo privacy-friendly).  
    **Ação:** páginas “Sobre / Privacidade / Créditos e licenças / Contato” no app, créditos visíveis do carro/fontes, definir métrica de produto (ex.: conclusão de procedimento/quiz agregada e local-first) e error boundary/log opcional sem dados pessoais.

13. **Onboarding e retenção abaixo do padrão de excelência**  
    Existe guia “Comece por aqui” + ajuda em texto, mas o onboarding não é um tutorial interativo em etapas com imagens/ilustrações demonstrativas e prática guiada; não há som/vibração/feedback multissensorial, configurações de usuário (tema, som, redução de movimento explícita), exportar/importar progresso ou rotina diária/conquistas. Para um laboratório educativo, falta também trilha visual de progresso entre sistemas/peças.  
    **Ação:** tutorial ilustrado de primeira visita, tour no 3D, configurações locais, conquistas/progresso por sistema, export/import opcional dos dados locais.

14. **Internacionalização e SEO estruturados**  
    Todo o texto está em pt-BR hardcoded; `index.html` tem título/description estáticos focados no Gol, sem Open Graph/Twitter, canonical, robots.txt, sitemap ou JSON-LD; `language` e conteúdo não têm campo de locale. Para produto público e futura coleção de veículos, isso limita compartilhamento e descoberta.  
    **Ação:** definir se i18n entra no roadmap (pt/en/es), separar strings em catálogo/namespace, gerar metadados por veículo/rota e incluir OG/robots/sitemap no build.

### P3 — Melhorias contínuas e higiene

15. **Drift de documentação**  
    `docs/architecture.md` ainda fala em “blockout”, “glTF futuro”, orçamento 110/265 KB e “se conteúdo inválido o build falha” (a validação do bundle web acontece na importação em runtime; lint/testes pegam no CI, mas o build Vite em si não executa o parser). `docs/ux.md` já foi atualizado, `docs/viewer.md` está mais fiel. Revisar docs a cada mudança estrutural.

16. **Dependências e avisos**  
    `THREE.Clock` emite aviso de depreciação no console (bibliotecas/Drei); `pnpm audit` limpo, versões atuais. Criar rotina mensal de atualização e remover ruído de console em produção.

17. **Pipeline 3D operacional**  
    Blender 4.3 não está fixado no repo (documentado, mas não há container/toolchain pin), `npx gltfpack` baixa da rede, previews escrevem em `/tmp/opencode` (caminho de máquina) e o passo intermediário exporta GLB cru de ~20 MB que pode ser commitado por engano se o pack falhar. Os scripts têm validação de quantidade de peças, mas não budget de triângulos/tamanho nem teste de manifesto.
    **Ação:** documentar/automatizar toolchain (script `tools/blender/README`/check de versão), saída crua em diretório ignorado, validação de triângulos/tamanho/manifesto no CI e checagem de existência dos GLBs referenciados pelos perfis.

18. **Cobertura de produto / roadmap**  
    Fases 3–6 do roadmap (sistemas auxiliares, diagnóstico, mapa do cofre, AR, segundo veículo) ainda estão por fazer; o viewer já entregou boa parte visual da Fase 1/1.5, mas o catálogo funcional cobre só o motor. O critério de aceite da Fase 6 (“novo veículo entra sem mudar o código do viewer”) está parcialmente atendido — conteúdo/rota/coleção são data-driven, 3D ainda exige perfil/adaptador de cena novo por veículo.

---

## 6. Recomendações priorizadas (o que fazer depois da auditoria)

### Bloco 1 — Fundação de produto profissional (maior retorno)

1. **PWA offline real**: self-host de fontes + service worker/cache de shell e GLBs + fallback offline + atualização.
2. **Deploy/preview + segurança**: workflow Cloudflare Pages (preview por PR e produção), CSP/headers/cache, `robots.txt`/`sitemap`/OG, página de créditos/privacidade/contato.
3. **URLs seguras + lint**: validar `http(s)` em `SourceSchema.url`/`MediaSchema.url`/links e adicionar teste de regressão.
4. **Resiliência do viewer**: loading com progresso, erro com retry/fallback, boundary global, teste de falha de rede.
5. **CI hardening**: cobertura, axe-core, budget de bundle, visual regression, Dependabot, actions por SHA, cache Playwright e relatórios.

### Bloco 2 — Performance e escala sustentável

6. **Code-splitting por veículo** no catálogo (globs lazy) e orçamento por bundle/GLB no CI.
7. **Orçamento de renderização**: medir FPS/long tasks, `AdaptiveDpr`, LOD/meshopt por cena, KTX2 quando houver texturas, avaliar 2.5D/fallback para aparelhos fracos.
8. **Testar o caminho de alta qualidade** em GPU/software e proteger a cena com snapshot visual e teste de contrato de manifesto/GLB.

### Bloco 3 — Conteúdo, acessibilidade e experiência

9. **Fechar o Gol G2 primeiro**: concluir conferência física/mecânico, atualizar status para `verified` onde aplicável, adicionar mídia (diagramas/fotos autorais) e expandir sistemas/procedimentos/diagnóstico conforme roadmap.
10. **Acessibilidade contínua**: axe-core no CI, contraste medido, 3D por teclado/alternativa, `inert` em modais, revisão de alvos de toque, foco em mudança de aba/rota e anúncios ao vivo.
11. **Onboarding e retenção**: tutorial ilustrado em etapas com prática, tour no 3D, configurações locais, progresso/conquistas, export/import local.
12. **Estrutura de UI**: quebrar `App.tsx`/`ProceduresView`/CSS em módulos, adicionar roteamento/deep links (`aba`, `peca`, `etapa`) preservando SEO/SSR estático se necessário.
13. **i18n e metadados** se houver ambição de publicação internacional; no mínimo revisar título/description dinâmicos e OG por veículo.

### Bloco 4 — Sustentação

14. **Observabilidade privacy-first**: error tracking sem PII (opt-in/agregado), métricas de conclusão de procedimentos/quiz, feedback in-app.
15. **Pipeline 3D**: toolchain fixada/documentada, diretório raw ignorado, budgets de geometria/tamanho e validação de manifests no CI.
16. **Docs truth pass** e rotina de atualização de dependências/releases.

---

## 7. Critérios sugeridos de “pronto para profissional”

- PWA instalável, offline de verdade e atualização previsível em Android/desktop.
- Deploy automático com preview por PR, headers de segurança, CSP e rollback.
- 0 achados críticos/sérios de axe-core em catálogo, 3D, procedimentos, quiz e mobile; navegação essencial por teclado documentada.
- Budgets de bundle, GLB e performance medidos no CI; cena 3D com carregamento/erro/fallback testados em rede lenta/offline.
- Conteúdo do veículo ativo com revisão humana registrada (`verified` onde couber), mídia própria, fontes rastreáveis e avisos de segurança claros.
- Cobertura de testes com gate, cross-browser smoke, regressão visual e testes de falha; dependências e actions sob política de atualização/segurança.
- Páginas públicas de créditos, licenças, privacidade e contato, com atribuição CC BY visível.
- Documentação arquitetural fiel ao runtime e pipeline 3D reproduzível com budgets.
