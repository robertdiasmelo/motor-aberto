# Roadmap

## Fase 0 — Fundação (concluída)

- [x] Repositório, licenças e documentação.
- [x] Schema Zod de veículo, sistema, montagem, peça e procedimento.
- [x] Ficha pública do Gol CLi 1.6 1995.
- [x] 25 peças do motor AP-1600 em 12 montagens.
- [x] 2 procedimentos em rascunho (hoje são 3 revisados contra manuais).
- [x] Content lint + testes.
- [x] Navegador de catálogo.
- [x] CI.

**Critério de aceite:** `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm content:lint` verdes.

## Fase 1 — Viewer 3D do long block (em andamento)

- [x] Viewer com geometria placeholder e contrato `partId` → peça.
- [x] Vista explodida com slider, rótulos e seleção de peça.
- [x] Ficha lateral sincronizada com o clique no 3D.
- [x] Câmeras 3/4, frente, lado e topo.
- [x] Modo transparente para revelar os internos.
- [x] Testes unitários do mapeamento e E2E do fluxo.
- [x] Geometria procedural detalhada (formas mecânicas, materiais, environment e sombras) mantendo o contrato `partId`.
- [ ] Modelar ou escanear cárter, bloco, cabeçote, tampa de válvulas e juntas.
- [ ] Substituir os placeholders pelos GLB reais, mantendo o mesmo contrato.
- [ ] Fallback 2.5D para aparelhos fracos.
- [ ] Validar com um iniciante e com o mecânico revisor.

**Critério de aceite:** um iniciante identifica as quatro peças principais e explica a função de cada uma sem ajuda, usando os modelos reais.

## Fase 1.5 — Fundação Lego e carro completo (concluída)

- [x] Schema de `Part.kind`, `Occurrence` e `Relation` com validação de cobertura e referências.
- [x] 25 ocorrências e 21 relações mecânicas no motor.
- [x] Ficha da peça com quantidade, tipo e encaixes/conexões.
- [x] Viewer genérico com modos motor detalhado e carro completo em blockout.
- [x] Destaque/isolamento de todos os 17 sistemas do catálogo dentro do carro (18 sistemas 3D, com Alimentação e Escape separados).
- [ ] Substituir os blockouts por GLBs reais por sistema, mantendo o mesmo contrato.
- [ ] Expandir micropeças (parafusos, arruelas, retentores, o-rings, molas e buchas) em novas ocorrências.

**Critério de aceite:** o usuário navega do carro para um sistema, entende o que ele reúne e identifica as peças do motor sem sair do contexto do veículo.

## Fase 1.75 — Catálogo amigável e trilha guiada (concluída)

- [x] Prévia 3D interativa na ficha da peça: mesmo modelo do motor AP-1600 para as 25 peças com malha própria, nós `part.*` de `underbody.glb` / `wheel-catalog.glb` / `catalog-parts.glb` para as 64 peças de Lubrificação, Arrefecimento, Ignição, Alimentação/Escape, Transmissão, Suspensão, Freios, Rodas, Elétrica, Iluminação, Painel, HVAC e Limpadores e modelos 3D procedurais próprios para as demais 14; giro/zoom por mouse, toque e teclado; ilustrações SVG próprias como fallback.

## Fase 1.8 — Padronização 3D por peça (em andamento)

- [x] Pipeline de nós `part.*` no `underbody.glb` reaproveitando a geometria já modelada no carro completo.
- [x] Piloto Lubrificação + Arrefecimento: 6 peças migradas.
- [x] Ignição + Alimentação/Escape: 14 peças migradas.
- [x] Transmissão + Suspensão + Freios + Rodas: 25 peças migradas.
- [x] Elétrica + Iluminação + Painel + HVAC + Limpadores: 19 peças migradas (89/103 com malha detalhada; 14 procedurais restantes).
- [ ] Cabine + Conforto + Carroceria.
- [ ] Mapa de cobertura do catálogo G2 (Nível 1 — núcleo de serviço) e expansão por vertical slice.
- [x] Explicação em português simples + analogia em todas as peças; dados técnicos dos manuais recolhidos em “Detalhes técnicos e do manual”.
- [x] Trilha guiada em 10 etapas com dificuldade progressiva, atividades integradas ao catálogo/3D/procedimentos/diagnósticos/quiz e progresso local.
- [x] Testes de schema, conteúdo, unidade e E2E (trilha, ficha amigável, axe e snapshots visuais).

## Fase 2 — Internos do motor

- Virabrequim, pistões, bielas, anéis, bronzinas, comando, válvulas, tuchos.
- Bloco em corte/transparência.
- Animação do ciclo de quatro tempos.
- [x] Procedimento: troca da correia dentada e sincronização (`proc.engine.timing-belt`, revisado contra manuais).

**Critério de aceite:** o usuário entende a relação entre pistão, biela, virabrequim, comando e correia.

## Fase 3 — Sistemas auxiliares

- Arrefecimento: radiador, bomba, termostato, mangueiras, reservatório.
- Lubrificação: bomba, filtro, galerias, pressão.
- Ignição: bobina, distribuidor, velas, cabos.
- Alimentação monoponto: corpo de borboleta, injetor, sensores.
- Escape: coletor, catalisador, silencioso.
- Cada sistema com vista explodida e fluxo animado.

**Critério de aceite:** o usuário monta o mapa mental do cofre e localiza cada componente no carro real.

## Fase 4 — Praticar e testar (em andamento)

- [x] Player guiado com etapas, ferramentas, segurança, progresso e conclusão.
- [x] Destaque das peças da etapa no 3D.
- [x] Progresso salvo no navegador.
- [x] Lista de peças por procedimento com OEM, cópia e CSV.
- [x] Quiz de identificação com 10 perguntas geradas do catálogo.
- [x] Validação de ordem / modo desafio.
- [x] Torques, folgas, capacidades e dados técnicos preenchidos a partir de manuais e fontes técnicas ([technical-data.md](technical-data.md)); revisão no veículo físico pendente.
- [ ] Números OEM validados pela VIN/ano/etiqueta e peças instaladas conferidas no veículo.

**Critério de aceite:** 80% de acerto em um quiz de 20 perguntas e execução correta de 3 procedimentos.

## Fase 5 — Carro real e diagnóstico

- Mapa do cofre com foto real e hotspots.
- Árvores de falha (não pega, superaquece, não carrega, etc.).
- Multímetro e teste de compressão simulados.
- Diário de manutenção do veículo.

**Critério de aceite:** diagnosticar 3 falhas comuns seguindo a árvore e conferir no carro real.

## Fase 6 — Escala

- [x] Base multi-veículo: manifesto de coleção, schema de powertrain (combustão/carburado, híbrido, elétrico), rota `?veiculo=`, seletor de coleção, storage por veículo e perfis 3D.
- [ ] Laboratório carburado (`planned-carbureted`).
- [ ] Laboratório Honda Civic G10 (`planned-civic-g10`).
- [ ] Laboratório híbrido (`planned-hybrid`).
- [ ] Laboratório elétrico (`planned-electric`).
- [ ] Contribuições da comunidade com revisão.
- [ ] Modo professor/turma.
- [ ] Pacotes premium e parcerias com escolas.

**Critério de aceite:** um novo veículo entra sem mudar o código do viewer, apenas com conteúdo; a base já cobre o contrato de conteúdo/rota/coleção e perfis de cena opcionais.

## Regra de ouro

Não avançar de fase sem o vertical slice anterior estar validado com o usuário e o mecânico revisor. Uma peça bem feita vale mais que dez peças pela metade.
