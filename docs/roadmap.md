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

- [x] Prévia 3D interativa na ficha da peça: 103/103 peças com malha detalhada — 25 no `ap1600.glb` e 78 em nós/grupos de cena (`underbody.glb`, `wheel-catalog.glb`, `catalog-parts.glb` e `gol-details.glb`), sem modelos procedurais; giro/zoom por mouse, toque e teclado; ilustrações SVG próprias como fallback.

## Fase 1.8 — Padronização 3D por peça (concluída)

- [x] Pipeline de nós `part.*` no `underbody.glb` reaproveitando a geometria já modelada no carro completo.
- [x] Piloto Lubrificação + Arrefecimento: 6 peças migradas.
- [x] Ignição + Alimentação/Escape: 14 peças migradas.
- [x] Transmissão + Suspensão + Freios + Rodas: 25 peças migradas.
- [x] Elétrica + Iluminação + Painel + HVAC + Limpadores: 19 peças migradas.
- [x] Cabine + Conforto + Carroceria: 14 peças migradas (103/103 com malha detalhada; 0 procedurais).
- [x] Mapa de cobertura do catálogo G2, níveis 1/2/3 e plano de continuidade em 8 lotes ([coverage-gol-g2.md](coverage-gol-g2.md), [plan-cobertura-gol-g2.md](plan-cobertura-gol-g2.md), `pnpm content:coverage`).
- [x] Fundação do detalhe progressivo (ADR 0004): fatos técnicos, kits de micro-peças, insumos, ficha em camadas, densidade Essencial/Oficina, busca agrupada e mapa de domínio por sistema.
- [x] Lote 0 — Arrefecimento Nível 1 completo (3 fichas novas, 7 kits, dados/OEMs, 3 SVGs, 3D reaproveitado, 3 procedimentos e 2 diagnósticos novos); item Nível 2 (válvula reguladora) condicionado à conferência na unidade.
- [x] Lote 1 — Motor AP-1600 e lubrificação Nível 1: 6 fichas novas (filtro de ar, retentores do virabrequim, retentores de haste, anéis/pinos, polia/parafuso central, tubo da vareta), 8 kits estruturados, tabela de torques/folgas, insumo de óleo, procedimentos e diagnósticos ampliados.
- [x] Lote 2 — Ignição/injeção CFI e alimentação/escape Nível 1: 10 fichas novas, 9 kits, dados/fatos, procedimentos de teste de ignição/injetor/filtro e diagnósticos ampliados/novo de escape.
- [x] Lote 3 — Freios e suspensão/direção (segurança): 7 fichas novas (pinça dianteira, mangueiras flexíveis, cabo do freio de mão, pivôs, molas traseiras, barras estabilizadoras e direção hidráulica condicional), 11 kits, dados/OEMs, procedimentos de pastilhas/sangria/freio de mão/inspeção de folgas e diagnósticos ampliados + freio de mão e puxada/vibração.
- [x] Lote 4 — Transmissão/embreagem e rodas: 4 fichas novas (rolamento de desacoplamento, cabo de embreagem, rolamentos de roda e calotas), 10 kits (garfo/buchas, coxins da caixa, retentores, coifas das homocinéticas, comando de marchas, engrenagem do velocímetro, cubos, válvulas/contrapesos, fixação do estepe e fixação de porcas), dados/OEMs, insumo de óleo do câmbio, procedimentos de cabo/coifas/óleo/rodízio/rolamento e diagnósticos ampliados + ruído de embreagem e de rolamento.
- [x] Lote 5 — Elétrica, iluminação e instrumentação: 9 fichas novas (correia Poly-V, solenoide do motor de partida, buzina, setas laterais, luz interna, chave de seta, faróis de neblina condicionais, luz adicional de freio condicional e boia de combustível), 10 kits (terminais/bateria, fusíveis/relés, reparo do alternador, reparo do motor de partida, fios/terminais, tabela de lâmpadas/soquetes, lentes/soquetes das lanternas, lâmpadas/circuito do painel, interruptores do painel e pinagem dos sensores no painel; a engrenagem/retentor do velocímetro já entrou no Lote 4), dados/OEMs com pendências explícitas, 9 procedimentos e diagnósticos ampliados + luz interna/seta lateral e marcador de combustível.
- [x] Lote 6 — HVAC, limpadores e conforto: 7 fichas novas (resistência do soprador, válvula de água quente, braços do limpador, temporizador/relé e interruptor do limpador, limpador/lavador traseiro condicional, fechadura/cilindro da tampa traseira e antena), 11 kits (cabos/alavancas e dutos dos comandos, vedações/fixação da caixa do aquecedor, pás/eixo do soprador, bicos/mangueiras/válvula do lavador, articulação/pivôs do limpador, tampa/coador do reservatório, maçanetas/cilindros, canaletas/trilhos/manivelas, vidro/base de retrovisor e grades de alto-falante), dados/OEMs com pendências explícitas, 9 procedimentos e diagnósticos ampliados + soprador só na velocidade máxima, limpador trava/posição errada e vidro manual desalinha/trava.
- [x] Lote 7 — Carroceria e cabine/acabamento: 7 fichas novas (capô/dobradiças/trava, grade/emblema/frisos, para-lamas dianteiros, para-sóis/espelho interno, forro do teto, forros de porta e console central), 10 kits (borrachas/vedações, painel frontal/travessa, vidros/canaletas/guarnições, dobradiças/limitadores, frisos/letreiros/emblema traseiro, protetores de caixa de roda/para-barros, tapetes/isoladores, cintos traseiros/guias, trilhos/corrediças/coxins e maçanetas internas/varões), dados/OEMs com pendências explícitas, 6 procedimentos e diagnósticos ampliados + capô/tampa desalinhado e ruído de acabamento/forro solto. Nível 1 concluído nos 17 sistemas.
- [x] Onda Nível 2 (oficina): 14 fichas internas (bronzinas, válvula de alívio da bomba, rolamentos/engrenagens do câmbio, balanceamento/geometria de rodas, amortecedores internos, geometria de suspensão, cilindro mestre/servo, regulagem automática de lonas, refletor/regulagem de faróis, odômetro/mecanismo do painel, motor do limpador interno, painéis laterais/traseiros/caixas de roda, teto/travessas e estrutura/espumas/molas dos bancos) + 3 kits (rotor/tampa da bomba de óleo, conectores/chicote da central EEC-IV e chicote principal) marcadas como Nível 2/Oficina (`workshopOnly`) e ocultas do catálogo Essencial; em seguida os 7 itens condicionais/confirmar na unidade foram cadastrados como Nível 2/Oficina condicional (válvula reguladora de arrefecimento, pick-up do distribuidor, regulador de pressão de combustível, kit de A/C, alto-falantes traseiros/tweeters, vidros elétricos e travas elétricas), com `applicability` e sem presumir equipamento; restam conferência física e revisão de dados/OEMs.
- [x] Nível 3 — consulta ao catálogo OEM sob demanda no modo Oficina: índice lazy `/catalog/gol-g2-2008-oem.json` (14.770 entradas, 267 grupos, 703 citam 505) gerado por `tools/extract_oem_catalog.py`, busca por OEM/descrição/aplicação com filtro 505 e aviso de referência; nunca vira navegação padrão.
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
- [x] Teste de compressão simulado (leitura dos 4 cilindros em bar, faixa 9–12 bar / mínimo 7,5 bar / diferença máx. 3 bar — Haynes 2C•2 e tabela AP 1.6 8V 10–12 bar).
- [ ] Multímetro simulado (tensões/resistências dependentes de dados confirmados na unidade).
- [x] Diário de manutenção do veículo.

**Critério de aceite:** diagnosticar 3 falhas comuns seguindo a árvore e conferir no carro real.

## Fase 6 — Escala

> Planejamento interno em pausa: com o foco atual no Gol G2, nenhum laboratório futuro é exibido no app nem no manifesto (`planned: []`). Os itens abaixo ficam reservados para quando o G2 estiver 100%.

- [x] Base multi-veículo: manifesto de coleção, schema de powertrain (combustão/carburado, híbrido, elétrico), rota `?veiculo=`, storage por veículo e perfis 3D.
- [ ] Laboratório carburado (`planned-carbureted`) — interno, fora do app.
- [ ] Laboratório Honda Civic G10 (`planned-civic-g10`) — interno, fora do app.
- [ ] Laboratório híbrido (`planned-hybrid`) — interno, fora do app.
- [ ] Laboratório elétrico (`planned-electric`) — interno, fora do app.
- [ ] Contribuições da comunidade com revisão.
- [ ] Modo professor/turma.
- [ ] Pacotes premium e parcerias com escolas.

**Critério de aceite:** um novo veículo entra sem mudar o código do viewer, apenas com conteúdo; a base já cobre o contrato de conteúdo/rota/coleção e perfis de cena opcionais.

## Regra de ouro

Não avançar de fase sem o vertical slice anterior estar validado com o usuário e o mecânico revisor. Uma peça bem feita vale mais que dez peças pela metade.
