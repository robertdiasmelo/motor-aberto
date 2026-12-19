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

## 2. Peças (174 do catálogo)

| #   | Peça (`partId`) — sistema — OEM                                                                                                                                                      | OEM | Local | Função | Evidência | Revisor / data |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --- | ----- | ------ | --------- | -------------- |
| 1   | Bloco do motor (`part.engine.block`) — Motor AP-1600 — OEM ref.: 027 103 011 12                                                                                                      | [ ] | [ ]   | [ ]    | [ ]       |                |
| 2   | Comando de válvulas (`part.engine.camshaft`) — Motor AP-1600 — OEM ref.: 026 109 101 12                                                                                              | [ ] | [ ]   | [ ]    | [ ]       |                |
| 3   | Biela (`part.engine.connecting-rod`) — Motor AP-1600 — OEM ref.: 026 105 401 B                                                                                                       | [ ] | [ ]   | [ ]    | [ ]       |                |
| 4   | Virabrequim (`part.engine.crankshaft`) — Motor AP-1600 — OEM ref.: 026 105 101 3                                                                                                     | [ ] | [ ]   | [ ]    | [ ]       |                |
| 5   | Cabeçote (`part.engine.cylinder-head`) — Motor AP-1600 — OEM ref.: 026 103 351 10                                                                                                    | [ ] | [ ]   | [ ]    | [ ]       |                |
| 6   | Coxim do motor (`part.engine.engine-mount`) — Motor AP-1600 — OEM ref.: 377 199 381 E, 377 199 382 E                                                                                 | [ ] | [ ]   | [ ]    | [ ]       |                |
| 7   | Coletor de escape (`part.engine.exhaust-manifold`) — Motor AP-1600 — OEM ref.: 026 129 587 13, 026 129 587 16                                                                        | [ ] | [ ]   | [ ]    | [ ]       |                |
| 8   | Volante do motor (`part.engine.flywheel`) — Motor AP-1600 — OEM ref.: 026 105 269 E                                                                                                  | [ ] | [ ]   | [ ]    | [ ]       |                |
| 9   | Parafusos do cabeçote (`part.engine.head-bolts`) — Motor AP-1600 — OEM ref.: 049 103 385 A, 049 103 385 3                                                                            | [ ] | [ ]   | [ ]    | [ ]       |                |
| 10  | Junta do cabeçote (`part.engine.head-gasket`) — Motor AP-1600 — OEM ref.: 050 103 383 A, 026 103 383 3                                                                               | [ ] | [ ]   | [ ]    | [ ]       |                |
| 11  | Coletor de admissão (`part.engine.intake-manifold`) — Motor AP-1600 — OEM ref.: 026 129 711 16                                                                                       | [ ] | [ ]   | [ ]    | [ ]       |                |
| 12  | Pistão (`part.engine.piston`) — Motor AP-1600 — OEM ref.: 026 107 103 12                                                                                                             | [ ] | [ ]   | [ ]    | [ ]       |                |
| 13  | Corpo de borboleta (monoponto) (`part.engine.throttle-body`) — Motor AP-1600 — OEM ref.: 026 133 063 43, 026 198 065 2, 026 133 065 5                                                | [ ] | [ ]   | [ ]    | [ ]       |                |
| 14  | Correia dentada (`part.engine.timing-belt`) — Motor AP-1600 — OEM ref.: 026 109 119 C, 056 109 119 A                                                                                 | [ ] | [ ]   | [ ]    | [ ]       |                |
| 15  | Tensor da correia dentada (`part.engine.timing-tensioner`) — Motor AP-1600 — OEM ref.: 026 109 243 E                                                                                 | [ ] | [ ]   | [ ]    | [ ]       |                |
| 16  | Tampa de válvulas (`part.engine.valve-cover`) — Motor AP-1600 — OEM ref.: 026 103 469 26                                                                                             | [ ] | [ ]   | [ ]    | [ ]       |                |
| 17  | Junta da tampa de válvulas (`part.engine.valve-cover-gasket`) — Motor AP-1600 — OEM ref.: 026 103 483 1, 026 103 483 2                                                               | [ ] | [ ]   | [ ]    | [ ]       |                |
| 18  | Válvulas (`part.engine.valves`) — Motor AP-1600 — OEM ref.: 035 109 601 G, 026 109 611 A                                                                                             | [ ] | [ ]   | [ ]    | [ ]       |                |
| 19  | Reservatório de expansão (`part.cooling.coolant-reservoir`) — Arrefecimento — OEM ref.: sem OEM consolidado; conferir                                                                | [ ] | [ ]   | [ ]    | [ ]       |                |
| 20  | Radiador (`part.cooling.radiator`) — Arrefecimento — OEM ref.: sem OEM consolidado; conferir                                                                                         | [ ] | [ ]   | [ ]    | [ ]       |                |
| 21  | Eletroventilador do radiador (`part.cooling.radiator-fan`) — Arrefecimento — OEM ref.: sem OEM consolidado; conferir                                                                 | [ ] | [ ]   | [ ]    | [ ]       |                |
| 22  | Mangueiras do radiador (`part.cooling.radiator-hoses`) — Arrefecimento — OEM ref.: sem OEM consolidado; conferir                                                                     | [ ] | [ ]   | [ ]    | [ ]       |                |
| 23  | Termostato (`part.cooling.thermostat`) — Arrefecimento — OEM ref.: 056 121 113 D                                                                                                     | [ ] | [ ]   | [ ]    | [ ]       |                |
| 24  | Bomba d'água (`part.engine.water-pump`) — Arrefecimento — OEM ref.: 026 121 035, 026 121 005 Q                                                                                       | [ ] | [ ]   | [ ]    | [ ]       |                |
| 25  | Bobina de ignição (`part.ignition.coil`) — Ignição e injeção CFI — OEM ref.: 547 905 105 B                                                                                           | [ ] | [ ]   | [ ]    | [ ]       |                |
| 26  | Central EEC-IV (injeção e ignição) (`part.ignition.control-unit`) — Ignição e injeção CFI — OEM ref.: 377 906 021 BE, 325 911 261 4                                                  | [ ] | [ ]   | [ ]    | [ ]       |                |
| 27  | Distribuidor eletrônico (`part.ignition.distributor`) — Ignição e injeção CFI — OEM ref.: 026 905 215 32, 026 905 207 2, 026 905 225 1                                               | [ ] | [ ]   | [ ]    | [ ]       |                |
| 28  | Relé EEC-IV CFI (`part.ignition.eec-relay`) — Ignição e injeção CFI — OEM ref.: 325 911 261 4                                                                                        | [ ] | [ ]   | [ ]    | [ ]       |                |
| 29  | Sonda lambda (`part.ignition.lambda-sensor`) — Ignição e injeção CFI — OEM ref.: 026 906 265 4                                                                                       | [ ] | [ ]   | [ ]    | [ ]       |                |
| 30  | Sensor de pressão da admissão (MAP) (`part.ignition.map-sensor`) — Ignição e injeção CFI — OEM ref.: 325 906 311 4                                                                   | [ ] | [ ]   | [ ]    | [ ]       |                |
| 31  | Velas de ignição (`part.ignition.spark-plug`) — Ignição e injeção CFI — OEM ref.: 026 905 999 18                                                                                     | [ ] | [ ]   | [ ]    | [ ]       |                |
| 32  | Cabos de vela (`part.ignition.spark-plug-wires`) — Ignição e injeção CFI — OEM ref.: 027 905 431 4, 027 905 433 4, 027 905 435 4, 027 905 437 4                                      | [ ] | [ ]   | [ ]    | [ ]       |                |
| 33  | Reservatório de carvão ativado (canister) (`part.fuel-exhaust.canister`) — Alimentação e escape — OEM ref.: 377 201 801                                                              | [ ] | [ ]   | [ ]    | [ ]       |                |
| 34  | Catalisador (`part.fuel-exhaust.catalyst`) — Alimentação e escape — OEM ref.: 547 131 701                                                                                            | [ ] | [ ]   | [ ]    | [ ]       |                |
| 35  | Filtro de combustível (`part.fuel-exhaust.fuel-filter`) — Alimentação e escape — OEM ref.: 325 133 511 1                                                                             | [ ] | [ ]   | [ ]    | [ ]       |                |
| 36  | Linhas de combustível (`part.fuel-exhaust.fuel-lines`) — Alimentação e escape — OEM ref.: sem OEM consolidado; conferir                                                              | [ ] | [ ]   | [ ]    | [ ]       |                |
| 37  | Bomba de combustível (`part.fuel-exhaust.fuel-pump`) — Alimentação e escape — OEM ref.: 377 919 051 AD                                                                               | [ ] | [ ]   | [ ]    | [ ]       |                |
| 38  | Tanque de combustível (`part.fuel-exhaust.tank`) — Alimentação e escape — OEM ref.: sem OEM consolidado; conferir                                                                    | [ ] | [ ]   | [ ]    | [ ]       |                |
| 39  | Disco de embreagem (`part.transmission.clutch-disc`) — Transmissão e embreagem — OEM ref.: 029 141 031 13, 029 141 031 9                                                             | [ ] | [ ]   | [ ]    | [ ]       |                |
| 40  | Platô de embreagem (`part.transmission.clutch-pressure-plate`) — Transmissão e embreagem — OEM ref.: 029 141 117 3, 029 141 117 7                                                    | [ ] | [ ]   | [ ]    | [ ]       |                |
| 41  | Diferencial (`part.transmission.differential`) — Transmissão e embreagem — OEM ref.: sem OEM consolidado; conferir                                                                   | [ ] | [ ]   | [ ]    | [ ]       |                |
| 42  | Caixa de câmbio manual de 5 marchas (`part.transmission.gearbox`) — Transmissão e embreagem — OEM ref.: sem OEM consolidado; conferir                                                | [ ] | [ ]   | [ ]    | [ ]       |                |
| 43  | Semi-eixos com juntas homocinéticas (`part.transmission.half-shafts`) — Transmissão e embreagem — OEM ref.: sem OEM consolidado; conferir                                            | [ ] | [ ]   | [ ]    | [ ]       |                |
| 44  | Alavanca e cabos de seleção de marchas (`part.transmission.shift-linkage`) — Transmissão e embreagem — OEM ref.: sem OEM consolidado; conferir                                       | [ ] | [ ]   | [ ]    | [ ]       |                |
| 45  | Roda de aço 13'' (4×100) (`part.wheels.rim`) — Rodas e pneus — OEM ref.: sem OEM consolidado; conferir                                                                               | [ ] | [ ]   | [ ]    | [ ]       |                |
| 46  | Pneu 175/70 R13 (`part.wheels.tire`) — Rodas e pneus — OEM ref.: sem OEM consolidado; conferir                                                                                       | [ ] | [ ]   | [ ]    | [ ]       |                |
| 47  | Porcas de roda (`part.wheels.wheel-nut`) — Rodas e pneus — OEM ref.: sem OEM consolidado; conferir                                                                                   | [ ] | [ ]   | [ ]    | [ ]       |                |
| 48  | Bandeja de suspensão dianteira (`part.suspension.front-control-arm`) — Suspensão e direção — OEM ref.: sem OEM consolidado; conferir                                                 | [ ] | [ ]   | [ ]    | [ ]       |                |
| 49  | Mola helicoidal dianteira (`part.suspension.front-spring`) — Suspensão e direção — OEM ref.: sem OEM consolidado; conferir                                                           | [ ] | [ ]   | [ ]    | [ ]       |                |
| 50  | Amortecedor dianteiro (McPherson) (`part.suspension.front-strut`) — Suspensão e direção — OEM ref.: sem OEM consolidado; conferir                                                    | [ ] | [ ]   | [ ]    | [ ]       |                |
| 51  | Eixo de torção traseiro (`part.suspension.rear-beam`) — Suspensão e direção — OEM ref.: sem OEM consolidado; conferir                                                                | [ ] | [ ]   | [ ]    | [ ]       |                |
| 52  | Amortecedor traseiro (`part.suspension.rear-shock`) — Suspensão e direção — OEM ref.: sem OEM consolidado; conferir                                                                  | [ ] | [ ]   | [ ]    | [ ]       |                |
| 53  | Coluna de direção (`part.suspension.steering-column`) — Suspensão e direção — OEM ref.: sem OEM consolidado; conferir                                                                | [ ] | [ ]   | [ ]    | [ ]       |                |
| 54  | Caixa de direção (`part.suspension.steering-rack`) — Suspensão e direção — OEM ref.: sem OEM consolidado; conferir                                                                   | [ ] | [ ]   | [ ]    | [ ]       |                |
| 55  | Terminais de direção (`part.suspension.tie-rod-ends`) — Suspensão e direção — OEM ref.: sem OEM consolidado; conferir                                                                | [ ] | [ ]   | [ ]    | [ ]       |                |
| 56  | Servo de freio (`part.brakes.brake-booster`) — Freios — OEM ref.: sem OEM consolidado; conferir                                                                                      | [ ] | [ ]   | [ ]    | [ ]       |                |
| 57  | Linhas e mangueiras de freio (`part.brakes.brake-lines`) — Freios — OEM ref.: sem OEM consolidado; conferir                                                                          | [ ] | [ ]   | [ ]    | [ ]       |                |
| 58  | Disco de freio dianteiro (`part.brakes.front-disc`) — Freios — OEM ref.: sem OEM consolidado; conferir                                                                               | [ ] | [ ]   | [ ]    | [ ]       |                |
| 59  | Pastilha de freio dianteira (`part.brakes.front-pad`) — Freios — OEM ref.: sem OEM consolidado; conferir                                                                             | [ ] | [ ]   | [ ]    | [ ]       |                |
| 60  | Cilindro mestre de freios (`part.brakes.master-cylinder`) — Freios — OEM ref.: sem OEM consolidado; conferir                                                                         | [ ] | [ ]   | [ ]    | [ ]       |                |
| 61  | Tambor de freio traseiro (`part.brakes.rear-drum`) — Freios — OEM ref.: sem OEM consolidado; conferir                                                                                | [ ] | [ ]   | [ ]    | [ ]       |                |
| 62  | Lona de freio traseira (`part.brakes.rear-shoe`) — Freios — OEM ref.: sem OEM consolidado; conferir                                                                                  | [ ] | [ ]   | [ ]    | [ ]       |                |
| 63  | Cilindro de roda traseiro (`part.brakes.rear-wheel-cylinder`) — Freios — OEM ref.: sem OEM consolidado; conferir                                                                     | [ ] | [ ]   | [ ]    | [ ]       |                |
| 64  | Para-choques dianteiro e traseiro (`part.body.bumpers`) — Carroceria e chassi — OEM ref.: sem OEM consolidado; conferir                                                              | [ ] | [ ]   | [ ]    | [ ]       |                |
| 65  | Portas e tampa traseira (hatch) (`part.body.doors-hatch`) — Carroceria e chassi — OEM ref.: sem OEM consolidado; conferir                                                            | [ ] | [ ]   | [ ]    | [ ]       |                |
| 66  | Assoalho estampado e túnel central (`part.body.floor-pan`) — Carroceria e chassi — OEM ref.: sem OEM consolidado; conferir                                                           | [ ] | [ ]   | [ ]    | [ ]       |                |
| 67  | Carroceria hatch 2 portas (`part.body.shell`) — Carroceria e chassi — OEM ref.: sem OEM consolidado; conferir                                                                        | [ ] | [ ]   | [ ]    | [ ]       |                |
| 68  | Cárter (`part.engine.crankcase`) — Lubrificação — OEM ref.: 048 103 601 1                                                                                                            | [ ] | [ ]   | [ ]    | [ ]       |                |
| 69  | Junta do cárter (`part.engine.crankcase-gasket`) — Lubrificação — OEM ref.: 026 103 609 2, 041 103 609                                                                               | [ ] | [ ]   | [ ]    | [ ]       |                |
| 70  | Bujão do cárter (`part.engine.crankcase-plug`) — Lubrificação — OEM ref.: N 908 560 01                                                                                               | [ ] | [ ]   | [ ]    | [ ]       |                |
| 71  | Vareta de óleo (`part.engine.dipstick`) — Lubrificação — OEM ref.: 026 115 611 4                                                                                                     | [ ] | [ ]   | [ ]    | [ ]       |                |
| 72  | Filtro de óleo (`part.engine.oil-filter`) — Lubrificação — OEM ref.: 026 115 561 3                                                                                                   | [ ] | [ ]   | [ ]    | [ ]       |                |
| 73  | Bomba de óleo (`part.engine.oil-pump`) — Lubrificação — OEM ref.: 026 115 105 A                                                                                                      | [ ] | [ ]   | [ ]    | [ ]       |                |
| 74  | Interruptor de pressão de óleo (`part.lubrication.oil-pressure-switch`) — Lubrificação — OEM ref.: sem OEM consolidado; conferir                                                     | [ ] | [ ]   | [ ]    | [ ]       |                |
| 75  | Bateria (`part.electrical.battery`) — Elétrica, partida e carga — OEM ref.: sem OEM consolidado; conferir                                                                            | [ ] | [ ]   | [ ]    | [ ]       |                |
| 76  | Caixa de fusíveis e relés (`part.electrical.fuse-box`) — Elétrica, partida e carga — OEM ref.: sem OEM consolidado; conferir                                                         | [ ] | [ ]   | [ ]    | [ ]       |                |
| 77  | Cabos de alimentação e terra (`part.electrical.ground-cables`) — Elétrica, partida e carga — OEM ref.: sem OEM consolidado; conferir                                                 | [ ] | [ ]   | [ ]    | [ ]       |                |
| 78  | Motor de partida (`part.electrical.starter-motor`) — Elétrica, partida e carga — OEM ref.: sem OEM consolidado; conferir                                                             | [ ] | [ ]   | [ ]    | [ ]       |                |
| 79  | Alternador (`part.ignition.alternator`) — Elétrica, partida e carga — OEM ref.: 026 903 015 45, 048 903 017                                                                          | [ ] | [ ]   | [ ]    | [ ]       |                |
| 80  | Interruptor da luz de freio (`part.lighting.brake-light-switch`) — Iluminação e sinalização — OEM ref.: sem OEM consolidado; conferir                                                | [ ] | [ ]   | [ ]    | [ ]       |                |
| 81  | Faróis dianteiros (`part.lighting.headlights`) — Iluminação e sinalização — OEM ref.: sem OEM consolidado; conferir                                                                  | [ ] | [ ]   | [ ]    | [ ]       |                |
| 82  | Luz da placa traseira (`part.lighting.license-plate-light`) — Iluminação e sinalização — OEM ref.: sem OEM consolidado; conferir                                                     | [ ] | [ ]   | [ ]    | [ ]       |                |
| 83  | Lanternas traseiras (`part.lighting.taillights`) — Iluminação e sinalização — OEM ref.: sem OEM consolidado; conferir                                                                | [ ] | [ ]   | [ ]    | [ ]       |                |
| 84  | Painel de instrumentos (mostradores) (`part.instrumentation.cluster`) — Painel e instrumentação — OEM ref.: sem OEM consolidado; conferir                                            | [ ] | [ ]   | [ ]    | [ ]       |                |
| 85  | Chave de ignição e miolo (`part.instrumentation.ignition-switch`) — Painel e instrumentação — OEM ref.: sem OEM consolidado; conferir                                                | [ ] | [ ]   | [ ]    | [ ]       |                |
| 86  | Cabo do velocímetro (`part.instrumentation.speedometer-cable`) — Painel e instrumentação — OEM ref.: sem OEM consolidado; conferir                                                   | [ ] | [ ]   | [ ]    | [ ]       |                |
| 87  | Ventoinha (soprador) do ar da cabine (`part.hvac.blower-motor`) — Ventilação e aquecimento — OEM ref.: sem OEM consolidado; conferir                                                 | [ ] | [ ]   | [ ]    | [ ]       |                |
| 88  | Comandos de ventilação e aquecimento (`part.hvac.controls`) — Ventilação e aquecimento — OEM ref.: sem OEM consolidado; conferir                                                     | [ ] | [ ]   | [ ]    | [ ]       |                |
| 89  | Núcleo do aquecedor (`part.hvac.heater-core`) — Ventilação e aquecimento — OEM ref.: sem OEM consolidado; conferir                                                                   | [ ] | [ ]   | [ ]    | [ ]       |                |
| 90  | Bomba do lavador de para-brisa (`part.wipers.washer-pump`) — Limpadores e lavador — OEM ref.: sem OEM consolidado; conferir                                                          | [ ] | [ ]   | [ ]    | [ ]       |                |
| 91  | Reservatório do lavador (`part.wipers.washer-reservoir`) — Limpadores e lavador — OEM ref.: sem OEM consolidado; conferir                                                            | [ ] | [ ]   | [ ]    | [ ]       |                |
| 92  | Palhetas do limpador (`part.wipers.wiper-blades`) — Limpadores e lavador — OEM ref.: sem OEM consolidado; conferir                                                                   | [ ] | [ ]   | [ ]    | [ ]       |                |
| 93  | Motor do limpador (`part.wipers.wiper-motor`) — Limpadores e lavador — OEM ref.: sem OEM consolidado; conferir                                                                       | [ ] | [ ]   | [ ]    | [ ]       |                |
| 94  | Bancos dianteiros (`part.cabin.front-seats`) — Cabine, segurança e acabamento — OEM ref.: sem OEM consolidado; conferir                                                              | [ ] | [ ]   | [ ]    | [ ]       |                |
| 95  | Forrações, carpete e painel de acabamento (`part.cabin.interior-trim`) — Cabine, segurança e acabamento — OEM ref.: sem OEM consolidado; conferir                                    | [ ] | [ ]   | [ ]    | [ ]       |                |
| 96  | Banco traseiro (`part.cabin.rear-seat`) — Cabine, segurança e acabamento — OEM ref.: sem OEM consolidado; conferir                                                                   | [ ] | [ ]   | [ ]    | [ ]       |                |
| 97  | Cintos de segurança (`part.cabin.seat-belts`) — Cabine, segurança e acabamento — OEM ref.: sem OEM consolidado; conferir                                                             | [ ] | [ ]   | [ ]    | [ ]       |                |
| 98  | Volante (`part.cabin.steering-wheel`) — Cabine, segurança e acabamento — OEM ref.: sem OEM consolidado; conferir                                                                     | [ ] | [ ]   | [ ]    | [ ]       |                |
| 99  | Fechaduras e travas das portas (`part.comfort.door-locks`) — Travas, vidros, retrovisores e áudio — OEM ref.: sem OEM consolidado; conferir                                          | [ ] | [ ]   | [ ]    | [ ]       |                |
| 100 | Retrovisores externos (`part.comfort.exterior-mirrors`) — Travas, vidros, retrovisores e áudio — OEM ref.: sem OEM consolidado; conferir                                             | [ ] | [ ]   | [ ]    | [ ]       |                |
| 101 | Rádio automotivo (`part.comfort.radio`) — Travas, vidros, retrovisores e áudio — OEM ref.: sem OEM consolidado; conferir                                                             | [ ] | [ ]   | [ ]    | [ ]       |                |
| 102 | Alto-falantes (`part.comfort.speakers`) — Travas, vidros, retrovisores e áudio — OEM ref.: sem OEM consolidado; conferir                                                             | [ ] | [ ]   | [ ]    | [ ]       |                |
| 103 | Máquinas de vidro e vidros das portas (`part.comfort.window-regulators`) — Travas, vidros, retrovisores e áudio — OEM ref.: sem OEM consolidado; conferir                            | [ ] | [ ]   | [ ]    | [ ]       |                |
| 104 | Tampa do radiador (`part.cooling.radiator-cap`) — Arrefecimento — OEM ref.: não listado separadamente; conferir pressão/marcação na unidade                                          | [ ] | [ ]   | [ ]    | [ ]       |                |
| 105 | Interruptor térmico da ventoinha (`part.cooling.fan-switch`) — Arrefecimento — OEM ref.: 547 959 481; anel 377 121 980                                                               | [ ] | [ ]   | [ ]    | [ ]       |                |
| 106 | Sensor de temperatura do líquido (`part.cooling.coolant-temp-sensor`) — Arrefecimento — OEM ref.: 027 919 501 1 / 026 906 161 4 (conferir)                                           | [ ] | [ ]   | [ ]    | [ ]       |                |
| 107 | Filtro de ar (elemento) (`part.engine.air-filter`) — Motor AP-1600 — OEM ref.: 551 129 620 / SPA 129 620 C                                                                           | [ ] | [ ]   | [ ]    | [ ]       |                |
| 108 | Retentores do virabrequim (`part.engine.crankshaft-seals`) — Motor AP-1600 — OEM ref.: 048 103 051 / 026 103 085 E / 041 103 085                                                     | [ ] | [ ]   | [ ]    | [ ]       |                |
| 109 | Retentores de haste de válvula (`part.engine.valve-stem-seals`) — Motor AP-1600 — OEM ref.: 027 109 675 C                                                                            | [ ] | [ ]   | [ ]    | [ ]       |                |
| 110 | Anéis de pistão e pinos (`part.engine.piston-rings`) — Motor AP-1600 — OEM ref.: SPA 198 181 / 027 107 411                                                                           | [ ] | [ ]   | [ ]    | [ ]       |                |
| 111 | Polia do virabrequim e parafuso central (`part.engine.crankshaft-pulley`) — Motor AP-1600 — OEM ref.: 026 105 255 N / 026 105 229                                                    | [ ] | [ ]   | [ ]    | [ ]       |                |
| 112 | Tubo da vareta de óleo (`part.lubrication.dipstick-tube`) — Lubrificação — OEM ref.: 026 103 634 3                                                                                   | [ ] | [ ]   | [ ]    | [ ]       |                |
| 113 | Módulo de ignição TFI (`part.ignition.tfi-module`) — Ignição e injeção CFI — OEM ref.: 377 907 401                                                                                   | [ ] | [ ]   | [ ]    | [ ]       |                |
| 114 | Tampa do distribuidor (`part.ignition.distributor-cap`) — Ignição e injeção CFI — OEM ref.: 026 905 207 2 / 027 905 207 A                                                            | [ ] | [ ]   | [ ]    | [ ]       |                |
| 115 | Rotor do distribuidor (`part.ignition.distributor-rotor`) — Ignição e injeção CFI — OEM ref.: 026 905 225 1 / 2                                                                      | [ ] | [ ]   | [ ]    | [ ]       |                |
| 116 | Unidade injetora monoponto (`part.ignition.cfi-injector`) — Ignição e injeção CFI — OEM ref.: 026 198 065 2 / 026 198 067 1                                                          | [ ] | [ ]   | [ ]    | [ ]       |                |
| 117 | Sensor de posição da borboleta TPS (`part.ignition.tps-sensor`) — Ignição e injeção CFI — OEM ref.: confirmar na unidade                                                             | [ ] | [ ]   | [ ]    | [ ]       |                |
| 118 | Atuador de marcha lenta IAC (`part.ignition.iac-actuator`) — Ignição e injeção CFI — OEM ref.: confirmar na unidade                                                                  | [ ] | [ ]   | [ ]    | [ ]       |                |
| 119 | Relé da bomba de combustível (`part.ignition.fuel-pump-relay`) — Ignição e injeção CFI — OEM ref.: 377 906 383                                                                       | [ ] | [ ]   | [ ]    | [ ]       |                |
| 120 | Silencioso traseiro (`part.fuel-exhaust.rear-muffler`) — Alimentação e escape — OEM ref.: 377 253 609 C                                                                              | [ ] | [ ]   | [ ]    | [ ]       |                |
| 121 | Tubo dianteiro/intermediário (`part.fuel-exhaust.exhaust-pipes`) — Alimentação e escape — OEM ref.: 377 253 101 F / 377 253 139 / APS 253 409                                        | [ ] | [ ]   | [ ]    | [ ]       |                |
| 122 | Válvula solenoide de purga (`part.fuel-exhaust.purge-valve`) — Alimentação e escape — OEM ref.: 377 906 281 (conferir)                                                               | [ ] | [ ]   | [ ]    | [ ]       |                |
| 123 | Pinça de freio dianteira (`part.brakes.front-caliper`) — Freios — OEM ref.: 3X0/5X0 615 123 (LE) / 3X0/5X0 615 124 (LD) (conferir)                                                   | [ ] | [ ]   | [ ]    | [ ]       |                |
| 124 | Mangueiras flexíveis de freio (`part.brakes.flexible-hoses`) — Freios — OEM ref.: 305 611 707 1 / ZBA 611 775                                                                        | [ ] | [ ]   | [ ]    | [ ]       |                |
| 125 | Cabo do freio de mão (`part.brakes.parking-brake-cable`) — Freios — OEM ref.: confirmar na unidade                                                                                   | [ ] | [ ]   | [ ]    | [ ]       |                |
| 126 | Pivôs/rótulas da suspensão (`part.suspension.ball-joints`) — Suspensão e direção — OEM ref.: Volda PI173 (confirmar)                                                                 | [ ] | [ ]   | [ ]    | [ ]       |                |
| 127 | Molas helicoidais traseiras (`part.suspension.rear-springs`) — Suspensão e direção — OEM ref.: 377 511 105                                                                           | [ ] | [ ]   | [ ]    | [ ]       |                |
| 128 | Barras estabilizadoras e bieletas (`part.suspension.stabilizer-bars`) — Suspensão e direção — OEM ref.: confirmar na unidade                                                         | [ ] | [ ]   | [ ]    | [ ]       |                |
| 129 | Direção hidráulica condicional (`part.suspension.power-steering`) — Suspensão e direção — OEM ref.: 377 422 155 B / 377 422 893 L / 377 422 887 A (conferir presença)                | [ ] | [ ]   | [ ]    | [ ]       |                |
| 130 | Rolamento de desacoplamento da embreagem (`part.transmission.clutch-release-bearing`) — Transmissão e embreagem — OEM ref.: 088 141 165 B / 012 141 165 E (conferir)                 | [ ] | [ ]   | [ ]    | [ ]       |                |
| 131 | Cabo de acionamento da embreagem (`part.transmission.clutch-cable`) — Transmissão e embreagem — OEM ref.: 377 721 335                                                                | [ ] | [ ]   | [ ]    | [ ]       |                |
| 132 | Rolamentos de roda (`part.wheels.wheel-bearings`) — Rodas e pneus — OEM ref.: APS 498625 / APS 598625 / 3X0 407 625 (conferir)                                                       | [ ] | [ ]   | [ ]    | [ ]       |                |
| 133 | Calotas das rodas de aço (`part.wheels.wheel-caps`) — Rodas e pneus — OEM ref.: 377 601 147 L / G / ZBA 601 171 (conferir)                                                           | [ ] | [ ]   | [ ]    | [ ]       |                |
| 134 | Correia de acessórios Poly-V (`part.electrical.poly-v-belt`) — Elétrica, partida e carga — OEM ref.: confirmar na unidade                                                            | [ ] | [ ]   | [ ]    | [ ]       |                |
| 135 | Solenoide do motor de partida (automático) (`part.electrical.starter-solenoid`) — Elétrica, partida e carga — OEM ref.: confirmar na unidade                                         | [ ] | [ ]   | [ ]    | [ ]       |                |
| 136 | Buzina (`part.electrical.horn`) — Elétrica, partida e carga — OEM ref.: confirmar na unidade                                                                                         | [ ] | [ ]   | [ ]    | [ ]       |                |
| 137 | Sinalizadores/setas laterais (`part.lighting.side-markers`) — Iluminação e sinalização — OEM ref.: confirmar na unidade                                                              | [ ] | [ ]   | [ ]    | [ ]       |                |
| 138 | Luz interna, interruptores de porta e luz de cortesia (`part.lighting.interior-light`) — Iluminação e sinalização — OEM ref.: confirmar na unidade                                   | [ ] | [ ]   | [ ]    | [ ]       |                |
| 139 | Interruptor combinado de seta/farol (chave de seta) (`part.lighting.combination-switch`) — Iluminação e sinalização — OEM ref.: confirmar na unidade                                 | [ ] | [ ]   | [ ]    | [ ]       |                |
| 140 | Faróis de neblina (se equipados) (`part.lighting.fog-lights`) — Iluminação e sinalização — OEM ref.: confirmar na unidade (opcional condicional)                                     | [ ] | [ ]   | [ ]    | [ ]       |                |
| 141 | Luz adicional de freio (se equipada) (`part.lighting.third-brake-light`) — Iluminação e sinalização — OEM ref.: confirmar na unidade (opcional condicional)                          | [ ] | [ ]   | [ ]    | [ ]       |                |
| 142 | Sensor de nível de combustível (boia) (`part.instrumentation.fuel-sender`) — Painel e instrumentação — OEM ref.: confirmar na unidade                                                | [ ] | [ ]   | [ ]    | [ ]       |                |
| 143 | Resistência do ventilador (pré-resistor) (`part.hvac.blower-resistor`) — Ventilação e aquecimento — OEM ref.: 377 820 261 / 377 819 022                                              | [ ] | [ ]   | [ ]    | [ ]       |                |
| 144 | Válvula de água quente / torneira do aquecedor (`part.hvac.heater-valve`) — Ventilação e aquecimento — OEM ref.: confirmar na unidade (condicional a confirmar)                      | [ ] | [ ]   | [ ]    | [ ]       |                |
| 145 | Braços do limpador do para-brisa (`part.wipers.wiper-arms`) — Limpadores e lavador — OEM ref.: confirmar na unidade                                                                  | [ ] | [ ]   | [ ]    | [ ]       |                |
| 146 | Temporizador/relé e interruptor do limpador (`part.wipers.wiper-timer`) — Limpadores e lavador — OEM ref.: confirmar na unidade                                                      | [ ] | [ ]   | [ ]    | [ ]       |                |
| 147 | Limpador/lavador do vidro traseiro (se equipado) (`part.wipers.rear-wiper`) — Limpadores e lavador — OEM ref.: confirmar na unidade (condicional a confirmar)                        | [ ] | [ ]   | [ ]    | [ ]       |                |
| 148 | Fechadura e cilindro da tampa traseira (`part.comfort.trunk-lock`) — Travas, vidros, retrovisores e áudio — OEM ref.: confirmar na unidade                                           | [ ] | [ ]   | [ ]    | [ ]       |                |
| 149 | Antena e cabo (`part.comfort.antenna`) — Travas, vidros, retrovisores e áudio — OEM ref.: confirmar na unidade                                                                       | [ ] | [ ]   | [ ]    | [ ]       |                |
| 150 | Capô, dobradiças e trava (`part.body.hood`) — Carroceria e chassi — OEM ref.: 377 823 301                                                                                            | [ ] | [ ]   | [ ]    | [ ]       |                |
| 151 | Grade do radiador, emblema e frisos (`part.body.grille`) — Carroceria e chassi — OEM ref.: confirmar na unidade                                                                      | [ ] | [ ]   | [ ]    | [ ]       |                |
| 152 | Para-lamas dianteiros (`part.body.front-fenders`) — Carroceria e chassi — OEM ref.: confirmar na unidade                                                                             | [ ] | [ ]   | [ ]    | [ ]       |                |
| 153 | Para-sóis e espelho retrovisor interno (`part.cabin.sun-visors-mirror`) — Cabine, segurança e acabamento — OEM ref.: confirmar na unidade                                            | [ ] | [ ]   | [ ]    | [ ]       |                |
| 154 | Forro do teto (`part.cabin.headliner`) — Cabine, segurança e acabamento — OEM ref.: confirmar na unidade                                                                             | [ ] | [ ]   | [ ]    | [ ]       |                |
| 155 | Forros de porta e painéis internos (`part.cabin.door-trims`) — Cabine, segurança e acabamento — OEM ref.: confirmar na unidade                                                       | [ ] | [ ]   | [ ]    | [ ]       |                |
| 156 | Console central e suporte (`part.cabin.center-console`) — Cabine, segurança e acabamento — OEM ref.: confirmar na unidade                                                            | [ ] | [ ]   | [ ]    | [ ]       |                |
| 157 | Bronzinas de mancal e de biela (`part.engine.bearings`) — Motor AP-1600 — Nível 2/Oficina — OEM ref.: confirmar na unidade                                                           | [ ] | [ ]   | [ ]    | [ ]       |                |
| 158 | Válvula de alívio/pistão da bomba de óleo (`part.lubrication.oil-relief-valve`) — Lubrificação — Nível 2/Oficina — OEM ref.: confirmar na unidade                                    | [ ] | [ ]   | [ ]    | [ ]       |                |
| 159 | Rolamentos internos e engrenagens do câmbio (`part.transmission.internal-gears`) — Transmissão e embreagem — Nível 2/Oficina — OEM ref.: confirmar na unidade                        | [ ] | [ ]   | [ ]    | [ ]       |                |
| 160 | Balanceamento dinâmico e geometria de rodas (`part.wheels.balance-geometry`) — Rodas e pneus — Nível 2/Oficina — OEM ref.: confirmar na unidade                                      | [ ] | [ ]   | [ ]    | [ ]       |                |
| 161 | Amortecedores: válvulas internas e curva de amortecimento (`part.suspension.shock-internals`) — Suspensão e direção — Nível 2/Oficina — OEM ref.: confirmar na unidade               | [ ] | [ ]   | [ ]    | [ ]       |                |
| 162 | Geometria de suspensão e direção: caster, camber e convergência (`part.suspension.geometry`) — Suspensão e direção — Nível 2/Oficina — OEM ref.: confirmar na unidade                | [ ] | [ ]   | [ ]    | [ ]       |                |
| 163 | Funcionamento interno do cilindro mestre e servo de freio (`part.brakes.master-servo-internals`) — Freios — Nível 2/Oficina — OEM ref.: confirmar na unidade                         | [ ] | [ ]   | [ ]    | [ ]       |                |
| 164 | Montagem interna e regulagem automática das lonas traseiras (`part.brakes.rear-shoe-adjust`) — Freios — Nível 2/Oficina — OEM ref.: confirmar na unidade                             | [ ] | [ ]   | [ ]    | [ ]       |                |
| 165 | Refletor, regulagem interna e vedação da lente dos faróis (`part.lighting.headlight-reflector`) — Iluminação e sinalização — Nível 2/Oficina — OEM ref.: confirmar na unidade        | [ ] | [ ]   | [ ]    | [ ]       |                |
| 166 | Odômetro, engrenagens internas e mecanismo dos mostradores (`part.instrumentation.odometer`) — Painel e instrumentação — Nível 2/Oficina — OEM ref.: confirmar na unidade            | [ ] | [ ]   | [ ]    | [ ]       |                |
| 167 | Escovas/buchas internas e mecanismo do motor do limpador (`part.wipers.motor-internals`) — Limpadores e lavador — Nível 2/Oficina — OEM ref.: confirmar na unidade                   | [ ] | [ ]   | [ ]    | [ ]       |                |
| 168 | Painéis laterais, traseiros e caixas de roda (`part.body.side-rear-panels`) — Carroceria e chassi — Nível 2/Oficina — OEM ref.: confirmar na unidade                                 | [ ] | [ ]   | [ ]    | [ ]       |                |
| 169 | Teto e travessas (`part.body.roof`) — Carroceria e chassi — Nível 2/Oficina — OEM ref.: confirmar na unidade                                                                         | [ ] | [ ]   | [ ]    | [ ]       |                |
| 170 | Estrutura, espumas e molas internas dos bancos (`part.cabin.seat-internals`) — Cabine, segurança e acabamento — Nível 2/Oficina — OEM ref.: confirmar na unidade                     | [ ] | [ ]   | [ ]    | [ ]       |                |
| 171 | Válvula reguladora do circuito de arrefecimento (`part.cooling.regulating-valve`) — Arrefecimento — Nível 2/Oficina condicional — OEM ref.: confirmar na unidade                     | [ ] | [ ]   | [ ]    | [ ]       |                |
| 172 | Sensor de rotação/pick-up do distribuidor (`part.ignition.distributor-pickup`) — Ignição e injeção CFI — Nível 2/Oficina condicional — OEM ref.: confirmar na unidade                | [ ] | [ ]   | [ ]    | [ ]       |                |
| 173 | Regulador de pressão de combustível (`part.fuel-exhaust.fuel-pressure-regulator`) — Alimentação e escape — Nível 2/Oficina condicional — OEM ref.: confirmar na unidade              | [ ] | [ ]   | [ ]    | [ ]       |                |
| 174 | Alto-falantes traseiros/tweeters (se equipados) (`part.comfort.rear-speakers`) — Travas, vidros, retrovisores e áudio — Nível 2/Oficina condicional — OEM ref.: confirmar na unidade | [ ] | [ ]   | [ ]    | [ ]       |                |

## 3. Procedimentos (59)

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

### Trocar o fluido de arrefecimento e fazer a sangria (`proc.cooling.coolant-flush`)

- Passos: 6 · Ferramentas citadas: 6 · Avisos: 3
- [ ] Sequência reproduzível no carro real (motor frio, drenagem, mistura 40/60 e sangria).
- [ ] Volume/capacidade ~6,0 L conferido e nível final entre mínimo e máximo com motor frio.
- [ ] Ventoinha aciona e não há vazamentos após o aquecimento.
- [ ] Evidência registrada sem placa/VIN/nº do motor. Revisor: (nome/registro) — Data: dd/mm/aaaa

### Trocar o termostato e a vedação (`proc.cooling.thermostat-replace`)

- Passos: 6 · Ferramentas citadas: 5 · Avisos: 3
- [ ] Sequência reproduzível no carro real (motor frio, drenagem, troca de termostato/anel).
- [ ] Orientação do termostato 056 121 113 D e anel 026 121 119 conferida na carcaça.
- [ ] Abertura progressiva e fluxo pela mangueira superior confirmados; torque da carcaça conferido no manual da unidade.
- [ ] Evidência registrada sem placa/VIN/nº do motor. Revisor: (nome/registro) — Data: dd/mm/aaaa

### Testar eletroventilador, interruptor térmico e sensor de temperatura (`proc.cooling.fan-temp-test`)

- Passos: 6 · Ferramentas citadas: 4 · Avisos: 3
- [ ] Testes de motor da ventoinha, interruptor (547 959 481) e sensor (027 919 501 1 / 026 906 161 4) reproduzíveis.
- [ ] Faixa de acionamento 90–95 °C / 93–97 °C (referência AP-600) confirmada na unidade.
- [ ] Evidência registrada sem placa/VIN/nº do motor. Revisor: (nome/registro) — Data: dd/mm/aaaa

### Trocar o filtro de ar (`proc.engine.air-filter`)

- Passos: 5 · Ferramentas citadas: 2 · Avisos: 2
- [ ] Sequência reproduzível no carro real (motor frio, caixa do filtro sobre TBI).
- [ ] Elemento 551 129 620 / SPA 129 620 C e vedação da caixa conferidos.
- [ ] Evidência registrada sem placa/VIN/nº do motor. Revisor: (nome/registro) — Data: dd/mm/aaaa

### Trocar o interruptor de pressão de óleo (`proc.lubrication.oil-pressure-switch`)

- Passos: 4 · Ferramentas citadas: 4 · Avisos: 3
- [ ] Torque de referência 25 Nm e rosca conferidos no manual da unidade.
- [ ] Luz de pressão apaga após a partida e não há vazamento.
- [ ] Evidência registrada sem placa/VIN/nº do motor. Revisor: (nome/registro) — Data: dd/mm/aaaa

### Testar centelha, bobina e módulo de ignição (`proc.ignition.ignition-test`)

- Passos: 5 · Ferramentas citadas: 3 · Avisos: 3
- [ ] Centelha ordenada 1-3-4-2 conferida com apoio seguro da vela.
- [ ] Valores de bobina/TFI conferidos no manual da unidade.
- [ ] Evidência registrada sem placa/VIN/nº do motor. Revisor: (nome/registro) — Data: dd/mm/aaaa

### Limpar ou trocar o injetor monoponto (`proc.ignition.injector-clean`)

- Passos: 5 · Ferramentas citadas: 5 · Avisos: 3
- [ ] Pressão aliviada antes de abrir e vedação nova instalada.
- [ ] Sem vazamento após pressurizar e marcha lenta estável.
- [ ] Evidência registrada sem placa/VIN/nº do motor. Revisor: (nome/registro) — Data: dd/mm/aaaa

### Trocar o filtro de combustível com alívio de pressão (`proc.fuel-exhaust.fuel-filter`)

- Passos: 4 · Ferramentas citadas: 4 · Avisos: 3
- [ ] Pressão aliviada e filtro 325 133 511 1 instalado no sentido do fluxo.
- [ ] Sem vazamento após pressurizar; marcha lenta estável.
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

### Verificar bateria, terminais e carga do alternador (`proc.electrical.charging-check`)

- Passos: 5
- [ ] Sequência reproduzível e segura na unidade física.
- [ ] Ferramentas, avisos e critérios de verificação conferidos.
- [ ] Evidência registrada sem placa/VIN/nº do motor. Revisor: (nome/registro) — Data: dd/mm/aaaa

### Revisar iluminação e sinalização (`proc.lighting.inspection`)

- Passos: 4
- [ ] Sequência reproduzível e segura na unidade física.
- [ ] Ferramentas, avisos e critérios de verificação conferidos.
- [ ] Evidência registrada sem placa/VIN/nº do motor. Revisor: (nome/registro) — Data: dd/mm/aaaa

### Conferir painel e luzes de aviso (`proc.instrumentation.warning-lights`)

- Passos: 4
- [ ] Sequência reproduzível e segura na unidade física.
- [ ] Ferramentas, avisos e critérios de verificação conferidos.
- [ ] Evidência registrada sem placa/VIN/nº do motor. Revisor: (nome/registro) — Data: dd/mm/aaaa

### Testar ventilação, aquecimento e desembaçamento (`proc.hvac.ventilation-check`)

- Passos: 4
- [ ] Sequência reproduzível e segura na unidade física.
- [ ] Ferramentas, avisos e critérios de verificação conferidos.
- [ ] Evidência registrada sem placa/VIN/nº do motor. Revisor: (nome/registro) — Data: dd/mm/aaaa

### Inspecionar e trocar palhetas do limpador (`proc.wipers.inspection`)

- Passos: 4
- [ ] Sequência reproduzível e segura na unidade física.
- [ ] Ferramentas, avisos e critérios de verificação conferidos.
- [ ] Evidência registrada sem placa/VIN/nº do motor. Revisor: (nome/registro) — Data: dd/mm/aaaa

### Inspecionar cintos e fixações dos bancos (`proc.cabin.safety-check`)

- Passos: 4
- [ ] Sequência reproduzível e segura na unidade física.
- [ ] Ferramentas, avisos e critérios de verificação conferidos.
- [ ] Evidência registrada sem placa/VIN/nº do motor. Revisor: (nome/registro) — Data: dd/mm/aaaa

### Verificar travas, vidros, retrovisores e áudio (`proc.comfort.inspection`)

- Passos: 4
- [ ] Sequência reproduzível e segura na unidade física.
- [ ] Ferramentas, avisos e critérios de verificação conferidos.
- [ ] Evidência registrada sem placa/VIN/nº do motor. Revisor: (nome/registro) — Data: dd/mm/aaaa

### Inspecionar alimentação e escape (`proc.fuel-exhaust.inspection`)

- Passos: 4
- [ ] Sequência reproduzível e segura na unidade física.
- [ ] Ferramentas, avisos e critérios de verificação conferidos.
- [ ] Evidência registrada sem placa/VIN/nº do motor. Revisor: (nome/registro) — Data: dd/mm/aaaa

### Trocar o óleo do câmbio e conferir vazamentos (`proc.transmission.oil-check`)

- Passos: 7
- [ ] Sequência reproduzível e segura na unidade física.
- [ ] Ferramentas, avisos e critérios de verificação conferidos.
- [ ] Evidência registrada sem placa/VIN/nº do motor. Revisor: (nome/registro) — Data: dd/mm/aaaa

### Inspecionar e regular o cabo de embreagem (`proc.transmission.clutch-cable`)

- Passos: 5
- [ ] Sequência reproduzível e segura na unidade física.
- [ ] Ferramentas, avisos e critérios de verificação conferidos.
- [ ] Evidência registrada sem placa/VIN/nº do motor. Revisor: (nome/registro) — Data: dd/mm/aaaa

### Inspecionar coifas das homocinéticas e retentores do câmbio (`proc.transmission.cv-boots`)

- Passos: 5
- [ ] Sequência reproduzível e segura na unidade física.
- [ ] Ferramentas, avisos e critérios de verificação conferidos.
- [ ] Evidência registrada sem placa/VIN/nº do motor. Revisor: (nome/registro) — Data: dd/mm/aaaa

### Inspecionar pneus, rodas e porcas (`proc.wheels.inspection`)

- Passos: 4
- [ ] Sequência reproduzível e segura na unidade física.
- [ ] Ferramentas, avisos e critérios de verificação conferidos.
- [ ] Evidência registrada sem placa/VIN/nº do motor. Revisor: (nome/registro) — Data: dd/mm/aaaa

### Fazer rodízio de pneus e conferir o aperto das rodas (`proc.wheels.rotation`)

- Passos: 5
- [ ] Sequência reproduzível e segura na unidade física.
- [ ] Ferramentas, avisos e critérios de verificação conferidos.
- [ ] Evidência registrada sem placa/VIN/nº do motor. Revisor: (nome/registro) — Data: dd/mm/aaaa

### Inspecionar rolamento de roda e trocar se houver folga ou ruído (`proc.wheels.bearing-check`)

- Passos: 5
- [ ] Sequência reproduzível e segura na unidade física.
- [ ] Ferramentas, avisos e critérios de verificação conferidos.
- [ ] Evidência registrada sem placa/VIN/nº do motor. Revisor: (nome/registro) — Data: dd/mm/aaaa

### Inspecionar suspensão, coxins e direção (`proc.suspension.inspection`)

- Passos: 4
- [ ] Sequência reproduzível e segura na unidade física.
- [ ] Ferramentas, avisos e critérios de verificação conferidos.
- [ ] Evidência registrada sem placa/VIN/nº do motor. Revisor: (nome/registro) — Data: dd/mm/aaaa

### Inspecionar freios e fluido DOT 4 (`proc.brakes.inspection`)

- Passos: 4
- [ ] Sequência reproduzível e segura na unidade física.
- [ ] Ferramentas, avisos e critérios de verificação conferidos.
- [ ] Evidência registrada sem placa/VIN/nº do motor. Revisor: (nome/registro) — Data: dd/mm/aaaa

### Inspecionar carroceria, assoalho e corrosão (`proc.body.inspection`)

- Passos: 4
- [ ] Sequência reproduzível e segura na unidade física.
- [ ] Ferramentas, avisos e critérios de verificação conferidos.
- [ ] Evidência registrada sem placa/VIN/nº do motor. Revisor: (nome/registro) — Data: dd/mm/aaaa

### Trocar as pastilhas de freio dianteiras (`proc.brakes.pad-replace`)

- Passos: 5 · Ferramentas citadas: 6 · Avisos: 3
- [ ] Pinça apoiada sem tensionar a mangueira e pistão recolhido sem vazamento.
- [ ] Pastilhas novas simétricas e torques de pinça/rodas conferidos no manual da unidade.
- [ ] Evidência registrada sem placa/VIN/nº do motor. Revisor: (nome/registro) — Data: dd/mm/aaaa

### Sangrar o sistema de freios (`proc.brakes.bleed`)

- Passos: 5 · Ferramentas citadas: 5 · Avisos: 3
- [ ] Sequência do sangrador mais distante ao mais próximo conferida na unidade.
- [ ] Fluido DOT 4 sem bolhas e nível correto no reservatório.
- [ ] Evidência registrada sem placa/VIN/nº do motor. Revisor: (nome/registro) — Data: dd/mm/aaaa

### Trocar lonas e regular o freio de mão (`proc.brakes.parking-brake`)

- Passos: 5 · Ferramentas citadas: 6 · Avisos: 3
- [ ] Lonas novas com molas nos furos corretos e cabo conectado.
- [ ] Curso da alavanca regulado conforme o manual da unidade e rodas livres quando solto.
- [ ] Evidência registrada sem placa/VIN/nº do motor. Revisor: (nome/registro) — Data: dd/mm/aaaa

### Inspecionar folgas de suspensão e direção (`proc.suspension.play-inspection`)

- Passos: 5 · Ferramentas citadas: 4 · Avisos: 3
- [ ] Carro apoiado em cavaletes/elevador e folgas alavancadas com segurança.
- [ ] Pivôs, buchas, coxins, molas, terminais e direção conferidos; DH condicional verificada.
- [ ] Evidência registrada sem placa/VIN/nº do motor. Revisor: (nome/registro) — Data: dd/mm/aaaa

### Testar sistema de carga e partida com multímetro (`proc.electrical.charging-starting-test`)

- Passos: 6
- [ ] Sequência reproduzível e segura na unidade física.
- [ ] Ferramentas, avisos e critérios de verificação conferidos.
- [ ] Evidência registrada sem placa/VIN/nº do motor. Revisor: (nome/registro) — Data: dd/mm/aaaa

### Trocar a correia de acessórios Poly-V (`proc.electrical.poly-v-replace`)

- Passos: 6
- [ ] Sequência reproduzível e segura na unidade física.
- [ ] Ferramentas, avisos e critérios de verificação conferidos.
- [ ] Evidência registrada sem placa/VIN/nº do motor. Revisor: (nome/registro) — Data: dd/mm/aaaa

### Trocar terminais e limpar a bateria com segurança (`proc.electrical.battery-terminals`)

- Passos: 5
- [ ] Sequência reproduzível e segura na unidade física.
- [ ] Ferramentas, avisos e critérios de verificação conferidos.
- [ ] Evidência registrada sem placa/VIN/nº do motor. Revisor: (nome/registro) — Data: dd/mm/aaaa

### Trocar lâmpadas de farol, lanterna e placa sem danificar o soquete (`proc.lighting.bulb-replace`)

- Passos: 5
- [ ] Sequência reproduzível e segura na unidade física.
- [ ] Ferramentas, avisos e critérios de verificação conferidos.
- [ ] Evidência registrada sem placa/VIN/nº do motor. Revisor: (nome/registro) — Data: dd/mm/aaaa

### Alinhar faróis e conferir o critério (`proc.lighting.headlight-aim`)

- Passos: 5
- [ ] Sequência reproduzível e segura na unidade física.
- [ ] Ferramentas, avisos e critérios de verificação conferidos.
- [ ] Evidência registrada sem placa/VIN/nº do motor. Revisor: (nome/registro) — Data: dd/mm/aaaa

### Testar interruptor combinado e luz de freio (`proc.lighting.switch-brake-test`)

- Passos: 5
- [ ] Sequência reproduzível e segura na unidade física.
- [ ] Ferramentas, avisos e critérios de verificação conferidos.
- [ ] Evidência registrada sem placa/VIN/nº do motor. Revisor: (nome/registro) — Data: dd/mm/aaaa

### Trocar lâmpada do painel (`proc.instrumentation.cluster-bulb`)

- Passos: 5
- [ ] Sequência reproduzível e segura na unidade física.
- [ ] Ferramentas, avisos e critérios de verificação conferidos.
- [ ] Evidência registrada sem placa/VIN/nº do motor. Revisor: (nome/registro) — Data: dd/mm/aaaa

### Testar boia e sensor de temperatura (`proc.instrumentation.fuel-temp-test`)

- Passos: 6
- [ ] Sequência reproduzível e segura na unidade física.
- [ ] Ferramentas, avisos e critérios de verificação conferidos.
- [ ] Evidência registrada sem placa/VIN/nº do motor. Revisor: (nome/registro) — Data: dd/mm/aaaa

### Remover e reinstalar o painel de instrumentos com segurança (`proc.instrumentation.cluster-remove`)

- Passos: 6
- [ ] Sequência reproduzível e segura na unidade física.
- [ ] Ferramentas, avisos e critérios de verificação conferidos.
- [ ] Evidência registrada sem placa/VIN/nº do motor. Revisor: (nome/registro) — Data: dd/mm/aaaa

### Trocar a resistência do ventilador (`proc.hvac.blower-resistor-replace`)

- Passos: 5
- [ ] Sequência reproduzível e segura na unidade física.
- [ ] Ferramentas, avisos e critérios de verificação conferidos.
- [ ] Evidência registrada sem placa/VIN/nº do motor. Revisor: (nome/registro) — Data: dd/mm/aaaa

### Inspecionar cabos e alavancas dos comandos de ar (`proc.hvac.controls-cables-check`)

- Passos: 5
- [ ] Sequência reproduzível e segura na unidade física.
- [ ] Ferramentas, avisos e critérios de verificação conferidos.
- [ ] Evidência registrada sem placa/VIN/nº do motor. Revisor: (nome/registro) — Data: dd/mm/aaaa

### Limpar e sangrar o circuito do aquecedor (`proc.hvac.heater-core-flush`)

- Passos: 6
- [ ] Sequência reproduzível e segura na unidade física.
- [ ] Ferramentas, avisos e critérios de verificação conferidos.
- [ ] Evidência registrada sem placa/VIN/nº do motor. Revisor: (nome/registro) — Data: dd/mm/aaaa

### Trocar palhetas e braços do limpador (`proc.wipers.arms-replace`)

- Passos: 4
- [ ] Sequência reproduzível e segura na unidade física.
- [ ] Ferramentas, avisos e critérios de verificação conferidos.
- [ ] Evidência registrada sem placa/VIN/nº do motor. Revisor: (nome/registro) — Data: dd/mm/aaaa

### Desentupir bicos e mangueiras do lavador (`proc.wipers.washer-clean`)

- Passos: 5
- [ ] Sequência reproduzível e segura na unidade física.
- [ ] Ferramentas, avisos e critérios de verificação conferidos.
- [ ] Evidência registrada sem placa/VIN/nº do motor. Revisor: (nome/registro) — Data: dd/mm/aaaa

### Trocar o motor do limpador (`proc.wipers.motor-replace`)

- Passos: 6
- [ ] Sequência reproduzível e segura na unidade física.
- [ ] Ferramentas, avisos e critérios de verificação conferidos.
- [ ] Evidência registrada sem placa/VIN/nº do motor. Revisor: (nome/registro) — Data: dd/mm/aaaa

### Regular vidro manual e trocar canaleta (`proc.comfort.window-regulator-adjust`)

- Passos: 5
- [ ] Sequência reproduzível e segura na unidade física.
- [ ] Ferramentas, avisos e critérios de verificação conferidos.
- [ ] Evidência registrada sem placa/VIN/nº do motor. Revisor: (nome/registro) — Data: dd/mm/aaaa

### Trocar cilindro/fechadura de porta (`proc.comfort.door-lock-cylinder`)

- Passos: 6
- [ ] Sequência reproduzível e segura na unidade física.
- [ ] Ferramentas, avisos e critérios de verificação conferidos.
- [ ] Evidência registrada sem placa/VIN/nº do motor. Revisor: (nome/registro) — Data: dd/mm/aaaa

### Trocar vidro/base do retrovisor externo (`proc.comfort.mirror-glass`)

- Passos: 4
- [ ] Sequência reproduzível e segura na unidade física.
- [ ] Ferramentas, avisos e critérios de verificação conferidos.
- [ ] Evidência registrada sem placa/VIN/nº do motor. Revisor: (nome/registro) — Data: dd/mm/aaaa

### Inspecionar vedações e infiltrações na carroceria (`proc.body.seals-leaks`)

- Passos: 5
- [ ] Sequência reproduzível e segura na unidade física.
- [ ] Ferramentas, avisos e critérios de verificação conferidos.
- [ ] Evidência registrada sem placa/VIN/nº do motor. Revisor: (nome/registro) — Data: dd/mm/aaaa

### Ajustar capô, dobradiças e trava (`proc.body.hood-adjust`)

- Passos: 5
- [ ] Sequência reproduzível e segura na unidade física.
- [ ] Ferramentas, avisos e critérios de verificação conferidos.
- [ ] Evidência registrada sem placa/VIN/nº do motor. Revisor: (nome/registro) — Data: dd/mm/aaaa

### Trocar frisos/emblemas e protetores de caixa de roda (`proc.body.trim-protectors`)

- Passos: 5
- [ ] Sequência reproduzível e segura na unidade física.
- [ ] Ferramentas, avisos e critérios de verificação conferidos.
- [ ] Evidência registrada sem placa/VIN/nº do motor. Revisor: (nome/registro) — Data: dd/mm/aaaa

### Inspecionar fixação de bancos e cintos (`proc.cabin.seats-belts-check`)

- Passos: 5
- [ ] Sequência reproduzível e segura na unidade física.
- [ ] Ferramentas, avisos e critérios de verificação conferidos.
- [ ] Evidência registrada sem placa/VIN/nº do motor. Revisor: (nome/registro) — Data: dd/mm/aaaa

### Trocar ou colar o forro do teto (`proc.cabin.headliner-replace`)

- Passos: 6
- [ ] Sequência reproduzível e segura na unidade física.
- [ ] Ferramentas, avisos e critérios de verificação conferidos.
- [ ] Evidência registrada sem placa/VIN/nº do motor. Revisor: (nome/registro) — Data: dd/mm/aaaa

### Remover forro de porta com cuidado (`proc.cabin.door-trim-remove`)

- Passos: 5
- [ ] Sequência reproduzível e segura na unidade física.
- [ ] Ferramentas, avisos e critérios de verificação conferidos.
- [ ] Evidência registrada sem placa/VIN/nº do motor. Revisor: (nome/registro) — Data: dd/mm/aaaa

## 4. Promoção para `verified`

1. Atualizar `review.status` para `verified` apenas nos itens conferidos, preenchendo `reviewer`, `reviewedAt` e `notes` no JSON da peça/procedimento/veículo.
2. Se houver divergência, corrigir o texto/dado primeiro e manter `reviewed` até nova conferência.
3. Rodar `pnpm content:lint`, `pnpm test` e `pnpm typecheck`.
4. Registrar as evidências em local privado ou em `docs/` somente após remover qualquer placa, VIN, RENAVAM ou número de motor.
5. Atualizar `docs/audit.md` e o status no app; nunca usar `verified` como sinônimo de “ilustrativo”.
