# Arquitetura

## Visão geral

```text
content/ (JSON versionado)
   │
   ├─ Zod schemas (packages/schema)
   │
   ├─ Loader + validador (packages/content)
   │     ├─ tools/content-lint
   │     ├─ tools/content-tree
   │     └─ testes (Vitest)
   │
   └─ apps/web (React + Vite)
         ├─ catálogo (atual)
         └─ viewer 3D (próximo)
```

O conteúdo é a fonte da verdade. O app não tem dados hardcoded: ele importa o JSON, valida com Zod e renderiza. Se o conteúdo estiver inválido, o build falha.

## Stack

| Camada           | Escolha                             | Motivo                             |
| ---------------- | ----------------------------------- | ---------------------------------- |
| Linguagem        | TypeScript estrito                  | Contratos e refatoração segura     |
| Schema           | Zod                                 | Validação em runtime + tipos       |
| Frontend         | React + Vite                        | Ecossistema, velocidade, PWA       |
| 3D (próximo)     | Three.js + React Three Fiber + Drei | Melhor ecossistema web 3D          |
| Estilo           | CSS próprio (por enquanto)          | Controle visual e zero dependência |
| Testes           | Vitest                              | Rápido, integrado ao Vite          |
| E2E (próximo)    | Playwright                          | Fluxo real no navegador            |
| Conteúdo 3D      | Blender + FreeCAD + Meshroom/COLMAP | Pipeline aberto                    |
| CI/CD            | GitHub Actions                      | Grátis para repositório público    |
| Deploy (próximo) | Cloudflare Pages                    | CDN global e preview por PR        |

## Por que web/PWA primeiro

- Funciona em qualquer celular sem instalação.
- Link compartilhável e atualização instantânea.
- Custo de distribuição próximo de zero.
- Offline com service worker.
- O mesmo código serve desktop e mobile.

Unity/Unreal entram apenas se um dia precisarmos de física real de montagem ou de um “modo jogo” separado. Para o núcleo educacional, web 3D é mais acessível e mais barato.

## Fluxo de conteúdo

1. Pesquisar a peça/sistema em fontes primárias.
2. Preencher o JSON com nome, função, localização, ferramentas, avisos e fontes.
3. Marcar `review.status` como `draft`.
4. Revisar com o mecânico parceiro.
5. Marcar como `reviewed` ou `verified`.
6. Rodar `pnpm content:lint` e os testes.
7. Abrir PR; o CI valida e o preview mostra o resultado.

## Viewer 3D (próximo)

- Formato: glTF/GLB com Draco/Meshopt e texturas KTX2.
- Cada nó do GLB tem `userData.partId` apontando para o JSON.
- Vista explodida: vetor `explode` por montagem/peça + animação.
- Labels: overlay HTML com oclusão.
- Corte: planos de clipping e materiais fantasma.
- Performance: LOD, instancing, lazy loading por sistema, fallback 2.5D em aparelhos fracos.

## Testes

- **Schema:** contratos válidos e inválidos.
- **Conteúdo:** IDs únicos, referências, árvore sem ciclo, fontes, privacidade.
- **Componentes:** renderização do catálogo.
- **E2E (próximo):** abrir veículo → sistema → peça → procedimento.
- **Visual (próximo):** screenshot de câmera fixa + pixelmatch.
- **Performance (próximo):** budget de GLB/textura e Lighthouse.

## Privacidade

- Nenhum identificador do veículo no conteúdo público.
- `vehicle.private.json` é ignorado pelo Git.
- O lint falha se encontrar chaves como `vin`, `plate`, `renavam` ou `engineNumber` no bundle público.

## Orçamento de performance (meta)

- Primeira carga do catálogo: < 200 KB gzip.
- Modelo 3D por sistema: < 8 MB (com Draco).
- Texturas: < 2 MB por sistema (KTX2).
- 60 fps em Android intermediário; fallback 2.5D abaixo disso.
