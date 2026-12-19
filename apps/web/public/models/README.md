# Modelos 3D de runtime

Cada veículo tem sua própria pasta em `public/models/vehicles/<vehicleId>/`.
O viewer referencia os arquivos pelo perfil de cena em
`apps/web/src/viewer/vehicleProfiles.ts`, e o build deve manter o mesmo id da
pasta de conteúdo em `content/vehicles/<vehicleId>/`.

## `vehicles/gol-1995-cli-16/gol-g2.glb`

- **Obra original:** [2000 Volkswagen Gol](https://sketchfab.com/3d-models/2000-volkswagen-gol-3cea48f13077441d9102f3ed39d0fd03), de **Car Simulator 2-Preview** (`playmode280513`), no Sketchfab.
- **Licença:** [Creative Commons Attribution 4.0 (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/).
- **Alterações no Motor Aberto:** conversão para GLB com texturas recuperadas, dimensões normalizadas para 3,807 m, pintura externa trocada para vermelho com clearcoat, rodas/calotas em preto, separação entre carroceria e rodas para raio-X/seleção, compressão Meshopt via `gltfpack`, texturas recomprimidas para JPEG e duplicata da lanterna deduplicada com [`tools/optimize_glb_textures.py`](../../../tools/optimize_glb_textures.py) (~447 KB no total, antes ~2,6 MB). Para reotimizar as texturas: `python3 tools/optimize_glb_textures.py apps/web/public/models/vehicles/gol-1995-cli-16/gol-g2.glb`.
- **Observação:** o asset representa um Gol G2 de duas portas usado como referência visual; medidas técnicas e informações mecânicas continuam vindo do catálogo/manuais do projeto, não do modelo de terceiros.

## `vehicles/gol-1995-cli-16/gol-wheels.glb` (~364 KB)

Gerado por [`tools/blender/build_gol_wheels.py`](../../../tools/blender/build_gol_wheels.py) (próprio, CC BY-SA 4.0), com compressão Meshopt. Complementa as quatro rodas do GLB licenciado com banda de rodagem em blocos e ombros, frisos de flanco, aro do talão, cubo central, porcas hexagonais 4×100 com sede e hastes de válvula. O `prepareGolModel` divide os pares de pneus/aros por lado (o GLB base traz os dois lados em uma malha por eixo) e o `prepareGolWheels` acopla os detalhes a cada canto. Para regenerar:

```bash
blender --background --factory-startup --python tools/blender/build_gol_wheels.py
npx gltfpack -i apps/web/public/models/vehicles/gol-1995-cli-16/gol-wheels.glb -o /tmp/gol-wheels-packed.glb -cc -kn -km -ke
mv /tmp/gol-wheels-packed.glb apps/web/public/models/vehicles/gol-1995-cli-16/gol-wheels.glb
```

## `vehicles/gol-1995-cli-16/gol-details.glb` (~148 KB)

Gerado por [`tools/blender/build_gol_details.py`](../../../tools/blender/build_gol_details.py) (próprio, CC BY-SA 4.0), com compressão Meshopt. Complementa o GLB licenciado do carro com faixas protetoras laterais pretas em três segmentos por lado, placas dianteira e traseira com a identificação fictícia “GOL 1995” (moldura, faixa e caracteres em relevo), limpadores de para-brisa (palhetas, braços e pivôs), lavadores no capô, emblemas cromados dianteiro/traseiro, maçanetas externas, para-barros nas quatro rodas e interior completo (carpete, painel com mostradores, console, volante, bancos dianteiros/traseiro com tecido e insertos, apoios de cabeça, cintos dianteiros, rádio, alto-falantes, câmbio, freio de mão, forrações/descansos de porta, retrovisores e bandeja traseira). O arquivo já vem nas coordenadas normalizadas do veículo (frente −X, solo Y=0) e é acoplado ao grupo da carroceria para acompanhar opacidade/raio-X/seleção. Os nós `interior-banco-dianteiro-*`, `interior-banco-traseiro-*`, `interior-volante-*` e o restante de `interior-*` (exceto rádio/alto-falantes) são isolados por prefixo no `scenePartModels.ts` para a prévia 3D de bancos, volante e acabamento interno. Para regenerar:

```bash
blender --background --factory-startup --python tools/blender/build_gol_details.py
npx gltfpack -i apps/web/public/models/vehicles/gol-1995-cli-16/gol-details.glb -o /tmp/gol-details-packed.glb -cc -kn -km -ke
mv /tmp/gol-details-packed.glb apps/web/public/models/vehicles/gol-1995-cli-16/gol-details.glb
```

## `vehicles/gol-1995-cli-16/ap1600.glb` (1,77 MB, ~463 mil triângulos; manifesto em `apps/web/src/viewer/ap1600-manifest.json`)

Gerado pelo script próprio [`tools/blender/build_ap1600.py`](../../../tools/blender/build_ap1600.py) (Blender 4.3 headless), com 25 nós nomeados pelo `partId`, materiais PBR e compressão Meshopt. Inclui bloco fundido de cantos arredondados com saia nervurada, plugues/bosses e número de fundição em relevo, capa de distribuição arredondada, cabeçote 8V com dutos, câmaras, flanges, prisioneiros, velas na lateral de admissão, distribuidor Hall com tampa/torres/avanço a vácuo e cabos de vela vermelhos com botas/presilhas; tampa de válvulas fundida arredondada com placa “AP 1600” em relevo, tampa de óleo amarela e respiro/PCV com mangueira; corpo de borboleta CFI com TPS/regulador/atuador/mangueiras e panela do filtro de ar abaolada com frisos concêntricos/clipes/borboleta/duto; coletores fundidos com flanges e prisioneiros (escape em log central com downpipe, porcas, marca de fundição e sonda lambda); correia dentada, tensor, polia/amortecedor do virabrequim; alternador com suporte/ventoinha/polia/correia de acessórios; bomba d’água com polia/nervuras; motor de partida (carcaça, solenoide, pinhão, suporte e cabos); cárter estampado abaulado com flange parafusado, nervuras e bujão de dreno; vareta de óleo amarela na lateral; virabrequim/pistões/bielas com detalhes usinados e volante com pista de atrito/cremalheira. Acabamento em estilo técnico em `engineFinish.ts` (metais neutros, alumínio menos especular, escape em ferro fundido escuro) e micro-relevo procedural sem UVs em `surfaceDetail.ts`, com intensidade reduzida no bloco/cárter e no escape em `engineModel.ts`. O conteúdo é original do Motor Aberto (CC BY-SA 4.0). A malha é simplificada para ~463 mil triângulos (`-si 0.6`, 1,77 MB) preservando os 25 nós e o `partId`. Para regenerar:

```bash
blender --background --factory-startup --python tools/blender/build_ap1600.py
npx gltfpack -i apps/web/public/models/vehicles/gol-1995-cli-16/ap1600.glb -o /tmp/ap1600-packed.glb -cc -kn -km -ke -si 0.6
mv /tmp/ap1600-packed.glb apps/web/public/models/vehicles/gol-1995-cli-16/ap1600.glb
```

## `vehicles/gol-1995-cli-16/wheel-catalog.glb` (~195 KB)

Gerado por [`tools/blender/build_wheel_catalog.py`](../../../tools/blender/build_wheel_catalog.py) (próprio, CC BY-SA 4.0), com compressão Meshopt. Exporta nós `part.*` independentes para a prévia 3D das peças do sistema **Rodas e pneus** do catálogo: `part.wheels.tire` (pneu 175/70 R13 com carcaça toroidal, banda de rodagem em blocos em duas fileiras, blocos de ombro, frisos de flanco e talões), `part.wheels.rim` (roda de aço 13" 4×100 com aro, bordas, disco estampado, cubo, furo central, quatro sedes de porca, oito furos de respiro, válvula e peso de balanceamento) e `part.wheels.wheel-nut` (quatro porcas sextavadas com flange, corpo, capa cônica, domo e sede). O eixo da roda fica em Z e a face externa em +Z; a prévia usa giro de enquadramento próprio em `scenePartModels.ts`. Para regenerar:

```bash
blender --background --factory-startup --python tools/blender/build_wheel_catalog.py
npx gltfpack -i apps/web/public/models/vehicles/gol-1995-cli-16/wheel-catalog.glb -o /tmp/wheel-catalog-packed.glb -cc -kn -km -ke
mv /tmp/wheel-catalog-packed.glb apps/web/public/models/vehicles/gol-1995-cli-16/wheel-catalog.glb
```

## `vehicles/gol-1995-cli-16/catalog-parts.glb` (~579 KB)

Gerado por [`tools/blender/build_catalog_parts.py`](../../../tools/blender/build_catalog_parts.py) (próprio, CC BY-SA 4.0), com compressão Meshopt. Exporta 24 nós `part.*` independentes, agrupados em `system.electrical`, `system.lighting`, `system.instrumentation`, `system.hvac`, `system.wipers`, `system.comfort`, `system.body` e `system.cabin` (esses grupos não entram na cena do carro; servem à prévia da ficha e ao manifesto): alternador (carcaça com nervuras, polia/ventoinha, terminais e conector), motor de partida (carcaça, solenoide, pinão, flange e cabos), faróis dianteiros (par com carcaça, refletor cromado, lâmpada, lente translúcida com prismas, seta âmbar e conectores), lanternas traseiras (par com lentes vermelha/âmbar/translúcida, soquetes e chicotes), luz da placa, interruptor de luz de freio, painel de instrumentos (dois mostradores grandes com marcas/ponteiros, hodômetro, pequenos instrumentos, luzes e conector), chave de ignição com miolo/chave, cabo do velocímetro enrolado com terminais, núcleo do aquecedor com aletas/tubos/mangueiras, soprador com gaiola de pás, comandos de ventilação/aquecimento, palhetas do limpador, motor do limpador e bomba do lavador; na quinta onda entram cinto de segurança (par com retrator, fita, fecho vermelho e pretensionador), fechadura/trava de porta com atuador, máquina de vidro manual com vidro translúcido, par de retrovisores externos com espelho, rádio com display/teclas/knob, par de alto-falantes com cone/borda/ímã, carroceria hatch vermelha (perfil estampado com caixas de roda, teto, colunas, vidros fumê, grade e recortes de faróis/lanternas), para-choques dianteiro/traseiro e portas + tampa traseira. Para regenerar:

```bash
blender --background --factory-startup --python tools/blender/build_catalog_parts.py
npx gltfpack -i apps/web/public/models/vehicles/gol-1995-cli-16/catalog-parts.glb -o /tmp/catalog-parts-packed.glb -cc -kn -km -ke -si 0.8
mv /tmp/catalog-parts-packed.glb apps/web/public/models/vehicles/gol-1995-cli-16/catalog-parts.glb
```

## `vehicles/gol-1995-cli-16/underbody.glb`

Gerado por [`tools/blender/build_underbody.py`](../../../tools/blender/build_underbody.py) (próprio, CC BY-SA 4.0), ~1,17 MB (~295 mil triângulos, simplificado com Meshopt `-si 0.65`). Contém os sistemas `system.body` (assoalho estampado, túnel, travessas, escudos térmicos, caixa de estepe), `system.exhaust` (downpipe, flexível, catalisador, ressonador, silencioso oval, ponteira e suportes), `system.fuel` (tanque estampado com cintas, pescoço, linhas, filtro, bomba, canister), `system.transmission` (embreagem, câmbio 5m, diferencial, semi-eixos, comando de marchas e coifas), `system.suspension` (McPherson com molas helicoidais, bandejas, barra estabilizadora, direção, eixo de torção traseiro, molas e amortecedores; subconjuntos `suspension.front`, `suspension.antiroll`, `suspension.steering`, `suspension.rear`) e `system.brakes` (discos, pastilhas, pinças, tambores, lonas, cilindros de roda, linhas, cilindro mestre e booster; subconjuntos `brakes.hydraulic`, `brakes.front`, `brakes.rear`, `brakes.lines`), `system.cooling` (radiador, ventoinha, hoses, abraçadeiras, reservatórios de arrefecimento e do lavador, termostato), `system.lubrication` (cárter, parafusos, bujão, filtro, vareta e sensor) e `system.ignition` (bateria, terminais, cabos, bobina, distribuidor, velas, central EEC-IV, relé, MAP, sonda lambda, caixa de fusíveis e terra). As cinco ondas (com reaproveitamento de nós do `gol-details.glb` e do `system.body` do underbody) exportam 46 nós `part.*` no underbody (arrefecimento, lubrificação, ignição, alimentação/escape, transmissão, suspensão, freios, elétrica e reservatório do lavador) usados nas prévias 3D das fichas; peças repetidas em pares/rodas usam a instância esquerda no nó e a direita no restante do sistema/subconjunto (`*.rest`). Para regenerar (aceita `UNDERBODY_SKIP_PREVIEW=1` para pular os renders Cycles):

```bash
blender --background --factory-startup --python tools/blender/build_underbody.py
npx gltfpack -i apps/web/public/models/vehicles/gol-1995-cli-16/underbody.glb -o /tmp/underbody-packed.glb -cc -kn -km -ke -si 0.65
mv /tmp/underbody-packed.glb apps/web/public/models/vehicles/gol-1995-cli-16/underbody.glb
```
