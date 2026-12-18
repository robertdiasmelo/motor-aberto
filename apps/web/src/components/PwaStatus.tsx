import { useEffect, useState } from "react";
import {
  applyPwaUpdate,
  dismissPwaInstall,
  getPwaSnapshot,
  type PwaSnapshot,
  promptPwaInstall,
  subscribePwa,
} from "../pwa";

export function PwaStatus() {
  const [snapshot, setSnapshot] = useState<PwaSnapshot>(getPwaSnapshot);

  useEffect(() => subscribePwa(setSnapshot), []);

  if (!snapshot.offline && !snapshot.updateAvailable && !snapshot.installAvailable) {
    return null;
  }

  return (
    <div className="pwa-status" role="status" aria-live="polite">
      {snapshot.offline ? (
        <div className="pwa-status__item pwa-status__offline">
          Sem conexão — usando o conteúdo salvo neste aparelho.
        </div>
      ) : null}
      {snapshot.installAvailable ? (
        <div className="pwa-status__item pwa-status__install">
          <span>Instale o Motor Aberto para abrir rápido e usar offline.</span>
          <button
            type="button"
            className="pwa-status__action"
            onClick={() => void promptPwaInstall()}
          >
            Instalar app
          </button>
          <button
            type="button"
            className="pwa-status__dismiss"
            aria-label="Dispensar convite de instalação"
            onClick={dismissPwaInstall}
          >
            ×
          </button>
        </div>
      ) : null}
      {snapshot.updateAvailable ? (
        <div className="pwa-status__item">
          <span>Nova versão disponível.</span>
          <button type="button" className="pwa-status__action" onClick={applyPwaUpdate}>
            Atualizar
          </button>
        </div>
      ) : null}
    </div>
  );
}
