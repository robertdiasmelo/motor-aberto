# Perguntas para o mecânico revisor

Checklist para validar o módulo do motor AP-1600 com o mecânico parceiro. Marque cada item conforme for confirmado. Nada aqui deve ser inventado: se não houver fonte ou confirmação, fica pendente.

## Identificação e variante

- [ ] Confirmar potência de fábrica desta unidade: **81 cv** (proprietário) × **72 cv** (Volda, aplicação “GOL G-2 IE/MI AP 1600 UNC 72CV 1995–1997”) × 86 cv (algumas fontes para 1995).
- [ ] Confirmar o código do motor **UNC** e a decodificação do número (o número completo não é versionado).
- [ ] Confirmar se a aplicação do catálogo VW para o UNC é gasolina e qual a potência original.
- [ ] Confirmar o código/etiqueta da unidade: **505 base** ou variante `505+MMX`, `505+658`, `505+083+658`, `505+573+658+624` (o catálogo 2008 separa as variantes; tampa de válvulas, cabeçote e válvulas mudam).
- [ ] Confirmar se a válvula de admissão **50017826** (Catweb, haste ~8 mm) é a correta para o cabeçote AP 8V desta unidade; o catálogo 2008 indica `035 109 601 G` (admissão) e `026 109 611 A` (escape) para a 505 base.
- [ ] Confirmar o pivô **PI173** (Volda) e a aplicação no Gol G2 — módulo futuro de suspensão/direção.
- [ ] Confirmar se é 2 portas e se tem direção hidráulica (muda a tampa da bomba d'água: `026 121 005 N` com DH × `Q` sem DH) e ar-condicionado.
- [x] Sistema de injeção identificado no catálogo 2008 para a 505: CFI monoponto com central **EEC-IV** `377 906 021 BE` (cancelada), relé **EEC-IV CFI** `325 911 261 4`, distribuidor Bosch `026 905 215 32` e módulo TFI/Dignition `377 907 401` (cancelado).
- [ ] Confirmar no veículo o fabricante gravado na central e no corpo de borboleta (o catálogo usa a designação EEC-IV, mas não traz o fabricante do corpo).
- [x] Catálogo 2008 lista sonda lambda `026 906 265 4` e catalisador `547 131 701` para a 505.
- [ ] Confirmar a presença física de catalisador e sonda lambda no veículo (podem ter sido removidos/adaptados).

## Torques e sequências

- [ ] Torque dos parafusos da tampa de válvulas.
- [ ] Torque do bujão do cárter.
- [ ] Torque dos parafusos do cárter.
- [ ] Torque e sequência dos parafusos do cabeçote.
- [ ] Os parafusos do cabeçote são de torque (stretch/uso único)?
- [ ] Torque da polia do virabrequim.
- [ ] Torque do tensor da correia dentada.
- [ ] Torque das velas.
- [ ] Torque dos coxins.

## Materiais e especificações

- [ ] Material da tampa de válvulas (alumínio ou plástico).
- [ ] Material do coletor de admissão e do coletor de escape.
- [ ] Tipo de junta do cabeçote (composta, MLS, etc.).
- [ ] Capacidade e especificação do óleo do motor.
- [ ] Intervalo de troca da correia dentada.
- [x] Catálogo 2008 identifica correia `056 109 119 A` (Z=121) / `026 109 119 C` e rolo tensor `026 109 243 E` + base `049 109 271` para a 505; a `026 109 119 D` do 1º catálogo está cancelada.
- [ ] A bomba d'água é acionada pela correia dentada?
- [ ] Tipo de fluido de arrefecimento e capacidade.

## Peças e números

- [x] Números OEM das 25 peças extraídos e cruzados nos catálogos VW de 1.832 páginas e de 2.124 páginas (Edição 06/2008) — em rascunho.
- [x] Código do motor **UNC** confirmado no catálogo 2008 pelo número do bloco `UNC 103 011 12 11/22` para a aplicação **505**.
- [ ] Confirmar que o código de modelo **505** do catálogo corresponde à sua unidade (Gol 2 portas 1.6 1995) e se é 505 base ou variante (+MMX/+658/etc.).
- [ ] Validar pela VIN/ano os OEMs principais: bloco `027 103 011 12`, cabeçote `026 103 351 10`, junta `050 103 383 A`, virabrequim `026 105 101 3`, pistão `026 107 103 12`, biela `026 105 401 B`, comando `026 109 101 12`, correia `026 109 119 C` / `056 109 119 A`, válvulas `035 109 601 G` + `026 109 611 A`, bujão `N 908 560 01`, volante `026 105 269 E`, CFI `026 133 063 43`.
- [ ] Confirmar as peças que mudam por data: junta do cárter, junta do cabeçote, parafusos do cabeçote, junta da tampa, coletor de escape.
- [x] Bujão do cárter e anel confirmados no catálogo de 1.832 páginas (103-10, refs. 27–28): `N 908 560 01` + `N 013 849 2` para 505/529; o catálogo 2008 não repete o cárter no grupo AP, então confirmar no motor.
- [ ] Quais peças são de desgaste e devem ser trocadas junto.
- [ ] Quais parafusos/porcas são de uso único.
- [ ] Quais juntas/vedantes exigem produto específico.

## Fotos e medidas

- [ ] Fotos do cofre: frontal, topo, lateral esquerda, lateral direita.
- [ ] Fotos aproximadas do cárter, bloco, cabeçote e tampa.
- [ ] Fotos dos códigos/números gravados.
- [ ] Medidas aproximadas das peças principais.
- [ ] Vídeo curto do motor em funcionamento (para referência sonora).

## Procedimentos

- [ ] Validar o passo a passo da troca da junta da tampa de válvulas.
- [ ] Validar o passo a passo da troca da junta do cárter.
- [ ] Apontar ferramentas especiais necessárias.
- [ ] Apontar erros comuns que quebram a peça.
- [ ] Apontar riscos de segurança.

## Regras

- Não desmontar o carro de uso diário para o levantamento. Usar fotos, manual, peças usadas e observação.
- Toda informação confirmada deve ser registrada com fonte e revisor no JSON.
- Informação não confirmada fica como `draft` e `confidence: low` ou `medium`.
