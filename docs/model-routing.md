# Roteamento de modelos e gasto

O OpenCode expõe uma API local para trocar o modelo da sessão:

```http
POST /api/session/{sessionID}/model
{ "model": { "providerID": "opencode-go", "id": "deepseek-v4.1-flash", "variant": "high" } }
```

A troca vale **a partir da próxima chamada de modelo**. Neste projeto o modelo está **travado em `deepseek-v4.1-flash` (1214) para literalmente tudo** — código, 3D, arquitetura, debugging, conteúdo, docs, rascunhos, pesquisa e tarefas simples.

## Política de custo (orçamento apertado)

- **Modelo único:** `opencode-go/deepseek-v4.1-flash` (`high`, DeepSeek V4.1 Flash 1214). Os limites do 1214 são generosos; não há motivo para alternar.
- **Sem modelos gratuitos:** não usar `-free` (`muse-ember-1.1-free` etc.) nem mesmo para tarefas simples ou documentação.
- **Desativados:** `deepseek-v4-pro`, Kimi K3.1 Pro, Kimi, GLM, Step-5 e modelos do Console pago (`opencode/...`). Todos os presets alternativos retornam erro.
- **Nunca** trocar de modelo manualmente ou via `/models` para outro modelo.

## Presets do projeto

| Preset                                    | Modelo                | Variante | Quando usar                              |
| ----------------------------------------- | --------------------- | -------- | ---------------------------------------- |
| `default`                                 | `deepseek-v4.1-flash` | `high`   | **Tudo** (único preset ativo)            |
| `status`                                  | —                     | —        | Mostra o modelo atual e tokens da sessão |
| `pro`, `hard`, `frontier`, `docs`, `free` | —                     | —        | **Desativados**; retornam erro           |

Comandos:

```bash
pnpm model:status
pnpm model:switch default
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

1. Permanecer no `default` (`deepseek-v4.1-flash`) para todas as tarefas, sem exceção.
2. Não usar modelos `-free` nem qualquer outro modelo alternativo.
3. Presets `pro`, `hard`, `frontier`, `docs` e `free` estão bloqueados no script.
4. Antes e depois de sessões pesadas, rodar `pnpm go:usage` (e `pnpm model:status` para conferir a sessão).
5. Se a janela de 5h passar de ~80% ou o mês de ~60%, reduzir o ritmo dentro do próprio 1214 (contexto enxuto, menos rodadas, mais trabalho determinístico), sem migrar para outros modelos.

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
