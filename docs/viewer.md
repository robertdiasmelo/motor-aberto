# Viewer 3D

O viewer atual é um **vertical slice com geometria procedural detalhada** (ainda sem GLBs reais). Ele valida o contrato entre conteúdo e 3D, a interação e os testes antes de investir em modelagem real, mas já entrega leitura mecânica plausível.

## O que já funciona

- 25 peças mapeadas em `apps/web/src/viewer/partViews.ts`.
- Alternância **Motor detalhado ↔ Carro completo** no mesmo viewer.
- Carro completo em blockout calibrado com 11 sistemas selecionáveis. Por padrão o carro aparece **sólido** (pintura com clearcoat, vidros escuros reflexivos, calotas metálicas e iluminação de estúdio com ACES); ao selecionar um sistema interno, a carroceria vira raio-X translúcido e o sistema escolhido é destacado (`vehicleSystems.ts` / `VehicleBlockout.tsx`).
- Carroceria do Gol G2 renderizada a partir do GLB licenciado `public/models/gol-g2.glb` (CC BY 4.0, créditos em `docs/references.md`), com pintura vermelha clearcoat, vidros escuros, interior, faróis/lanternas texturizados e rodas/calotas pretas; a malha é separada em carroceria e rodas para seleção/raio-X, e a chapa preta lisa do assoalho do GLB é recortada em runtime para revelar o underbody detalhado. Dimensões normalizadas para as medidas do `vehicle.json` (3.807 × 1.647 × 1.411 m, entre-eixos 2.468 m, bitolas 1.388/1.384 m e pneus 175/70 R13).
- Underbody próprio em `public/models/underbody.glb` (`tools/blender/build_underbody.py`, CC BY-SA 4.0): assoalho estampado com nervuras, túnel, travessas, caixa de estepe e escudos térmicos; escape completo (downpipe, flexível, catalisador, ressonador, silencioso, ponteira e suportes); tanque estampado com cintas, pescoço, linhas e filtro; câmbio 5m, diferencial, semi-eixos e coifas; suspensão McPherson com molas helicoidais, bandejas, barra estabilizadora e direção; eixo de torção traseiro com molas/amortecedores; freios a disco dianteiros, tambores traseiros, linhas, cilindro mestre e servo. Os 6 sistemas (`body`, `exhaust`, `fuel`, `transmission`, `suspension`, `brakes`) são selecionáveis e recebem destaque no raio-X.
- 19 peças externas + 6 internas (comando, válvulas, virabrequim, pistões, bielas, bomba de óleo).
- Motor AP-1600 em GLB próprio (`public/models/ap1600.glb`, ~627 mil triângulos, gerado por `tools/blender/build_ap1600.py`): 25 peças separadas por `partId` com bloco fundido com nervuras/plugues/bosses, cabeçote 8V com dutos, câmaras, flanges, prisioneiros e velas completas, tampa de válvulas com inscrição “AP 1600” em relevo e tampa de óleo detalhada, molas de válvula helicoidais duplas, virabrequim/pistões/bielas com detalhes usinados, correia dentada com dentes e polias com furações/marcas, tensor, TBI com TPS/regulador/atuador/mangueiras, coletores com flanges/prisioneiros, filtro com frisos e base, bomba d’água com cubo/parafusos e volante com pista de atrito e cremalheira. As malhas procedurais antigas permanecem como fallback.
- Materiais metálicos com variações locais de cor/rugosidade (ferro fundido, alumínio, aço usinado, borracha, cobre), clearcoat opcional para pintura/vidros/lentes e `envMapIntensity` por acabamento; iluminação de estúdio com `Environment`/`Lightformer`, tone mapping ACES e sombras de contato.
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
// { selectedPartId, explode, showLabels, transparent, camera, scene, selectedSystemId }
```

Ele é registrado no `useEffect` e removido no cleanup.

## Trocar placeholder por modelo real

1. Modele/escaneie a peça no Blender.
2. Exporte GLB com Draco/Meshopt e texturas KTX2.
3. Nomeie o nó raiz com o `partId` (ex.: `part.engine.crankcase`).
4. Adicione `model.glb` + `nodeName` na view.
5. No `PartGroup`, substitua as malhas procedurais pelo `<primitive object={gltf.scene} />` ou pelo nó correspondente.
6. Mantenha `position`/`explode` como offsets relativos ao nó do GLB.
7. Rode `pnpm test` e `pnpm test:e2e`.

Enquanto o GLB real não chega, a geometria procedural não deve ser usada para medidas. Ela é esquemática.

Tipos de malha disponíveis em `MeshSpec` (`partViews.ts`): `box`, `roundedBox`, `cylinder`, `torus`, `sphere`, `tube`, `extrude` (com furos), `lathe`, `gear` e `belt`. Cada malha pode sobrescrever `color`, `metalness`, `roughness`, `clearcoat`, `envMapIntensity`, `position`, `rotation` e `scale`; há ambiente de estúdio (`Environment` + `Lightformer`), três luzes direcionais coloridas e `ContactShadows` para dar volume e contraste ao metal sem custo de shadow map por malha.

## Performance

- O viewer é carregado em **chunk separado** via `React.lazy`.
- As malhas procedurais de cada peça são fundidas por acabamento (cor/metalness/roughness/clearcoat/envMapIntensity) em `apps/web/src/viewer/meshGeometry.ts` e guardadas em cache, com uma `BufferGeometry` por acabamento e `frameloop="demand"` (só renderiza em mudança de câmera/seleção/explosão).
- Sem shadow map por malha; a sombra de contato é calculada uma vez (`ContactShadows` com `frames={1}`).
- Build atual: catálogo ~468 KB (137 KB gzip); viewer ~1,07 MB (289 KB gzip).
- Próximos passos: LOD, compressão Draco/Meshopt, texturas KTX2, `AdaptiveDpr` e fallback 2.5D em aparelhos fracos.
- Metas: 60 fps em Android intermediário; < 8 MB de GLB por sistema; < 2 MB de textura por sistema.

## Testes

```bash
pnpm test        # unitários, incluindo o mapeamento 25/25
pnpm test:e2e    # Playwright: catálogo, 3D, explosão, rótulos, internos, câmera e mobile
```

O E2E usa `data-testid="viewer-shell"` e atributos `data-selected-part`, `data-explode`, `data-labels`, `data-transparent`, `data-camera`, `data-scene` e `data-selected-system` para evitar testes frágeis de pixel.
