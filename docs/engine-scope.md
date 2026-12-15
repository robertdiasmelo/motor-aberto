# Módulo do motor AP-1600

## Escopo

O motor é o primeiro sistema do produto. Ele foi dividido em camadas para permitir um vertical slice por vez:

1. **Long block externo** — cárter, bloco, cabeçote, tampa de válvulas, juntas e parafusos.
2. **Internos** — virabrequim, pistões, bielas, anéis, bronzinas, comando, válvulas e tuchos.
3. **Sincronização** — correia dentada, tensor, polias e bomba d'água.
4. **Lubrificação** — bomba de óleo, filtro, vareta e galerias.
5. **Admissão e escape** — coletor de admissão, corpo de borboleta monoponto, coletor de escape.
6. **Fixação e transmissão** — coxins, volante do motor.

## As 25 peças do primeiro catálogo

| Montagem          | Peças                                         |
| ----------------- | --------------------------------------------- |
| Bloco             | Bloco do motor, virabrequim, pistão, biela    |
| Cárter            | Cárter, bujão, junta                          |
| Cabeçote          | Cabeçote, junta, parafusos, comando, válvulas |
| Tampa de válvulas | Tampa, junta                                  |
| Sincronização     | Correia dentada, tensor                       |
| Lubrificação      | Bomba de óleo, filtro de óleo, vareta         |
| Admissão          | Coletor de admissão, corpo de borboleta       |
| Escape            | Coletor de escape                             |
| Auxiliares        | Bomba d'água                                  |
| Fixação           | Coxim do motor                                |
| Transmissão       | Volante do motor                              |

## Status

As 25 peças estão `reviewed` (conferidas contra catálogos e manuais em 15/12/2026) e com `confidence` medium/high; nenhuma foi publicada como `verified` ainda. Torques, folgas, capacidades e materiais estão consolidados em [technical-data.md](technical-data.md) e preenchidos nas peças e nos procedimentos. O próximo passo é a conferência física no veículo real (fotos, etiqueta e peças instaladas) e, só no último caso, a validação do mecânico para usinagem/retífica ou dúvidas de segurança.

## O que o viewer precisa mostrar primeiro

Para o long block, a vista explodida deve deixar claro:

- o cárter fecha o bloco por baixo;
- o cabeçote fica sobre o bloco, com a junta entre os dois;
- a tampa de válvulas cobre o cabeçote;
- a correia dentada sincroniza virabrequim e comando;
- o coletor de admissão e o de escape ficam em lados opostos;
- os coxins fixam o conjunto na carroceria.

## Pendências para o veículo físico (mecânico só no último caso)

Ver [research-questions.md](research-questions.md). As prioridades agora são:

1. Confirmar potência (76 × 81 cv) e etiqueta 505 base no CRV/manual do proprietário.
2. Fotos e medidas do motor real para mapa do cofre e modelagem 3D.
3. Conferir visualmente peças instaladas (central/corpo CFI, catalisador/sonda lambda, DH/AC, marcação do bloco).
4. Usinagem/retífica e divergências de torque (parafuso do virabrequim, porca de biela, tampa de válvulas) ficam com oficina especializada/mecânico se o manual da unidade não esclarecer.
