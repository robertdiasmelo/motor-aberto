# Perguntas em aberto e validação final

Checklist do módulo do motor AP-1600. Em **15/12/2026** a maior parte das dúvidas técnicas foi resolvida com fontes primárias e secundárias (detalhes e páginas em [technical-data.md](technical-data.md) e [references.md](references.md)). O que continua aberto é **conferência física/documental no veículo** ou **usinagem de precisão**; o mecânico revisor fica como último recurso (segurança, retífica e divergências que o manual da unidade não esclareça). Nada deve ser inventado: sem fonte ou confirmação física, fica pendente.

## Identificação e variante

- [x] Potência confirmada pelo **CRV do veículo: 81 cv** (campo POT — `081CV`). Fichas públicas de 1995/1996 listam 76 cv a 5.500 rpm, o manual argentino lista 79 cv DIN e a Volda lista 72 cv para o UNC; a divergência fica registrada, mas prevalece o documento da unidade (81 cv). Torque de referência: 12,3 kgfm a 3.500 rpm (fichas).
- [x] Código do motor **UNC** confirmado no catálogo 2008 (`UNC 103 011 12 11/22`) e no manual de reparação Gol (prefixo UNC, comando `026 12`). O número completo do motor não é versionado.
- [x] Aplicação do catálogo para a 505 é **gasolina, injeção CFI monoponto com central EEC-IV** `377 906 021 BE` (cancelada), relé `325 911 261 4`, distribuidor Bosch `026 905 215 32`, módulo TFI/Dignition `377 907 401` (cancelado). Confirmar visualmente o fabricante gravado na central e no corpo de borboleta apenas se for trocar alguma peça.
- [x] O catálogo 2008 separa `505 base` de `505+MMX`, `505+658`, `505+083+658`, `505+573+658+624`. Pela faixa de aplicação (505 base 01/09/94–30/09/96), a unidade 1995 se enquadra na **505 base**. Conferir a etiqueta do veículo/CRV antes de comprar peças que mudam nas variantes (`+MMX/+658`: tampa de válvulas, cabeçote, válvulas, comando, bomba de óleo).
- [x] Válvulas da 505 base confirmadas no catálogo 2008: admissão `035 109 601 G` (x4), escape `026 109 611 A` (x4), haste de 8 mm, retentores `026 109 675`. Dimensões conferem com a família AP 8V (Ø38/Ø33 mm, haste ~7,96/~7,94 mm, sede 45°). A referência Catweb 50017826 tem medidas compatíveis (~37,95 × 7,96 × 91,4 mm), mas a compra deve usar o OEM do catálogo da 505 base.
- [ ] Confirmar o pivô **PI173** (Volda) e a aplicação no Gol G2 — pertence ao futuro módulo de suspensão/direção; não bloqueia o motor.
- [ ] Conferir visualmente: 2 portas (confirmado pelo proprietário), direção hidráulica e ar-condicionado. A tampa da bomba d'água muda com DH (`026 121 005 N` com DH × `026 121 005 Q` sem DH).
- [ ] Confirmar visualmente a presença física de catalisador e sonda lambda no veículo (listados no catálogo para a 505; podem ter sido removidos/adaptados).

## Torques e sequências

- [x] Torque da tampa de válvulas: **10 Nm em cruz** (Haynes 1.6/1.8 8V). Há tabela brasileira citando 15 Nm; adotar 10 Nm e não deformar a tampa de alumínio (anotado no procedimento).
- [x] Torque do bujão do cárter: **30 Nm** com anel novo `N 013 849 2` (manual técnico AP 1800 p. 104; manual de reparação Gol p. 68; Haynes).
- [x] Torque dos parafusos do cárter: **20 Nm** (M6), em cruz e em duas etapas (manual técnico AP 1800 p. 104; manual de reparação Gol p. 68; Haynes).
- [x] Torque e sequência dos parafusos do cabeçote: **40 Nm → 60 Nm → 180°** com motor frio, em 3 etapas; sequência na Fig. II.71 (p. 67 do manual de reparação Gol), de dentro para fora. Fontes: manual técnico AP 1800 p. 88/104, manual de reparação Gol p. 55/67, Haynes 2C•4.
- [x] Os parafusos do cabeçote são de torque (stretch) e de **uso único**: nunca reutilizar (manual técnico AP 1800 p. 88; Haynes 2C•18). Também são de uso único os parafusos do volante (65–80 Nm) e o parafuso da engrenagem do virabrequim (90 Nm + 1/2 volta, AP1800 p. 104).
- [ ] Torque do parafuso da engrenagem do virabrequim: **divergência** — manual técnico AP 1800 p. 104: 90 Nm + 1/2 volta (não reutilizar); Haynes Golf Mk2 1.6/1.8 8V: 200 Nm. Confirmar no manual específico da unidade antes de mexer nesse parafuso.
- [x] Torque do tensor da correia dentada: **45 Nm** (porca M10; AP1800 p. 104; manual de reparação Gol p. 53; Haynes). Conferir tensão torcendo ~90° entre as polias e dar 2 giros manuais.
- [x] Torque das velas: **25 Nm** (rosca M14×1,25; manual técnico AP 1800 p. 100; tabela de torques AP).
- [x] Torques dos coxins (AP1800 p. 104): coxim lateral direito — porcas 33–45 Nm, à saia do para-lama 40–50 Nm, suporte ao bloco 50–60 Nm; coxim dianteiro — porcas 33–45 Nm, suporte ao bloco 80–100 Nm, à travessa 40–50 Nm; coxim dianteiro ao bloco 35 Nm.
- [ ] Porcas de biela: **divergência** — AP1800 p. 104: 43–51 Nm; Haynes Golf 1.6/1.8 8V pós-1985: 30 Nm + 90° (parafuso elástico). Confirmar o tipo instalado se for abrir o motor.

## Materiais e especificações

- [x] Material da tampa de válvulas: **alumínio** (tampa original AP 8V e peças de reposição em alumínio fundido).
- [x] Material dos coletores: admissão em **alumínio**; escape em **ferro fundido**.
- [x] Tipo de junta do cabeçote: **metálica** — `050 103 383 A` para a 505 base (catálogo 2008); montar com a legenda OBEN/TOP para cima.
- [x] Capacidade e especificação do óleo: **3,0 L sem filtro / 3,5 L com filtro**; 1995/1996 1.6 8V EFI gasolina: 15W-40 semissintético/mineral ou 20W-50 mineral, **API SL ou superior** (manual de época cita 20W-40 API SE/SF; Haynes cita 15W/50 ou 20W/50). Troca de óleo e filtro a cada 10.000 km no plano do manual de reparação Gol (p. 360–362); uso severo pode exigir 5.000 km.
- [ ] Intervalo de troca da correia dentada: os manuais consultados não fixam um intervalo único (o plano do manual de reparação manda verificar as correias a cada 10.000 km); referências de mercado citam **60.000 km**. Conferir o livrete/manual do proprietário e o estado da correia. Aplicar o procedimento ContiTech de sincronismo e tensão (~90°).
- [x] Catálogo 2008 identifica correia `056 109 119 A` (Z=121) / `026 109 119 C` e rolo tensor `026 109 243 E` + base `049 109 271` para a 505; a `026 109 119 D` do 1º catálogo está cancelada. ContiTech confirma `056 109 119 A` para Gol/Voyage/Saveiro/Parati AP 1.6/1.8/2.0.
- [x] A bomba d'água é acionada pela **correia de acessórios (Poly-V)**, não pela correia dentada (ContiTech p. 19–20; O Mecânico/SKF). Para acessar a correia dentada é preciso remover a correia de acessórios e a polia da bomba. Parafusos da bomba: 20 Nm; sem selante líquido na junta.
- [x] Tipo de fluido de arrefecimento e capacidade: **~6,0 L com aquecedor** (AP1800 p. 103; 6,2 L no manual Gol 95; 6,3 L no Golf Mk2; 5,4/6,1 L no AP-600); mistura **40% aditivo VW `N-052.774-A060` (ou equivalente G11) + 60% água**; termostato 85–89 °C (gasolina). Conferir nível após sangria.
- [x] Câmbio manual 5 marchas: 2,0 L, SAE 80 ou 80W-90 API GL-5 (manual de reparação Gol p. 13–14). Fluido de freio DOT 4 (0,34 L).

## Peças e números

- [x] Números OEM das 25 peças extraídos e cruzados nos catálogos VW de 1.832 páginas e de 2.124 páginas (Edição 06/2008) — em rascunho.
- [x] Código do motor **UNC** confirmado no catálogo 2008 pelo número do bloco `UNC 103 011 12 11/22` para a aplicação **505**.
- [ ] Validar pela VIN/ano/etiqueta os OEMs principais antes de comprar: bloco `027 103 011 12`, cabeçote `026 103 351 10`, junta `050 103 383 A`, virabrequim `026 105 101 3`, pistão `026 107 103 12`, biela `026 105 401 B`, comando `026 109 101 12`, correia `026 109 119 C` / `056 109 119 A`, válvulas `035 109 601 G` + `026 109 611 A`, bujão `N 908 560 01` + anel `N 013 849 2`, volante `026 105 269 E`, CFI `026 133 063 43`.
- [x] Confirmar as peças que mudam por data: junta do cárter (`041 103 609` até 25/02/96; `026 103 609 2` a partir de 26/02/96), junta do cabeçote (`050 103 383 A`), parafusos do cabeçote (`049 103 385 A` até 30/04/95; `049 103 385 3` a partir de 01/05/95), junta da tampa (`026 103 483 1` até 05/02/96; `026 103 483 2` a partir de 06/02/96), coletor de escape (`026 129 587 13` até 02/04/95; `026 129 587 16` a partir de 03/04/95). Conferir a data de produção na etiqueta/CRV.
- [x] Bujão do cárter e anel confirmados no catálogo de 1.832 páginas (103-10, refs. 27–28): `N 908 560 01` + `N 013 849 2` para 505/529; torque 30 Nm.
- [x] Peças de desgaste: correia + tensor, filtro de óleo, junta da tampa de válvulas, junta do cárter, anel do bujão, tampa/vedações da bomba d'água; trocar conforme inspeção. O manual AP1800 e o Haynes não classificam porcas de biela do AP1600 como uso único — ver divergência de torque acima.
- [x] Parafusos/porcas de uso único confirmados: parafusos do cabeçote (10), parafusos do volante, parafuso da engrenagem do virabrequim (AP1800 p. 104; Haynes 2C•18).
- [x] Juntas/vedantes: junta do cabeçote metálica; junta do cárter seca, sem adesivo (Haynes); junta da tampa de válvulas seca; junta da bomba d'água sem selante líquido no AP 1.6 (O Mecânico/SKF).

## Fotos e medidas

- [ ] Fotos do cofre: frontal, topo, lateral esquerda, lateral direita.
- [ ] Fotos aproximadas do cárter, bloco, cabeçote e tampa.
- [ ] Fotos dos códigos/números gravados (código UNC no bloco/etiqueta e etiqueta do modelo).
- [ ] Medidas aproximadas das peças principais (para modelagem 3D).
- [ ] Vídeo curto do motor em funcionamento (para referência sonora).

## Procedimentos

- [x] Passo a passo da troca da junta da tampa de válvulas atualizado com manual (torque 10 Nm, junta seca, aperto em cruz).
- [x] Passo a passo da troca da junta do cárter atualizado com manual (parafusos M6 20 Nm, bujão 30 Nm, junta seca, óleo 3,5 L com filtro).
- [x] Passo a passo da troca da correia dentada criado com sincronismo OT/comando/rotor, tensor 45 Nm, tensão ~90°, 2 giros de conferência e bomba d'água pela correia de acessórios (manual AP1800, manual de reparação Gol, Haynes e ContiTech).
- [ ] Conferência final no veículo físico (fotos/medidas) e, se possível, acompanhamento por quem já tenha feito o serviço; risco de segurança ou usinagem continuam com o mecânico.
- [ ] Apontar ferramentas especiais necessárias para serviços além dos três procedimentos atuais (ex.: contra-apoio para parafuso da polia do virabrequim, torquímetro angular para cabeçote).
- [ ] Apontar erros comuns que quebram a peça por serviço (base: manual AP1800/Haynes; ex.: reutilizar parafuso do cabeçote, girar motor com correia fora de fase, excesso de vedante no cárter).
- [x] Riscos de segurança principais estão registrados nos procedimentos (motor frio, cavaletes, descarte de óleo, não girar motor fora de fase).

## Regras

- Não desmontar o carro de uso diário para o levantamento. Usar CRV, manual, etiquetas, fotos, peças usadas e observação.
- Toda informação confirmada deve ser registrada com fonte e revisor no JSON.
- Informação não confirmada fica como `draft` e `confidence: low` ou `medium`; `reviewed` significa conferido contra fonte, `verified` só após validação física/humana.
- Mecânico revisor é o último caso: retífica/usinagem, dúvida de segurança ou divergência entre fontes que o manual da unidade não resolva.
