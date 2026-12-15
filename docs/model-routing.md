# Roteamento de modelos e gasto

O OpenCode expõe uma API local para trocar o modelo da sessão:

```http
POST /api/session/{sessionID}/model
{ "model": { "providerID": "opencode-go", "id": "step-5", "variant": "high" } }
```

A troca vale **a partir da próxima chamada de modelo**. O agente pode chamar essa rota via `opencode api`, então consegue alternar modelos durante o trabalho.

## Presets do projeto

| Preset     | Modelo                | Variante | Quando usar                                                     |
| ---------- | --------------------- | -------- | --------------------------------------------------------------- |
| `default`  | `deepseek-v4.1-flash` | `high`   | CRUD, UI, conteúdo, testes, tarefas do dia a dia                |
| `hard`     | `step-5`              | `high`   | Viewer 3D, R3F, refactors, pipeline, bugs de média complexidade |
| `frontier` | `kimi-k3.1-pro`       | `high`   | Arquitetura difícil, debug que não cede, decisão de longo prazo |
| `docs`     | `muse-ember-1.1-free` | `max`    | Documentação, rascunhos, pesquisa, conteúdo sem código sensível |

Comandos:

```bash
pnpm model:status
pnpm model:switch default
pnpm model:switch hard
pnpm model:switch frontier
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

A troca é feita **pelo próprio agente**, de forma automática em limites de tarefa; o usuário não precisa trocar o modelo manualmente nem ser lembrado de voltar ao padrão.

1. Comece no `default`.
2. Avalie a tarefa antes de começar e suba para `hard` quando ela envolver 3D, arquitetura de viewer, refactor amplo ou bug que o Flash não resolve.
3. Suba para `frontier` só quando `hard` travar ou a decisão for realmente crítica; volte assim que terminar.
4. Use `docs` para documentação e rascunhos; é grátis e não consome allowance.
5. Antes e depois de sessões pesadas, rode `pnpm go:usage` (e `pnpm model:status` para conferir a sessão).
6. Se o mensal passar de ~70%, volte ao `default` e priorize modelos gratuitos/baratos.
7. Se a janela de 5h passar de ~80%, pare ou use `docs` até resetar.
8. Troque em **limites de tarefa**, não no meio de uma resposta longa.
9. Ao concluir a tarefa, avalie se ainda precisa do preset superior e **volte ao `default` automaticamente**; relate a troca apenas em uma linha, sem pedir ação ao usuário.

## Limites

- A API troca o modelo da sessão; o usuário ainda pode sobrescrever pelo `/models`, mas a operação normal é automática e feita pelo agente.
- O agente não roda um daemon em background. A troca acontece quando ele decide, em um ponto seguro (limite de tarefa), avaliando necessidade e consumo.
- Sem o OAuth conectado e sem chave pessoal, o `go:usage` não funciona; o `model:status` continua mostrando os tokens locais.
- O endpoint de troca é experimental na API local; se o servidor reiniciar, confira o modelo com `pnpm model:status`.

## Referências

- `https://opencode.ai/docs/console/go`
- `https://opencode.ai/docs/console/api/inference`
- `https://opencode.ai/docs/console/api/models`
