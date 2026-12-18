# Checklist de verificação humana — Gol G2 / AP-1600

**Objetivo:** transformar o conteúdo de `reviewed` (revisado contra fontes) em `verified` (conferido por profissional/unidade física) sem inventar dados e sem expor informações privadas.

> Regra do projeto: nada aqui vira `verified` automaticamente. Cada marcação precisa de revisor identificável, data e evidência (foto sem placa/VIN/RENAVAM/número do motor, medição ou página de manual com referência).

## 1. Ficha do veículo e dados técnicos

- [ ] Variante confirmada na unidade física (Gol CLi 1.6 1995, G2/AB9, motor AP-1600 UNC, CFI monoponto).
- [ ] Potência/cilindrada/câmbio/combustível conferem com documento e placa de identificação do motor (sem copiar números privados para o repositório).
- [ ] Capacidades e fluidos conferidos com manual físico + nível de óleo/arrefecimento da unidade.
- [ ] Torques críticos conferidos em manual do fabricante ou tabela de serviço reconhecida: cabeçote (40 Nm + 60 Nm + 180°), cárter (20 Nm), bujão (30 Nm), tampa de válvulas (10 Nm), vela, polias, coxim.
- [ ] Sequência de sincronismo (correia dentada) conferida na polia do virabrequim, comando e distribuidor; marca de PMS confirmada.
- [ ] Ferramentas especiais e cuidados de segurança revisados por mecânico.

**Revisor:** (nome/registro) **Data:** dd/mm/aaaa **Evidências:** (links/arquivos)

## 2. Peças (59 do catálogo)

Para cada peça marcar: **OEM** confere com catálogo/peça física; **Local** confere na unidade; **Função** descrita corretamente; **Evidência** registrada (foto sem identificadores, medição ou diagrama autoral).

| #   | Peça (`partId`)                                                                                                            | OEM | Local | Função | Evidência | Revisor / data |
| --- | -------------------------------------------------------------------------------------------------------------------------- | --- | ----- | ------ | --------- | -------------- |
| 1   | Bloco do motor (`part.engine.block`) — OEM ref.: 027 103 011 12                                                            | [ ] | [ ]   | [ ]    | [ ]       |                |
| 2   | Cárter (`part.engine.crankcase`) — OEM ref.: 048 103 601 1                                                                 | [ ] | [ ]   | [ ]    | [ ]       |                |
| 3   | Bujão do cárter (`part.engine.crankcase-plug`) — OEM ref.: N 908 560 01                                                    | [ ] | [ ]   | [ ]    | [ ]       |                |
| 4   | Junta do cárter (`part.engine.crankcase-gasket`) — OEM ref.: 026 103 609 2, 041 103 609                                    | [ ] | [ ]   | [ ]    | [ ]       |                |
| 5   | Cabeçote (`part.engine.cylinder-head`) — OEM ref.: 026 103 351 10                                                          | [ ] | [ ]   | [ ]    | [ ]       |                |
| 6   | Junta do cabeçote (`part.engine.head-gasket`) — OEM ref.: 050 103 383 A, 026 103 383 3                                     | [ ] | [ ]   | [ ]    | [ ]       |                |
| 7   | Parafusos do cabeçote (`part.engine.head-bolts`) — OEM ref.: 049 103 385 A, 049 103 385 3                                  | [ ] | [ ]   | [ ]    | [ ]       |                |
| 8   | Tampa de válvulas (`part.engine.valve-cover`) — OEM ref.: 026 103 469 26                                                   | [ ] | [ ]   | [ ]    | [ ]       |                |
| 9   | Junta da tampa de válvulas (`part.engine.valve-cover-gasket`) — OEM ref.: 026 103 483 1, 026 103 483 2                     | [ ] | [ ]   | [ ]    | [ ]       |                |
| 10  | Comando de válvulas (`part.engine.camshaft`) — OEM ref.: 026 109 101 12                                                    | [ ] | [ ]   | [ ]    | [ ]       |                |
| 11  | Válvulas (`part.engine.valves`) — OEM ref.: 035 109 601 G, 026 109 611 A                                                   | [ ] | [ ]   | [ ]    | [ ]       |                |
| 12  | Correia dentada (`part.engine.timing-belt`) — OEM ref.: 026 109 119 C, 056 109 119 A                                       | [ ] | [ ]   | [ ]    | [ ]       |                |
| 13  | Tensor da correia dentada (`part.engine.timing-tensioner`) — OEM ref.: 026 109 243 E                                       | [ ] | [ ]   | [ ]    | [ ]       |                |
| 14  | Virabrequim (`part.engine.crankshaft`) — OEM ref.: 026 105 101 3                                                           | [ ] | [ ]   | [ ]    | [ ]       |                |
| 15  | Pistão (`part.engine.piston`) — OEM ref.: 026 107 103 12                                                                   | [ ] | [ ]   | [ ]    | [ ]       |                |
| 16  | Biela (`part.engine.connecting-rod`) — OEM ref.: 026 105 401 B                                                             | [ ] | [ ]   | [ ]    | [ ]       |                |
| 17  | Bomba de óleo (`part.engine.oil-pump`) — OEM ref.: 026 115 105 A                                                           | [ ] | [ ]   | [ ]    | [ ]       |                |
| 18  | Filtro de óleo (`part.engine.oil-filter`) — OEM ref.: 026 115 561 3                                                        | [ ] | [ ]   | [ ]    | [ ]       |                |
| 19  | Vareta de óleo (`part.engine.dipstick`) — OEM ref.: 026 115 611 4                                                          | [ ] | [ ]   | [ ]    | [ ]       |                |
| 20  | Bomba d'água (`part.engine.water-pump`) — OEM ref.: 026 121 035, 026 121 005 Q                                             | [ ] | [ ]   | [ ]    | [ ]       |                |
| 21  | Coletor de admissão (`part.engine.intake-manifold`) — OEM ref.: 026 129 711 16                                             | [ ] | [ ]   | [ ]    | [ ]       |                |
| 22  | Corpo de borboleta (monoponto) (`part.engine.throttle-body`) — OEM ref.: 026 133 063 43, 026 198 065 2, 026 133 065 5      | [ ] | [ ]   | [ ]    | [ ]       |                |
| 23  | Coletor de escape (`part.engine.exhaust-manifold`) — OEM ref.: 026 129 587 13, 026 129 587 16                              | [ ] | [ ]   | [ ]    | [ ]       |                |
| 24  | Coxim do motor (`part.engine.engine-mount`) — OEM ref.: 377 199 381 E, 377 199 382 E                                       | [ ] | [ ]   | [ ]    | [ ]       |                |
| 25  | Volante do motor (`part.engine.flywheel`) — OEM ref.: 026 105 269 E                                                        | [ ] | [ ]   | [ ]    | [ ]       |                |
| 26  | Radiador (`part.cooling.radiator`) — sem OEM no catálogo; conferir no veículo                                              | [ ] | [ ]   | [ ]    | [ ]       |                |
| 27  | Eletroventilador (`part.cooling.radiator-fan`) — conferir interruptor térmico                                              | [ ] | [ ]   | [ ]    | [ ]       |                |
| 28  | Termostato (`part.cooling.thermostat`) — OEM ref.: 056 121 113 D, anel 026 121 119                                         | [ ] | [ ]   | [ ]    | [ ]       |                |
| 29  | Mangueiras do radiador (`part.cooling.radiator-hoses`) — sem OEM; conferir estado                                          | [ ] | [ ]   | [ ]    | [ ]       |                |
| 30  | Reservatório de expansão (`part.cooling.coolant-reservoir`) — sem OEM; conferir nível                                      | [ ] | [ ]   | [ ]    | [ ]       |                |
| 31  | Central EEC-IV (`part.ignition.control-unit`) — OEM ref.: 377 906 021 BE, relé 325 911 261 4                               | [ ] | [ ]   | [ ]    | [ ]       |                |
| 32  | Distribuidor eletrônico (`part.ignition.distributor`) — OEM ref.: 026 905 215 32, tampa 026 905 207 2, rotor 026 905 225 1 | [ ] | [ ]   | [ ]    | [ ]       |                |
| 33  | Bobina de ignição (`part.ignition.coil`) — OEM ref.: 547 905 105 B                                                         | [ ] | [ ]   | [ ]    | [ ]       |                |
| 34  | Velas de ignição (`part.ignition.spark-plug`) — OEM ref.: 026 905 999 18 (x4), torque 25 Nm                                | [ ] | [ ]   | [ ]    | [ ]       |                |
| 35  | Cabos de vela (`part.ignition.spark-plug-wires`) — OEM ref.: 027 905 431 4 / 433 4 / 435 4 / 437 4                         | [ ] | [ ]   | [ ]    | [ ]       |                |
| 36  | Sonda lambda (`part.ignition.lambda-sensor`) — OEM ref.: 026 906 265 4                                                     | [ ] | [ ]   | [ ]    | [ ]       |                |
| 37  | Bomba de combustível (`part.fuel-exhaust.fuel-pump`) — OEM ref.: 377 919 051 AD                                            | [ ] | [ ]   | [ ]    | [ ]       |                |
| 38  | Filtro de combustível (`part.fuel-exhaust.fuel-filter`) — OEM ref.: 325 133 511 1                                          | [ ] | [ ]   | [ ]    | [ ]       |                |
| 39  | Tanque de combustível (`part.fuel-exhaust.tank`) — capacidade 51 L (fichas) / 47 L (manual argentino)                      | [ ] | [ ]   | [ ]    | [ ]       |                |
| 40  | Canister (`part.fuel-exhaust.canister`) — OEM ref.: 377 201 801                                                            | [ ] | [ ]   | [ ]    | [ ]       |                |
| 41  | Catalisador (`part.fuel-exhaust.catalyst`) — OEM ref.: 547 131 701; conferir presença na unidade                           | [ ] | [ ]   | [ ]    | [ ]       |                |
| 42  | Disco de embreagem (`part.transmission.clutch-disc`) — OEM ref.: 029 141 031 13 (LUK) / 029 141 031 9 (SACHS)              | [ ] | [ ]   | [ ]    | [ ]       |                |
| 43  | Platô de embreagem (`part.transmission.clutch-pressure-plate`) — OEM ref.: 029 141 117 3 / 029 141 117 7                   | [ ] | [ ]   | [ ]    | [ ]       |                |
| 44  | Caixa de câmbio 5 marchas (`part.transmission.gearbox`) — óleo 2,0 L SAE 80/80W-90 API GL-5                                | [ ] | [ ]   | [ ]    | [ ]       |                |
| 45  | Pneu 175/70 R13 (`part.wheels.tire`) — medida 175 mm, aro 330,2 mm, diâmetro 575,2 mm                                      | [ ] | [ ]   | [ ]    | [ ]       |                |
| 46  | Roda de aço 13" (`part.wheels.rim`) — furação 4×100, cubo 57,1 mm, rosca M12×1,5, ET38                                     | [ ] | [ ]   | [ ]    | [ ]       |                |
| 47  | Porcas de roda (`part.wheels.wheel-nut`) — 4 por roda, 16 no total                                                         | [ ] | [ ]   | [ ]    | [ ]       |                |
| 48  | Amortecedor dianteiro McPherson (`part.suspension.front-strut`) — conferir torque/medida no manual                         | [ ] | [ ]   | [ ]    | [ ]       |                |
| 49  | Mola helicoidal dianteira (`part.suspension.front-spring`) — medida/taxa a conferir                                        | [ ] | [ ]   | [ ]    | [ ]       |                |
| 50  | Eixo de torção traseiro (`part.suspension.rear-beam`) — estrutura e buchas                                                 | [ ] | [ ]   | [ ]    | [ ]       |                |
| 51  | Amortecedor traseiro (`part.suspension.rear-shock`) — conferir vazamento/fixação                                           | [ ] | [ ]   | [ ]    | [ ]       |                |
| 52  | Disco de freio dianteiro (`part.brakes.front-disc`) — disco sólido; espessura mínima a conferir                            | [ ] | [ ]   | [ ]    | [ ]       |                |
| 53  | Pastilha de freio dianteira (`part.brakes.front-pad`) — espessura mínima a conferir                                        | [ ] | [ ]   | [ ]    | [ ]       |                |
| 54  | Tambor de freio traseiro (`part.brakes.rear-drum`) — diâmetro máximo a conferir                                            | [ ] | [ ]   | [ ]    | [ ]       |                |
| 55  | Lona de freio traseira (`part.brakes.rear-shoe`) — espessura mínima a conferir                                             | [ ] | [ ]   | [ ]    | [ ]       |                |
| 56  | Carroceria hatch 2 portas (`part.body.shell`) — dimensões 3.807 × 1.647 × 1.411 mm                                         | [ ] | [ ]   | [ ]    | [ ]       |                |
| 57  | Para-choques dianteiro/traseiro (`part.body.bumpers`) — fixadores a conferir                                               | [ ] | [ ]   | [ ]    | [ ]       |                |
| 58  | Interruptor de pressão de óleo (`part.lubrication.oil-pressure-switch`) — pressão mínima 2,0 bar                           | [ ] | [ ]   | [ ]    | [ ]       |                |
| 59  | Alternador (`part.ignition.alternator`) — OEM ref.: 026 903 015 45 / 048 903 017                                           | [ ] | [ ]   | [ ]    | [ ]       |                |

## 3. Procedimentos (6)

### Trocar a junta da tampa de válvulas (`proc.engine.valve-cover-gasket`)

- Passos: 7 · Ferramentas citadas: 4 · Avisos: 3
- [ ] Ordem das etapas reproduzível no carro real (sem peça sobrando ou instrução fora de sequência).
- [ ] Ferramentas listadas são necessárias e suficientes; nenhuma ferramenta especial esquecida.
- [ ] Avisos de segurança cobrem risco de queimadura, prensagem, apoio do veículo e torque.
- [ ] Torques conferidos: passo 6: 10 Nm
- [ ] Evidência/foto do passo-chave registrada sem placa/VIN/nº do motor.
- [ ] Revisor: (nome/registro) — Data: dd/mm/aaaa

### Trocar a junta do cárter (`proc.engine.crankcase-gasket`)

- Passos: 8 · Ferramentas citadas: 8 · Avisos: 4
- [ ] Ordem das etapas reproduzível no carro real (sem peça sobrando ou instrução fora de sequência).
- [ ] Ferramentas listadas são necessárias e suficientes; nenhuma ferramenta especial esquecida.
- [ ] Avisos de segurança cobrem risco de queimadura, prensagem, apoio do veículo e torque.
- [ ] Torques conferidos: passo 6: 20 Nm; passo 7: 30 Nm
- [ ] Evidência/foto do passo-chave registrada sem placa/VIN/nº do motor.
- [ ] Revisor: (nome/registro) — Data: dd/mm/aaaa

### Trocar a correia dentada (`proc.engine.timing-belt`)

- Passos: 10 · Ferramentas citadas: 7 · Avisos: 4
- [ ] Ordem das etapas reproduzível no carro real (sem peça sobrando ou instrução fora de sequência).
- [ ] Ferramentas listadas são necessárias e suficientes; nenhuma ferramenta especial esquecida.
- [ ] Avisos de segurança cobrem risco de queimadura, prensagem, apoio do veículo e torque.
- [ ] Torques conferidos: passo 6: 45 Nm; passo 7: 45 Nm; passo 8: 10 Nm; passo 9: 20 Nm
- [ ] Evidência/foto do passo-chave registrada sem placa/VIN/nº do motor.
- [ ] Revisor: (nome/registro) — Data: dd/mm/aaaa

### Verificar e completar o fluido de arrefecimento (`proc.cooling.coolant-check`)

- Passos: 6 · Ferramentas citadas: 3 · Avisos: 3
- [ ] Sequência reproduzível no carro real (motor frio antes de abrir; nível entre mínimo e máximo).
- [ ] Mistura 40% aditivo N-052.774-A060 (ou G11) + 60% água conferida.
- [ ] Inspeção de mangueiras/radiador/termostato coerente com o manual.
- [ ] Evidência registrada sem placa/VIN/nº do motor. Revisor: (nome/registro) — Data: dd/mm/aaaa

### Trocar as velas de ignição (`proc.ignition.spark-plugs`)

- Passos: 8 · Ferramentas citadas: 5 · Avisos: 3
- [ ] Ordem 1-3-4-2 e identificação dos cabos conferidas.
- [ ] Torque de 25 Nm (rosca M14×1,25) conferido no manual da unidade.
- [ ] Folga dos eletrodos confirmada no manual (pendente nas fontes consolidadas).
- [ ] Evidência registrada sem placa/VIN/nº do motor. Revisor: (nome/registro) — Data: dd/mm/aaaa

### Trocar o óleo e o filtro de óleo (`proc.engine.oil-change`)

- Passos: 7 · Ferramentas citadas: 7 · Avisos: 3
- [ ] Capacidades 3,0 L (sem filtro) / 3,5 L (com filtro) e especificação do óleo conferidas no manual.
- [ ] Torque do bujão 30 Nm com anel novo N 013 849 2 e filtro 026 115 561 3 (suporte 25 Nm, se removido).
- [ ] Descarte do óleo usado e conferência final da vareta sem vazamentos.
- [ ] Evidência registrada sem placa/VIN/nº do motor. Revisor: (nome/registro) — Data: dd/mm/aaaa

## 4. Promoção para `verified`

1. Atualizar `review.status` para `verified` apenas nos itens conferidos, preenchendo `reviewer`, `reviewedAt` e `notes` no JSON da peça/procedimento/veículo.
2. Se houver divergência, corrigir o texto/dado primeiro e manter `reviewed` até nova conferência.
3. Rodar `pnpm content:lint`, `pnpm test` e `pnpm typecheck`.
4. Registrar as evidências em local privado ou em `docs/` somente após remover qualquer placa, VIN, RENAVAM ou número de motor.
5. Atualizar `docs/audit.md` e o status no app; nunca usar `verified` como sinônimo de “ilustrativo”.
