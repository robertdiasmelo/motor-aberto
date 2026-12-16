import { useEffect, useState } from "react";
import { applyPwaUpdate, getPwaSnapshot, type PwaSnapshot, subscribePwa } from "../pwa";

export function PwaStatus() {
  const [snapshot, setSnapshot] = useState<PwaSnapshot>(getPwaSnapshot);

  useEffect(() => subscribePwa(setSnapshot), []);

  if (!snapshot.offline && !snapshot.updateAvailable) {
    return null;
  }

  return (
    <div className="pwa-status" role="status" aria-live="polite">
      {snapshot.offline ? (
        <div className="pwa-status__item pwa-status__offline">
          Sem conexão — usando o conteúdo salvo neste aparelho.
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
