# Plano de continuidade — cobertura detalhada do Gol G2

> Plano vivo gerado por `pnpm content:coverage --write` em 2026-12-21. Diagnóstico e inventário completo: [coverage-gol-g2.md](coverage-gol-g2.md).

## 1. Decisão de produto

O laboratório vai atrás do **quebra-cabeça completo do Gol G2**, mas com **divulgação progressiva**:

- **Nível 1 (núcleo de serviço)** entra como ficha + kit vinculado, com 3D/SVG, texto simples, dados de fonte e prática.
- **Nível 2 (interno/oficina)** entra em fichas/kits marcados como modo Oficina, sem poluir a primeira leitura.
- **Nível 3 (catálogo industrial completo)** fica para consulta/busca futura; nunca é a navegação padrão.
- **Micro-peças** (parafusos, anéis, abraçadeiras, lâmpadas, fusíveis) viram linhas de kit com quantidade, medida, posição e torque — não cards soltos.
- **Opções da unidade** (A/C, direção hidráulica, vidros/travas elétricas, limpador traseiro, alarme) são condicionais: só cadastrar após confirmação na unidade física; nunca presumir.
- **Verdade:** sem fonte ou conferência física, fica pendente. `reviewed` é o teto sem revisão humana; `verified` só com revisor, data e evidência.

**Horizonte do plano:** 0 novas fichas Nível 1, 0 kits Nível 1 e 0 itens Nível 2 mapeados em 8 lotes. As contagens diminuem conforme o inventário é concluído.

## 2. Antes de conteúdo: fundação do detalhe (Fase A)

A fundação do detalhe progressivo já está implementada no ADR 0004 (schema, lint/testes, ficha em camadas, densidade Essencial/Oficina, busca agrupada e política de mídia/GLBs), com o piloto de Arrefecimento preenchido. Falta o mapa de domínio por sistema antes de escalar o conteúdo:

- [x] **ADR 0004 — camadas de detalhe e micro-peças**: registrar níveis 1/2/3, modos Essencial/Oficina, kits de fixação/vedação e busca agrupada.
- [x] **Schema (campos opcionais/default, sem quebrar as 103 fichas atuais):**
  - `technicalFacts[]` por peça: rótulo, valor/rótulo de faixa/unidade, fonte(s), confiança, status (`reviewed` ou `to-confirm`), observação. Cobre torques, folgas, dimensões, capacidades e medidas sem inventar precisão.
  - `kits[]` / micro-peças vinculadas à peça-mãe ou montagem: id, tipo (fixador, vedação, presilha, lâmpada, fusível, insumo etc.), nome, quantidade, especificação (rosca/medida), posição, torque, OEMs, fontes, status.
  - `optionalEquipment`/`applicability` simples para marcar “confirmar na unidade / opcional” sem esconder a peça.
  - `fluidSpecs` ou bloco de insumos por sistema (óleo, arrefecimento, DOT 4, câmbio, A/C).
- [x] **Loader, lint e testes:** validar IDs/quantidades/fontes dos kits e fatos, impedir duplicação de peça-mãe, manter privacidade e retrocompatibilidade; `content:lint`, `test` e `content:coverage --check` no CI.
- [x] **UI progressiva:** ficha em três camadas internas (Entender / No carro / Oficina), preferência de densidade Essencial/Oficina persistida localmente e buscável, busca agrupada por tipo; manter abas globais atuais, acessibilidade e snapshots.
- [x] **Mapa de domínio por sistema:** estados explorado/entendido/praticado no mapa/lista de sistemas e “continuar de onde parei”.
- [x] **Mídia e 3D:** política para novos nós sem estourar o orçamento de GLBs (reaproveitar geometria, comprimir mais, dividir por sistema ou elevar teto com decisão explícita registrada).

## 3. Lotes verticais

Cada lote é uma fatia vertical completa (conteúdo + dados + mídia/3D + prática + testes). Não avançar para o próximo antes de fechar o critério de saída do anterior — a regra de ouro do projeto continua valendo.

| Lote | Título                                              | Sistemas                                    | N1 (fichas + kits) | N2  | Objetivo                                                                                                                                               |
| ---- | --------------------------------------------------- | ------------------------------------------- | ------------------ | --- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 0    | **Piloto — Arrefecimento completo**                 | `cooling`                                   | 0 (0 + 0)          | 0   | Fechar o primeiro sistema 100% Nível 1 e validar a fundação de detalhe progressivo (fatos técnicos, kits de fixação/vedação, oficina e prática).       |
| 1    | **Motor AP-1600 e lubrificação — dados de oficina** | `engine`, `lubrication`                     | 0 (0 + 0)          | 0   | Completar o motor que já é o sistema mais maduro em 3D: lacunas de serviço (filtro de ar, retentores, anéis, fixação) e dados estruturados de oficina. |
| 2    | **Ignição/injeção CFI e alimentação/escape**        | `ignition`, `fuel-exhaust`                  | 0 (0 + 0)          | 0   | Cobrir o coração do CFI/TBI e o escape: itens de falha e desgaste com rastreabilidade de OEM e diagnóstico.                                            |
| 3    | **Freios e suspensão/direção — segurança**          | `brakes`, `suspension`                      | 0 (0 + 0)          | 0   | Fechar os itens de segurança e desgaste mais cobrados: pinças, mangueiras, freio de mão, pivôs, buchas, coxins, molas e direção.                       |
| 4    | **Transmissão/embreagem e rodas**                   | `transmission`, `wheels`                    | 0 (0 + 0)          | 0   | Completar embreagem, coifas/retentores do câmbio, fixação da caixa, rolamentos de roda, calotas e estepe.                                              |
| 5    | **Elétrica, iluminação e instrumentação**           | `electrical`, `lighting`, `instrumentation` | 0 (0 + 0)          | 0   | Detalhar carga/partida, correia Poly-V, fusíveis/relés, lâmpadas, interruptores, boia e painel sem criar um card por lâmpada ou fusível.               |
| 6    | **HVAC, limpadores e conforto**                     | `hvac`, `wipers`, `comfort`                 | 0 (0 + 0)          | 0   | Cobrir resistência do ventilador, válvula do aquecedor, dutos, braços/bicos do limpador, antena, maçanetas, canaletas e retrovisores.                  |
| 7    | **Carroceria e cabine/acabamento**                  | `body`, `cabin`                             | 0 (0 + 0)          | 0   | Finalizar o mapa visual e de acabamento: capô, grade/frisos, para-lamas, vedações, vidros, para-sóis, forro, tapetes, forros de porta e console.       |

Critérios de saída de cada lote:

### Lote 0 — Piloto — Arrefecimento completo

- [x] Todas as lacunas Nível 1 do sistema com ficha ou kit completo.
- [x] Dados de fluido, capacidade, torques e OEMs com fonte; pendências explícitas.
- [x] Uma ficha reformulada com camadas Entender / No carro / Oficina e micro-peças.
- [x] Procedimentos e diagnósticos revisados; testes, axe, snapshots e budgets verdes.

### Lote 1 — Motor AP-1600 e lubrificação — dados de oficina

- [x] Lacunas Nível 1 cobertas; tabela de torques/folgas/variantes ligada a cada peça.
- [x] Kits de fixação do cabeçote, coletores, cárter, coxins e tampa estruturados.
- [x] Procedimento de filtro de ar e diagnóstico ampliado.

### Lote 2 — Ignição/injeção CFI e alimentação/escape

- [x] Módulo TFI, tampa/rotor, injetor monoponto, atuadores e kit de vedação do CFI cobertos.
- [x] Silencioso, tubos, coxins, juntas e vedações de escape cobertos.
- [x] Procedimentos de teste de ignição/escape e diagnóstico de falha de marcha lenta atualizados.

### Lote 3 — Freios e suspensão/direção — segurança

- [x] Todos os itens Nível 1 de freios e suspensão com ficha/kit e avisos de segurança.
- [x] Procedimentos de troca de pastilhas, sangria e inspeção de folgas com torques documentados.
- [x] Opção de direção hidráulica tratada como condicional à unidade.

### Lote 4 — Transmissão/embreagem e rodas

- [x] Rolamento de desacoplamento, cabo de embreagem, coifas e retentores com ficha/kit.
- [x] Rolamentos/cubos de roda e fixação do estepe cobertos; divergência de embreagem 190/210 mm registrada.
- [x] Procedimento de inspeção de coifas/cabo e diagnóstico de ruído/vibração ampliados.

### Lote 5 — Elétrica, iluminação e instrumentação

- [x] Correia Poly-V, solenoide, terminais, escovas e buzina cobertos.
- [x] Tabela de lâmpadas/fusíveis e kits de painel estruturados; boia e sensores ligados ao painel.
- [x] Procedimentos de teste de carga/partida e iluminação com valores de referência.

### Lote 6 — HVAC, limpadores e conforto

- [x] Lacunas Nível 1 de HVAC, limpadores e conforto cobertas ou condicionadas à unidade.
- [x] Opções (A/C, vidros/travas elétricas, limpador traseiro) tratadas como condicionais.
- [x] Procedimentos de resistência do ventilador e regulagem de vidro manual.

### Lote 7 — Carroceria e cabine/acabamento

- [x] Lacunas Nível 1 de carroceria e cabine cobertas; estrutura fica em Nível 2.
- [x] Kits de vedação, vidros e fixação de acabamento estruturados.
- [x] Diagnóstico de água/ferrugem e ruídos de acabamento ampliado.

Critérios detalhados de DoD por peça/sistema e a arquitetura de apresentação estão em [coverage-gol-g2.md](coverage-gol-g2.md) seções 6 e 7.

## 4. Lote 0 em detalhe — concluído (histórico)

**Piloto concluído:** Arrefecimento (hoje com 9 peças, 4 procedimentos e 3 diagnósticos; ~6,0 L de capacidade e dados em [technical-data.md](technical-data.md)). O sistema fechou o Nível 1 e validou a fundação de detalhe progressivo; resta apenas o item Nível 2 (válvula reguladora) condicionado à conferência na unidade.

### Checklist executável

- [x] **Fase A (fundação):** schema de fatos/kits + lint/testes + ficha em camadas + densidade + busca agrupada + mapa de domínio.
- [x] **Conteúdo Nível 1 (3 fichas novas):** Tampa do radiador; Interruptor térmico da ventoinha; Sensor de temperatura do líquido.
- [x] **Conteúdo Nível 1 (7 kits):** abraçadeiras/anéis; componentes internos e vedação da bomba d'água; polia/cubo da bomba; buchas/coxins do radiador; vedação/fixação do reservatório; resistência/conector do eletroventilador; defletores/condutores de ar do radiador (P2).
- [x] **Nível 2:** válvula reguladora do circuito de arrefecimento (condicional/confirmar na unidade, marcada como Nível 2/Oficina).
- [x] **Dados e insumos:** capacidade ~6,0 L com aquecedor, mistura 40% aditivo VW N-052.774-A060/G11 + 60% água, termostato 85–89 °C, torque da bomba 20 Nm, pressão da tampa e temperatura do interruptor — cada linha com fonte/status.
- [x] **OEMs:** extrair dos catálogos 1832/2008 para 505 base e validar etiqueta/VIN; registrar “confirmar na unidade” onde faltar.
- [x] **Mídia/3D:** ilustrações SVG das 3 novas peças + nós 3D detalhados em `catalog-parts.glb` (ou reaproveitamento justificado), respeitando o orçamento de GLBs; teste do manifesto 3D.
- [x] **Prática:** ampliar “Motor superaquece”; criar “Ventoinha não liga ou liga sempre” e “Consumo de água ou bolhas no reservatório”; procedimentos de troca do fluido/sangria, termostato e teste do eletroventilador/interruptor/sensor.
- [x] **Validação:** `lint`, `typecheck`, `test`, `content:lint`, `content:coverage --write` + `--check`, `build`, `check:budgets`, E2E/axe/snapshots; commit e deploy.
- [x] **Fechamento:** remover as lacunas concluídas do inventário e regenerar os documentos.

## 5. Próxima sessão — retomar

1. Nível 1 (Lotes 0–7), Nível 2 (oficina + condicionais) e Nível 3 (consulta por OEM/descrição sob demanda no modo Oficina) concluídos; o primeiro bloco de OEMs promoveu 24 fichas com citação literal 505, o segundo promoveu 48 fichas por aplicação/data (sem menção literal 505) em iluminação, limpadores, rodas, cabine, conforto, HVAC, carroceria, suspensão, freios, elétrica, instrumentação e alimentação, e o terceiro cruzou o catálogo 1832 com o 2008 e promoveu mais 8 fichas (bateria, motor de partida, solenoide, atuador CFI, sensor da borboleta, articulação de guia, fixação da roda e tampa traseira), elevando a cobertura para 152/174 peças com OEM (311 referências). O foco agora é o Gol G2: conferência física do checklist, as 22 peças restantes sem OEM (em geral Nível 2/internas, opcionais/condicionais ou sem referência isolada: tampa do radiador, válvula reguladora, pneus, correia Poly-V × trapezoidal, regulador de pressão, válvula do aquecedor, rádio, luz de placa, terceira luz de freio, pick-up, sensores etc.), revisão de dados/versões e polimento de desempenho/experiência. Laboratórios futuros ficam apenas no planejamento interno, fora do app e do manifesto, por enquanto.
2. Manter os itens condicionais marcados com `applicability` (válvula reguladora de arrefecimento, pick-up do distribuidor, regulador de pressão, A/C, alto-falantes traseiros/tweeters, vidros elétricos e travas elétricas) em conferência na unidade; só considerar serviço/peças após confirmar presença e versão.
3. Ao final de cada bloco: `pnpm content:coverage --write`, rodar os gates, commitar com Conventional Commits e publicar.

## 6. Riscos e decisões em aberto

- **Orçamento de GLBs:** o total está em 4,59 MB para um teto de 5,00 MB (7 arquivos). Os Lotes 5–8 e a onda Nível 2 reaproveitaram nós existentes sem adicionar GLB; manter a mesma política em novos itens (reaproveitar geometria, comprimir mais, separar por sistema ou elevar o teto com justificativa e medição — não esconder o estouro).
- **Direitos autorais:** catálogos são fonte de fatos (OEM, nome, grupo, aplicação). Não copiar desenhos, pranchas ou tabelas inteiras; textos/3D/ilustrações do app são próprios. Manter citações e nenhum PDF no Git.
- **Explosão de entidades:** segurar Nível 3 fora da navegação (índice OEM sob demanda no modo Oficina, sem cards no catálogo), micro-peças em kits e Nível 2 no modo Oficina. Se uma peça nova não tem uso didático claro, ela é Nível 3.
- **Variantes/ano:** 1995 é 505 base, mas o catálogo tem mudanças por data e opcionais. Registrar aplicação por linha; não corrigir ficha existente sem evidência (ex.: divergência de embreagem 190 mm no texto atual × 210 mm no grupo 141-10 da 505 no catálogo 2008).
- **Conferência física:** o checklist [verification-checklist.md](verification-checklist.md) continua pendente; sem ele nada vira `verified`.
- **Tamanho da ficha:** se uma ficha passar de ~2 telas no modo Essencial, algo está no nível errado — mover detalhe para Oficina/kit.

## 7. Como manter a cobertura viva

```bash
pnpm content:coverage             # valida inventário/snapshot e imprime o resumo
pnpm content:coverage --write     # regenera os 3 documentos de cobertura
pnpm content:coverage --check     # falha se os documentos estiverem desatualizados
```

- Ao **concluir** uma lacuna: remover o item correspondente de `tools/content-coverage/data/gol-g2-inventory.json` e regenerar os docs.
- Ao **descobrir** uma lacuna: adicionar com nível, forma (ficha/kit), prioridade, grupo(s) de catálogo e observação; validar com `content:coverage`.
- Ao alterar conteúdo (peças, procedimentos, diagnósticos, fontes): regenerar os docs; o CI confere `--check`.
