# Viewer 3D

O viewer atual é um **vertical slice com geometria placeholder**. Ele valida o contrato entre conteúdo e 3D, a interação e os testes antes de investir em modelagem real.

## O que já funciona

- 25 peças mapeadas em `apps/web/src/viewer/partViews.ts`.
- 19 peças externas + 6 internas (câmaras, comando, válvulas, virabrequim, pistões, bielas, bomba de óleo).
- Slider de explosão 0–100%.
- Seleção por clique no 3D ou por chip na lista.
- Rótulos por peça.
- Modo transparente para ver os internos.
- 4 câmeras: 3/4, frente, lado e topo.
- Ficha lateral sincronizada.
- Erro boundary para aparelhos sem WebGL.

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

## Controles

| Controle                | Efeito                                                           |
| ----------------------- | ---------------------------------------------------------------- |
| Explodir                | Aplica `explode * view.explode` em cada peça                     |
| Rótulos                 | Mostra o nome de todas as peças visíveis                         |
| Ver internos            | Torna o bloco/cabeçote/cárter transparentes e revela os internos |
| 3/4, Frente, Lado, Topo | Move a `CameraControls` com transição                            |
| Resetar                 | Zera explosão, rótulos, transparência e volta a 3/4              |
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
// { selectedPartId, explode, showLabels, transparent, camera }
```

Ele é registrado no `useEffect` e removido no cleanup.

## Trocar placeholder por modelo real

1. Modele/escaneie a peça no Blender.
2. Exporte GLB com Draco/Meshopt e texturas KTX2.
3. Nomeie o nó raiz com o `partId` (ex.: `part.engine.crankcase`).
4. Adicione `model.glb` + `nodeName` na view.
5. No `PartGroup`, substitua as malhas placeholder pelo `<primitive object={gltf.scene} />` ou pelo nó correspondente.
6. Mantenha `position`/`explode` como offsets relativos ao nó do GLB.
7. Rode `pnpm test` e `pnpm test:e2e`.

Enquanto o GLB real não chega, a geometria placeholder não deve ser usada para medidas. Ela é esquemática.

## Performance

- O viewer é carregado em **chunk separado** via `React.lazy`.
- Build atual: catálogo ~108 KB gzip; viewer ~265 KB gzip.
- Próximos passos: LOD, compressão Draco/Meshopt, texturas KTX2, `AdaptiveDpr` e fallback 2.5D em aparelhos fracos.
- Metas: 60 fps em Android intermediário; < 8 MB de GLB por sistema; < 2 MB de textura por sistema.

## Testes

```bash
pnpm test        # unitários, incluindo o mapeamento 25/25
pnpm test:e2e    # Playwright: catálogo, 3D, explosão, rótulos, internos, câmera e mobile
```

O E2E usa `data-testid="viewer-shell"` e atributos `data-selected-part`, `data-explode`, `data-labels`, `data-transparent` e `data-camera` para evitar testes frágeis de pixel.
