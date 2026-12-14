# Referências do projeto

Catálogos, manuais e links úteis para o Gol CLi 1.6 1995 (G2/AB9, AP-1600, código UNC). A ideia é ter uma visão única de **o que já temos, o que vale comprar e o que cada fonte cobre**.

> Regra: material pago ou proprietário entra apenas como **referência privada**. Não versionamos o PDF, não publicamos as pranchas e não copiamos os desenhos para o app. Fatos (número OEM, nome, aplicação, dimensão) podem ser registrados com citação.

## Catálogos de peças Gol G2

| Fonte                  | Formato           | Preço | Cobertura                                                                                                                          | Prós                                                      | Contras                                           | Status        |
| ---------------------- | ----------------- | ----- | ---------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------- | ------------- |
| **Catálogo & Serviço** | PDF 1.832 páginas | R$ 40 | Gol/Saveiro G2 1994–2002; AP 8V; CFI; grupos 103-10, 103-50, 105-10, 107-10, 109-10, 115-10, 121-10, 133-41/133-60, 199-10, 253-60 | **PDF pesquisável**, grupos completos, “sem marca d’água” | Mais caro; menos páginas                          | **Adquirido** |
| **BrunoManuais**       | PDF 2.120 páginas | R$ 21 | Gol/Saveiro G2 1994–2002; vista explodida, ordem de montagem, código, descrição, uso e data                                        | Mais páginas; mais barato                                 | Não informa se é pesquisável; sem elétrica/torque | Não adquirido |
| **Manual de Mecânica** | PDF 2.120 páginas | R$ 21 | Mesma descrição e mesma imagem do BrunoManuais                                                                                     | Mais barato                                               | Provavelmente o **mesmo arquivo**                 | Não adquirido |

**Situação:** o **Catálogo & Serviço (1.832 páginas)** foi comprado e está em `manual/` (ignorado pelo Git). Ele é pesquisável e cobre os grupos AP que precisamos. Os outros dois não são necessários.

**O que foi extraído:** números OEM do grupo AP, usando a aplicação **GOL 2 PORTAS 505 (1994–1996)** como referência. Tudo entra como rascunho até a validação pela VIN/ano e pelo mecânico.

## Números OEM extraídos do catálogo (rascunho)

Aplicação de referência: **GOL 2 PORTAS 505 (1994–1996)**. Confirmar pela VIN/ano e com o mecânico antes de comprar.

| Peça                     | OEM no catálogo                                                                        | Grupo  |
| ------------------------ | -------------------------------------------------------------------------------------- | ------ |
| Bloco do motor           | `027 103 011 12` (marcação 11 azul / 22 rosa)                                          | 103-10 |
| Cárter                   | `048 103 601 1`                                                                        | 103-10 |
| Junta do cárter          | `026 103 609 2` / `041 103 609` (por data)                                             | 103-10 |
| Cabeçote                 | `026 103 351 10`                                                                       | 103-50 |
| Junta do cabeçote        | `026 103 383 3` (alt. `026 103 383 1`; metálica `050 103 383 A`)                       | 103-50 |
| Parafusos do cabeçote    | `049 103 385 A` / `049 103 385 3` (por data)                                           | 103-50 |
| Tampa de válvulas        | `026 103 469 26` / `027 103 469 B`                                                     | 103-50 |
| Junta da tampa           | `026 103 483 1` / `026 103 483 2` (por data)                                           | 103-50 |
| Comando de válvulas      | `026 109 101 12` (USI)                                                                 | 109-10 |
| Correia dentada          | `026 109 119 D` (cancelada; ver equivalente)                                           | 109-10 |
| Tensor                   | `026 109 243 E`                                                                        | 109-10 |
| Virabrequim              | `026 105 101 3`                                                                        | 105-10 |
| Pistão                   | `026 107 103 12` (11/22; 81,00 STD; x4)                                                | 107-10 |
| Biela                    | `026 105 401 B`                                                                        | 105-10 |
| Bomba de óleo            | `026 115 105 A`                                                                        | 115-10 |
| Filtro de óleo           | `026 115 561 3`                                                                        | 115-10 |
| Vareta de óleo           | `026 115 611 4`                                                                        | 115-10 |
| Bomba d'água             | `026 121 035` + `026 121 005 Q` (carcaça + tampa)                                      | 121-10 |
| Coletor de admissão      | `026 129 711 16`                                                                       | 133-41 |
| Corpo de borboleta / CFI | `026 133 063 43` (base) + `026 198 065 2` (unidade injetora) + `026 133 065 5` (tampa) | 133-60 |
| Coletor de escape        | `026 129 587 13` / `026 129 587 16` (por data)                                         | 133-41 |
| Coxim do motor           | `377 199 381 E` (LE) / `377 199 382 E` (LD)                                            | 199-10 |
| Volante do motor         | `ZBA 105 269 D` / `026 105 269 2`                                                      | 105-10 |
| Bujão do cárter          | Confirmar (catálogo lista `N 908 560 01` para outras aplicações)                       | 103-10 |
| Válvulas                 | Confirmar medida/versão no cabeçote                                                    | 103-50 |

Os OEMs estão registrados em `content/vehicles/gol-1995-cli-16/parts/engine.json`, com o grupo e as ressalvas em `serviceNotes`.

## Catálogos online gratuitos

| Fonte                      | O que cobre                                                                                                     | Como usar                                                                                      |
| -------------------------- | --------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| **MS Motorservice Catweb** | Componentes de motor (válvulas, pistões, bronzinas, juntas, bombas), referência cruzada, dimensões e aplicações | Conferir dimensões e equivalências (Mahle, Metal Leve, Eaton etc.) antes de modelar ou comprar |
| **Volda**                  | Homocinéticas, pivôs, semi-eixos, axiais, trizetas, bieletas e terminais de direção                             | Módulo futuro de suspensão/direção; também confirma aplicações do Gol G2 UNC                   |

### Exemplos já consultados

- **Catweb — válvula de admissão 50017826**
  - Medida: 37,95 × 7,96 × 91,4 × 45°
  - Referências: Mahle/Metal Leve VA0590066, Eaton VS4762
  - Aplicações: AP 1.6/1.8 (Ford Escort, VW Gol G1 etc.)
  - **Atenção:** ainda não confirmei a aplicação exata do Gol G2 UNC; usar como referência cruzada, não como verdade absoluta.
- **Volda — Pivô PI173**
  - A lista de aplicações inclui **GOL G-2 IE/MI AP 1600 UNC 72CV GASOLINA 1995–1997**.
  - Também lista **PARATI G-2 CLI/ATLI AP 1600 UNC 72CV 1995–1996**.
  - **Descoberta importante:** a Volda lista o UNC com **72 cv**, enquanto o proprietário informa **81 cv**. Isso precisa ser confirmado com o manual/CRV/mecânico. Não alterar a ficha sem evidência.

## Manuais

| Fonte                               | O que cobre                                         | Status                                                      |
| ----------------------------------- | --------------------------------------------------- | ----------------------------------------------------------- |
| **Manual do proprietário Gol 1995** | Ficha, manutenção básica, fusíveis, fluidos         | A obter                                                     |
| **Manual de reparações Gol AP**     | Torques, sequências, tolerâncias, diagnóstico       | **Prioridade máxima** — o catálogo de peças não traz torque |
| **Mecânico parceiro**               | Validação prática de peças, procedimentos e torques | Já temos o contato                                          |

## Fichas técnicas web

- Carros na Web — Gol CLi 1.6 1995
- Ficha Completa — Gol CLi 1.6 1995
- Turbo Notícias — Gol CLi/CL 1.6 1995

Usadas para a ficha pública do veículo. Não cobrem peças, torques ou procedimentos.

## Ordem de prioridade

1. **Manual de reparações** — sem ele não publicamos procedimentos com torque.
2. **Catálogo de peças** — números OEM, vistas explodidas e ordem de montagem.
3. **Catweb/Volda** — referência cruzada e dimensões, de graça.
4. **Fotos do carro real** — para o mapa do cofre e para a modelagem.
5. **Peças usadas** — para fotogrametria e conferência física.

## Cuidado legal

- Os catálogos pagos são compilações de terceiros; não temos confirmação de licença de redistribuição.
- Use-os para **conferir fatos** e citar página/grupo; não copie as pranchas.
- O app público deve ter **3D, textos e ilustrações próprios**.
- Se o projeto virar comercial, vale consultar um advogado ou buscar uma licença oficial.
