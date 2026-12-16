# Arquitetura

## Visão geral

```text
content/ (JSON versionado, um bundle por veículo)
   │  vehicles/catalog.json (ativos + planejados)
   │  vehicles/<vehicleId>/{vehicle,sources,systems,parts,procedures}
   │
   ├─ Zod schemas (packages/schema) — multi-trem de força
   │
   ├─ Loader + validador (packages/content)
   │     ├─ tools/content-lint (todos os ativos + manifesto)
   │     ├─ tools/content-tree
   │     └─ testes (Vitest)
   │
   └─ apps/web (React + Vite)
         ├─ catálogo multi-veículo (?veiculo=<id>, seletor de coleção)
         ├─ viewer 3D por perfil de veículo (motor + carro, lazy)
         ├─ procedimentos guiados + lista de peças
         └─ quiz de identificação
```

O conteúdo é a fonte da verdade. O app descobre os veículos ativos pelo manifesto e pelas pastas de conteúdo, valida com Zod e renderiza. Se o conteúdo estiver inválido, o build falha. Veículos novos entram como bundle + manifesto + (quando houver 3D) perfil de cena — sem espalhar `if (veiculo === "gol")` pelo app.

Detalhes da coleção, schema de powertrain, rota, armazenamento por veículo e checklist de novo veículo: [vehicles.md](vehicles.md).

## Stack

| Camada      | Escolha                             | Motivo                                                                                 |
| ----------- | ----------------------------------- | -------------------------------------------------------------------------------------- |
| Linguagem   | TypeScript estrito                  | Contratos e refatoração segura                                                         |
| Schema      | Zod                                 | Validação em runtime + tipos                                                           |
| Frontend    | React + Vite                        | Ecossistema, velocidade, PWA                                                           |
| 3D          | Three.js + React Three Fiber + Drei | Melhor ecossistema web 3D                                                              |
| Estilo      | CSS próprio (por enquanto)          | Controle visual e zero dependência                                                     |
| Testes      | Vitest                              | Rápido, integrado ao Vite                                                              |
| E2E         | Playwright                          | Fluxo real no navegador                                                                |
| Conteúdo 3D | Blender + FreeCAD + Meshroom/COLMAP | Pipeline aberto                                                                        |
| CI/CD       | GitHub Actions                      | Grátis para repositório público                                                        |
| Deploy      | Cloudflare Pages                    | CDN global, preview por PR e headers próprios (`_headers`); ver [deploy.md](deploy.md) |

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

## Viewer 3D

- Estado atual: GLB próprio do motor AP-1600 (25 peças), GLB licenciado do Gol G2 e underbody próprio; perfis por veículo em `apps/web/src/viewer/vehicleProfiles.ts`.
- Veículos ativos sem perfil 3D mostram estado “Modelo 3D em preparação” sem quebrar catálogo/procedimentos/quiz.
- Carregamento lazy em chunk separado (`LazyEngineViewer`).
- Assets por veículo em `apps/web/public/models/vehicles/<vehicleId>/`.
- Formato futuro: glTF/GLB com Draco/Meshopt e texturas KTX2.
- Cada nó do GLB terá metadados `partId`/`occurrenceId`/`systemId`/`assemblyId` apontando para o JSON.
- Vista explodida: vetor `explode` por peça + animação.
- Labels: overlay HTML.
- Foco de procedimento: peças fora do passo ficam esmaecidas; peças do passo recebem contorno vermelho.
- Corte: planos de clipping e materiais fantasma (próximo).
- Performance: LOD, instancing, lazy loading por sistema, fallback 2.5D em aparelhos fracos.

## Procedimentos guiados

- `apps/web/src/procedures/ProceduresView.tsx` consome o JSON de procedimentos.
- O player controla etapa atual, progresso, navegação e conclusão.
- O viewer recebe `focusPartIds` da etapa e destaca as peças correspondentes.
- Peças internas ativam a transparência automaticamente.
- O progresso é salvo em `localStorage`; não há backend nem dado pessoal.
- Os procedimentos atuais foram revisados contra manuais; a conferência física no veículo ainda está pendente.

## Quiz e lista de peças

- O quiz é gerado do catálogo (`apps/web/src/quiz/quiz.ts`), com seed para testes determinísticos.
- Tipos: função → peça, peça → montagem, apelido → peça e “qual não pertence”.
- O melhor resultado fica em `localStorage` (`motor-aberto:quiz-best`).
- A lista de peças do procedimento usa os OEMs do catálogo, copia texto e gera CSV.
- A busca do catálogo é normalizada (sem acento/caixa) por `apps/web/src/search.ts`.

## Testes

- **Schema:** contratos válidos e inválidos, incluindo combustão, carburado, híbrido e elétrico.
- **Conteúdo:** IDs únicos, referências, árvore sem ciclo, fontes, privacidade, descoberta de veículos e manifesto da coleção.
- **Componentes:** renderização do catálogo, coleção multi-veículo e indexação de bundles sintéticos.
- **E2E:** abrir veículo → sistema → peça → procedimento; explosão, rótulos, internos, câmera, conclusão, persistência, mobile e seletor de veículos.
- **Visual (próximo):** screenshot de câmera fixa + pixelmatch.
- **Performance (próximo):** budget de GLB/textura e Lighthouse.

## Privacidade

- Nenhum identificador do veículo no conteúdo público.
- `vehicle.private.json` é ignorado pelo Git.
- O lint falha se encontrar chaves como `vin`, `plate`, `renavam` ou `engineNumber` no bundle público.

## Orçamento de performance (meta)

- Primeira carga do catálogo: ~110 KB gzip.
- Chunk 3D lazy: ~265 KB gzip.
- Modelo 3D por sistema: < 8 MB (com Draco).
- Texturas: < 2 MB por sistema (KTX2).
- 60 fps em Android intermediário; fallback 2.5D abaixo disso.
