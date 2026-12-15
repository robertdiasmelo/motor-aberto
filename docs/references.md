# Referências do projeto

Catálogos, manuais e links úteis para o Gol CLi 1.6 1995 (G2/AB9, AP-1600, código UNC). A ideia é ter uma visão única de **o que já temos, o que vale comprar e o que cada fonte cobre**.

> Regra: material pago ou proprietário entra apenas como **referência privada**. Não versionamos o PDF, não publicamos as pranchas e não copiamos os desenhos para o app. Fatos (número OEM, nome, aplicação, dimensão) podem ser registrados com citação.

## Catálogos de peças Gol G2

| Fonte                                               | Formato           | Preço | Cobertura                                                                                                                                                                               | Prós                                                                                               | Contras                                                                         | Status                    |
| --------------------------------------------------- | ----------------- | ----- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | ------------------------- |
| **Catálogo & Serviço**                              | PDF 1.832 páginas | R$ 40 | Gol/Saveiro G2 1994–2002; AP 8V; CFI; grupos 103-10, 103-50, 105-10, 107-10, 109-10, 115-10, 121-10, 133-41/133-60, 199-10, 253-60                                                      | **PDF pesquisável**, grupos completos, “sem marca d’água”; fonte do cárter e do bujão              | Mais caro; menos páginas; menos atualizado                                      | **Adquirido**             |
| **Catálogo Gol/Saveiro 1994–2002 (Edição 06/2008)** | PDF 2.124 páginas | —     | Gol/Saveiro 30.05.94–31.05.02; **todos os sistemas** (motor, arrefecimento, alimentação, ignição, injeção, escape, embreagem, câmbio, suspensão, freios, direção, elétrica, carroceria) | Mais atualizado; **código do motor no número** (ex.: `UNC/ 103011/12/11`); mais grupos e variantes | Grupos AP do motor com algumas omissões (cárter/junta/bujão); ainda sem torques | **Adquirido** (`manual/`) |
| **BrunoManuais**                                    | PDF 2.120 páginas | R$ 21 | Gol/Saveiro G2 1994–2002; vista explodida, ordem de montagem, código, descrição, uso e data                                                                                             | Mais barato                                                                                        | Provavelmente o mesmo conteúdo do arquivo de 2.124 páginas                      | Não é necessário comprar  |
| **Manual de Mecânica**                              | PDF 2.120 páginas | R$ 21 | Mesma descrição e mesma imagem do BrunoManuais                                                                                                                                          | Mais barato                                                                                        | Provavelmente o mesmo arquivo                                                   | Não é necessário comprar  |

**Situação:** os dois primeiros catálogos estão em `manual/` (ignorado pelo Git). O de **2.124 páginas (Edição 06/2008)** é o equivalente mais completo aos anúncios de 2.120 páginas; não é preciso comprar BrunoManuais/Manual de Mecânica.

**O que foi extraído:** números OEM do grupo AP usando a aplicação **GOL 2 PORTAS 505 (01/09/94–30/09/96)** como referência, cruzando os dois catálogos. Tudo entra como rascunho até a validação pela VIN/ano; a revisão por fontes técnicas foi feita em 15/12/2026 (ver [technical-data.md](technical-data.md)).

## Números OEM extraídos dos catálogos (rascunho)

Aplicação de referência: **GOL 2 PORTAS 505 base (1994–1996)**. Confirmar pela VIN/ano, pelo código da etiqueta e com o mecânico antes de comprar.

| Peça                     | OEM nos catálogos                                                                                                                                   | Grupo  |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| Bloco do motor           | `027 103 011 12` (11 azul / 22 rosa); 2008: `UNC 103 011 12 11` / `UNC 103 011 12 22`                                                               | 103-10 |
| Cárter                   | `048 103 601 1` (1º catálogo; ver ressalva abaixo)                                                                                                  | 103-10 |
| Bujão do cárter          | `N 908 560 01` (M14x1,5) + anel `N 013 849 2` (A14x20)                                                                                              | 103-10 |
| Junta do cárter          | `026 103 609 2` (a partir de 26/02/96) / `041 103 609` (até 25/02/96)                                                                               | 103-10 |
| Cabeçote                 | `026 103 351 10`; 505+MMX/ARG usa `051 103 351 B` / `C` (C = válvulas 7 mm, 4 mancais)                                                              | 103-50 |
| Junta do cabeçote        | `050 103 383 A` (metálica, ambos os catálogos); 1º também lista `026 103 383 3` (cancelada, alt. `026 103 383 1`)                                   | 103-50 |
| Parafusos do cabeçote    | `049 103 385 A` (10 un., M11x1,5x100, até 30/04/95) / `049 103 385 3` (10 un., lenticular, a partir de 01/05/95)                                    | 103-50 |
| Tampa de válvulas        | `026 103 469 26` CTR (505 base); `027 103 469 B` só 505+MMX/ARG                                                                                     | 103-50 |
| Junta da tampa           | `026 103 483 1` (até 05/02/96) / `026 103 483 2` (a partir de 06/02/96); `051 103 483 A` só 505+MMX                                                 | 103-50 |
| Comando de válvulas      | `026 109 101 12` USI (505 base); `026 109 101 AK` (505+MMX)                                                                                         | 109-10 |
| Válvulas                 | Admissão `035 109 601 G` (x4); escape `026 109 611 A` (x4); haste 8 mm (`026 109 675`)                                                              | 109-10 |
| Tensor                   | `026 109 243 E` (rolo tensor) + base `049 109 271`                                                                                                  | 109-10 |
| Correia dentada          | `026 109 119 C` e `056 109 119 A` (Z=121); `026 109 119 D` cancelada no 1º catálogo                                                                 | 109-10 |
| Virabrequim              | `026 105 101 3`; mancais STD `ZBA 198 451 A` / `SPA 198 451 A`; parafuso da polia `026 105 229`                                                     | 105-10 |
| Pistão                   | `026 107 103 12` (11 azul 80,985 / 22 rosa 81,005 STD; x4); anéis `SPA 198 181` / `ZBC 198 181 A`                                                   | 107-10 |
| Biela                    | `026 105 401 B` (x4); parafusos `026 105 425 1`, porcas `026 105 427`, bucha `026 105 431 D`                                                        | 105-10 |
| Bomba de óleo            | `026 115 105 A`; 505+MMX `026 115 105 E` (cancelada); tampa `026 115 151 3`                                                                         | 115-10 |
| Filtro de óleo           | `026 115 561 3`; alternativa `SPA 115 561` (“BR.”)                                                                                                  | 115-10 |
| Vareta de óleo           | `026 115 611 4`; tubo `026 103 634 3`                                                                                                               | 115-10 |
| Bomba d'água             | `026 121 035` (carcaça) + `026 121 005 Q` (tampa); com direção hidráulica: `026 121 005 N`                                                          | 121-10 |
| Coletor de admissão      | `026 129 711 16`; juntas `026 129 717 G` / `H`                                                                                                      | 133-41 |
| Corpo de borboleta / CFI | `026 133 063 43` (base) + `026 198 065 2` (unidade superior) + `026 133 065 5` (tampa, cancelada); inferior `026 198 067 1`, flange `026 133 760 3` | 133-60 |
| Coletor de escape        | `026 129 587 13` (até 02/04/95) / `026 129 587 16` (a partir de 03/04/95); juntas `056 129 589 D`                                                   | 133-41 |
| Coxim do motor           | `377 199 381 E` (LE) / `377 199 382 E` (LD); suporte diant. `377 199 331 C`, batente `307 199 415 3`                                                | 199-10 |
| Volante do motor         | `026 105 269 E` (2008); `ZBA 105 269 D` cancelada; 1º catálogo também listava `026 105 269 2`                                                       | 105-10 |

> **Ressalva do cárter:** o catálogo de 1.832 páginas lista `048 103 601 1`, a junta do cárter e o bujão/anel para **505/529** no grupo 103-10. O catálogo 2008 não repete essas linhas no grupo AP (repete o cárter, `041 103 609` e o bujão `N 908 560 01` no grupo 103-20, diesel 1.6L `222`). Manter os OEMs do 1º catálogo e confirmar no motor.

## Segundo catálogo (Edição 06/2008): o que acrescenta

O arquivo `manual/catalogo_pecas_vw_gol_saveiro_1994_2002.pdf` tem **2.124 páginas** e cobre **30.05.94–31.05.02**. Ele foi cruzado com o catálogo de 1.832 páginas.

### Descobertas principais

- **Código do motor no número:** o bloco aparece como `UNC/ 103011/12/11` (azul) e `UNC/ 103011/12/22` (rosa) para a 505, confirmando o código **UNC**.
- **Motor completo/parcial:** `026 100 066 50` (motor completo AP 1.6L CFI) e `026 100 031 47` (motor parcial AP 1.6L CFI) para a 505.
- **Variantes da 505:** o catálogo separa **505 base** de `505+MMX`, `505+658`, `505+083+658`, `505+573+658+624`. A tampa de válvulas, válvulas, cabeçote, comando e bomba de óleo mudam nas variantes `+MMX`/`ARG`; polias e suportes mudam com `+658` — confirmar a etiqueta do veículo.
- **Válvulas (base 505):** admissão `035 109 601 G` (x4), escape `026 109 611 A` (x4), haste de **8 mm**, retentores `026 109 675` (x8). A `505+MMX` usa cabeçote `051 103 351 C` com válvulas de **7 mm** e retentores `027 109 675 C`.
- **Correia dentada:** o 2008 lista `026 109 119 C` e `056 109 119 A` (Z=121) para 505/529; a `026 109 119 D` do 1º catálogo está cancelada.
- **Volante:** o 2008 marca `ZBA 105 269 D` como cancelada e lista `026 105 269 E` para 505/529; o 1º catálogo também listava `026 105 269 2`.
- **Bujão do cárter:** confirmado no 1º catálogo (103-10, refs. 27–28) como `N 908 560 01` + anel `N 013 849 2` para 505/529.
- **Injeção e ignição:** o catálogo descreve a central como **`377 906 021 BE` — UNIDADE D/ COMANDO EEC-IV** (cancelada), o relé como **`325 911 261 4` — RELÉ EEC-IV CFI**, o distribuidor como **Bosch `026 905 215 32`**, o módulo de ignição como **`377 907 401` — DIGNITION/TFI** (cancelado), o sensor de pressão como **`325 906 311 4`**, a sonda lambda como **`026 906 265 4`** e o catalisador como **`547 131 701`**.
- **Arrefecimento:** mangueiras, radiador `377 121 253 B`, termostato `056 121 113 D`, anel `026 121 119`, rotor `056 121 021`, polia `026 121 031 D`, cubo `068 121 033 3`, mancal `026 119 111 1`.
- **Embreagem:** disco 190 mm `029 141 031 13` (LUK) / `029 141 031 9` (SACHS); platô `029 141 117 3` / `029 141 117 7`; jogo LUK `APS 198 015 B` / SACHS `APS 198 015 H`.
- **Alimentação/escape:** bomba de combustível `377 919 051 AD`, filtro `325 133 511 1`, reservatório de carvão ativado `377 201 801`, sensor lambda e catalisador citados acima.
- **Ignição:** velas NGK `026 905 999 18` (x4), bobina `547 905 105 B`, cabos `027 905 431 4` / `433 4` / `435 4` / `437 4`, tampa do distribuidor `026 905 207 2` / `027 905 207 A`, rotor `026 905 225 1`.
- **Alternador:** `026 903 015 45` (14V 34–90A Bosch) e `048 903 017` (14V 50–90A para ar-condicionado/direção hidráulica).
- **Partida:** motor de partida AP 8V no grupo 911-30 (componentes internos ZBC/ZBA).
- **Frota futura:** o catálogo cobre todos os sistemas do Gol/Saveiro (suspensão, freios, direção, câmbio, elétrica, carroceria, acabamento), útil para os próximos módulos.

### O que o catálogo **não** traz

- Torques, sequências de aperto, tolerâncias, capacidades (óleo, arrefecimento) e intervalo de manutenção.
- Procedimentos de reparo, diagnóstico ou ferramentas especiais.
- Para isso ainda é necessário o **manual de reparações** (prioridade máxima) e a validação do mecânico.

## Manuais e fontes técnicas online consultadas (15/12/2026)

Pesquisa feita para reduzir a dependência do mecânico revisor. Cópias locais dos PDFs ficam em `manual/` (ignorado pelo Git), apenas para consulta privada; não redistribuir.

| Fonte                                                                                                                                                                                             | O que cobre                                                                                                                                                                                                                                                                                                                                                                                                       | Confiabilidade e uso                                                                                                                             |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Manual Técnico — Motor AP 1800 (Treinamento de Serviço Volkswagen/Ford)** — [PDF](https://www.volkspage.net/technik/manuaisecatalogos/03/manual_ap1800.pdf)                                     | 101 p., PT-BR; mesma família EA827 do AP-1600. Páginas 99–104: especificações, folgas e tabela de torques (cabeçote 40 Nm + 60 Nm + 180°, cárter M6 20 Nm, bujão 30 Nm, engrenagem do virabrequim 90 Nm + 1/2 volta não reutilizável, comando/intermediária 80 Nm, tensor 45 Nm, velas 25 Nm); arrefecimento 6,0 L com aquecedor, mistura 40% aditivo `N-052.774-A060` / 60% água, termostato 85–89 °C (gasolina) | **Alta** para a família AP; conferir diferenças de cilindrada/ano. Foi a fonte principal dos torques de cabeçote/cárter/volante e de capacidades |
| **Manual de Reparación y Ajustes — Gol (AB9/Gol 95) — Editorial Cosmopolita** — [PDF](https://www.volkspage.net/technik/manuaisecatalogos/02/manualdereparacionysjustes_vwgolg2.pdf)              | 388 p., ES, digitalizado; motores AP 1.6/1.8/2.0, injeção CFI/EFI e Gol 95. Identifica o prefixo **UNC** e o comando `026 12` (p. 55); trazem torques (p. 53–56, 67–68), sequência de aperto do cabeçote (Fig. II.71, p. 67), dimensões de válvulas (p. 56), plano de manutenção (p. 360–364) e capacidades (p. 13)                                                                                               | **Média-alta** como referência de reparação (terceiro, não VW oficial); usado cruzado com AP1800 e Haynes                                        |
| **Haynes — VW Golf & Jetta Service and Repair Manual (Mk2, 1.6/1.8 8V EA827)** — [PDF](http://www.type17.net/type17_infos/doc/golf_2/Golf2_Repair_Manual.pdf)                                     | 310 p., EN; capítulo 2C com especificações e procedimentos do motor 1.6/1.8 8V: tampa de válvulas 10 Nm, cárter 20 Nm sem adesivo, bujão 30 Nm, tensor 45 Nm, bomba d'água 20 Nm, tuchos hidráulicos sem regulagem (folga livre máx. 0,1 mm), pressão de óleo mín. 2,0 bar a 2000 rpm/80 °C                                                                                                                       | **Alta** para a família EA827, mas é Golf Mk2 transverso (não Gol); capacidades específicas do Golf não foram transplantadas para o Gol          |
| **Continental ContiTech — Manual Técnico de Correias Dentadas (Brasil, 2015)** — [PDF](http://www.lacarolamentos.com.br/admin/wp-content/uploads/2016/06/manual-tecnico-correias-automotivas.pdf) | Seção AP 1.6/1.8/2.0 8V (p. 19–21): sincronismo (OT no volante, marca do comando, rotor no cilindro 1), remoção da correia do alternador e polia da bomba d'água, polia do virabrequim com 4 parafusos Allen, tensão por flexão (~90°), 2 giros de conferência; confirma `056 109 119 A`                                                                                                                          | **Alta** (fabricante de correias); não traz intervalo de troca em km                                                                             |
| **Revista O Mecânico — Troca da bomba d'água do Gol AP 1.6 8V (apoio SKF)** — [artigo](https://omecanico.com.br/troca-da-bomba-dagua-do-volkswagen-gol)                                           | Gol 1997 AP 1.6 8V: bomba d'água acionada pela correia de acessórios, remoção da polia, sem selante líquido na junta, aperto gradual e cruzado                                                                                                                                                                                                                                                                    | **Média-alta** (publicação técnica + SKF); ano 1997, mesma arquitetura AP 8V                                                                     |
| **Manual de Instruções Gol G2 (edição não datada)** — [PDF](https://onlycars.com.br/wp-content/uploads/2024/02/manual-proprietario-gol-bola-g2-vw.pdf)                                            | 144 p., PT-BR; seções 7-02 a 7-15. A seção 7-02 descreve injeção multiponto digital e catalisador, indicando edição de G2 posterior — **não é o manual do CFI 1995**                                                                                                                                                                                                                                              | **Baixa para valores específicos do 1995**; usada só para estrutura/consultas gerais                                                             |
| **HP do Passat — Motor AP-600** — [ficha](https://www.hpdopassat.com.br/motor-ap-600)                                                                                                             | Ficha detalhada do AP-600 1.6 (EA827): 3,0/3,5 L de óleo, arrefecimento 5,4 L (sem ar-quente) / 6,1 L (com ar-quente), termostato 78–82 °C, velas e compressão                                                                                                                                                                                                                                                    | **Média** (ficha técnica de referência); motor carburado, usar como contraprova                                                                  |
| **CRV do veículo** (documento do proprietário)                                                                                                                                                    | Campo CAP/POT/CIL.: **POT 081CV** — confirma a potência de **81 cv** desta unidade; identificadores privados não são versionados                                                                                                                                                                                                                                                                                  | **Alta** (documento oficial da unidade); prevalece sobre as fichas públicas (76 cv, 79 cv DIN, 72 cv)                                            |
| **Fichas públicas do Gol CLi 1.6 1995/1996** — Carros na Web, Ficha Completa, Turbo Notícias                                                                                                      | 76 cv a 5.500 rpm, 12,3 kgfm a 3.500 rpm, taxa 10:1, tuchos hidráulicos, 81 × 77,4 mm, 1.596 cm³, tanque 51 L, peso ~945 kg                                                                                                                                                                                                                                                                                       | **Média** (agregadores de fichas); divergem do CRV desta unidade (81 cv), do manual argentino (79 cv) e da Volda (72 cv)                         |
| **Tabela de medidas e torques AP (VIP Racing/Área Técnica, cópia Scribd)** — [documento](https://pt.scribd.com/document/692163418/Medidas-de-montagem-e-torque-de-aperto-para-Motores-AP)         | Compilação brasileira de medidas e torques dos motores AP 1.6/1.8/2.0: compressão 10–12 bar (gasolina), folgas, torque da tampa de válvulas 15 Nm, polia da bomba d'água 20 Nm                                                                                                                                                                                                                                    | **Baixa/média** (compilação de oficina, sem autoria primária); usada como contraprova e para registrar divergências (ex.: tampa 10 × 15 Nm)      |
| **Ficha Completa — Volkswagen Gol CLi 1.6 1995** — [ficha](https://www.fichacompleta.com.br/carros/volkswagen/gol-cli-1-6-1995)                                                                   | Dimensões 3.807 × 1.647 × 1.411 mm, entre-eixos 2.468 mm, bitolas 1.388/1.384 mm, pneus 175/70 R13 e tanque 51 L                                                                                                                                                                                                                                                                                                  | **Média** (agregador); coerente com o vehicle.json e com as demais fichas                                                                        |
| **bind.lt — Volkswagen Gol G2 1.0/2.0** — [ficha 1.0](https://bind.lt/en/technical-specifications/volkswagen/gol/g2/hatchback/1-0-mt-54-hp)                                                       | Bitolas 1.388/1.384 mm, entre-eixos 2.468 mm e vão livre 120 mm para a plataforma G2                                                                                                                                                                                                                                                                                                                              | **Média** (agregador); usada para o vão livre, com ressalva de conferência na unidade                                                            |
| **getoutlines — blueprint Gol G2 GTI 1996 2 portas (autoria: ____Cristian.-)** — [desenho](https://getoutlines.com/blueprints/6885/1996-volkswagen-volkswagen-gol-g2-gti-2-door-hatch-blueprints) | Vistas lateral, frente, traseira e superior para referência da silhueta do G2; licença CC BY 4.0                                                                                                                                                                                                                                                                                                                  | **Visual**; o GTI tem detalhes diferentes do CLi. A imagem não é redistribuída no repo; serviu apenas para calibrar o blockout original          |
| **Guia técnico de rodas VW Gol G2 Bola** — [guia](https://rodasdeligaleve.com.br/blog/post/guia-tecnico-cb-57-1-furacao-4x100-offset-rodas-pneus-vw-gol-g2-bola-1994-2002)                        | Furação 4×100, cubo 57,1 mm, rosca M12×1,5 e offset de referência ET38                                                                                                                                                                                                                                                                                                                                            | **Média** (guia de aftermarket); usada para detalhar as rodas do blockout                                                                        |
| **Manual do Óleo — tabela do Volkswagen Gol** — [página](https://www.manualdooleo.com.br/tabela-oleo/volkswagen/gol)                                                                              | Gol 1.6 8V EFI gasolina 1995–1996: 3,5 L, 15W-40 semissintético/mineral ou 20W-50 mineral, API SL ou superior                                                                                                                                                                                                                                                                                                     | **Média** (agregador que declara usar manuais oficiais); coerente com a capacidade de 3,5 L dos manuais                                          |

**Como usar:** os dados consolidados, com páginas e divergências, estão em [technical-data.md](technical-data.md). Em caso de conflito entre fontes, o valor do manual específico da unidade prevalece; o mecânico fica reservado para usinagem/retífica, dúvidas de segurança e divergências que o manual da unidade não esclareça.

## Catálogos online gratuitos

| Fonte                      | O que cobre                                                                                                     | Como usar                                                                                      |
| -------------------------- | --------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| **MS Motorservice Catweb** | Componentes de motor (válvulas, pistões, bronzinas, juntas, bombas), referência cruzada, dimensões e aplicações | Conferir dimensões e equivalências (Mahle, Metal Leve, Eaton etc.) antes de modelar ou comprar |
| **Volda**                  | Homocinéticas, pivôs, semi-eixos, axiais, trizetas, bieletas e terminais de direção                             | Módulo futuro de suspensão/direção; também confirma aplicações do Gol G2 UNC                   |

### Exemplos já consultados

- **Catweb — válvula de admissão 50017826**
  - Medida: 37,95 × 7,96 × 91,4 × 45° (haste de ~8 mm, compatível com a família AP 8V da 505 base)
  - Referências: Mahle/Metal Leve VA0590066, Eaton VS4762
  - Aplicações: AP 1.6/1.8 (Ford Escort, VW Gol G1 etc.)
  - **Atenção:** ainda não confirmei a aplicação exata do Gol G2 UNC; usar como referência cruzada, não como verdade absoluta.
- **Volda — Pivô PI173**
  - A lista de aplicações inclui **GOL G-2 IE/MI AP 1600 UNC 72CV GASOLINA 1995–1997**.
  - Também lista **PARATI G-2 CLI/ATLI AP 1600 UNC 72CV 1995–1996**.
  - **Descoberta importante:** a Volda lista o UNC com **72 cv**, enquanto o proprietário informa **81 cv**. Isso precisa ser confirmado com o manual/CRV/mecânico. Não alterar a ficha sem evidência.

## Manuais

| Fonte                               | O que cobre                                         | Status                                                          |
| ----------------------------------- | --------------------------------------------------- | --------------------------------------------------------------- |
| **Manual do proprietário Gol 1995** | Ficha, manutenção básica, fusíveis, fluidos         | A obter                                                         |
| **Manual de reparações Gol AP**     | Torques, sequências, tolerâncias, diagnóstico       | **Prioridade máxima** — os catálogos de peças não trazem torque |
| **Mecânico parceiro**               | Validação prática de peças, procedimentos e torques | Já temos o contato                                              |

## Fichas técnicas web

- Carros na Web — Gol CLi 1.6 1995
- Ficha Completa — Gol CLi 1.6 1995
- Turbo Notícias — Gol CLi/CL 1.6 1995

Usadas para a ficha pública do veículo. Não cobrem peças, torques ou procedimentos.

## Ordem de prioridade

1. **Manual de reparações / manuais técnicos** — torques, folgas e procedimentos; os manuais AP 1800, Gol G2 e Haynes já cobrem o essencial.
2. **Catálogos de peças** — números OEM, vistas explodidas, aplicações e variantes.
3. **Catweb/Volda** — referência cruzada e dimensões, de graça.
4. **Fotos do carro real** — para o mapa do cofre, conferência física e modelagem.
5. **Peças usadas** — para fotogrametria e conferência física.
6. **Mecânico revisor** — último caso: retífica/usinagem, dúvidas de segurança ou divergência que o manual da unidade não resolva.

## Cuidado legal

- Os catálogos pagos são compilações de terceiros; não temos confirmação de licença de redistribuição.
- Use-os para **conferir fatos** e citar página/grupo; não copie as pranchas.
- O app público deve ter **3D, textos e ilustrações próprios**.
- Se o projeto virar comercial, vale consultar um advogado ou buscar uma licença oficial.

## Banco de imagens de referência (local)

As imagens baixadas pelo proprietário ficam em `manual/images/` (pasta ignorada pelo Git; não redistribuir). O índice completo, com nomes normalizados, séries e uso recomendado, está em `manual/images/INDEX.md`.

- **Fotos reais do Gol G2 2 portas** em três séries principais: prata CLi 1.6, azul (anúncio/showroom) e vinho (anúncio), além de fotos de cofre, interior, detalhes e parte inferior.
- **Referências de maior valor para a carroceria:** perfis laterais `exterior-side-left-01.jpg`, `exterior-side-right-01.jpg`, `exterior-side-left-02.jpg` e `exterior-side-right-02.jpg`; frentes `exterior-front-01.jpg`, `exterior-front-02.jpg`, `exterior-front-03.jpg`; traseiras `exterior-rear-01.jpg`, `exterior-rear-02.jpg` e `exterior-rear-detail-01.jpg`.
- **Cofre do motor:** `engine-bay-01.jpg` a `engine-bay-11.jpg` (atenção: algumas fotos são de versões/anos diferentes do G2; o filtro de ar redondo e o layout longitudinal do AP aparecem em várias).
- **Detalhes e parte inferior:** tampa de combustível, estepe 175/70 R13, caixa de roda traseira, tanque de combustível, linha de escape e assoalho.
- **Imagens geradas pelo Gemini:** `gemini-exploded-engine-parts-es.jpeg` (diagrama explodido com rótulos em espanhol) e `gemini-red-gol-front-engine-bay.jpeg` (frente/cofre de Gol vermelho). São referência **visual apenas**: servem para ideias de composição, layering e cores; não são fonte de medidas, peças, torques ou funcionamento. O diagrama tem imprecisões (por exemplo, filtro de ar oval em vez do redondo do CFI, rótulos e algumas formas genéricas).
- **Uso no blockout:** os perfis laterais confirmaram a proporção real da carroceria — cintura em ~0,93 m (≈66% de 1,411 m), base do teto em ~1,30 m, teto plano longo até a traseira (~x = −0,28 a +1,36 m) e porta traseira/hatch inclinada (~1,39 → 1,72 m). Isso corrigiu o modelo anterior, que tinha cintura alta (~1,16 m) e cabine curta/traseira fastback.
- **Privacidade:** as fotos podem mostrar placas de terceiros; ficam apenas locais e não entram em docs, build ou Git.\n
## Ativos 3D de terceiros e gerados

- **`gol-g2.glb` (carroceria do Gol G2 usada no viewer):** obra original [2000 Volkswagen Gol](https://sketchfab.com/3d-models/2000-volkswagen-gol-3cea48f13077441d9102f3ed39d0fd03), de **Car Simulator 2-Preview** (`playmode280513`), licenciada em **CC BY 4.0** (<https://creativecommons.org/licenses/by/4.0/>). Foi convertida para GLB, redimensionada para o comprimento de 3,807 m do `vehicle.json`, teve a pintura alterada para vermelho com clearcoat, rodas/calotas pintadas de preto e malha separada em carroceria e rodas; a compressão é Meshopt. O crédito deve ser mantido em qualquer redistribuição.
- **`underbody.glb` (assoalho, escape, combustível, transmissão, suspensão e freios):** geometria procedural própria gerada por `tools/blender/build_underbody.py`, com coordenadas do Gol G2 e peças separadas por `system.<id>`; licenciada sob CC BY-SA 4.0 como conteúdo do projeto.
- **`ap1600.glb` (motor AP-1600 detalhado):** geometria procedural própria gerada por `tools/blender/build_ap1600.py` (25 peças com nós `part.engine.*`, PBR e Meshopt), sob a licença CC BY-SA 4.0 do conteúdo do projeto. As dimensões de referência do AP (curso 77,4 mm, diâmetro 81 mm, espaçamento entre cilindros 91 mm) vieram de `docs/technical-data.md`; o modelo continua ilustrativo e não substitui medição ou desenho de engenharia.
