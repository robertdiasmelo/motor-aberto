# Viewer 3D

O viewer atual combina o **GLB licenciado do Gol G2**, o **underbody próprio** e o **motor AP-1600 gerado por script no Blender**; a ficha de peça usa ilustração SVG própria como fallback. Ele mantém o contrato `partId` → peça, a exploração guiada, o raio-X e os testes automatizados.

## O que já funciona

- 25 peças mapeadas em `apps/web/src/viewer/partViews.ts` para o perfil do Gol G2.
- **Perfis por veículo** em `apps/web/src/viewer/vehicleProfiles.ts`: o perfil liga o id do conteúdo aos GLBs, peças mapeadas, sistemas do carro, posição/escala do conjunto e adaptador de materiais. Peças do catálogo sem malha própria no motor (78 peças de arrefecimento, lubrificação, ignição/injeção, alimentação/escape, transmissão, rodas, suspensão, freios, carroceria, elétrica, iluminação, painel, ventilação, limpadores, cabine e conforto) usam `partSystemFocusById` para abrir o **Carro completo** já com o sistema correspondente em foco pelo botão “Ver sistema no 3D”. Um veículo ativo sem perfil não quebra o app: catálogo, procedimentos e quiz funcionam e a Vista 3D mostra “Modelo 3D em preparação”. Assets ficam em `public/models/vehicles/<vehicleId>/`.
- Alternância **Motor detalhado ↔ Carro completo** no mesmo viewer.
- Carro completo em blockout calibrado com **18 sistemas selecionáveis** (os 17 sistemas do catálogo, com Alimentação e Escape separados no 3D). Por padrão o carro aparece **sólido** (pintura com clearcoat, vidros escuros reflexivos, calotas metálicas e iluminação de estúdio com ACES); ao selecionar um sistema interno, a carroceria vira raio-X translúcido e o sistema escolhido é destacado (`vehicleSystems.ts` / `VehicleBlockout.tsx`).
- Carroceria do Gol G2 renderizada a partir do GLB licenciado `public/models/vehicles/gol-1995-cli-16/gol-g2.glb` (CC BY 4.0, créditos em `docs/references.md`; ~447 KB com texturas recomprimidas em JPEG/deduplicadas), com pintura vermelha clearcoat, vidros escuros, interior, faróis/lanternas texturizados e rodas/calotas pretas com acabamento próprio detalhado; a malha é separada em carroceria e rodas (os pares por eixo do GLB base são divididos por lado em runtime) para seleção/raio-X, e a chapa preta lisa do assoalho do GLB é recortada em runtime para revelar o underbody detalhado; acabamentos próprios em `gol-details.glb` (`tools/blender/build_gol_details.py`, CC BY-SA 4.0) adicionam faixas protetoras laterais pretas e placas “GOL 1995” dianteira/traseira, acoplados ao grupo da carroceria para acompanhar opacidade, raio-X e seleção. Dimensões normalizadas para as medidas do `vehicle.json` (3.807 × 1.647 × 1.411 m, entre-eixos 2.468 m, bitolas 1.388/1.384 m e pneus 175/70 R13).
- Underbody próprio em `public/models/vehicles/gol-1995-cli-16/underbody.glb` (`tools/blender/build_underbody.py`, CC BY-SA 4.0; ~280 mil triângulos, ~1,12 MB com Meshopt `-si 0.95`): assoalho estampado com nervuras, túnel, travessas, caixa de estepe e escudos térmicos; escape completo (downpipe, flexível, catalisador, ressonador, silencioso, ponteira e suportes); tanque estampado com cintas, pescoço, linhas e filtro; câmbio 5m, diferencial, semi-eixos e coifas; suspensão McPherson com molas helicoidais, bandejas, barra estabilizadora e direção; eixo de torção traseiro com molas/amortecedores; freios a disco dianteiros, tambores traseiros, linhas, cilindro mestre e servo. Os 6 sistemas (`body`, `exhaust`, `fuel`, `transmission`, `suspension`, `brakes`) são selecionáveis e recebem destaque no raio-X; `suspension` e `brakes` ainda se dividem em subconjuntos com sub-explosão e sub-rótulos próprios. As ondas de padronização 3D exportam também nós por peça: `part.cooling.*` (radiador com aletas/tubos/tanques/tampa, eletroventilador, mangueiras com abraçadeiras, reservatório com marcas de nível e termostato com carcaça/flange/prisioneiros/sensor), `part.lubrication.oil-pressure-switch` (rosca, corpo sextavado, crimpagem, conector e trava), `part.ignition.*` (central EEC-IV com aletas/conectores, distribuidor com tampa/torres/avanço, bobina com etiqueta/terminais, velas detalhadas, cabos com botas, sonda lambda, sensor MAP e relé EEC-IV) e `part.fuel-exhaust.*` (módulo de bomba no tanque, filtro com bocais/abraçadeiras, tanque com etiqueta, canister com nervuras/saída, catalisador com escudo/ressaltos e linhas com clipes/conectores); a terceira onda acrescenta `part.transmission.*` (disco e platô de embreagem, câmbio com nervuras/parafusos/tampa traseira, diferencial com coroa dentada, semi-eixos com coifas e comando de marchas), `part.suspension.*` (bandejas, molas, amortecedores McPherson/traseiros, eixo de torção, caixa/terminais/coluna de direção) e `part.brakes.*` (discos ventilados, pastilhas, tambores, lonas, cilindro mestre com reservatório, servo, linhas e cilindro de roda). Partes repetidas em pares ou quatro rodas (discos, pastilhas, tambores, lonas, cilindro de roda e terminais de direção) usam uma instância representativa no nó `part.*` e mantêm as demais no restante do sistema/subconjunto (`*.rest`), preservando o carro completo e melhorando o enquadramento da prévia. O catálogo de rodas fica em `wheel-catalog.glb` (`tools/blender/build_wheel_catalog.py`, CC BY-SA 4.0), com os três nós `part.wheels.*` (pneu com banda em blocos/ombros/frisos, roda de aço 13" 4×100 com cubo/furos/sedes/válvula/peso e conjunto de quatro porcas), enquanto o restante de cada sistema/subconjunto fica em `*.rest`. Na quarta onda entram `part.electrical.battery`, `part.electrical.fuse-box` e `part.electrical.ground-cables` (no grupo de ignição) e `part.wipers.washer-reservoir` (no grupo de arrefecimento); a quinta onda acrescenta os nós de cinto (`part.cabin.seat-belts`), conforto (`door-locks`, `window-regulators`, `exterior-mirrors`, `radio`, `speakers`) e carroceria (`body.shell`, `body.bumpers`, `body.doors-hatch`) em `catalog-parts.glb` (`tools/blender/build_catalog_parts.py`, ~579 KB, 24 nós), além de `part.body.floor-pan` usando `system.body` do underbody e dos grupos de nós do `gol-details.glb` para bancos dianteiros/traseiros, volante e acabamento interno. Os grupos de catálogo puro (`electrical/lighting/instrumentation/hvac/wipers/cabin/comfort/body` em `catalog-parts.glb`) não são renderizados no carro, apenas na prévia da ficha.
- 19 peças externas + 6 internas (comando, válvulas, virabrequim, pistões, bielas, bomba de óleo).
- Motor AP-1600 em GLB próprio (`public/models/vehicles/gol-1995-cli-16/ap1600.glb`, ~457 mil triângulos, ~1,76 MB, gerado por `tools/blender/build_ap1600.py` e simplificado com Meshopt `-si 0.9`): 25 peças separadas por `partId` com bloco fundido de cantos arredondados, saia nervurada, plugues/bosses e número de fundição em relevo (“027 103 011”); cabeçote 8V arredondado com dutos, câmaras, flanges, prisioneiros, velas deslocadas para a lateral de admissão fora da tampa, distribuidor Hall com base/gaxeta, corpo nervurado, tampa com torres, avanço a vácuo e cabos de vela vermelhos com botas e presilhas; tampa de válvulas fundida arredondada com placa “AP 1600” legível em relevo, tampa de óleo amarela e respiro/PCV com mangueira; molas de válvula helicoidais duplas, virabrequim/pistões/bielas com detalhes usinados, polia/amortecedor do virabrequim, correia dentada com dentes/polias, tensor, alternador com suportes, ventoinha, polia e correia de acessórios Poly-V; TBI monoponto com TPS/regulador/atuador/mangueiras e panela do filtro de ar abaolada com frisos concêntricos, arame, clipes, borboleta e duto; coletores fundidos com flanges/prisioneiros (escape em log central com downpipe, porcas, marca de fundição e sonda lambda); cárter estampado abaulado com flange parafusado, nervuras, bujão de dreno e defletor; vareta de óleo amarela visível na lateral, filtro com frisos, bomba d’água com polia/cubo/nervuras, motor de partida com solenoide/pinhão/suporte/cabos e volante com pista de atrito e cremalheira. O acabamento em `engineFinish.ts`/`engineModel.ts` usa metais mais neutros, alumínio menos especular, escape em ferro fundido escuro com leve oxidação térmica e micro-relevo reduzido no bloco/cárter para leitura mais limpa. Os acessórios visuais ficam agrupados nos nós das peças a que pertencem (panela no TBI, alternador no bloco, distribuidor/cabos no cabeçote). Na ficha, qualquer falha de WebGL/GLB cai na ilustração SVG própria da peça.
- Materiais metálicos com variações locais de cor/rugosidade (ferro fundido, alumínio, aço usinado, borracha, cobre), clearcoat opcional para pintura/vidros/lentes e `envMapIntensity` por acabamento; iluminação de estúdio com `Environment`/`Lightformer`, tone mapping ACES e sombras de contato.
- **Acabamento PBR procedural sem UVs**: `surfaceDetail.ts` (v5) injeta ruídos 3D em espaço de objeto no shader padrão para simular grão de fundição mais grosso e coerente, usinagem anisotrópica, poros/pites, manchas de óleo/graxa com brilho úmido, escorridos verticais de óleo, poeira em faces voltadas para cima, pátina/ferrugem em dois tons (mais intensa no coletor de escape) e oxidação térmica palha/azulada no escape, com realce sutil de arestas e variação de cor/rugosidade; os perfis separam fundidos, usinados/escovados, zincados, cobre/latão, borrachas/tecidos, plásticos, vidros/lentes, polidos e pintados. `engineFinish.ts` combina um acabamento global por material com ajustes por peça (bloco em ferro fundido quente e encardido, cabeçote/tampa em alumínio fundido neutro com brilho controlado, usinados em aço especular, zincados foscos, escape oxidado, borrachas/plásticos apagados). O underbody usa os mesmos perfis em intensidade reduzida. O carro mantém pintura vermelha com clearcoat 0,03/`envMapIntensity` 1,4, aros/porcas/cubo mais legíveis e iluminação de key/rim equilibrada; as prévias 3D usam menos ambient/hemisfério e key/rim/Lightformers mais definidos. Nenhum asset novo entra nesse acabamento.
- **Bevel e normais ponderadas com geometria compensada**: os scripts Blender do motor, do underbody e do catálogo de rodas aplicam bevel com segmentos proporcionais à aresta (micro-arestas como parafusos, frisos e blocos de banda com 1 segmento; arestas médias 2; peças-herói como bloco, tampa de válvulas, coletores, panela do filtro, cárter, disco de freio e aro com 3 segmentos e `use_clamp_overlap`) seguido de `WEIGHTED_NORMAL` (`keep_sharp`, peso 50), e o `gltfpack` usa `-si` mais alto para preservar esses bevels (0,9 no motor, 0,95 no underbody, sem simplificação nas rodas). Os triângulos brutos caíram ~34–35% (motor 772.496→510.350; underbody 456.120→296.648), abrindo espaço para manter 90–95% dessa geometria em vez de ~60–65% com arquivos finais ligeiramente menores (motor 1,84 MB/457.274 tris; underbody 1,17 MB/279.836 tris; rodas 0,19 MB; total 4,56/5 MB).
- **Pós-processamento e luz**: `EffectComposer` com oclusão ambiental de tela **N8AO** e `ToneMapping` ACES; no motor há luz principal com **shadow map** (PCF, 2048), preenchimento frio suave, recorte e kicker quente, além de um estúdio de softboxes em `Environment` de alto contraste com tiras verticais (reflexos alongados em alumínio/aço), exposição calibrada em 1,0 e um piso escuro com sombra de contato. No carro completo a iluminação permanece separada para não alterar a leitura do veículo. Em renderizador por software (SwiftShader/llvmpipe) o caminho cai para o tier `low` (N8AO fora do composer, sombras direcionais desligadas e trocas de câmera em corte seco); em tela compacta (< 600 px) ou ponteiro coarse o perfil começa em `medium` (N8AO em meio-resolução/baixa qualidade, sombras 1024 e DPR até 1,5) sem rebaixar para `low` apenas pela largura.
- Slider de explosão 0–100%.
- Seleção por clique no 3D ou por chip na lista.
- Rótulos por peça.
- Modo transparente para ver os internos.
- Câmeras: 3/4, frente, lado e topo no motor; no carro completo há também **Embaixo**, que oculta grade/sombra do piso para mostrar o underbody.
- Ficha lateral sincronizada.
- Erro boundary para aparelhos sem WebGL.

> A geometria continua **esquemática e não dimensional**: serve para leitura, navegação e estudo de relação entre peças. Os GLBs reais (Blender/fotogrametria) entram depois mantendo o contrato `partId` → peça.

## Eixos

O AP é longitudinal no Gol:

- **X**: frente (distribuição) → traseira (volante).
- **Y**: altura.
- **Z**: admissão (+) / escape (−).

Isso está documentado em `partViews.ts` e vale para os modelos reais.

## Contrato conteúdo → 3D

Cada peça do catálogo tem um `id` estável (`part.engine.crankcase`). O viewer procura uma `PartView` com o mesmo `partId`:

```ts
{
  partId: "part.engine.crankcase",
  position: [0, -0.6, 0],
  explode: [0, -1.0, 0],
  color: "#8b8f94",
  labelOffset: [0, -0.28, 0],
  meshes: [{ type: "box", size: [1.45, 0.28, 0.62] }]
}
```

O teste `apps/web/src/viewer/partViews.test.ts` garante que:

1. existem exatamente 25 views;
2. todo `partId` das views existe no catálogo;
3. não há peça sem malha nem transformação inválida.

## Contrato do veículo e ocorrências

O [ADR 0003](adr/0003-lego-occurrences-vehicle-scene.md) define o modelo `Part` (definição) + `Occurrence` (instância com quantidade) + `Relation` (fixação, vedação, encaixe e conexão). A ficha da peça já mostra quantidade e “Encaixes e conexões”. O blockout do carro usa o mesmo invólucro de câmera, materiais, iluminação e renderização sob demanda do motor; no futuro, os sistemas serão compostos por GLBs no referencial do veículo.

## Controles

| Controle                | Efeito                                                           |
| ----------------------- | ---------------------------------------------------------------- |
| Separar peças           | Aplica `explode * view.explode` em cada peça                     |
| Rótulos                 | Mostra o nome de todas as peças visíveis                         |
| Ver internos            | Torna o bloco/cabeçote/cárter transparentes e revela os internos |
| 3/4, Frente, Lado, Topo | Move a `CameraControls` com transição                            |
| Redefinir               | Zera explosão, rótulos, transparência/destaque e volta a 3/4     |
| Chips                   | Selecionam uma peça; peças internas ativam “Ver internos”        |

## Modo procedimento

Quando um procedimento está ativo, o viewer recebe `focusPartIds`:

- peças fora do foco ficam com opacidade 0,08;
- peças do foco recebem contorno vermelho e leve emissão;
- a peça selecionada mantém o destaque mais forte;
- se a etapa não citar peças, todas as peças do procedimento entram em foco;
- peças internas ativam automaticamente a transparência.

O player e o viewer compartilham o mesmo `partId`, então não há mapeamento duplicado.

## Debug API

O viewer expõe `window.__motorAberto` para testes:

```ts
window.__motorAberto?.selectPart("part.engine.crankcase");
window.__motorAberto?.getState();
// { selectedPartId, explode, showLabels, transparent, camera, scene, selectedSystemId, qualityTier, qualityPreference, fps, canvasWidth, canvasHeight, canvasCssWidth, canvasCssHeight, pixelRatio }
```

Ele é registrado no `useEffect` e removido no cleanup. `fps` traz a última média de uma janela de amostragem (>= 45 frames e >= 1,2 s de interação) e serve para medir o desempenho em aparelho real sem telemetria externa. `canvasWidth/Height` são a resolução interna do canvas; `canvasCssWidth/Height` e `pixelRatio` mostram o tamanho em CSS e a densidade efetiva — os mesmos dados aparecem no painel “Desempenho do 3D” da Ajuda enquanto a Vista 3D está aberta.

## Trocar placeholder por modelo real

1. Modele/escaneie a peça no Blender.
2. Exporte GLB com Meshopt (e KTX2 quando houver texturas reais; hoje só há texturas pequenas em JPEG/PNG).
3. Nomeie o nó raiz com o `partId` (ex.: `part.engine.crankcase`).
4. Adicione `model.glb` + `nodeName` na view.
5. No `PartGroup`, substitua as malhas procedurais pelo `<primitive object={gltf.scene} />` ou pelo nó correspondente.
6. Mantenha `position`/`explode` como offsets relativos ao nó do GLB.
7. Rode `pnpm test` e `pnpm test:e2e`.

Os modelos atuais são ilustrativos e não dimensionais; não use o 3D para medidas.

Tipos de malha disponíveis em `MeshSpec` (`partViews.ts`): `box`, `roundedBox`, `cylinder`, `torus`, `sphere`, `tube`, `extrude` (com furos), `lathe`, `gear` e `belt`. Cada malha pode sobrescrever `color`, `metalness`, `roughness`, `clearcoat`, `envMapIntensity`, `position`, `rotation` e `scale`; há ambiente de estúdio (`Environment` + `Lightformer`), três luzes direcionais coloridas e `ContactShadows` para dar volume e contraste ao metal sem custo de shadow map por malha.

## Performance

- O viewer é carregado em **chunk separado** via `React.lazy`.
- As malhas procedurais de cada peça são fundidas por acabamento (cor/metalness/roughness/clearcoat/envMapIntensity) em `apps/web/src/viewer/meshGeometry.ts` e guardadas em cache, com uma `BufferGeometry` por acabamento e `frameloop="demand"` (só renderiza em mudança de câmera/seleção/explosão).
- Sem shadow map por malha; a sombra de contato é calculada uma vez (`ContactShadows` com `frames={1}`).
- A oclusão ambiental de tela (`N8AO`) roda dentro do `EffectComposer` e respeita `frameloop="demand"` (só recalcula em mudança de câmera, seleção, explosão ou transparência). O shader de superfície não usa texturas nem UVs: custo fixo em memória, só ruído 3D no fragment shader.
- Build atual: shell ~148,5 KB gzip; conteúdo sob demanda ~243,9 KB gzip em 58 chunks; viewer ~452,3 KB gzip com `postprocessing`, `n8ao` e shaders de acabamento. O perfil 3D do Gol e os adaptadores de carroceria ficam no chunk lazy do viewer, fora da carga inicial.
- Perfis de qualidade: `high` (N8AO + MSAA 4 + sombras 2048 + DPR até 1,75), `medium` (N8AO baixo em meio-resolução + sombras 1024 + DPR até 1,5; tier inicial em telas compactas/ponteiro coarse) e `low` (sem N8AO/sombras direcionais, DPR até 1,25, câmera sem suavização); a degradação acontece sozinha por FPS e o tier `low` é o fallback imediato apenas para renderizador software. O piso de DPR > 1 evita o 3D borrado em celulares high-DPI.
- Preferência de qualidade do 3D: a Ajuda oferece `Automático` (padrão), `Alta qualidade`, `Equilibrada` e `Econômica`, persistida em `motor-aberto:viewer-v1`; a escolha fixa atualiza o viewer aberto e a prévia 3D da peça na hora e desliga a degradação automática por FPS, enquanto o fallback para renderizador software continua forçando `low`. O estado aparece em `window.__motorAberto.getState().qualityPreference` e em `data-quality-preference` (a prévia expõe `data-preview-tier`).
- Painel “Desempenho do 3D” na Ajuda: enquanto a Vista 3D está montada, atualiza a cada segundo perfil efetivo, preferência, resolução interna × CSS (`canvasWidth/Height` e `canvasCssWidth/Height`), densidade (`pixelRatio`) e último FPS; sem telemetria, só leitura local.
- Medição em dispositivo real: `window.__motorAberto.getState().fps` expõe a última média de FPS amostrada durante a interação e o painel da Ajuda mostra os dados de resolução/FPS sem envio automático.
- KTX2/Basis foi avaliado e adiado: apenas o `gol-g2.glb` tem texturas embutidas (5 imagens, ~354 KB, já em JPEG/PNG otimizadas e deduplicadas); adicionar o transcoder KTX2 pesaria o shell sem ganho relevante. Reavaliar quando entrar mídia/fotogrametria com texturas maiores.
- Próximos passos: LOD geométrico por sistema, instancing de repetidos, compressão mais agressiva onde houver ganho e fallback 2.5D para aparelhos muito fracos.
- Metas: 60 fps em Android intermediário; < 8 MB de GLB por sistema; < 2 MB de textura por sistema.

## Testes

```bash
pnpm test        # unitários, incluindo o mapeamento 25/25
pnpm test:e2e    # Playwright: catálogo, 3D, explosão, rótulos, internos, câmera e mobile
```

O E2E usa `data-testid="viewer-shell"` e atributos `data-selected-part`, `data-explode`, `data-labels`, `data-transparent`, `data-camera`, `data-scene` e `data-selected-system` para evitar testes frágeis de pixel.

## Vista explodida do carro e foco de sistema

O `VehicleBlockout` organiza o carro completo em três estados de leitura:

- **Sólido** (sem sistema selecionado e `Explodir carro` em 0): carroceria fechada do GLB licenciado + detalhes próprios (faixas, placas, limpadores e lavadores), rodas no lugar e underbody visível por baixo.
- **Foco** (um sistema selecionado, sem explodir): o sistema escolhido aparece isolado em opacidade total, com a carroceria apenas como silhueta fantasma (opacidade ~0,055, sem `depthWrite` até 1) e rodas ocultas quando o foco é interno. A câmera enquadra automaticamente o sistema selecionado (`VEHICLE_FOCUS_VIEWS`), preservando o ângulo escolhido, e volta ao enquadramento geral ao desmarcar. Hover não altera mais a cena inteira; só destaca levemente o objeto sob o cursor.
- **Explodido** (`Explodir carro` > 0): todos os sistemas aparecem separados em camadas, com rótulos automáticos; o corpo sobe, o assoalho fica na camada intermediária, rodas saem para os quatro cantos e os demais sistemas se distribuem em X/Y/Z sem cruzar o piso. Selecionar um sistema no modo explodido mantém o contexto e reduz a opacidade dos demais para 36%.

Os deslocamentos, enquadramentos e posições de rótulo ficam em `apps/web/src/viewer/vehicleExplode.ts` (`VEHICLE_EXPLODE_OFFSETS`, `VEHICLE_SUB_EXPLODE_OFFSETS` e `VEHICLE_FOCUS_VIEWS`) e `vehicleSystems.ts` (`labelPosition`), com testes unitários e E2E garantindo que os 18 rótulos da vista explodida ficam dentro do canvas e sem sobreposição (os sistemas auxiliares usam `labelExplodeOffset` opcional na vista explodida para não colidir com os rótulos já existentes); em canvas compacto (< 620 px) uma container query reduz tipografia/padding e o comprimento dos pinos para preservar a leitura. Com `Explodir carro` acima de zero, o botão contextual **“Ocultar nomes”** (`aria-pressed`, estado `showExplodedLabels` no `App` e prop `showExplodedLabels` no `VehicleBlockout`) esconde todos os rótulos e sub-rótulos da vista explodida — inclusive de seleção/hover — para inspecionar a geometria separada; a seleção de sistemas, peças e câmeras continua funcionando, o padrão é nomes visíveis e `Redefinir`/troca de cena restauram o estado. As quatro rodas são separadas em grupos próprios em `prepareGolModel` (`wheelCorners`), o que permite afastá-las individualmente na vista explodida.

### Sub-explosão e rótulos de subconjuntos

Freios e suspensão são exportados em subconjuntos nomeados dentro do `system.suspension` / `system.brakes` (`suspension.front`, `suspension.antiroll`, `suspension.steering`, `suspension.rear`; `brakes.hydraulic`, `brakes.front`, `brakes.rear`, `brakes.lines`). Com `Explodir carro` acima de zero, cada subconjunto recebe seu próprio deslocamento relativo via `vehicleSubExplodeOffset`, separando suspensão dianteira, barra estabilizadora, direção e eixo traseiro — e, nos freios, o conjunto hidráulico, discos dianteiros, tambores traseiros e linhas.

Ao selecionar (ou passar o mouse em) um desses sistemas, o rótulo principal dá lugar aos sub-rótulos (`viewer-label--sub`) ancorados em cada subconjunto; no modo foco o enquadramento de suspensão e freios foi aberto para exibir todos os subconjuntos e rótulos. Com “Rótulos” ligado no modo explodido sem seleção, os sub-rótulos também aparecem; quando há um sistema selecionado, os rótulos dos demais sistemas são ocultados para manter a leitura limpa (a geometria continua no contexto a 36%).

### Sistemas detalhados no underbody

Além de assoalho, escape, tanque/linhas, transmissão, suspensão e freios, o `underbody.glb` agora contém conjuntos detalhados para:

- **Arrefecimento** (`system.cooling`): radiador com aletas/tanques, ventoinha de 7 pás com carenagem, motor da ventoinha, hoses com abraçadeiras, reservatório de arrefecimento com tampa e suporte, reservatório do lavador de para-brisa com mangueira/suporte, termostato com parafusos.
- **Lubrificação** (`system.lubrication`): cárter com nervuras, flange e parafusos, bujão com anel de vedação, filtro de óleo com base/ressaltos/vedação, vareta com puxador amarelo e guia, sensor de pressão e chicote.
- **Ignição e injeção CFI** (`system.ignition`): central EEC-IV, sensor MAP, relé, bobina, distribuidor com tampa/torres/vacuum advance, quatro velas com cabos vermelhos, bateria/chicote e malha de terra (a elétrica, partida e carga ganhou sistema 3D próprio).

O `gol-details.glb` ganhou limpadores de para-brisa (palhetas, braços e pivôs) e lavadores no capô. Os GLBs são gerados por `tools/blender/build_underbody.py`, `tools/blender/build_gol_details.py` e `tools/blender/build_gol_wheels.py` e comprimidos com `gltfpack -cc -kn -km -ke` (Meshopt).

### Sistemas auxiliares modelados no carro completo

Os sete sistemas do catálogo que antes redirecionavam para carroceria, arrefecimento ou ignição agora têm modelo 3D próprio em `apps/web/src/viewer/golAuxiliarySystems.ts`. As malhas ficam nesse módulo carregado sob demanda com o chunk lazy do viewer; os metadados leves (id, nome, cor, posição do rótulo) ficam em `vehicleSystems.ts`, preservando o orçamento do shell:

- **Elétrica, partida e carga**: bateria com etiqueta, terminais, alça/bandeja e cabos, motor de partida com solenoide e pinhão, alternador com polias e correia de acessórios, caixa de fusíveis/relés com fusíveis coloridos e chicote.
- **Iluminação e sinalização**: faróis com lente e frisos, setas dianteiras, lanternas traseiras em três seções, luz da placa, interruptor/pedal de freio e chicotes dianteiro/traseiro.
- **Painel e instrumentação**: painel com dois mostradores (aros, ponteiros, marcações e odômetro), luzes de aviso, cabo do velocímetro até a caixa de câmbio, chave de ignição com miolo/chave e conector.
- **Ventilação e aquecimento**: caixa do aquecedor com núcleo/aletas, mangueiras e abraçadeiras, soprador com ventoinha, comandos com sliders/knob, difusores central/laterais e dutos.
- **Limpadores e lavador**: pivôs, braços, palhetas com borracha, motor/articulação, reservatório, bomba, mangueiras, bicos e etiqueta.
- **Cabine, segurança e acabamento**: bancos dianteiros e traseiro com insertos/apoios de cabeça, cintos dianteiros e traseiros, volante/coluna, painel, console, câmbio/freio de mão, carpete, forrações, bandeja traseira e retrovisor interno.
- **Travas, vidros, retrovisores e áudio**: fechaduras, maçanetas/cilindros, máquinas de vidro com engrenagem/tesoura/manivela, retrovisores externo/interno, rádio com display/botões e alto-falantes nas portas.

Cada sistema tem foco de câmera próprio em `VEHICLE_FOCUS_VIEWS` (direção interna para painel, ventilação, cabine e conforto), deslocamento de explosão e ajuste opcional `labelExplodeOffset` para manter os 18 rótulos sem sobreposição. `GOL_PART_SYSTEM_FOCUS_BY_ID` cobre todas as 78 peças sem malha própria do motor, então cada peça do catálogo abre o 3D no sistema certo — sem redirecionar para carroceria/arrefecimento/ignição. Na vista explodida e no foco de sistemas internos, os detalhes internos/limpadores do `gol-details.glb` são ocultados para não duplicar os sistemas dedicados; no modo sólido e no foco da carroceria eles continuam visíveis.

### Pintura, vidros e acabamentos do carro

O `prepareGolModel` identifica a malha grande de material `Black` do GLB licenciado como o conjunto de vidros e a substitui por um `MeshPhysicalMaterial` de vidro fumê translúcido (opacidade base 0,4, `depthWrite: false`, clearcoat, IOR 1,5 e `envMapIntensity` 1,85). Também descarta o escapamento/ponteira que já vinha no GLB licenciado (malha `metal` de ~96 triângulos e ponta `Black` na traseira, centro ~x 1,58 / z 0,41), que aparecia como uma segunda saída de escapamento cromada ao lado do escapamento procedural do `underbody.glb`; a checagem fica em `isLegacyExhaustMesh` com teste unitário. `applyGolMaterialState` multiplica a opacidade da carroceria pela `baseOpacity` de cada material, então o vidro continua translúcido no modo sólido e desaparece junto com a carroceria fantasma no modo foco.

A pintura vermelha usa `MeshPhysicalMaterial` com clearcoat e um shader procedural próprio (`applyCarPaintDetail` em `carFinish.ts`) em espaço de mundo, sem UVs: micro-flocos metálicos variam cor/rugosidade/`clearcoatRoughness`, há leve variação de tonalidade em baixa frequência, poeira de estrada acumulada nas saias/para-choques baixos e sujeira de rodagem ao redor dos quatro arcos de roda. Materiais `metal`, `Plastic` e `material_*` do GLB recebem clones com acabamento coerente (cromado, plástico preto semibrilho, pneus, lentes em `MeshPhysicalMaterial` com clearcoat e emblemas). Um shader de tela cheia (`StudioBackdrop`) desenha fundo de estúdio com gradiente, halo central e vinheta atrás da cena; o piso usa `StudioFloor` nos dois modos e um `ShadowMaterial` discreto no motor para captar sombras direcionais sem o plano iluminado antigo.

Os materiais do `underbody.glb` passam por `UNDERBODY_FINISH` (`carFinish.ts`), que troca o brilho excessivo do export por proteção de chassi fosca, aço estampado, alumínio usinado, escape oxidado, borrachas e plásticos; o micro-acabamento procedural entra em intensidade 0,72. Os detalhes do `gol-details.glb` (tecidos, cromados, placas, borrachas) têm ajustes em `GOL_DETAIL_FINISH`, e tecidos/carpetes/painéis/volante/borrachas internas e pneus recebem micro-acabamento procedural (fibra/borracha) em intensidade reduzida.

O `gol-wheels.glb` (próprio, CC BY-SA, gerado por `tools/blender/build_gol_wheels.py`) complementa as quatro rodas sem substituir o desenho original: banda de rodagem em blocos com ombros, frisos de flanco, aro do talão, cubo central, porcas hexagonais 4×100 com sede e hastes de válvula. Os detalhes são acoplados aos grupos `wheelCorners` e acompanham a seleção de “Rodas e pneus”, o raio-X e a vista explodida.

O `gol-details.glb` (próprio, CC BY-SA) também traz emblemas cromados dianteiro/traseiro, maçanetas externas, para-barros de borracha nas quatro rodas e o interior visível pelos vidros: carpete, painel com mostradores e difusores, console central, volante com cubo/raios/coluna, bancos dianteiros e traseiro com tecido e insertos, apoios de cabeça, cintos dianteiros, rádio com botões, alto-falantes nas portas, alavanca de câmbio, freio de mão, forrações/descansos de porta, retrovisores e bandeja traseira — além de faixas laterais, placas, limpadores e lavadores. As câmeras do carro incluem 3/4, Frente, Traseira, Lado, Topo e Embaixo.

### Catálogo com prévia 3D interativa e ficha amigável

A ficha lateral `PartDetail` exibe no topo uma **prévia 3D interativa** (`PartPreview` → `PartPreview3D`): as 25 peças com malha própria no motor carregam a mesma geometria do `ap1600.glb` usada no viewer principal (`prepareEngineModel`); as 78 peças de cena das cinco ondas (Lubrificação, Arrefecimento, Ignição, Alimentação/Escape, Transmissão, Suspensão, Freios, Rodas, Elétrica, Iluminação, Painel, HVAC, Limpadores, Cabine, Conforto e Carroceria) isolam nós `part.*`/`system.*` de `underbody.glb`, `wheel-catalog.glb`, `catalog-parts.glb` ou grupos de nós do `gol-details.glb` (`SCENE_PART_MODEL_BY_ID` + `prepareUnderbodyPartModel`, com o mesmo acabamento `UNDERBODY_FINISH`/`GOL_DETAIL_FINISH` e micro-relevo). O mini viewer roda com `OrbitControls` na demanda (`frameloop="demand"`), tem enquadramento automático pela caixa delimitadora, iluminação de estúdio com `Environment`/`Lightformer`, giro por arraste (mouse/toque), zoom por roda/pinça, setas e +/− no teclado e botão “Centralizar”. O componente vive no chunk lazy do `EngineViewer` para não pesar o bundle inicial; se o chunk ou o WebGL falhar, o error boundary mostra a ilustração SVG própria armazenada em `part.media` (`apps/web/public/part-illustrations/`, gerada por `tools/generate_part_illustrations.py`). Depois do 3D vêm o cartão **“Entenda de um jeito simples”** (`beginner.description`), a analogia **“Pense assim”**, a localização e as conexões; avisos de segurança ficam visíveis em um bloco compacto. Notas de serviço dos manuais, OEMs, ferramentas, revisão, fontes e o identificador técnico ficam dentro de `<details data-testid="part-technical-details">` fechado por padrão.

O pipeline por peça está em `tools/blender/build_underbody.py` (`PART_PREFIXES` agrupa os objetos por prefixo em nós `part.<sistema>.*`, inclusive dentro dos subconjuntos de suspensão/freios), em `tools/blender/build_wheel_catalog.py` e em `tools/blender/build_catalog_parts.py` (GLBs de catálogo puro), no manifesto `apps/web/src/viewer/scenePartModels.ts` (nó único, prefixos/exclusões para nós do `gol-details.glb` e giro de enquadramento da prévia, pois o carro olha para −X) e no teste unitário que confere por URL os nós de cada GLB e o sistema de cada peça. As cinco ondas cobrem **95 peças de cena** (Lubrificação + Arrefecimento, Ignição + Alimentação/Escape, Transmissão + Suspensão + Freios + Rodas, Elétrica + Iluminação + Painel + HVAC + Limpadores e Cabine + Conforto + Carroceria) e as ondas dos Lotes 4–7 + Onda Nível 2 acrescentaram **44 peças por reuso de nó** (sem novos GLBs, incluindo as 4 fim de Nível 2 condicionais), somadas às 25 do motor e 10 aliases de prévia: **174/174 peças com malha detalhada, sem modelos procedurais**.

### Trilha guiada

A aba **Trilha** (`src/guided/GuidedPathView.tsx`, carregada em chunk lazy) lê `content/vehicles/<vehicleId>/guided-path.json` (schema `GuidedPathSchema`) e apresenta 10 etapas em três níveis de dificuldade progressiva. O layout usa duas colunas na área principal (mapa de etapas + aula ativa), sem a coluna de ficha lateral; no celular o mapa vira uma faixa horizontal rolável localmente, sem rolagem horizontal da página. Cada etapa tem leitura simples, analogia, objetivos, pergunta de verificação e ações que navegam para peça ilustrada, 3D, procedimento, diagnóstico ou quiz. Concluir uma etapa grava `guided-path-progress` no `localStorage` por veículo, avança para a próxima pendente e mostra o estado no mapa e na barra de progresso; a conclusão das 10 etapas exibe o painel de conclusão e atalho para o quiz.

### Correção da tampa de combustível

O `underbody.glb` original trazia o bocal/tampa do tanque com o eixo apontando para frente/trás e avançando cerca de 9 cm além da lataria no quarto traseiro; o `catalog-parts.glb` também deixava a tampa da carroceria ~1,2 cm à frente da lateral plana. `apps/web/src/viewer/modelRepairs.ts` corrige essas duas malhas em runtime depois do carregamento (tampa do tanque recriada rente à superfície em z ≈ −0,753, bocal recolhido para dentro e tampa do bloco da carroceria encostada em z ≈ 0,78), aplicado tanto na cena do carro quanto nas prévias das fichas. Os scripts `tools/blender/build_underbody.py` e `build_catalog_parts.py` foram ajustados com as mesmas coordenadas para futuras regenerações. Coberto por `apps/web/src/viewer/modelRepairs.test.ts`.
