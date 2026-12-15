# Roteamento de modelos e gasto

O OpenCode expõe uma API local para trocar o modelo da sessão:

```http
POST /api/session/{sessionID}/model
{ "model": { "providerID": "opencode-go", "id": "deepseek-v4.1-flash", "variant": "high" } }
```

A troca vale **a partir da próxima chamada de modelo**. O agente pode chamar essa rota via `opencode api`, então consegue alternar modelos durante o trabalho — mas neste projeto o modelo está **travado** por política de custo.

## Política de custo (orçamento apertado)

- **Modelo travado:** `opencode-go/deepseek-v4.1-flash` (`high`, DeepSeek V4.1 Flash 1214) para todas as tarefas de código, 3D, arquitetura, debugging e conteúdo.
- **Desativados:** `deepseek-v4-pro` (não é percebido como significativamente superior ao Flash e custa bem mais), Kimi K3.1 Pro, Kimi, GLM, Step-5 e modelos do Console pago. Os presets `pro`, `hard` e `frontier` retornam erro.
- **Grátis:** `muse-ember-1.1-free` (`docs`/`free`) para documentação, rascunhos, pesquisa e tarefas mecânicas; não consome o teto pago.
- **Nunca** usar modelos do provider `opencode` (Console pay-as-you-go) sem autorização explícita; consomem credits fora do teto do Go.

## Presets do projeto

| Preset        | Modelo                | Variante | Quando usar                                                   |
| ------------- | --------------------- | -------- | ------------------------------------------------------------- |
| `default`     | `deepseek-v4.1-flash` | `high`   | Todas as tarefas de código, 3D, arquitetura, bugs e conteúdo  |
| `docs`/`free` | `muse-ember-1.1-free` | `max`    | Documentação, rascunhos, pesquisa, tarefas mecânicas (grátis) |
| `pro`/`hard`  | —                     | —        | **Desativado** (DeepSeek V4 Pro)                              |
| `frontier`    | —                     | —        | **Desativado** (Kimi K3.1 Pro)                                |

Comandos:

```bash
pnpm model:status
pnpm model:switch default
pnpm model:switch docs
```

`model:status` mostra o modelo atual, tokens e custo local da sessão.

## Como o gasto é medido

- **Sessão local:** `pnpm model:status` mostra tokens de entrada/saída/cache e `cost` local. No Go, `cost` tende a ser 0 porque o uso é coberto pela assinatura.
- **Plano Go:** o endpoint `https://opencode.ai/inference/go/v1/usage` retorna os medidores `rolling` (5h), `weekly` (semana) e `monthly` (mês), em percentual do allowance.
- **Chave:** o script usa automaticamente o OAuth já conectado no OpenCode (`opencode auth export`) e captura o token em memória, sem imprimi-lo. Uma personal API key é opcional via `OPENCODE_GO_API_KEY` ou `~/.config/motor-aberto/go-usage.key`.
- **Nunca** commite essa chave. O script `pnpm go:usage` só imprime os percentuais; a credencial não aparece.

```bash
pnpm go:usage
```

## Política de troca

1. Permanecer no `default` (`deepseek-v4.1-flash`) para todas as tarefas de engenharia.
2. Usar `docs`/`free` apenas para documentação, rascunhos e tarefas mecânicas — é grátis e não consome allowance.
3. Presets `pro`, `hard` e `frontier` estão bloqueados no script; não trocar manualmente para modelos pagos mais caros.
4. Antes e depois de sessões pesadas, rodar `pnpm go:usage` (e `pnpm model:status` para conferir a sessão).
5. Se a janela de 5h passar de ~80% ou o mês de ~60%, reduzir o ritmo e priorizar modelos gratuitos/leves.
6. Trocar apenas em limite de tarefa e nunca no meio de uma resposta longa.

## Técnicas de economia e melhor resultado

1. **Planejar antes de agir:** definir o objetivo e resolver o máximo em poucos turnos, com ferramentas independentes em paralelo.
2. **Trabalho determinístico fora do LLM:** scripts (Python/Node/Blender), `grep`/`sed` direcionados, `gltfpack`, otimização de assets, lint/test/build locais.
3. **Contexto enxuto:** ler apenas trechos necessários, evitar despejar logs gigantes e resumir decisões em docs do projeto.
4. **Reaproveitar:** assets, caches, scripts e resultados já gerados; não regenerar geometria/texturas sem necessidade.
5. **Verificar localmente:** unitários, E2E e screenshots antes de pedir nova rodada ao usuário.
6. **Um passo por vez quando for procedimento manual interativo**, conforme a regra global.

## Limites

- A API troca o modelo da sessão; o usuário ainda pode sobrescrever pelo `/models`, mas a operação normal é automática e feita pelo agente.
- O agente não roda um daemon em background. A troca acontece quando ele decide, em um ponto seguro (limite de tarefa), avaliando necessidade e consumo.
- Sem o OAuth conectado e sem chave pessoal, o `go:usage` não funciona; o `model:status` continua mostrando os tokens locais.
- O endpoint de troca é experimental na API local; se o servidor reiniciar, confira o modelo com `pnpm model:status`.

## Referências

- `https://opencode.ai/docs/console/go`
- `https://opencode.ai/docs/console/api/inference`
- `https://opencode.ai/docs/console/api/models`
