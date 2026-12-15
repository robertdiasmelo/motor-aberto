# Volkswagen Gol CLi 1.6 1995

## Ficha pública

| Campo               | Valor                                                      |
| ------------------- | ---------------------------------------------------------- |
| Marca               | Volkswagen                                                 |
| Modelo              | Gol                                                        |
| Geração             | G2 (AB9) — “Gol Bola”                                      |
| Ano/modelo          | 1995                                                       |
| Versão              | CLi                                                        |
| Carroceria          | Hatch, 2 portas                                            |
| Cor                 | Vermelha                                                   |
| Combustível         | Gasolina                                                   |
| Motor               | AP-1600, código **UNC**                                    |
| Cilindrada          | 1.596 cm³                                                  |
| Cilindros           | 4 em linha                                                 |
| Válvulas            | 8 (2 por cilindro)                                         |
| Comando             | Único no cabeçote (SOHC), correia dentada                  |
| Bloco               | Ferro fundido                                              |
| Alimentação         | Injeção eletrônica monoponto (CFI/TBI, central EEC-IV)     |
| Potência            | 81 cv (confirmada pelo CRV — POT 081CV)                    |
| Torque              | 12,3 kgfm                                                  |
| Câmbio              | Manual de 5 marchas                                        |
| Tração              | Dianteira                                                  |
| Suspensão dianteira | Independente, McPherson                                    |
| Suspensão traseira  | Eixo de torção                                             |
| Freios dianteiros   | Disco sólido                                               |
| Freios traseiros    | Tambor                                                     |
| Pneus               | 175/70 R13                                                 |
| Dimensões           | 3.807 × 1.647 × 1.411 mm                                   |
| Entre-eixos         | 2.468 mm                                                   |
| Bitola dianteira    | 1.388 mm                                                   |
| Bitola traseira     | 1.384 mm                                                   |
| Vão livre do solo   | 120 mm (referência da plataforma G2; confirmar na unidade) |
| Peso                | ≈ 945 kg                                                   |

## Medidas usadas no blockout 3D

O viewer do carro completo usa o conteúdo público como fonte de verdade e converte as medidas para metros:

- comprimento **3,807 m**, largura **1,647 m**, altura **1,411 m** e entre-eixos **2,468 m**;
- bitolas **1,388 m** (dianteira) e **1,384 m** (traseira);
- pneu **175/70 R13**: largura 175 mm, diâmetro externo calculado de **575,2 mm** e aro de **330,2 mm**;
- furação **4×100**, cubo **57,1 mm** e offset de referência **ET38**;
- balanços do blockout: dianteiro aproximado de **760 mm** e traseiro de **579 mm**, calibrados pela silhueta de referência e pelo entre-eixos;
- solo do modelo em Y=0; frente em −X, traseira em +X e entrada de ar no lado +Z;
- **proporções da carroceria conferidas contra fotos reais do G2 2 portas** (banco local em `manual/images/`, índice em `manual/images/INDEX.md`): cintura dos vidros em ~**0,93 m** (≈66% da altura), base do teto em ~**1,30 m**, teto plano longo até a traseira e hatch inclinado (~x = −0,28 a +1,36 m no teto; ~1,39 → 1,72 m na tampa traseira);
- faróis retangulares integrados à grade preta, para-choques na cor da carroceria com lábio inferior escuro, lanternas verticais com seção inferior âmbar, friso lateral preto, maçanetas, tampa de combustível no lado direito (convenção do modelo), retrovisores na linha da cintura, antena no para-lama dianteiro esquerdo e rodas 13" com calotas metálicas.

A silhueta lateral/frontal/t superior foi baseada no blueprint do Gol G2 GTI 1996 de getoutlines (CC BY 4.0), usado apenas como referência visual — o GTI tem detalhes diferentes do CLi. As medidas vem do `vehicle.json`, da Ficha Completa e de referências técnicas da plataforma G2, além do banco local de fotos reais. O blockout continua ilustrativo e não substitui desenho de engenharia ou medição no carro.

## O que está confirmado

- Variante CLi 1.6 1995, geração G2/AB9.
- Motor AP-1600, código UNC.
- Injeção monoponto CFI/TBI (não carburador).
- Câmbio manual de 5 marchas, tração dianteira.
- **81 cv confirmados pelo CRV do veículo** (campo POT — `081CV`).
- Cor vermelha.
- Catálogos VW Gol G2 (1.832 páginas) e Gol/Saveiro 1994–2002 (Edição 06/2008, 2.124 páginas) adquiridos; aplicação de referência **GOL 2 PORTAS 505 (01/09/94–30/09/96)**.
- O catálogo 2008 confirma o código **UNC** no número do bloco (`UNC 103 011 12 11/22`) e lista motor completo AP 1.6L CFI `026 100 066 50` e motor parcial `026 100 031 47` para a 505.
- O catálogo 2008 identifica a injeção CFI como **EEC-IV** (central `377 906 021 BE`, cancelada; relé `325 911 261 4`), distribuidor eletrônico Bosch `026 905 215 32`, módulo TFI/Dignition `377 907 401` (cancelado), sensor de pressão `325 906 311 4`, sonda lambda `026 906 265 4` e catalisador `547 131 701`.

## O que ainda precisa de confirmação

- Etiqueta do veículo: o código de modelo **505** é compatível com esta unidade; pela faixa 01/09/94–30/09/96 do catálogo 2008, trata-se de **505 base** (as variantes `+MMX`, `+658`, `+083+658`, `+573+658+624` mudam tampa de válvulas, cabeçote, válvulas e comando). Conferir a etiqueta antes de comprar essas peças.
- Obs.: a potência está confirmada pelo CRV (081CV); fichas públicas e catálogos de terceiros divergem (76 cv, 79 cv DIN, 72 cv).
- Inspeção visual: direção hidráulica (muda a tampa da bomba d'água: `026 121 005 N` com DH × `026 121 005 Q` sem DH), ar-condicionado, catalisador e sonda lambda instalados, fabricante gravado na central/corpo de borboleta e marcação do bloco (11 azul / 22 rosa).
- Fotos e medidas do motor real para o mapa do cofre e modelagem 3D.
- Divergências de torque que dependem do manual específico da unidade: tampa de válvulas (10 × 15 Nm), parafuso da engrenagem do virabrequim (90 Nm + 1/2 volta × 200 Nm), porcas de biela (43–51 Nm × 30 Nm + 90°).

Torques, capacidades, materiais, sequências e dados de inspeção já pesquisados estão em [technical-data.md](technical-data.md).

## Fontes consultadas

- Carros na Web — ficha técnica Gol CLi 1.6 1995.
- Ficha Completa — Gol CLi 1.6 1995 (dimensões, bitolas e pneus).
- bind.lt — especificações da plataforma Gol G2 (vão livre e bitolas).
- getoutlines — blueprint Gol G2 GTI 1996 (silhueta, CC BY 4.0).
- Guia técnico de rodas Gol G2 — furação 4×100, cubo 57,1 mm e ET38.
- Turbo Notícias — ficha técnica Gol CLi/CL 1.6 1995.
- Informações do proprietário (variante, código do motor) e CRV do veículo (potência 81 cv; identificadores privados não versionados).
- Catálogo de Peças Volkswagen Gol G2 (1994–2002), 1.832 páginas — referência privada em `manual/`.
- Catálogo de Peças e Acessórios Gol/Saveiro 1994–2002, Edição 06/2008, 2.124 páginas — referência privada em `manual/`.
- Manual Técnico do Motor AP 1800 (Treinamento de Serviço VW/Ford), Manual de Reparación y Ajustes Gol G2 (Editorial Cosmopolita), Haynes VW Golf & Jetta Mk2 (1.6/1.8 8V) e Continental ContiTech — Manual Técnico de Correias Dentadas (2015): dados consolidados em [technical-data.md](technical-data.md) e fontes em [references.md](references.md).

## Privacidade

Placa, VIN, RENAVAM e número do motor **não** são versionados. O conteúdo público usa apenas o ID `gol-1995-cli-16`. Dados privados ficam em `vehicle.private.json`, ignorado pelo Git.

## Aviso

Projeto educacional independente, sem vínculo com a Volkswagen. As informações não substituem o manual do fabricante nem a avaliação de um mecânico habilitado.
