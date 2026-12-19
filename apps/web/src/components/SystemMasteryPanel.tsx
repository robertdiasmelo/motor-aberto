import type { Diagnostic, Part, Procedure, System } from "@motor-aberto/schema";
import { useEffect, useMemo, useState } from "react";
import { PROGRESS_EVENT } from "../progress";
import { MASTERY_STATE_LABELS, type MasteryStep, readSystemMastery } from "../systemMastery";
import { Icon } from "./Icon";

type SystemMasteryPanelProps = {
  vehicleId: string;
  systems: readonly System[];
  parts: readonly Part[];
  procedures: readonly Procedure[];
  diagnostics: readonly Diagnostic[];
  onOpenStep: (step: MasteryStep) => void;
};

export default function SystemMasteryPanel({
  vehicleId,
  systems,
  parts,
  procedures,
  diagnostics,
  onOpenStep,
}: SystemMasteryPanelProps) {
  const read = useMemo(
    () => () => readSystemMastery(vehicleId, systems, parts, procedures, diagnostics),
    [vehicleId, systems, parts, procedures, diagnostics],
  );
  const [snapshot, setSnapshot] = useState(read);

  useEffect(() => {
    const refresh = () => setSnapshot(read());
    refresh();
    window.addEventListener(PROGRESS_EVENT, refresh);
    return () => window.removeEventListener(PROGRESS_EVENT, refresh);
  }, [read]);

  const practiced = snapshot.systems.filter((item) => item.state === "practiced").length;

  return (
    <section
      className="mastery-panel"
      aria-label="Mapa de domínio por sistema"
      data-testid="system-mastery"
    >
      <div className="mastery-panel__head">
        <strong>Domínio por sistema</strong>
        <span>
          {practiced}/{snapshot.systems.length} praticados
        </span>
      </div>
      {snapshot.nextStep ? (
        <button
          type="button"
          className="progress-panel__action mastery-continue"
          data-testid="mastery-continue"
          onClick={() => onOpenStep(snapshot.nextStep as MasteryStep)}
        >
          <Icon name="route" size={14} />
          <span>Continuar de onde parei: {snapshot.nextStep.systemName}</span>
        </button>
      ) : (
        <p className="mastery-panel__done">Todos os sistemas praticados.</p>
      )}
      <details className="mastery-details" data-testid="mastery-details">
        <summary>Estados por sistema</summary>
        <ul className="mastery-list">
          {snapshot.systems.map((item) => (
            <li key={item.systemId}>
              <button
                type="button"
                className="mastery-row"
                data-testid="mastery-row"
                data-system-id={item.systemId}
                data-state={item.state}
                title={item.nextStep ? item.nextStep.label : "Sistema praticado"}
                disabled={!item.nextStep}
                onClick={() => {
                  if (item.nextStep) {
                    onOpenStep(item.nextStep);
                  }
                }}
              >
                <span className="mastery-row__name">{item.name}</span>
                <span className={`mastery-row__state mastery-row__state--${item.state}`}>
                  {MASTERY_STATE_LABELS[item.state]}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </details>
    </section>
  );
}
