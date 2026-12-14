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

Todas as 25 peças estão `draft` e `confidence: medium` (ou `low` quando o material não foi confirmado). Nenhuma foi publicada como `verified` ainda. O próximo passo é a revisão com o mecânico parceiro e o preenchimento de torques, números OEM e materiais.

## O que o viewer precisa mostrar primeiro

Para o long block, a vista explodida deve deixar claro:

- o cárter fecha o bloco por baixo;
- o cabeçote fica sobre o bloco, com a junta entre os dois;
- a tampa de válvulas cobre o cabeçote;
- a correia dentada sincroniza virabrequim e comando;
- o coletor de admissão e o de escape ficam em lados opostos;
- os coxins fixam o conjunto na carroceria.

## Pendências para o mecânico

Ver [research-questions.md](research-questions.md). As prioridades são:

1. Torque e sequência do cabeçote.
2. Torque da tampa de válvulas e do cárter.
3. Material da tampa de válvulas.
4. Números OEM das peças de desgaste.
5. Fotos do motor real.
