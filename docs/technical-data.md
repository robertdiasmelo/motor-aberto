# Dados técnicos de referência — Gol CLi 1.6 1995 (AP-1600 UNC)

Este documento consolida a pesquisa em fontes primárias e secundárias feita em **15/12/2026** para reduzir ao mínimo a dependência do mecânico revisor. Cada valor traz a fonte e, quando há divergência entre fontes, ela fica explícita. O que resta é **conferência física/documental no veículo** (CRV, etiqueta do modelo, peças instaladas) ou trabalho de precisão (retífica e montagem interna).

Fontes usadas (detalhes e links em [references.md](references.md) e em `content/vehicles/gol-1995-cli-16/sources.json`):

- **AP1800 VW/Ford** — Manual Técnico do Motor AP 1800 (Treinamento de Serviço VW/Ford), p. 88–104. Mesma família EA827; o AP-1600 compartilha a maioria dos torques e procedimentos. A tabela de torque está na p. 104 e as especificações nas p. 99–103.
- **Rep. Gol G2** — Manual de Reparación y Ajustes Gol (Editorial Cosmopolita, 388 p.; AB9/Gol 95, motores AP 1.6/1.8/2.0 e injeção CFI/EFI), p. 13–15, 53–56, 62–70, 360–364.
- **Haynes Mk2** — Haynes VW Golf & Jetta Service and Repair Manual (Mk2, motores 1.6/1.8 8V EA827), capítulo 2C, p. 2C•1–2C•19.
- **ContiTech** — Continental ContiTech, Manual Técnico de Correias Dentadas (Brasil, 2015), seção Motor AP 1.6/1.8/2.0 8V, p. 19–21.
- **O Mecânico/SKF** — Revista O Mecânico, troca da bomba d'água do Gol AP 1.6 8V (1997), com apoio técnico SKF.
- **Fichas** — Carros na Web, Ficha Completa e Turbo Notícias para o Gol CLi 1.6 1995; ficha técnica do motor AP-600 (HP do Passat).

## 1. Identificação e variante

| Item                          | Valor / conclusão                                                                                                                                                                                                                                                                                                                               | Fonte                                                     |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| Motor                         | AP-1600 (EA827), 4 cilindros em linha, 8 válvulas, SOHC, bloco de ferro fundido, cabeçote de alumínio, tuchos hidráulicos                                                                                                                                                                                                                       | Fichas 1995/1996; Rep. Gol G2 p. 13                       |
| Código do motor               | **UNC** — aparece no bloco do catálogo 2008 (`UNC 103 011 12 11/22`) e no prefixo de motor do manual de reparação (comando `026 12`)                                                                                                                                                                                                            | Catálogo 2008; Rep. Gol G2 p. 55                          |
| Cilindrada / diâmetro × curso | 1.596 cm³ / 81 × 77,4 mm                                                                                                                                                                                                                                                                                                                        | Fichas; Rep. Gol G2 p. 13                                 |
| Taxa de compressão            | **10:1** nas fichas brasileiras do Gol CLi 1.6 1995 gasoline; o manual argentino “Gol 95” (AP 1600i) lista 8,5:1 — provável diferença de mercado/versão                                                                                                                                                                                         | Fichas; Rep. Gol G2 p. 15                                 |
| Potência e torque             | **Potência confirmada pelo CRV do veículo: 81 cv** (campo POT — `081CV`; valor adotado). Torque: 12,3 kgfm a 3.500 rpm (fichas públicas). Observação: fichas públicas de 1995/1996 listam 76 cv a 5.500 rpm, o manual argentino lista 79 cv DIN e a Volda lista 72 cv para o UNC — divergência de fontes, mas prevalece o documento da unidade. | CRV do veículo; fichas; Rep. Gol G2 p. 15; catálogo Volda |
| Ordem de ignição              | 1-3-4-2                                                                                                                                                                                                                                                                                                                                         | Fichas; Rep. Gol G2 p. 15; Haynes 2C•1                    |
| Alimentação                   | Injeção monoponto CFI/TBI, central EEC-IV `377 906 021 BE` (cancelada), relé `325 911 261 4`, distribuidor Bosch `026 905 215 32`, módulo `377 907 401` (cancelado), MAP `325 906 311 4`, sonda lambda `026 906 265 4`, catalisador `547 131 701`                                                                                               | Catálogo 2008                                             |
| Aplicação de catálogo         | **GOL 2 PORTAS 505 base** (faixa 01/09/94–30/09/96). As variantes `505+MMX`, `505+658` etc. mudam tampa de válvulas, cabeçote, válvulas, comando e bomba de óleo; pela data, a unidade 1995 é compatível com a 505 base                                                                                                                         | Catálogo 2008; consulte etiqueta/CRV                      |
| Tuchos                        | **Hidráulicos: não regular folga.** As folgas 0,15–0,25 mm (admissão) e 0,35–0,45 mm (escape, frio) valem para tuchos mecânicos; no hidráulico, a folga livre máxima é 0,1 mm                                                                                                                                                                   | Haynes 2C•3 e 2C•19; Rep. Gol G2 p. 56                    |

## 2. Capacidades e fluidos

| Sistema / fluido                 | Capacidade / especificação                                                                                                                                                                                                                                            | Fonte                                                              |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| Óleo do motor                    | **3,0 L sem filtro / 3,5 L com filtro**                                                                                                                                                                                                                               | Rep. Gol G2 p. 13; ficha AP-600; manual do proprietário Gol/AP     |
| Óleo — viscosidade / norma       | 1995/1996 1.6 8V EFI gasolina: **15W-40 semissintético/mineral ou 20W-50 mineral, API SL ou superior**. Manual de época cita 20W-40 API SE/SF; Haynes cita 15W/50 ou 20W/50. Troque óleo e filtro a cada 10.000 km (plano do manual; uso severo pode exigir 5.000 km) | Tabela Manual do Óleo; Rep. Gol G2 p. 14 e p. 360–362; Haynes 0•16 |
| Filtro de óleo                   | `026 115 561 3` (alternativa `SPA 115 561`); trocar a cada troca de óleo; parafusos do suporte/flange 25 Nm                                                                                                                                                           | Catálogo 115-10; Rep. Gol G2 p. 68; Haynes 2C•4                    |
| Arrefecimento                    | **~6,0 L com aquecedor** (manual AP 1800 p. 103; 6,2 L no Gol 95 argentino p. 13; 6,3 L no Golf Mk2; 5,4/6,1 L no AP-600). Conferir o nível no reservatório após a troca                                                                                              | AP1800 p. 103; Rep. Gol G2 p. 13; Haynes; ficha AP-600             |
| Aditivo / mistura                | **40% aditivo VW `N-052.774-A060` (ou equivalente tipo G11) + 60% água**. Não usar aditivo comum nem alterar a mistura com água pura                                                                                                                                  | AP1800 p. 103; manual do proprietário Gol GTS (40/60)              |
| Termostato                       | Abre 85–89 °C (início, gasolina) e 99–105 °C (fim, gasolina); válvula de pressão do sistema 1,20–1,35 kgf/cm² (`056 121 113 D`, anel `026 121 119`)                                                                                                                   | AP1800 p. 103; catálogo 121-10                                     |
| Bomba d'água                     | Acionada pela **correia de acessórios (Poly-V)**, não pela correia dentada; parafusos da bomba 20 Nm; polia 20 Nm (tabela AP, contraprova); sem selante líquido na junta (usar junta nova, aperto cruzado gradual)                                                    | ContiTech p. 19–20; Haynes; O Mecânico/SKF; catálogo 121-10        |
| Tampa do radiador                | Pressão de referência do sistema **1,20–1,35 kgf/cm²** (manual AP 1800 p. 103); o catálogo 2008 não lista a tampa do radiador separadamente — conferir a tampa/marcação instalada (a tampa do reservatório listada para a 505 base é `377 121 321 A`)                 | AP1800 p. 103; catálogo 2008 (121-45)                              |
| Interruptor térmico da ventoinha | **547 959 481** (Gol 2 portas 30.05.94–31.05.02; variante `547 959 481 A` em outras séries); anel `377 121 980` (A22×29). Referência AP-600: liga 90–95 °C / desliga 93–97 °C — confirmar a unidade                                                                   | Catálogo 2008 (121-45); ficha AP-600                               |
| Sensor de temperatura do líquido | Catálogo 2008 (103-50): `027 919 501 1` (sensor de temperatura) e `026 906 161 4` (ECT/impulsos) na aplicação 505/529; pinagem e resistência a confirmar na unidade                                                                                                   | Catálogo 2008 (103-50)                                             |
| Câmbio manual 5 marchas          | **2,0 L**, SAE 80 ou 80W-90 API GL-5 (manual de reparação); referências de oficina usam GL-4/GL-5 80W-90                                                                                                                                                              | Rep. Gol G2 p. 13–14                                               |
| Fluido de freio / lavador        | DOT 4, 0,34 L / lavador 3,0 L                                                                                                                                                                                                                                         | Rep. Gol G2 p. 13–14                                               |
| Tanque de combustível            | **51 L** (fichas brasileiras do G2 1995); 47 L no manual argentino Gol 95                                                                                                                                                                                             | Fichas 1995; Rep. Gol G2 p. 13                                     |

## 3. Torques de referência

> Os valores abaixo são para **motor frio** e roscas limpas. Use torquímetro calibrado. Parafusos de torque (cabeçote, volante, engrenagem do virabrequim) são de uso único quando indicado.

### 3.1 Núcleo do motor

| Componente                                            | Torque / observação                                                                                                                   | Fonte                                                                    |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Parafusos do cabeçote                                 | **40 Nm → 60 Nm → 180°** (3 etapas, em sequência). **Nunca reutilizar** (10 parafusos novos). Sequência: Fig. II.71 (p. 67)           | AP1800 p. 88 e 104; Rep. Gol G2 p. 55 e 67; Haynes 2C•4 e 2C•18          |
| Mancais do virabrequim                                | 58–72 Nm                                                                                                                              | AP1800 p. 104                                                            |
| Porcas de biela                                       | 43–51 Nm (AP1800). Haynes (Golf 1.6/1.8 8V pós-1985) lista 30 Nm + 90° para parafuso elástico — confirmar o tipo instalado            | AP1800 p. 104; Haynes 2C•4                                               |
| Parafusos do volante                                  | **65–80 Nm, não reutilizar**                                                                                                          | AP1800 p. 104                                                            |
| Parafuso da engrenagem do virabrequim (`026 105 229`) | **90 Nm + 1/2 volta, não reutilizar** (AP1800 p. 104). Haynes do Golf Mk2 lista 200 Nm — divergência a confirmar no manual da unidade | AP1800 p. 104; Haynes 2C•4                                               |
| Engrenagem do comando (M12×1,5)                       | 80 Nm                                                                                                                                 | AP1800 p. 104; Rep. Gol G2 p. 53; Haynes 2C•4                            |
| Engrenagem da árvore intermediária (M12×1,5)          | 80 Nm                                                                                                                                 | Rep. Gol G2 p. 53; Haynes 2C•4                                           |
| Mancais do comando                                    | 20 Nm                                                                                                                                 | Rep. Gol G2 p. 54; Haynes 2C•4                                           |
| Tuchos / árvore de comando                            | Tuchos hidráulicos: sem regulagem; folga livre máxima 0,1 mm                                                                          | Haynes 2C•3 e 2C•19                                                      |
| Altura mínima do cabeçote                             | 132,6 mm; empenamento máximo 0,10 mm                                                                                                  | AP1800 p. 102; Haynes 2C•2                                               |
| Válvulas (admissão / escape)                          | Ø38 / Ø33 mm; haste ~7,96 / ~7,94 mm; sede 45°; comprimento ~91,9 / ~90,8 mm (AP 1.6i/1.8i hidráulico)                                | Rep. Gol G2 p. 56; AP1800 p. 102                                         |
| Compressão (gasolina)                                 | 10–12 bar (referência de montagem AP 1.6 8V; Haynes: novo 9–12 bar, mínimo 7,5 bar, diferença máx. 3 bar entre cilindros)             | Tabela de medidas AP; Haynes 2C•2                                        |
| Pressão de óleo                                       | Mínima 2,0 bar a 2000 rpm e 80 °C                                                                                                     | Haynes 2C•4                                                              |
| Bomba de óleo                                         | Ao bloco M8 **20 Nm**; tampa M6 **10 Nm**; suporte M8 **25 Nm**; folga entre flancos 0,05–0,20 mm; jogo axial máx. 0,15 mm            | AP1800 p. 104; Rep. Gol G2 p. 70; Haynes (10 Nm para parafusos da bomba) |

### 3.2 Cárter, tampa de válvulas, correia e acessórios

| Componente                               | Torque / observação                                                                                                      | Fonte                                                                  |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------- |
| Parafusos do cárter (M6)                 | **20 Nm**, em cruz e em duas etapas; junta seca, sem adesivo                                                             | AP1800 p. 104; Rep. Gol G2 p. 68; Haynes 2C•4 e 2C•13                  |
| Bujão do cárter                          | **30 Nm** com anel novo `N 013 849 2`                                                                                    | AP1800 p. 104; Rep. Gol G2 p. 68; Haynes 2C•4                          |
| Tampa de válvulas                        | **10 Nm** em cruz (Haynes 1.6/1.8 8V). Há tabela brasileira citando 15 Nm; usar 10 Nm e não deformar a tampa de alumínio | Haynes 2C•4; divergência registrada na tabela brasileira de torques AP |
| Porca do tensor da correia dentada (M10) | **45 Nm**; tensão: correia torce ~90° entre as polias; dar 2 giros e reconferir                                          | AP1800 p. 104; Rep. Gol G2 p. 53; Haynes 2C•4; ContiTech p. 19–21      |
| Tampa/cobertura da distribuição          | 10 Nm; cobertura traseira: parafusos inferiores 30 Nm e superior 10 Nm                                                   | Rep. Gol G2 p. 53; Haynes 2C•4                                         |
| Bomba d'água                             | Parafusos 20 Nm; polia 20 Nm (tabela AP)                                                                                 | Haynes 2C•4; tabela de torques AP                                      |
| Suporte do filtro de óleo / interruptor  | 25 Nm / 25 Nm                                                                                                            | Rep. Gol G2 p. 68; AP1800 p. 104; Haynes 2C•4                          |
| Velas de ignição                         | **25 Nm** (rosca M14×1,25)                                                                                               | AP1800 p. 100; tabela de torques AP                                    |
| Coletores de admissão e escape           | Porcas/parafusos ao cabeçote **25 Nm**; tubulação de escape ao coletor **30 Nm**                                         | AP1800 p. 104; Haynes 2C•4                                             |
| Coxim lateral direito                    | Porcas 33–45 Nm; à saia do para-lama 40–50 Nm; suporte ao bloco 50–60 Nm                                                 | AP1800 p. 104                                                          |
| Coxim dianteiro                          | Porcas 33–45 Nm; suporte ao bloco 80–100 Nm; à travessa 40–50 Nm; coxim dianteiro ao bloco 35 Nm                         | AP1800 p. 104                                                          |
| Motor ao câmbio (M12) / motor de partida | 55 Nm / 20 Nm                                                                                                            | AP1800 p. 104                                                          |
| Radiador                                 | 10 Nm                                                                                                                    | AP1800 p. 104                                                          |

### 3.3 Elétrica, iluminação e instrumentação

| Componente                                              | Torque / observação                                                                                                                                        | Fonte                                                |
| ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| Motor de partida ao motor                               | **20 Nm** (referência da tabela AP; confirmar parafuso/versão na unidade)                                                                                  | AP1800 p. 104                                        |
| Correia de acessórios Poly-V                            | Aciona alternador e bomba d'água (e DH, se equipada); canais, comprimento e tensão conforme a correia/manual da unidade — não consolidados nas fontes      | ContiTech p. 19–20; Haynes; Rep. Gol G2              |
| Bateria e terminais                                     | Sistema nominal **12 V**; capacidade (Ah), dimensões e torque dos terminais conforme etiqueta/manual — conferir na unidade                                 | Manual do proprietário Gol 1995; Rep. Gol G2; Haynes |
| Lâmpadas (farol, lanternas, setas, ré, placa e interna) | Referências usuais H4 60/55 W, P21/5W, P21W, W5W e C5W em 12 V — confirmar tipo/tensão/potência na lâmpada instalada/manual da unidade                     | Manual do proprietário Gol 1995; Rep. Gol G2         |
| Boia de combustível                                     | Tanque **51 L** (fichas 1995; 47 L no manual argentino); resistência do sensor e pinagem conforme manual/diagrama da unidade — não consolidadas nas fontes | Fichas 1995; Rep. Gol G2                             |
| Alinhamento dos faróis e fusíveis                       | Critério de alinhamento, posições e amperagens dos fusíveis conforme manual/diagrama da unidade — confirmar antes de ajustar                               | Manual do proprietário Gol 1995; Rep. Gol G2; Haynes |

## 4. Sincronismo e correia dentada

Procedimento resumido (ContiTech p. 19–21; Haynes 2C•18–19; Rep. Gol G2 p. 66–67):

1. Posicione o volante em **OT** (cilindro 1 em PMS no fim da compressão).
2. Confira a marca da polia do comando alinhada à referência na face superior do cabeçote e o rotor do distribuidor apontando para o cilindro 1.
3. Remova a correia de acessórios e a polia da bomba d'água; remova a polia do virabrequim (4 parafusos Allen) e a proteção inferior.
4. Solte a porca do tensor e retire a correia. Instale a nova começando pela polia do virabrequim, mantendo a parte frouxa junto ao tensor.
5. Tensione até a correia poder ser torcida cerca de 90° entre as polias do comando e intermediária; aperte a porca do tensor a **45 Nm**.
6. Dê **2 giros manuais completos** no motor e reconfira marcas e tensão. Monte o restante e confira o sincronismo antes de dar partida.
7. **Nunca** gire o virabrequim com a correia fora e o comando fora de fase: há risco de colisão pistão × válvula.

Peças: correia `056 109 119 A` / `026 109 119 C` (Z=121); tensor `026 109 243 E` + base `049 109 271`. A troca preventiva é recomendada por tempo/uso; referências de mercado citam **60.000 km**, mas os manuais consultados não fixam um intervalo único — verifique o estado e o histórico do veículo.

## 5. Diagnóstico rápido e inspeção

- **Sem regulagem de válvulas** (tuchos hidráulicos). Ruído de tucho: motor quente, 2500 rpm por 2 min; se persistir, medir a folga livre (máx. 0,1 mm) — Haynes 2C•19.
- **Falha de marcha lenta / consumo**: conferir sincronismo da correia (marcas OT/comando/rotor), entradas falsas de ar no coletor/mangueiras, sensor MAP e corpo de borboleta CFI; catálogo 2008 lista os componentes EEC-IV.
- **Superaquecimento**: termostato abre em 85–89 °C (gasolina); verificar bomba d'água (correia de acessórios), eletroventilador (interruptor térmico 90–95 °C liga / 93–97 °C desliga no AP-600), radiador e mistura 40/60.
- **Pressão de óleo**: mínima 2,0 bar a 2000 rpm/80 °C; pressão baixa pode ser bomba, filtro obstruído ou folga excessiva nos mancais.
- **Vazamento de óleo**: distinguir tampa de válvulas (10 Nm, junta seca), cárter (20 Nm, junta seca), retentores e bujão (30 Nm, anel novo).

## 6. O que ainda depende de conferência no veículo (não do mecânico)

- Etiqueta do modelo/código 505 base × variante `+MMX`/`+658` (afeta tampa, cabeçote, válvulas e comando). Potência já confirmada pelo CRV: **81 cv**.
- Inspeção visual: direção hidráulica? ar-condicionado? catalisador e sonda lambda presentes? fabricante gravado na central/corpo de borboleta?
- Conferir no motor o código UNC gravado e a marcação do bloco (11 azul / 22 rosa).
- Fotos e medidas do motor real para o mapa do cofre e modelagem 3D.

## 7. O que fica para oficina especializada / mecânico (último caso)

- Retífica, troca de guias/retentores de válvula, usinagem e montagem interna do bloco/cabeçote.
- Divergências que só o manual da unidade resolve: torque da tampa de válvulas (10 × 15 Nm), parafuso da engrenagem do virabrequim (90 Nm + 1/2 volta × 200 Nm) e porcas de biela (43–51 Nm × 30 Nm + 90°).
- Validação prática de segurança de qualquer intervenção que você não se sinta confortável em executar; o objetivo do projeto é justamente evitar desmontar o carro de uso diário.
