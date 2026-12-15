#!/usr/bin/env bash
set -euo pipefail

preset="${1:-status}"

case "$preset" in
  status)
    : "${OPENCODE_SESSION_ID:?OPENCODE_SESSION_ID não definido}"
    opencode api get "/api/session/${OPENCODE_SESSION_ID}"
    exit 0
    ;;
  default)
    model='{"providerID":"opencode-go","id":"deepseek-v4.1-flash","variant":"high"}'
    ;;
  pro|hard|frontier|docs|free)
    echo "Preset '$preset' desativado: use deepseek-v4.1-flash (1214) para tudo. Use 'default'." >&2
    exit 2
    ;;
  *)
    echo "Uso: $0 {status|default}" >&2
    exit 1
    ;;
esac

: "${OPENCODE_SESSION_ID:?OPENCODE_SESSION_ID não definido}"

opencode api post "/api/session/${OPENCODE_SESSION_ID}/model" \
  --data "{\"model\":${model}}" >/dev/null

echo "Modelo: ${preset} (aplica na próxima chamada)"
