# Cobertura do catálogo Gol G2 — diagnóstico e mapa de lacunas

> Documento gerado por `pnpm content:coverage --write` em 2026-12-18 a partir do conteúdo do veículo `gol-1995-cli-16`, do inventário `tools/content-coverage/data/gol-g2-inventory.json` e do snapshot `tools/content-coverage/data/catalog-gol-g2-2008.json`.
> Não editar manualmente: atualize o conteúdo/inventário e regenere. O plano operacional está em [plan-cobertura-gol-g2.md](plan-cobertura-gol-g2.md); o mapa completo dos grupos do catálogo está em [coverage-catalogo-gol-g2-2008.md](coverage-catalogo-gol-g2-2008.md).

## 1. Resumo executivo

- **Base atual:** 103 peças em 17 sistemas, 68 montagens, 103 ocorrências e 93 relações mecânicas.
- **Didática e mídia:** 103/103 peças com explicação simples, 103/103 com analogia e 103/103 com ilustração SVG própria. A prévia 3D detalhada cobre 103/103 peças e não depende mais de modelos procedurais (validado por `scenePartModels.test.ts`).
- **Prática:** 19 procedimentos (99 etapas, 10 com torque estruturado), 19 diagnósticos (79 verificações) e 10 etapas na trilha guiada. Todos os sistemas têm ao menos 1 procedimento e 1 diagnóstico.
- **Oficina (dados duros):** 41/103 peças com OEM (61 referências ao todo, ~1,5 por peça com OEM); 56/103 com material; 103/103 com notas de serviço; 84/103 com ferramentas. **É aqui que está a maior lacuna.**
- **Lacunas mapeadas:** 146 itens — 131 de Nível 1 (53 novas fichas + 78 kits de fixação/vedação/acabamento) e 15 de Nível 2 (internos/oficina). Se todo o Nível 1 for concluído, o catálogo passa de 103 para ~156 fichas de peça, com mais de uma centena de micro-peças dentro de kits — sem transformar cada parafuso em card.
- **Universo do catálogo G2 (Edição 06/2008):** 2.124 páginas, 234 grupos e 4.270 entradas extraídas automaticamente; 393 citam literalmente a aplicação 505 (piso aproximado, ver ressalvas). O catálogo cobre todas as versões Gol/Saveiro 1994–2002; o laboratório foca a 505 base (Gol 2 portas 1.6 AP-1600 CFI, 1995).
- **Estratégia:** níveis 1/2/3 + apresentação em camadas (Entender → No carro → Oficina) + micro-peças agrupadas em kits. O plano em lotes verticais está em [plan-cobertura-gol-g2.md](plan-cobertura-gol-g2.md).

## 2. Como ler os níveis

| Nível                               | Definição                                                                                                                                | Entra como                                                        |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| **Nível 1 — núcleo de serviço**     | Núcleo de serviço — peças que o dono vê, toca, inspeciona ou troca, além de kits de fixação/vedação essenciais.                          | Ficha própria + kit vinculado quando houver micro-peças           |
| **Nível 2 — funcionamento interno** | Funcionamento interno — subconjuntos que explicam o sistema e apoiam procedimentos/diagnósticos, sem virar card solto para iniciante.    | Ficha ou kit em modo Oficina; não aparece por padrão ao iniciante |
| **Nível 3 — catálogo completo G2**  | Catálogo completo G2 — todos os SKUs, fixadores, acabamentos e variantes; entra sob demanda de busca/oficina, nunca como catálogo plano. | Busca/consulta sob demanda (referência), nunca navegação padrão   |

**Princípios editoriais:**

- Micro-peças (parafusos, arruelas, anéis, presilhas, abraçadeiras) entram como kits vinculados à peça-mãe, com quantidade, medida, posição, torque e OEM quando houver fonte — não como fichas soltas.
- Nenhum dado é inventado: sem fonte ou conferência na unidade, o campo fica marcado como pendente.
- Toda peça nova só entra completa: ficha amigável, analogia, ocorrência, relações, ilustração SVG, prévia 3D detalhada, fontes e testes.
- Opções que a 505 base pode não ter (A/C, direção hidráulica, vidros/travas elétricas, limpador traseiro, alarme) ficam condicionadas a confirmação na unidade.

## 3. Radiografia atual por sistema

| Sistema                                  | Peças   | Mont.  | Ocorr.  | Rel.   | Proc. (torques) | Diag. (checks) | OEM        | Material   | Lacunas N1 (ficha+kit) | Lacunas N2 | Novas fichas N1 |
| ---------------------------------------- | ------- | ------ | ------- | ------ | --------------- | -------------- | ---------- | ---------- | ---------------------- | ---------- | --------------- |
| 1. Motor AP-1600                         | 18      | 12     | 18      | 21     | 3 (7)           | 1 (4)          | 18/18      | 17/18      | 9 (5+4)                | 1          | 5               |
| 2. Arrefecimento                         | 6       | 3      | 6       | 4      | 1 (0)           | 1 (5)          | 2/6        | 6/6        | 10 (3+7)               | 1          | 3               |
| 3. Ignição e injeção CFI                 | 8       | 3      | 8       | 11     | 1 (1)           | 1 (5)          | 8/8        | 6/8        | 10 (7+3)               | 2          | 7               |
| 4. Alimentação e escape                  | 6       | 3      | 6       | 6      | 1 (0)           | 1 (4)          | 4/6        | 4/6        | 9 (3+6)                | 1          | 3               |
| 5. Transmissão e embreagem               | 6       | 5      | 6       | 6      | 1 (0)           | 1 (4)          | 2/6        | 3/6        | 8 (2+6)                | 1          | 2               |
| 6. Rodas e pneus                         | 3       | 2      | 3       | 2      | 1 (0)           | 1 (4)          | 0/3        | 3/3        | 6 (2+4)                | 0          | 2               |
| 7. Suspensão e direção                   | 8       | 4      | 8       | 7      | 1 (0)           | 1 (4)          | 0/8        | 4/8        | 10 (4+6)               | 0          | 4               |
| 8. Freios                                | 8       | 4      | 8       | 8      | 1 (0)           | 1 (4)          | 0/8        | 4/8        | 9 (3+6)                | 0          | 3               |
| 9. Carroceria e chassi                   | 4       | 4      | 4       | 3      | 1 (0)           | 1 (4)          | 0/4        | 2/4        | 9 (3+6)                | 2          | 3               |
| 10. Lubrificação                         | 7       | 3      | 7       | 1      | 1 (2)           | 2 (8)          | 6/7        | 6/7        | 5 (1+4)                | 2          | 1               |
| 11. Elétrica, partida e carga            | 5       | 4      | 5       | 5      | 1 (0)           | 2 (9)          | 1/5        | 1/5        | 8 (3+5)                | 1          | 3               |
| 12. Iluminação e sinalização             | 4       | 3      | 4       | 4      | 1 (0)           | 1 (4)          | 0/4        | 0/4        | 7 (5+2)                | 0          | 5               |
| 13. Painel e instrumentação              | 3       | 2      | 3       | 3      | 1 (0)           | 1 (4)          | 0/3        | 0/3        | 5 (1+4)                | 0          | 1               |
| 14. Ventilação e aquecimento             | 3       | 3      | 3       | 2      | 1 (0)           | 1 (4)          | 0/3        | 0/3        | 6 (2+4)                | 1          | 2               |
| 15. Limpadores e lavador                 | 4       | 3      | 4       | 3      | 1 (0)           | 1 (4)          | 0/4        | 0/4        | 6 (3+3)                | 0          | 3               |
| 16. Cabine, segurança e acabamento       | 5       | 5      | 5       | 3      | 1 (0)           | 1 (4)          | 0/5        | 0/5        | 8 (4+4)                | 0          | 4               |
| 17. Travas, vidros, retrovisores e áudio | 5       | 5      | 5       | 4      | 1 (0)           | 1 (4)          | 0/5        | 0/5        | 6 (2+4)                | 3          | 2               |
| **Total**                                | **103** | **68** | **103** | **93** | **19 (10)**     | **19 (79)**    | **41/103** | **56/103** | **131 (53+78)**        | **15**     | **53**          |

### Dimensões de cobertura

| Dimensão                   | O que mede                                              | Estado atual                                      | Leitura                                                                                                    |
| -------------------------- | ------------------------------------------------------- | ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| **Identidade e navegação** | Peça com ocorrência, sistema, montagem e relações       | 103/103 ocorrências · 93 relações                 | Base sólida; relações ainda concentradas em matesWith/elétricas/fluido — ampliar fixação/vedação com kits. |
| **Didática**               | Explicação simples, analogia, mídia e localização       | 100,0% descrição · 100,0% analogia · 100,0% SVG   | Cobertura total; manter o mesmo padrão em cada peça nova.                                                  |
| **3D**                     | Prévia 3D detalhada própria por peça                    | 103/103 peças (25 motor + 78 cena)                | Completo, mas o orçamento de GLBs está apertado (ver riscos no plano).                                     |
| **Oficina**                | OEM, material, medidas, torques, ferramentas, variantes | 39,8% OEM · 54,4% material · 10 etapas com torque | Prioridade máxima: dados estruturados e kits de fixação/vedação.                                           |
| **Prática**                | Procedimentos, diagnósticos, quiz e trilha              | 19 proc. · 19 diag. · 10 etapas                   | Todo sistema tem ao menos 1 de cada; faltam procedimentos de troca reais e diagnósticos mais profundos.    |
| **Lacunas mapeadas**       | Itens candidatos com grupo de catálogo                  | 146 itens em 8 lotes                              | Inventário vivo; diminui conforme os lotes são concluídos.                                                 |

## 4. Universo do catálogo G2 × escopo do laboratório

O snapshot de **Catálogo de Peças e Acessórios Gol/Saveiro 1994–2002 — Edição 06/2008** foi extraído com `pdftotext -layout + parser determinístico` em 2026-12-18. Snapshot de fatos (cabeçalhos, códigos de grupo e contagens) para planejamento; não contém desenhos nem pranchas. Contagens de entradas e de menções a "505" são aproximadas (variações de layout do PDF e aplicações por data/variante). O catálogo cobre todas as versões Gol/Saveiro 1994–2002; o alvo do laboratório é a 505 base (Gol 2 portas 1.6 AP-1600 CFI, 1995).

- **Escala bruta:** 2.124 páginas (2.123 mapeadas em grupos), 234 grupos, 210 títulos de seção distintos.
- **Entradas:** 4.270 itens extraídos (3.406 referências OEM distintas aproximadas).
- **Aplicação 505:** 393 entradas citam literalmente “505” em suas aplicações (382 referências distintas). Isso é um **piso**, não o total aplicável: muitas páginas usam códigos de acabamento/data e o parser não captura todas as variações de layout.
- **Conclusão de escopo:** não faz sentido cadastrar milhares de SKUs como cards. O Nível 1/2 cobre o que o dono vive; o Nível 3 fica para busca/consulta futura por OEM ou descrição, com citação de grupo/página.

| Sistema                                                 | Peças hoje | Grupos no catálogo | Páginas | Entradas extraídas | Citações 505 |
| ------------------------------------------------------- | ---------- | ------------------ | ------- | ------------------ | ------------ |
| Motor AP-1600                                           | 18         | 57                 | 384     | 1.000              | 108          |
| Arrefecimento                                           | 6          | 13                 | 84      | 260                | 17           |
| Ignição e injeção CFI                                   | 8          | 11                 | 80      | 195                | 52           |
| Alimentação e escape                                    | 6          | 15                 | 121     | 403                | 52           |
| Transmissão e embreagem                                 | 6          | 15                 | 164     | 361                | 33           |
| Rodas e pneus                                           | 3          | 3                  | 15      | 16                 | 0            |
| Suspensão e direção                                     | 8          | 9                  | 79      | 176                | 17           |
| Freios                                                  | 8          | 10                 | 99      | 206                | 26           |
| Carroceria e chassi                                     | 4          | 27                 | 187     | 456                | 2            |
| Lubrificação                                            | 7          | 2                  | 35      | 82                 | 16           |
| Elétrica, partida e carga                               | 5          | 14                 | 224     | 340                | 56           |
| Iluminação e sinalização                                | 4          | 3                  | 30      | 37                 | 0            |
| Painel e instrumentação                                 | 3          | 2                  | 31      | 36                 | 13           |
| Ventilação e aquecimento                                | 3          | 12                 | 100     | 210                | 0            |
| Limpadores e lavador                                    | 4          | 3                  | 17      | 54                 | 0            |
| Cabine, segurança e acabamento                          | 5          | 22                 | 344     | 243                | 0            |
| Travas, vidros, retrovisores e áudio                    | 5          | 13                 | 112     | 177                | 1            |
| Insumos/ferramentas/fluidos (fora do catálogo didático) | —          | 3                  | 17      | 18                 | 0            |

O detalhamento grupo a grupo (código, páginas, entradas e título) está em [coverage-catalogo-gol-g2-2008.md](coverage-catalogo-gol-g2-2008.md).

## 5. Mapa de lacunas por lote vertical

Os lotes são fatias verticais: cada um fecha um conjunto de sistemas em conteúdo, 3D, prática e dados. A ordem e os critérios de saída estão em [plan-cobertura-gol-g2.md](plan-cobertura-gol-g2.md).

### Lote 0 — Piloto — Arrefecimento completo

**Objetivo:** Fechar o primeiro sistema 100% Nível 1 e validar a fundação de detalhe progressivo (fatos técnicos, kits de fixação/vedação, oficina e prática).

#### 2. Arrefecimento (`cooling`) — 6 peças hoje · +3 fichas N1 + 7 kits N1 · 1 item N2

**Meta do sistema:** Sistema de arrefecimento 100% Nível 1: todos os itens de inspeção, troca e vedação com dados de manual e prática.

**Foco de micro-peças e dados:** Abraçadeiras, anéis, tampa do radiador, buchas de suporte, palhetas/tampa/mancal da bomba e conector do eletroventilador.

| Candidato                                         | Forma | Nível | Prioridade | Grupo(s)                     | Por que / observação                                                                         |
| ------------------------------------------------- | ----- | ----- | ---------- | ---------------------------- | -------------------------------------------------------------------------------------------- |
| Abraçadeiras e anéis de vedação das mangueiras    | kit   | N1    | P0         | `121-45`, `121-10`           | Abraçadeiras de pressão e anéis; parte do kit de vedação, não vira card por abraçadeira.     |
| Interruptor térmico da ventoinha (cebolinha)      | ficha | N1    | P0         | `121-45`, `121-61`           | Aciona o eletroventilador; testar com termômetro/multímetro e confirmar rosca/temperatura.   |
| Sensor de temperatura do líquido de arrefecimento | ficha | N1    | P0         | `121-30`, `103-50`, `133-60` | Leitura no painel e sinal para a central CFI; separar do interruptor térmico da ventoinha.   |
| Tampa do radiador                                 | ficha | N1    | P0         | `121-45`                     | Vedação do sistema e ponto de inspeção de pressão; confirmar pressão/tipo na unidade.        |
| Buchas, coxins e fixação do radiador              | kit   | N1    | P1         | `121-45`                     | Buchas inferiores/superiores e suportes; evitam trinca por vibração.                         |
| Componentes internos e vedação da bomba d'água    | kit   | N1    | P1         | `121-10`                     | Rotor/palhetas (056 121 021), tampa, mancal, anel e parafusos; complementa a ficha da bomba. |
| Polia/cubo da bomba d'água e fixação              | kit   | N1    | P1         | `121-10`                     | Cubo, polia e parafusos (20 Nm no manual AP); a correia Poly-V fica na ficha de elétrica.    |
| Resistência e conector do eletroventilador        | kit   | N1    | P1         | `959-50`                     | Resistência (se equipada) e conector; conferir se a unidade usa resistor ou apenas relé.     |
| Vedação e fixação do reservatório de expansão     | kit   | N1    | P1         | `121-45`                     | Tampa, anel de vedação, suporte e marcas de nível; complementa a ficha do reservatório.      |
| Defletores e condutores de ar do radiador         | kit   | N1    | P2         | `121-45`                     | Canalização de ar e defletores; confirmar presença na versão 2 portas.                       |
| Válvula reguladora do circuito de arrefecimento   | ficha | N2    | P2         | `121-30`                     | Existe em variantes; conferir se a 505 base usa e qual função.                               |

**Lacunas de dados e oficina:**

- Capacidade ~6,0 L com aquecedor, mistura 40% aditivo VW N-052.774-A060 (ou G11) + 60% água e termostato 85–89 °C como ficha de insumo/medida do sistema.
- Torque da bomba d'água (20 Nm), parafusos da polia/cubo, pressão da tampa e temperatura de acionamento da ventoinha, com fonte e pendência explícita.
- OEMs de radiador, mangueiras, reservatório, ventoinha, interruptor térmico, sensor e abraçadeiras (catálogo 2008/1832, aplicação 505 base).
- Confirmar na unidade: presença de A/C ou direção hidráulica (muda tampa/bomba e correia) e resistor do eletroventilador.

**Prática sugerida:** procedimentos — Trocar o fluido de arrefecimento e fazer a sangria; Trocar termostato e vedação; Testar eletroventilador, interruptor térmico e sensor de temperatura. Diagnósticos — Ampliar 'Motor superaquece' com interruptor térmico, resistência e tampa do radiador; Novo: ventoinha não liga ou liga sempre; Novo: consumo de água ou bolhas no reservatório.

### Lote 1 — Motor AP-1600 e lubrificação — dados de oficina

**Objetivo:** Completar o motor que já é o sistema mais maduro em 3D: lacunas de serviço (filtro de ar, retentores, anéis, fixação) e dados estruturados de oficina.

#### 1. Motor AP-1600 (`engine`) — 18 peças hoje · +5 fichas N1 + 4 kits N1 · 1 item N2

**Meta do sistema:** Motor AP-1600 completo em serviço e dados de oficina: ar, vedações, retentores, fixação e internos essenciais.

**Foco de micro-peças e dados:** Kits de fixação do cabeçote, coletores, cárter, coxins e tampa de válvulas; parafusos de uso único e sequências de aperto.

| Candidato                                              | Forma | Nível | Prioridade | Grupo(s)                     | Por que / observação                                                                               |
| ------------------------------------------------------ | ----- | ----- | ---------- | ---------------------------- | -------------------------------------------------------------------------------------------------- |
| Filtro de ar (elemento)                                | ficha | N1    | P0         | `133-30`, `133-25`           | Elemento redondo do CFI/TBI; troca simples e hoje sem ficha própria.                               |
| Anéis de pistão e pinos                                | ficha | N1    | P1         | `107-10`, `107-20`           | Item de desgaste interno; manter avisos de retífica e medição.                                     |
| Fixação do motor: coxins, batentes e parafusos         | kit   | N1    | P1         | `199-10`                     | Coxim LE/LD (377 199 381 E / 382 E), coxim dianteiro, batente e fixações; amplia a ficha do coxim. |
| Juntas dos coletores de admissão e escape              | kit   | N1    | P1         | `133-41`, `133-42`, `129-47` | Juntas, prisioneiros, porcas e molas; complementa as fichas dos coletores.                         |
| Polia do virabrequim e parafuso central                | ficha | N1    | P1         | `105-10`                     | Parafuso de uso único; registrar torque do manual da unidade e divergência AP1800 × Haynes.        |
| Retentores de haste de válvula (vedadores)             | ficha | N1    | P1         | `109-10`                     | Consumo de óleo e fumaça; serviço exige cabeçote removido.                                         |
| Retentores dianteiro e traseiro do virabrequim         | ficha | N1    | P1         | `105-10`, `103-50`           | Vazamentos de óleo; conferir diâmetro e aplicação por ano/etiqueta.                                |
| Tampa de óleo, respiro e vedações da tampa de válvulas | kit   | N1    | P1         | `103-50`                     | Tampão de enchimento, respiro e vedações; complementa a tampa de válvulas.                         |
| Jogo de juntas do motor (parcial/superior)             | kit   | N1    | P2         | `103-50`, `121-10`, `133-41` | Visão de conjunto para orçamento; cada junta continua detalhada na peça-mãe.                       |
| Bronzinas de mancal e de biela                         | ficha | N2    | P2         | `105-01`, `105-10`, `105-20` | Interno de retífica; aprofundar em modo oficina com folgas e medidas.                              |

**Lacunas de dados e oficina:**

- Tabela estruturada de torques, folgas e sequências (cabeçote 40 Nm + 60 Nm + 180°, tampa 10 Nm, cárter 20 Nm, bujão 30 Nm, velas 25 Nm, coxins e parafusos de uso único) com fonte por linha.
- Variantes da 505: base × +MMX/+658 e mudanças por data (juntas, parafusos, coletores) ligadas aos números OEM.
- OEMs faltantes (filtro de ar, retentores, anéis, polia) extraídos dos catálogos e validados pela etiqueta/VIN antes de compra.
- Capacidades e fluidos (óleo 3,0/3,5 L, especificação API) como ficha de insumo do sistema, sem virar peça.

**Prática sugerida:** procedimentos — Trocar o filtro de ar; Trocar retentor dianteiro/traseiro do virabrequim (Nível 2, avisos e ferramentas); Inspecionar vazamentos e fixações do motor. Diagnósticos — Ampliar 'Fumaça no escape ou consumo de óleo' com teste de retentores/vedadores; Novo: vazamento de óleo pelo motor (frente/traseira).

#### 10. Lubrificação (`lubrication`) — 7 peças hoje · +1 fichas N1 + 4 kits N1 · 2 itens N2

**Meta do sistema:** Lubrificação completa com vedação do cárter, filtro/bomba e interruptor bem documentados, sem criar ficha para cada parafuso solto.

**Foco de micro-peças e dados:** Anel do bujão, parafusos/sequência do cárter, suporte/vedação do filtro, tubo da vareta e conexão do interruptor de pressão.

| Candidato                                             | Forma | Nível | Prioridade | Grupo(s)           | Por que / observação                                                                              |
| ----------------------------------------------------- | ----- | ----- | ---------- | ------------------ | ------------------------------------------------------------------------------------------------- |
| Anel de vedação do bujão do cárter                    | kit   | N1    | P0         | `103-10`           | Anel N 013 849 2 (A14×20) deve ser trocado junto com o bujão; fica como kit da ficha do bujão.    |
| Conector e terminal do interruptor de pressão de óleo | kit   | N1    | P1         | `115-05`           | Terminal, capa e aperto; hoje a ficha cobre a peça, mas não a ligação elétrica.                   |
| Parafusos, juntas e fixação do cárter                 | kit   | N1    | P1         | `103-10`           | Parafusos M6 em cruz (20 Nm) e junta seca; já descrito no procedimento, falta tabela estruturada. |
| Suporte, anel e vedação do filtro de óleo             | kit   | N1    | P1         | `115-05`           | Suporte, anel de vedação e fixação; conferir vazamento na base do filtro.                         |
| Tubo da vareta de óleo                                | ficha | N1    | P1         | `115-01`           | Guia da vareta no bloco; anel/vedação e fixação.                                                  |
| Rotor, engrenagens e tampa da bomba de óleo           | kit   | N2    | P2         | `115-01`, `115-05` | Internos da bomba; usar folgas do manual AP.                                                      |
| Válvula de alívio/pistão da bomba de óleo             | ficha | N2    | P2         | `115-05`           | Componente interno da bomba; Nível 2/oficina.                                                     |

**Lacunas de dados e oficina:**

- Especificação estruturada do óleo (3,0 L sem filtro / 3,5 L com filtro; 15W-40 ou 20W-50; API SL ou superior) como ficha de insumo do sistema.
- Torque do interruptor de pressão, anel do bujão (N 013 849 2) e parafusos do cárter (20 Nm) com fonte; pressão mínima de óleo 2,0 bar a 2000 rpm/80 °C.
- OEMs do tubo da vareta, suporte do filtro, interruptor de pressão e retentores relacionados ao virabrequim (ligação com motor).

**Prática sugerida:** procedimentos — Trocar o óleo e o filtro de óleo (ampliar dados estruturados); Trocar o interruptor de pressão de óleo; Remover e reinstalar o cárter com torques e sequência. Diagnósticos — Ampliar 'Luz de pressão de óleo acesa' com teste de interruptor e bomba; Ampliar 'Vazamento de óleo' com bujão, cárter, filtro e retentores.

### Lote 2 — Ignição/injeção CFI e alimentação/escape

**Objetivo:** Cobrir o coração do CFI/TBI e o escape: itens de falha e desgaste com rastreabilidade de OEM e diagnóstico.

#### 3. Ignição e injeção CFI (`ignition`) — 8 peças hoje · +7 fichas N1 + 3 kits N1 · 2 itens N2

**Meta do sistema:** Ignição e injeção monoponto CFI com todos os itens de falha/desgaste rastreáveis e diagnóstico guiado.

**Foco de micro-peças e dados:** Anéis/vedações do injetor e corpo de borboleta, conectores da central, suportes de cabos de vela e relés de injeção.

| Candidato                                                     | Forma | Nível | Prioridade | Grupo(s)           | Por que / observação                                                                    |
| ------------------------------------------------------------- | ----- | ----- | ---------- | ------------------ | --------------------------------------------------------------------------------------- |
| Anéis, juntas e fixação do injetor e corpo de borboleta       | kit   | N1    | P0         | `133-60`           | O-rings, juntas universais e parafusos do CFI; conferir números do grupo.               |
| Módulo de ignição TFI/Dignition                               | ficha | N1    | P0         | `905-10`           | OEM 377 907 401 (cancelado no catálogo 2008); confirmar módulo montado no distribuidor. |
| Rotor do distribuidor                                         | ficha | N1    | P0         | `905-50`           | OEM 026 905 225 1/2; inspecionar carbono e contatos.                                    |
| Tampa do distribuidor                                         | ficha | N1    | P0         | `905-50`           | OEM 026 905 207 2 / 027 905 207 A; comum trincar e oxidar.                              |
| Unidade injetora monoponto (injetor CFI)                      | ficha | N1    | P0         | `133-60`           | Injetor único no corpo de borboleta; serviço de limpeza/troca com vedação nova.         |
| Atuador de marcha lenta (IAC)                                 | ficha | N1    | P1         | `133-60`           | Controle de marcha lenta no CFI; confirmar presença/tipo na unidade.                    |
| Conectores, suportes e fixação da central EEC-IV              | kit   | N1    | P1         | `906-10`           | Conectores, suportes e parafusos; complementa a ficha da central.                       |
| Relé da bomba de combustível e relés do sistema de injeção    | ficha | N1    | P1         | `937-30`           | Catálogo 2008 lista relé da bomba 377 906 383; separar do relé EEC-IV já existente.     |
| Sensor de posição da borboleta (TPS)                          | ficha | N1    | P1         | `133-60`           | Confirmar arquitetura exata do CFI desta central; medir resistência/tensão.             |
| Suportes e organizadores dos cabos de vela / filtro supressor | kit   | N1    | P1         | `905-10`           | Presilhas, suportes e filtro supressor (547 035 271); evita encostos e falhas.          |
| Central EEC-IV: conectores e chicote de interface             | kit   | N2    | P2         | `906-10`           | Pinagem por conector para modo oficina; não abrir em cards soltos.                      |
| Sensor de rotação/pick-up do distribuidor                     | ficha | N2    | P2         | `905-50`, `133-60` | Confirmar se é conjunto com módulo/distribuidor antes de cadastrar.                     |

**Lacunas de dados e oficina:**

- Procedimento de teste de ignição (centelha, bobina, módulo TFI, distribuidor, MAP, lambda) com valores de tensão/resistência e fonte.
- Pinagem/conectores da central EEC-IV e do módulo TFI; códigos de falha disponíveis para a unidade.
- OEMs por ano/etiqueta de tampa, rotor, módulo, injetor, TPS/IAC, relé da bomba e conectores.

**Prática sugerida:** procedimentos — Trocar tampa, rotor e módulo TFI do distribuidor; Testar centelha, bobina e módulo de ignição; Limpar/trocar injetor monoponto com vedação nova. Diagnósticos — Ampliar 'Marcha lenta irregular ou consumo alto' com injetor, TPS/IAC e lambda; Ampliar 'Motor não pega' com teste de centelha e módulo TFI.

#### 4. Alimentação e escape (`fuel-exhaust`) — 6 peças hoje · +3 fichas N1 + 6 kits N1 · 1 item N2

**Meta do sistema:** Alimentação e escape completos no que o dono cheira, ouve e troca: tanque, linhas, vapores, silencioso, tubos, juntas e coxins.

**Foco de micro-peças e dados:** Cintas do tanque, mangueiras/respiros, coador da bomba, abraçadeiras/juntas/coxins do escape e defletores térmicos.

| Candidato                                        | Forma | Nível | Prioridade | Grupo(s)           | Por que / observação                                                        |
| ------------------------------------------------ | ----- | ----- | ---------- | ------------------ | --------------------------------------------------------------------------- |
| Coxins, batentes e suportes do escape            | kit   | N1    | P0         | `253-60`           | Coxins e suportes de borracha; vibração e trinca de tubos.                  |
| Juntas, abraçadeiras e anéis do escape           | kit   | N1    | P0         | `253-60`           | Vedações, abraçadeiras 55,5 mm, anéis de retenção e parafusos M8×48.        |
| Silencioso traseiro                              | ficha | N1    | P0         | `253-60`           | OEM 377 253 609 C no catálogo 2008; conferir ano/versão e fixações.         |
| Coador/pré-filtro e anel da bomba de combustível | kit   | N1    | P1         | `201-00`           | Tela/coador, anel de vedação e cesto; troca junto com a bomba.              |
| Defletores térmicos do assoalho e escape         | kit   | N1    | P1         | `253-60`           | Defletores dianteiro/traseiro e fixações; protegem o assoalho do calor.     |
| Mangueiras, respiros e clipes do tanque          | kit   | N1    | P1         | `201-30`, `201-40` | Alimentação/retorno/respiro; rachaduras causam cheiro de combustível.       |
| Tubo dianteiro e tubo intermediário/ressonador   | ficha | N1    | P1         | `253-60`           | Tubos do escape e ressonador; OEMs do grupo 253-60 para 505.                |
| Válvula solenoide de purga do canister           | ficha | N1    | P1         | `133-10`           | Controle de emissões evaporativas; confirmar presença/tipo na 505 base.     |
| Bocal de enchimento, cintas e suportes do tanque | kit   | N1    | P2         | `201-00`, `201-01` | Cintas, batentes, tubo de enchimento e vedações; conferir com a carroceria. |
| Regulador de pressão de combustível              | ficha | N2    | P2         | `133-60`           | Verificar se é separado no CFI da unidade antes de criar ficha.             |

**Lacunas de dados e oficina:**

- OEMs de tanque, linhas, silencioso, tubos e coxins por variante/ano; pressão da bomba e resistência da boia.
- Confirmar na unidade a presença física de catalisador e sonda lambda; registrar se foram removidos/adaptados.
- Diagrama de fluxo do combustível e rota de mangueiras/respiros; torques de cintas e abraçadeiras.

**Prática sugerida:** procedimentos — Trocar filtro de combustível com alívio de pressão; Inspecionar/reparar coxins e juntas do escape; Trocar bomba/coador de combustível (Nível 2). Diagnósticos — Ampliar 'Cheiro de combustível ou vazamento' com canister/purga e respiros; Novo: ruído ou vazamento no escape.

### Lote 3 — Freios e suspensão/direção — segurança

**Objetivo:** Fechar os itens de segurança e desgaste mais cobrados: pinças, mangueiras, freio de mão, pivôs, buchas, coxins, molas e direção.

#### 8. Freios (`brakes`) — 8 peças hoje · +3 fichas N1 + 6 kits N1 · 0 itens N2

**Meta do sistema:** Freios completos em itens de segurança e desgaste, com procedimentos de troca/sangria e torques documentados.

**Foco de micro-peças e dados:** Kit de reparo da pinça, mangueiras flexíveis, cabos do freio de mão, molas/pinos das lonas e sangradores.

| Candidato                                           | Forma | Nível | Prioridade | Grupo(s)                     | Por que / observação                                                                               |
| --------------------------------------------------- | ----- | ----- | ---------- | ---------------------------- | -------------------------------------------------------------------------------------------------- |
| Cabo do freio de mão                                | ficha | N1    | P0         | `711-50`                     | Cabos e regulagem do freio de estacionamento; conferir curso e retorno.                            |
| Kit de reparo da pinça (pistão, retentores e capas) | kit   | N1    | P0         | `615-10`, `615-20`           | Pistão, anel de vedação, capa e sangrador; vazamento/emperramento.                                 |
| Mangueiras flexíveis de freio                       | ficha | N1    | P0         | `611-30`                     | Dianteiras/traseira; catálogo 2008 lista 305 611 707 1 e ZBA 611 775; substituir por idade/trinca. |
| Molas, travas e fixadores das lonas traseiras       | kit   | N1    | P0         | `609-20`                     | Molas de retorno, esticadores e pinos; trocar junto com as lonas.                                  |
| Pinça de freio dianteira                            | ficha | N1    | P0         | `615-10`, `615-20`           | Corpo/caliper; conferir se é a mesma para a 505 base e disco 239 mm.                               |
| Alavanca e suporte do freio de mão                  | kit   | N1    | P1         | `711-50`                     | Alavanca, catraca, suporte e parafusos; complementa o cabo.                                        |
| Fixadores, capas e pinos-guia da pinça              | kit   | N1    | P1         | `615-10`, `615-20`           | Parafusos/pinos-guia, capas e protetores; lubrificação correta.                                    |
| Kit de reparo do cilindro de roda traseiro          | kit   | N1    | P1         | `611-10`                     | Reparo do cilindro 14,29 mm; amplia a ficha do cilindro traseiro.                                  |
| Sangradores dos cilindros e pinças                  | kit   | N1    | P1         | `615-10`, `609-20`, `611-10` | Sangradores e capas; oxidação impede sangria.                                                      |

**Lacunas de dados e oficina:**

- Fluido DOT 4 (0,34 L), torques de pinça/rodas, folga da alavanca do freio de mão e espessura mínima de disco/lona com fonte (manual da unidade).
- Procedimentos de sangria, troca de pastilhas/discos e lonas/tambores com ordem, ferramentas e inspeção.
- OEMs de pinça, reparo, mangueiras, cabos, molas e sangradores; confirmar diâmetro/tipo da pinça da 505 base.

**Prática sugerida:** procedimentos — Trocar pastilhas de freio dianteiras; Sangrar o sistema de freios; Trocar lonas e regular freio de mão. Diagnósticos — Ampliar 'Pedal baixo, ruído ou vibração ao frear' com pinça/mangueira/fluido; Novo: freio de mão não segura.

#### 7. Suspensão e direção (`suspension`) — 8 peças hoje · +4 fichas N1 + 6 kits N1 · 0 itens N2

**Meta do sistema:** Suspensão e direção com todos os itens de folga/segurança Nível 1 e opção de direção hidráulica condicionada à unidade.

**Foco de micro-peças e dados:** Pivôs, buchas, batentes, coifas, coxins de torre, braço axial, coifa da caixa e coxins do eixo traseiro.

| Candidato                                                       | Forma | Nível | Prioridade | Grupo(s)           | Por que / observação                                                                 |
| --------------------------------------------------------------- | ----- | ----- | ---------- | ------------------ | ------------------------------------------------------------------------------------ |
| Batentes e coifas dos amortecedores                             | kit   | N1    | P0         | `411-20`, `511-10` | Batente limitador e coifa dianteiros/traseiros; evitam dano ao amortecedor.          |
| Braço axial da direção e coifa da caixa                         | kit   | N1    | P0         | `422-60`           | Axial, coifa e abraçadeira; folga na direção e vazamento de graxa.                   |
| Buchas da bandeja e da barra estabilizadora                     | kit   | N1    | P0         | `411-20`           | Buchas de borracha do braço e da barra; desgaste causa batidas.                      |
| Coxins superiores do amortecedor dianteiro                      | kit   | N1    | P0         | `411-20`           | Suporte/coxim de torre, rolamento e fixação; conferir aperto e estado.               |
| Pivôs/rótulas da suspensão dianteira                            | ficha | N1    | P0         | `407-10`, `411-20` | Folga/estalo; Volda PI173 é referência de aplicação UNC (confirmar na unidade).      |
| Barras estabilizadoras e bieletas                               | ficha | N1    | P1         | `411-20`, `511-10` | Dianteira/traseira; confirmar presença e diâmetro na versão.                         |
| Bomba, mangueiras e correia da direção hidráulica (se equipada) | ficha | N1    | P1         | `422-60`           | Condicional: a 505 base pode ser mecânica; só cadastrar se confirmado DH na unidade. |
| Buchas e coxins do eixo traseiro                                | kit   | N1    | P1         | `511-10`           | Buchas/coxins do eixo e limitadores; batidas e instabilidade.                        |
| Coxins e rolamento da coluna de direção                         | kit   | N1    | P1         | `419-20`           | Apoio/rolamento da coluna; folga e rangido.                                          |
| Molas helicoidais traseiras                                     | ficha | N1    | P1         | `511-10`           | O eixo de torção traseiro usa molas helicoidais; conferir variante e part number.    |

**Lacunas de dados e oficina:**

- Torques de fixação de suspensão/direção, folgas e geometria (camber/caster/toe) com fonte; confirmar direção hidráulica.
- Procedimento de inspeção com veículo elevado/rampa e sequência de substituição de pivôs/coxins.
- OEMs de pivôs, buchas, batentes, coifas, coxins, molas e braço axial; aplicação Volda/equivalências.

**Prática sugerida:** procedimentos — Inspecionar folgas de suspensão e direção com o carro elevado; Trocar pivô/bandeja e coxim do amortecedor; Conferir geometria/folga do braço axial. Diagnósticos — Ampliar 'Batidas, folga ou direção pesada' com pivôs, buchas, coxins e fluido DH; Novo: direção puxa ou vibra a determinada velocidade.

### Lote 4 — Transmissão/embreagem e rodas

**Objetivo:** Completar embreagem, coifas/retentores do câmbio, fixação da caixa, rolamentos de roda, calotas e estepe.

#### 5. Transmissão e embreagem (`transmission`) — 6 peças hoje · +2 fichas N1 + 6 kits N1 · 1 item N2

**Meta do sistema:** Embreagem e câmbio cobertos no que dá para inspecionar, regular e trocar sem abrir a caixa; internos ficam em Nível 2.

**Foco de micro-peças e dados:** Garfo/buchas de embreagem, coifas e abraçadeiras das homocinéticas, retentores do câmbio/diferencial e fixação da caixa.

| Candidato                                             | Forma | Nível | Prioridade | Grupo(s)           | Por que / observação                                                          |
| ----------------------------------------------------- | ----- | ----- | ---------- | ------------------ | ----------------------------------------------------------------------------- |
| Cabo de acionamento da embreagem                      | ficha | N1    | P0         | `721-20`           | Confirmar se a unidade usa cabo (não hidráulica); folga, regulagem e fixação. |
| Coifas, abraçadeiras e graxa das juntas homocinéticas | kit   | N1    | P0         | `407-25`           | Coifa 337 498 203/kit de montagem; rasgou, perde graxa e quebra a junta.      |
| Rolamento de desacoplamento da embreagem              | ficha | N1    | P0         | `141-10`           | OEM 012 141 165 E (505); ruído ao pisar o pedal.                              |
| Alavanca, buchas e coifa do comando de marchas        | kit   | N1    | P1         | `711-20`           | Buchas, coifa 377 863 293 e hastes; folga de engate.                          |
| Coxins e suportes da caixa de câmbio                  | kit   | N1    | P1         | `399-20`           | Coxins, batentes e suportes; vibração/alavanca de marchas.                    |
| Engrenagem e retentor do velocímetro no câmbio        | kit   | N1    | P1         | `311-30`, `957-00` | Liga ao cabo do velocímetro; conferir dentes e vedação.                       |
| Garfo, alavanca e buchas de desengate                 | kit   | N1    | P1         | `141-10`           | Eixo de desengate 013 141 701, buchas e alavanca; conferir desgaste.          |
| Retentores e vedações do câmbio e diferencial         | kit   | N1    | P1         | `300-10`, `409-20` | Retentores de semi-eixo, tampa e bujões; conferir vazamentos.                 |
| Rolamentos internos e engrenagens do câmbio           | ficha | N2    | P2         | `311-30`, `311-40` | Abrir caixa é serviço de oficina especializada; manter em modo oficina.       |

**Lacunas de dados e oficina:**

- Divergência de embreagem: referências atuais citam disco 190 mm, enquanto o catálogo 2008 lista disco 210 mm para a 505 no grupo 141-10 — conferir ano/motor/etiqueta antes de corrigir a ficha.
- Óleo de câmbio 2,0 L SAE 80/80W-90 API GL-5; torques de tampas/bujões, passo do cabo de embreagem e relação de marchas.
- OEMs de rolamento de desacoplamento, cabo, coifas, retentores, coxins e engrenagem do velocímetro.

**Prática sugerida:** procedimentos — Inspecionar e regular o cabo de embreagem; Inspecionar coifas das homocinéticas e retentores do câmbio; Trocar óleo do câmbio (ampliar procedimento existente). Diagnósticos — Ampliar 'Dificuldade de engatar marchas ou ruído no câmbio' com cabo/coifas/coxins; Novo: ruído ao pisar a embreagem.

#### 6. Rodas e pneus (`wheels`) — 3 peças hoje · +2 fichas N1 + 4 kits N1 · 0 itens N2

**Meta do sistema:** Rodas e pneus com itens de desgaste, fixação e estepe bem resolvidos, sem expandir para rodas de liga que não são da versão.

**Foco de micro-peças e dados:** Rolamentos/cubos/retentores de roda, calotas, válvulas de pneu, fixação do estepe e porcas.

| Candidato                                                  | Forma | Nível | Prioridade | Grupo(s)           | Por que / observação                                                                                        |
| ---------------------------------------------------------- | ----- | ----- | ---------- | ------------------ | ----------------------------------------------------------------------------------------------------------- |
| Rolamentos de roda dianteiros e traseiros com retentores   | ficha | N1    | P0         | `407-10`, `500-10` | Confirmar part numbers por lado/ano; ruído e folga; cubos listados no catálogo.                             |
| Calotas das rodas de aço                                   | ficha | N1    | P1         | `601-10`           | Acabamento/cobertura das porcas; confirmar desenho da 505 base.                                             |
| Conjunto de fixação das porcas de roda (arruelas e estepe) | kit   | N1    | P1         | `601-10`           | Porca, arruela e estepe; a ficha da porca já existe — aqui entram dados de rosca/torque e itens associados. |
| Cubos de roda dianteiro e traseiro                         | kit   | N1    | P1         | `407-10`, `500-10` | Cubo dianteiro ZBA 407 615 e traseiro 377 501 613; complementa o rolamento.                                 |
| Fixação do estepe                                          | kit   | N1    | P1         | `601-80`           | Parafuso/porca, suporte e borracha; evitar estepe solto.                                                    |
| Válvulas de pneu, tampas e contrapesos                     | kit   | N1    | P1         | `601-10`           | Consumíveis de pneus e balanceamento; não criar card por válvula.                                           |

**Lacunas de dados e oficina:**

- Torque das porcas de roda, pressão dos pneus e índice de carga/velocidade (confirmar manual da unidade).
- Furação 4×100, cubo 57,1 mm, rosca M12×1,5 e offset ET38 (já em references) ligados à ficha; conferir no veículo.
- Procedimento de rodízio/calibragem e critério de folga/ruído de rolamento; OEMs de rolamentos, cubos e calotas.

**Prática sugerida:** procedimentos — Calibrar pneus e inspecionar desgaste irregular; Trocar/inspecionar rolamento de roda; Fazer rodízio de pneus com torque correto. Diagnósticos — Ampliar 'Vibração ou desgaste irregular de pneus' com rolamento/cubo e calibragem; Novo: ruído de rolamento varia com a velocidade.

### Lote 5 — Elétrica, iluminação e instrumentação

**Objetivo:** Detalhar carga/partida, correia Poly-V, fusíveis/relés, lâmpadas, interruptores, boia e painel sem criar um card por lâmpada ou fusível.

#### 11. Elétrica, partida e carga (`electrical`) — 5 peças hoje · +3 fichas N1 + 5 kits N1 · 1 item N2

**Meta do sistema:** Elétrica de carga/partida e proteção detalhada sem inflar o catálogo com fusíveis ou terminais soltos.

**Foco de micro-peças e dados:** Tabela de fusíveis/relés, terminais/grampos de bateria, escovas/regulador/rolamentos de alternador, reparos de fio e correia Poly-V.

| Candidato                                       | Forma | Nível | Prioridade | Grupo(s)           | Por que / observação                                                                                 |
| ----------------------------------------------- | ----- | ----- | ---------- | ------------------ | ---------------------------------------------------------------------------------------------------- |
| Correia de acessórios Poly-V                    | ficha | N1    | P0         | `903-00`, `903-10` | Aciona alternador e bomba d'água (não é a correia dentada); conferir nº de canais/comprimento.       |
| Fusíveis e relés por circuito (tabela da caixa) | kit   | N1    | P0         | `937-00`           | Lista de fusíveis/relés, posição, função e amperagem; amplia a ficha existente sem card por fusível. |
| Solenoide do motor de partida (automático)      | ficha | N1    | P0         | `911-30`           | Relé/solenoide de partida; clique sem girar; OEMs do grupo 911-30.                                   |
| Terminais, grampos e caixa da bateria           | kit   | N1    | P0         | `915-00`           | Terminais, conectores, fixação e proteção; limpeza e aperto.                                         |
| Buzina                                          | ficha | N1    | P1         | `951-00`           | Buzina e conector; conferir funcionamento e aterramento.                                             |
| Escovas, buchas e alavanca do motor de partida  | kit   | N1    | P1         | `911-30`           | Kit de reparo do motor de arranque; serviço de oficina.                                              |
| Escovas, regulador e rolamentos do alternador   | kit   | N1    | P1         | `903-10`, `903-05` | Componentes de reparo do alternador (026 903 015 45 / 048 903 017).                                  |
| Terminais e fios de reparo elétrico             | kit   | N1    | P1         | `979-00`           | Fios, terminais, vedantes e emendas; reparos sem gambiarra.                                          |
| Chicote principal, conectores e fixação         | kit   | N2    | P2         | `971-00`, `971-70` | Chicotes e abraçadeiras em modo oficina; não abrir em dezenas de cards.                              |

**Lacunas de dados e oficina:**

- Diagrama elétrico, lista de fusíveis/relés e bitolas; capacidade do alternador/bateria por versão.
- Torques de terminais e fixações, queda de tensão admissível e procedimentos de teste de carga/partida.
- OEMs de correia Poly-V, solenoide, escovas/regulador, buzina, terminais e chicotes.

**Prática sugerida:** procedimentos — Testar sistema de carga e partida com multímetro; Trocar correia Poly-V; Trocar terminais/limpar bateria com segurança. Diagnósticos — Ampliar 'Motor não pega' com solenoide/partida; Ampliar 'Bateria não carrega' com correia, escovas e regulador.

#### 12. Iluminação e sinalização (`lighting`) — 4 peças hoje · +5 fichas N1 + 2 kits N1 · 0 itens N2

**Meta do sistema:** Iluminação com tabela de lâmpadas/fusíveis, conjuntos e interruptores; sem criar ficha para cada lâmpada.

**Foco de micro-peças e dados:** Tabela de lâmpadas por função, soquetes, lentes/vedações, interruptor combinado e luz interna.

| Candidato                                             | Forma | Nível | Prioridade | Grupo(s)           | Por que / observação                                                                                        |
| ----------------------------------------------------- | ----- | ----- | ---------- | ------------------ | ----------------------------------------------------------------------------------------------------------- |
| Tabela de lâmpadas e soquetes por função              | kit   | N1    | P0         | `941-10`, `947-00` | Faróis, lanternas, setas, ré, placa e luz interna: tipo/tensão/potência com fonte e confirmação na unidade. |
| Interruptor combinado de seta/farol (chave de seta)   | ficha | N1    | P1         | `941-00`           | Comando de setas/farol; confirmar part number/grupo exato no catálogo da unidade.                           |
| Lentes, molduras, soquetes e vedações das lanternas   | kit   | N1    | P1         | `941-10`           | Lentes, molduras, soquetes e borrachas; complementa a ficha das lanternas.                                  |
| Luz interna, interruptores de porta e luz de cortesia | ficha | N1    | P1         | `947-00`           | Luz de teto/leitura e interruptores; conferir versão.                                                       |
| Sinalizadores/setas laterais                          | ficha | N1    | P1         | `941-00`           | Luz indicadora de direção lateral; confirmar versão e posição.                                              |
| Faróis de neblina (se equipados)                      | ficha | N1    | P2         | `941-10`           | Opcional; confirmar presença na unidade e interruptor correspondente.                                       |
| Luz adicional de freio (se equipada)                  | ficha | N1    | P2         | `941-10`, `853-30` | Não presumir terceira luz na 1995; confirmar na unidade.                                                    |

**Lacunas de dados e oficina:**

- Tabela de lâmpadas (tipo/tensão/potência) com fonte e diagrama de fusíveis; alinhamento de faróis.
- OEMs de lentes, soquetes, interruptor combinado e luz interna; confirmar neblina e terceira luz.
- Procedimento de troca de lâmpadas e diagnóstico de falhas por circuito.

**Prática sugerida:** procedimentos — Trocar lâmpadas de farol/lanterna/placa sem danificar soquete; Alinhar faróis (verificar critério); Testar interruptor combinado e luz de freio. Diagnósticos — Ampliar 'Farol ou lanterna não acende' com tabela de lâmpadas/fusíveis; Novo: luz interna ou seta lateral não funciona.

#### 13. Painel e instrumentação (`instrumentation`) — 3 peças hoje · +1 fichas N1 + 4 kits N1 · 0 itens N2

**Meta do sistema:** Painel e instrumentação explicados e diagnosticáveis, com sensores ligados aos sistemas de origem e sem duplicar fichas.

**Foco de micro-peças e dados:** Boia, lâmpadas/soquetes/circuito flexível, interruptores do painel, pinagem dos sensores e engrenagem do velocímetro.

| Candidato                                                              | Forma | Nível | Prioridade | Grupo(s)                     | Por que / observação                                                                                       |
| ---------------------------------------------------------------------- | ----- | ----- | ---------- | ---------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Lâmpadas, soquetes e circuito flexível do painel                       | kit   | N1    | P0         | `919-00`                     | Iluminação do painel, soquetes e placa flexível; não criar card por lâmpada.                               |
| Sensor de nível de combustível (boia)                                  | ficha | N1    | P0         | `919-00`, `201-00`           | Boia/indicador de nível e vedação no tanque; conferir resistência e número OEM.                            |
| Engrenagem/pinhão e retentor do velocímetro no câmbio                  | kit   | N1    | P1         | `957-00`, `311-30`           | Junto ao cabo do velocímetro; conferir dentes e vedação.                                                   |
| Interruptores do painel (pisca-alerta, desembaçador, luz de aviso)     | kit   | N1    | P1         | `919-00`, `947-00`           | Interruptores, soquetes e fixação; conferir presença na unidade.                                           |
| Sensores de temperatura e pressão de óleo: pinagem e leitura no painel | kit   | N1    | P1         | `919-00`, `103-50`, `115-05` | As fichas ficam em arrefecimento/lubrificação; aqui entram ligação elétrica, cor do fio e teste no painel. |

**Lacunas de dados e oficina:**

- Pinagem/valores dos sensores (temperatura, óleo, nível, velocidade), código de cores dos fios e tensão de referência.
- OEMs de boia, interruptores, engrenagem do velocímetro e lâmpadas; códigos de falha do painel se existirem.
- Procedimento de remoção do painel e cuidado com conectores plásticos antigos.

**Prática sugerida:** procedimentos — Trocar lâmpada do painel; Testar boia e sensor de temperatura; Remover/reinstalar painel de instrumentos com segurança. Diagnósticos — Ampliar 'Painel apagado ou mostradores falhando' com boia, sensores e circuito flexível; Novo: marcador de combustível errado.

### Lote 6 — HVAC, limpadores e conforto

**Objetivo:** Cobrir resistência do ventilador, válvula do aquecedor, dutos, braços/bicos do limpador, antena, maçanetas, canaletas e retrovisores.

#### 14. Ventilação e aquecimento (`hvac`) — 3 peças hoje · +2 fichas N1 + 4 kits N1 · 1 item N2

**Meta do sistema:** Ventilação e aquecimento completos no que existe na 505 base; A/C como aprofundamento condicional.

**Foco de micro-peças e dados:** Resistência do ventilador, cabos/alavancas, válvula de água quente, dutos/difusores e fixação do soprador.

| Candidato                                                                      | Forma | Nível | Prioridade | Grupo(s)                               | Por que / observação                                                                             |
| ------------------------------------------------------------------------------ | ----- | ----- | ---------- | -------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Resistência do ventilador (pré-resistor)                                       | ficha | N1    | P0         | `819-20`, `819-25`                     | Só funciona na velocidade máxima = resistência queimada; OEMs 377 820 261 / 377 819 022.         |
| Válvula de água quente / torneira do aquecedor                                 | ficha | N1    | P0         | `819-20`, `819-25`                     | Controle de passagem de água quente; confirmar comando por cabo na unidade.                      |
| Cabos, alavancas e presilhas dos comandos de ar/aquecimento                    | kit   | N1    | P1         | `819-40`                               | Cabos e travas dos comandos; soltam e deixam de mudar a posição.                                 |
| Dutos, difusores, saídas de ar e vedações                                      | kit   | N1    | P1         | `819-00`, `819-05`, `121-75`, `121-80` | Dutos do painel/desembaçador, difusores e vedação; ar vazado e ruído.                            |
| Soprador: pás, eixo e fixação                                                  | kit   | N1    | P1         | `819-20`, `819-25`                     | Pás/ventoinha, eixo e fixação; complementa a ficha do soprador.                                  |
| Vedações, alavancas e fixação da caixa do aquecedor                            | kit   | N1    | P1         | `819-20`                               | Borrachas, travas e parafusos; complementa a ficha do núcleo do aquecedor.                       |
| Ar-condicionado: compressor, condensador, evaporador, filtro secador e válvula | kit   | N2    | P2         | `097-10`, `820-00`, `820-50`           | Condicional: só se a unidade tiver A/C; se sim, abrir lote próprio com gás/óleo e procedimentos. |

**Lacunas de dados e oficina:**

- Confirmar presença de A/C na unidade; se houver, registrar carga de gás, óleo e capacidades com fonte.
- Tensão/ligação da resistência do ventilador, curso dos cabos e procedimento de sangria do aquecedor.
- OEMs de resistência, válvula de água, cabos, dutos e difusores.

**Prática sugerida:** procedimentos — Trocar a resistência do ventilador; Inspecionar cabos e alavancas dos comandos de ar; Limpar/sangrar o circuito do aquecedor. Diagnósticos — Ampliar 'Sem ventilação, ar frio ou aquecimento fraco' com resistência, cabos e válvula de água quente; Novo: soprador só funciona na velocidade máxima.

#### 15. Limpadores e lavador (`wipers`) — 4 peças hoje · +3 fichas N1 + 3 kits N1 · 0 itens N2

**Meta do sistema:** Limpadores e lavador completos, com traseiro apenas se confirmado na unidade.

**Foco de micro-peças e dados:** Braços, bicos, mangueiras, articulação/pivôs, relé/temporizador, tampa/coador do reservatório.

| Candidato                                          | Forma | Nível | Prioridade | Grupo(s)           | Por que / observação                                                       |
| -------------------------------------------------- | ----- | ----- | ---------- | ------------------ | -------------------------------------------------------------------------- |
| Articulação, alavanca e pivôs do limpador          | kit   | N1    | P1         | `955-00`           | Hastes/alavanca, buchas e pivôs; folga e travamento.                       |
| Bicos lavadores, mangueiras e válvula de retenção  | kit   | N1    | P1         | `955-10`           | Bicos, tubos e válvula; entupimento e vazamento.                           |
| Braços do limpador do para-brisa                   | ficha | N1    | P1         | `955-00`           | Braços esquerdo/direito, mola e fixação; conferir comprimento/adaptador.   |
| Tampa, coador e fixação do reservatório do lavador | kit   | N1    | P1         | `955-10`           | Tampa, coador e suporte; complementa a ficha do reservatório.              |
| Limpador/lavador do vidro traseiro (se equipado)   | ficha | N1    | P2         | `955-20`           | Condicional: o Gol hatch 1995 pode não ter — confirmar antes de cadastrar. |
| Temporizador/relé e interruptor do limpador        | ficha | N1    | P2         | `955-00`, `937-00` | Intermitente e comando; conferir versão e part number.                     |

**Lacunas de dados e oficina:**

- Comprimento das palhetas, pressão/fusível do sistema, tensão do motor e ligação do temporizador.
- OEMs de braços, bicos, mangueiras, articulação e reservatório; confirmar limpador traseiro.
- Procedimento de troca de palhetas e limpeza de bicos/entupimentos.

**Prática sugerida:** procedimentos — Trocar palhetas e braços do limpador; Desentupir bicos e mangueiras do lavador; Trocar motor do limpador. Diagnósticos — Ampliar 'Limpador ou lavador não funciona' com articulação, relé e bicos; Novo: limpador trava ou volta na posição errada.

#### 17. Travas, vidros, retrovisores e áudio (`comfort`) — 5 peças hoje · +2 fichas N1 + 4 kits N1 · 3 itens N2

**Meta do sistema:** Conforto com maçanetas, fechaduras, canaletas, retrovisores e antena; elétricos/alarme só se a unidade tiver.

**Foco de micro-peças e dados:** Maçanetas/cilindros, buchas/travas de fechadura, canaletas e manivelas, vidro/base de retrovisor, grades de alto-falante e antena.

| Candidato                                                 | Forma | Nível | Prioridade | Grupo(s)           | Por que / observação                                                           |
| --------------------------------------------------------- | ----- | ----- | ---------- | ------------------ | ------------------------------------------------------------------------------ |
| Canaletas, trilhos, buchas e manivelas dos vidros manuais | kit   | N1    | P0         | `837-60`           | Canaleta, coxim, manivela e buchas; vidro manual trava/desalinha.              |
| Antena e cabo                                             | ficha | N1    | P1         | `035-40`           | Antena (teto/para-brisa conforme versão), base, cabo e amplificador se houver. |
| Fechadura e cilindro da tampa traseira                    | ficha | N1    | P1         | `827-10`           | Fechadura mecânica e cilindro; conferir se compartilha chave da porta.         |
| Grade/cobertura de alto-falante e fixação                 | kit   | N1    | P1         | `035-30`           | Cobertura, parafusos e encaixe; complementa a ficha dos alto-falantes.         |
| Maçanetas externas internas e cilindros de fechadura      | kit   | N1    | P1         | `837-00`, `837-05` | Maçaneta, bucha, cilindro e reparo; separar anos até 30/04/99 e a partir.      |
| Vidro, base e fixação do retrovisor externo               | kit   | N1    | P1         | `857-40`, `857-45` | Lente/vidro de espelho, base e fixação; complementa os retrovisores.           |
| Alto-falantes traseiros/tweeters (se equipados)           | ficha | N2    | P2         | `035-30`           | Condicional: conferir recorte/fiação na unidade.                               |
| Travas elétricas: atuadores e chicote (se equipadas)      | kit   | N2    | P2         | `959-00`           | Condicional; não presumir em versão manual.                                    |
| Vidros elétricos: motor, máquina e chicote (se equipados) | kit   | N2    | P2         | `839-60`, `837-60` | Condicional: a 1995 CLi pode ser manual; só cadastrar com confirmação.         |

**Lacunas de dados e oficina:**

- OEMs de maçanetas, fechaduras, canaletas, retrovisores, antena e grades; variantes por ano (837-00 vs 837-05).
- Confirmar na unidade vidros/travas elétricas, alarme, tweeters e recortes de porta; registrar como opcionais.
- Diagramas de ligação de vidro/trava elétrica e procedimento de regulagem de vidro manual.

**Prática sugerida:** procedimentos — Regular vidro manual e trocar canaleta; Trocar cilindro/fechadura de porta; Trocar vidro/base de retrovisor externo. Diagnósticos — Ampliar 'Porta, vidro, retrovisor ou rádio com problema' com canaleta/maçaneta/antena; Novo: vidro manual desalinha ou trava.

### Lote 7 — Carroceria e cabine/acabamento

**Objetivo:** Finalizar o mapa visual e de acabamento: capô, grade/frisos, para-lamas, vedações, vidros, para-sóis, forro, tapetes, forros de porta e console.

#### 9. Carroceria e chassi (`body`) — 4 peças hoje · +3 fichas N1 + 6 kits N1 · 2 itens N2

**Meta do sistema:** Carroceria com todos os painéis e acabamentos de serviço Nível 1 e vedações; estrutura entra em Nível 2.

**Foco de micro-peças e dados:** Dobradiças/limitadores, vedações de capô/porta/tampa, frisos/emblemas, protetores de caixa de roda, fixação de vidros.

| Candidato                                                       | Forma | Nível | Prioridade | Grupo(s)                     | Por que / observação                                                         |
| --------------------------------------------------------------- | ----- | ----- | ---------- | ---------------------------- | ---------------------------------------------------------------------------- |
| Borrachas e vedações de capô, portas e tampa traseira           | kit   | N1    | P0         | `845-00`                     | Guarnições/borrachas; infiltração, ruído e ferrugem.                         |
| Capô, dobradiças e trava                                        | ficha | N1    | P0         | `823-10`                     | Capô, dobradiça 377 823 301, fechadura/trava e pontos de ferrugem.           |
| Grade do radiador, emblema e frisos                             | ficha | N1    | P0         | `853-00`                     | Acabamento frontal; conferir versão CLi/ano e fixações.                      |
| Dobradiças e limitadores das portas                             | kit   | N1    | P1         | `829-10`                     | Dobradiça/limitador; a fechadura fica no sistema conforto.                   |
| Frisos, letreiros e emblema traseiro                            | kit   | N1    | P1         | `853-30`                     | Letreiro/modelo/emblema VW e fixações; variantes por versão.                 |
| Painel frontal/travessa e suportes do radiador                  | kit   | N1    | P1         | `805-00`                     | Estrutura dianteira/travessa; verificar empenamento e ferrugem.              |
| Para-lamas dianteiros                                           | ficha | N1    | P1         | `821-10`                     | Par esquerdo/direito; conferir fixação e para-barros.                        |
| Protetores de caixa de roda/para-barros e fixações              | kit   | N1    | P1         | `829-10`, `821-10`           | Proteção contra água/pedra; pontos de ferrugem.                              |
| Vidros, canaletas e guarnições (para-brisa, laterais, traseiro) | kit   | N1    | P1         | `845-00`, `845-10`, `847-10` | Vidros, canaletas e colagem; janela lateral basculante (847-10) se equipada. |
| Painéis laterais, traseiros e caixas de roda                    | ficha | N2    | P2         | `809-00`, `813-00`, `803-30` | Estrutura/carroceria; serviço de funilaria, não item de desgaste.            |
| Teto e travessas                                                | ficha | N2    | P2         | `817-10`                     | Estrutura do teto; aprofundar apenas em modo oficina.                        |

**Lacunas de dados e oficina:**

- Pontos típicos de ferrugem, vedantes/colas de vidro, torques de dobradiças/limitadores e alinhamento de painéis.
- OEMs de capô, grade, frisos, emblemas, para-lamas, dobradiças e vedações por ano/versão 2 portas.
- Método de inspeção de infiltração/ferrugem sem desmontar o carro de uso diário.

**Prática sugerida:** procedimentos — Inspecionar vedações e infiltrações na carroceria; Ajustar capô/dobradiças e trava; Trocar frisos/emblemas e protetores de caixa de roda. Diagnósticos — Ampliar 'Água na cabine, ruído ou ferrugem' com vedações, vidros e drenos; Novo: capô ou tampa não fecha alinhado.

#### 16. Cabine, segurança e acabamento (`cabin`) — 5 peças hoje · +4 fichas N1 + 4 kits N1 · 0 itens N2

**Meta do sistema:** Cabine e acabamento interno completos no que é visual/tátil, sem fichas desnecessárias; airbag só se existir.

**Foco de micro-peças e dados:** Fixação de para-sóis/espelho, forro/tapetes, forros de porta, console, trilhos de banco, cintos traseiros e maçanetas internas.

| Candidato                                      | Forma | Nível | Prioridade | Grupo(s)           | Por que / observação                                                       |
| ---------------------------------------------- | ----- | ----- | ---------- | ------------------ | -------------------------------------------------------------------------- |
| Para-sóis e espelho retrovisor interno         | ficha | N1    | P0         | `857-50`           | Para-sóis, espelho interno, suportes e fixações; conferir versão.          |
| Cintos traseiros, guias e fixações             | kit   | N1    | P1         | `857-70`, `857-60` | Cinto traseiro, guia e parafusos; amplia a ficha única de cintos.          |
| Console central e suporte                      | ficha | N1    | P1         | `863-50`           | Console entre bancos, suporte e fixações; conferir versão.                 |
| Forro do teto                                  | ficha | N1    | P1         | `867-00`           | Forro/tecido e cola; descolamento comum; conferir subgrupo no catálogo.    |
| Forros de porta e painéis internos             | ficha | N1    | P1         | `867-00`, `867-40` | Forro de porta, bolso, maçaneta interna e fixações; coordena com conforto. |
| Maçanetas internas, buchas e varões de comando | kit   | N1    | P1         | `867-00`, `837-00` | Maçaneta interna, bucha e haste; coordena com a fechadura no conforto.     |
| Tapetes e isoladores acústicos                 | kit   | N1    | P1         | `863-00`, `863-20` | Tapetes, anti-ruídos e enchimentos; conferir peças do Gol 2 portas.        |
| Trilhos, corrediças e coxins dos bancos        | kit   | N1    | P1         | `881-00`, `885-20` | Trilhos, parafusos e capas; banco solto é risco.                           |

**Lacunas de dados e oficina:**

- Tecidos/estofamento e cores por versão; torques de fixação de cinto e banco; airbag não é padrão nesta versão (só registrar se existir).
- OEMs de para-sóis, espelho interno, forros, tapetes, console e cintos traseiros.
- Cuidados ao remover forros/plásticos antigos e método de limpeza/colagem.

**Prática sugerida:** procedimentos — Inspecionar fixação de bancos e cintos; Trocar/colar forro do teto (Nível 2); Remover forro de porta com cuidado. Diagnósticos — Ampliar 'Cinto travado ou banco solto' com trilhos e fixações; Novo: ruído de acabamento/forro solto.

## 6. Arquitetura de apresentação — detalhe máximo sem sobrecarga

A regra é **divulgação progressiva**: o detalhe existe todo, mas só aparece quando o usuário pede ou quando precisa. A navegação superior continua com as mesmas áreas (Catálogo, Trilha, Vista 3D, Procedimentos, Diagnóstico, Quiz); o detalhe mora dentro da ficha e do mapa do sistema.

### 6.1 Camadas de profundidade

1. **Carro inteiro** — mapa dos 17 sistemas (3D, ilustração e lista). Cada sistema mostra três estados de domínio: **explorado** (viu peças), **entendido** (leu/ouviu um resumo ou ouviu o modo simples) e **praticado** (concluiu procedimento, diagnóstico ou quiz ligado ao sistema). Um botão “continuar de onde parei” leva ao próximo marco.
2. **Sistema** — árvore de montagens, contagens honestas (peças, kits, procedimentos, diagnósticos), objetivo do sistema em uma frase e “comece por aqui”. Nunca despejar a lista completa de SKUs do catálogo industrial nesta camada.
3. **Montagem** — peças da montagem, relações e vizinhança. Os nós de fixação/vedação aparecem como um bloco “kit” recolhido, com contagem.
4. **Peça** — ficha em três camadas internas (não são novas abas globais):
   - **Entender (padrão):** nome, função em 1 frase, explicação em português simples, analogia e o aviso mais importante. É o que já existe hoje no topo da ficha.
   - **No carro:** onde fica, mini-mapa/3D com destaque, o que se conecta (relações), peças vizinhas, procedimentos e diagnósticos ligados.
   - **Oficina:** tabela de dados duros (material, medidas, torques, folgas, capacidade, OEM/variante, confiança e fonte por linha), kit de fixação/vedação, ferramentas, notas de serviço e histórico de revisão.
5. **Micro-peça / medida** — linha dentro do kit ou da tabela de oficina, pesquisável e clicável, mas nunca um card solto no catálogo. A busca mostra “faz parte de [peça-mãe]”.

### 6.2 Modos de densidade

| Modo                      | Para quem                        | Comportamento                                                                                                                            | Persistência                                                   |
| ------------------------- | -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| **Essencial (padrão)**    | Iniciante / primeira visita      | Mostra Entender + 3D + localização + 3 relações/ligações e botões de prática. Dados de oficina ficam atrás de “Abrir detalhes técnicos”. | Padrão do aparelho; não assusta quem nunca abriu um catálogo.  |
| **Oficina**               | Dono que vai comprar/inspecionar | Abre Oficina por padrão, com tabela de dados, kits expandidos, códigos OEM, variantes/ano e fontes; ferramentas e torques visíveis.      | Preferência local por veículo (mesma base dos backups atuais). |
| **Explorar tudo (busca)** | Consulta pontual                 | Resultados agrupados por tipo: peças, kits/micro-peças, medidas/torques, procedimentos, diagnósticos. Sem rolagem infinita de SKUs.      | Sob demanda; nunca é a entrada padrão.                         |

### 6.3 Regras de agrupamento e anti-sobrecarga

- **Kits em vez de cards:** parafusos, arruelas, anéis, molas, presilhas, abraçadeiras e lâmpadas vivem em kits ligados à peça-mãe (tabela: nome, quantidade, medida/rosca, posição, torque, OEM, fonte). Um fusível ou uma lâmpada nunca geram card próprio.
- **Ficha de insumo:** óleo, fluido de arrefecimento, DOT 4 e óleo de câmbio aparecem como um bloco de “Insumos e capacidades” do sistema/procedimento, não como peça.
- **Fonte única de verdade:** um sensor pode ser citado em mais de um sistema, mas tem uma ficha dona e links cruzados. Não duplicar explicação.
- **Confiança por dado:** cada medida/torque/OEM tem selo `confirmado em fonte` ou `confirmar na unidade`; campos vazios nunca viram zero ou valor “provável”.
- **Rótulos humanos:** “Separar peças”, “Oficina”, “Detalhes técnicos e do manual”; nada de jargão sem explicação.
- **Limite visual:** no máximo 3 blocos primários por tela; o resto em seções recolhíveis bem rotuladas. No celular, a ficha continua em folha inferior com rolagem própria.
- **Acessibilidade mantida:** alvos ≥44 px, foco visível, teclado, `aria-expanded`, contraste AA, `prefers-reduced-motion`, sem depender só de cor.

### 6.4 Progressão e sensação de quebra-cabeça montado

- **Mapa de domínio por sistema:** barra discreta de 3 estados (explorado/entendido/praticado) no mapa dos 17 sistemas; clicar mostra “próximo passo” (ex.: “faltam 2 peças para explorar Arrefecimento”).
- **Marcos de sistema:** ao completar Nível 1 de um sistema, selo local “Arrefecimento Nível 1 completo” e sugestão do próximo lote (sem bloquear nada).
- **Trilha guiada atual (10 etapas)** continua sendo o caminho para quem quer começar do zero; os lotes alimentam novas etapas/atalhos sem virar aula obrigatória.
- **Modo oficina não é jogo:** conquistas continuam leves e locais; nenhum ranking ou coleta compulsiva.

## 7. Critérios de pronto (DoD)

Cada item Nível 1/2 só é dado como concluído quando:

1. **Conteúdo:** ficha JSON com `function`, `location`, `beginner.description`, `beginner.analogy`, material/medidas quando houver fonte, OEMs/variações, ferramentas, avisos, notas de serviço, fontes e `review.status: reviewed` (nunca `verified` sem conferência física).
2. **Relações e ocorrência:** peça presente na montagem correta com ocorrência; relações mecânicas que façam sentido; kit de micro-peças com quantidade e posição quando aplicável.
3. **Mídia e 3D:** ilustração SVG própria de fallback e prévia 3D detalhada coerente (nó no GLB de cena/catálogo ou grupo existente), sem modelo procedural novo; se for kit, aparece na ficha-mãe sem exigir GLB próprio.
4. **Prática:** ao menos um link para procedimento, diagnóstico, quiz ou trilha quando fizer sentido; procedimentos com ferramentas, segurança, ordem, torque (se documentado) e verificação.
5. **Dados de oficina:** lacunas de dados do sistema revisadas; o que não houver em fonte fica explicitamente “não listado no catálogo / confirmar na unidade”.
6. **Gates:** `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm content:lint`, `pnpm content:coverage --check`, `pnpm build`, `pnpm check:budgets`; E2E/axe/snapshots quando houver UI, assets ou rotas afetadas.
7. **Registro:** atualizar o inventário (remover a lacuna concluída), regenerar relatório/plano com `pnpm content:coverage --write`, rodar `--check`, commitar em Conventional Commits e publicar conforme o fluxo do repositório.

**Sistema 100% Nível 1:** todas as lacunas Nível 1 do inventário concluídas, peças com 3D/SVG, pelo menos 1 procedimento e 1 diagnóstico, dados estruturantes revisados e checklist de conferência física pendente documentado.

## 8. Fontes e método

- **Conteúdo:** bundle público `gol-1995-cli-16` (23 fontes catalogadas em `sources.json`, das quais 84 citações únicas por sistema — não somar como fontes distintas).
- **Inventário:** `tools/content-coverage/data/gol-g2-inventory.json` (curadoria de lacunas e lotes; validado pelo script contra os IDs do conteúdo e os códigos do snapshot).
- **Catálogo:** `tools/content-coverage/data/catalog-gol-g2-2008.json` — snapshot de cabeçalhos/contagens do PDF local `manual/catalogo_pecas_vw_gol_saveiro_1994_2002.pdf (ignorado pelo Git)`, citado como fonte `catalogo-pecas-gol-saveiro-2008`. O PDF, desenhos e pranchas não são redistribuídos.
- **Regenerar:** `pnpm content:coverage --write`; conferir: `pnpm content:coverage --check`; resumo no terminal: `pnpm content:coverage`.
