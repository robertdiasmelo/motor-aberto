import { useRef, useState } from "react";
import {
  clearProgress,
  createProgressBackup,
  parseProgressBackup,
  replaceProgress,
} from "../progressData";
import { Icon } from "./Icon";

type Status = { kind: "ok" | "error"; text: string };

const RELOAD_DELAY_MS = 700;

function reloadSoon(): void {
  window.setTimeout(() => window.location.reload(), RELOAD_DELAY_MS);
}

export function ProgressDataControls() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<Status | null>(null);
  const [confirmingClear, setConfirmingClear] = useState(false);

  const handleExport = () => {
    const backup = createProgressBackup();
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "motor-aberto-progresso.json";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    setStatus({ kind: "ok", text: "Backup exportado para o seu dispositivo." });
  };

  const handleImport = async (file: File | undefined) => {
    if (!file) {
      return;
    }
    try {
      const parsed = parseProgressBackup(await file.text());
      if (!parsed.ok) {
        setStatus({ kind: "error", text: parsed.error });
        return;
      }
      if (!replaceProgress(parsed.entries)) {
        setStatus({ kind: "error", text: "Não foi possível salvar o progresso neste navegador." });
        return;
      }
      setStatus({ kind: "ok", text: "Progresso importado. Recarregando…" });
      reloadSoon();
    } catch {
      setStatus({ kind: "error", text: "Não foi possível ler o arquivo escolhido." });
    }
  };

  const handleClear = () => {
    const cleared = clearProgress();
    setConfirmingClear(false);
    if (!cleared) {
      setStatus({ kind: "error", text: "Não foi possível apagar os dados neste navegador." });
      return;
    }
    setStatus({ kind: "ok", text: "Progresso apagado. Recarregando…" });
    reloadSoon();
  };

  return (
    <div className="progress-data" data-testid="progress-data">
      <div className="progress-data__actions">
        <button type="button" className="secondary-button" onClick={handleExport}>
          <Icon name="download" />
          Exportar progresso
        </button>
        <button
          type="button"
          className="secondary-button"
          onClick={() => fileInputRef.current?.click()}
        >
          <Icon name="upload" />
          Importar progresso
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          className="progress-data__file"
          tabIndex={-1}
          aria-label="Arquivo de backup do progresso"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            void handleImport(file);
          }}
        />
        <button
          type="button"
          className="secondary-button progress-data__danger"
          onClick={() => setConfirmingClear(true)}
        >
          <Icon name="trash" />
          Apagar meu progresso
        </button>
      </div>

      {confirmingClear ? (
        <fieldset className="progress-data__confirm" aria-label="Confirmar exclusão do progresso">
          <p>
            Isso apaga procedimentos concluídos, modo desafio, quiz e preferências salvas neste
            aparelho. Não há como desfazer.
          </p>
          <div className="progress-data__actions">
            <button
              type="button"
              className="secondary-button"
              onClick={() => setConfirmingClear(false)}
            >
              Cancelar
            </button>
            <button
              type="button"
              className="secondary-button progress-data__danger"
              onClick={handleClear}
            >
              Apagar tudo
            </button>
          </div>
        </fieldset>
      ) : null}

      {status ? (
        <p
          className="progress-data__status"
          role={status.kind === "error" ? "alert" : "status"}
          aria-live={status.kind === "error" ? "assertive" : "polite"}
          data-kind={status.kind}
        >
          {status.text}
        </p>
      ) : null}
    </div>
  );
}
