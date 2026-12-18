import { useEffect, useMemo, useState } from "react";
import { Icon } from "../components/Icon";
import { PROGRESS_EVENT, type ProgressSummary, readProgressSummary } from "../progress";

type ProgressPanelProps = {
  vehicleId: string;
  partIds: string[];
  procedureIds: string[];
  diagnosticIds: string[];
  diagnosticCheckIds: Record<string, string[]>;
  onOpenMaintenance?: () => void;
};

function ProgressRow({
  label,
  value,
  total,
  unit,
}: {
  label: string;
  value: number;
  total: number;
  unit?: string;
}) {
  const percent = total > 0 ? Math.round((Math.min(value, total) / total) * 100) : 0;
  return (
    <div className="progress-row">
      <div className="progress-row__label">
        <span>{label}</span>
        <strong>
          {value}/{total}
          {unit ? ` ${unit}` : ""}
        </strong>
      </div>
      <div
        className="progress-row__track"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={Math.min(value, total)}
        aria-label={label}
      >
        <span style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

export default function ProgressPanel({
  vehicleId,
  partIds,
  procedureIds,
  diagnosticIds,
  diagnosticCheckIds,
  onOpenMaintenance,
}: ProgressPanelProps) {
  const targets = useMemo(
    () => ({ partIds, procedureIds, diagnosticIds, diagnosticCheckIds }),
    [partIds, procedureIds, diagnosticIds, diagnosticCheckIds],
  );
  const [summary, setSummary] = useState<ProgressSummary>(() =>
    readProgressSummary(vehicleId, targets),
  );

  useEffect(() => {
    const refresh = () => setSummary(readProgressSummary(vehicleId, targets));
    refresh();
    window.addEventListener(PROGRESS_EVENT, refresh);
    return () => window.removeEventListener(PROGRESS_EVENT, refresh);
  }, [vehicleId, targets]);

  const unlocked = summary.achievements.filter((achievement) => achievement.unlocked);

  return (
    <section className="progress-panel" aria-label="Seu progresso" data-testid="progress-panel">
      <div className="progress-panel__head">
        <strong>Sua trilha</strong>
        <span>
          {unlocked.length}/{summary.achievements.length} conquistas
        </span>
      </div>

      <ProgressRow
        label="Peças exploradas"
        value={summary.partsViewed}
        total={summary.partsTotal}
      />
      <ProgressRow
        label="Procedimentos"
        value={summary.proceduresCompleted}
        total={summary.proceduresTotal}
      />
      <ProgressRow
        label="Diagnósticos"
        value={summary.diagnosticsViewed}
        total={summary.diagnosticsTotal}
      />
      <ProgressRow
        label="Verificações"
        value={summary.diagnosticChecksDone}
        total={summary.diagnosticChecksTotal}
      />
      <ProgressRow
        label="Melhor quiz"
        value={summary.quizBest}
        total={summary.quizTotal}
        unit="acertos"
      />

      <ul className="progress-achievements" aria-label="Conquistas">
        {summary.achievements.map((achievement) => (
          <li
            key={achievement.id}
            className={`progress-achievement${achievement.unlocked ? " is-unlocked" : ""}`}
            data-testid="achievement"
            data-achievement-id={achievement.id}
            title={`${achievement.title} — ${achievement.description} (${achievement.current}/${achievement.target})`}
          >
            {achievement.unlocked ? <Icon name="check" size={12} /> : null}
            <span>{achievement.title}</span>
          </li>
        ))}
      </ul>

      {onOpenMaintenance ? (
        <button
          type="button"
          className="progress-panel__action"
          aria-label="Diário de manutenção"
          onClick={onOpenMaintenance}
        >
          <Icon name="wrench" size={14} />
          Diário de manutenção
          {summary.maintenanceEntries > 0 ? (
            <span className="progress-panel__count">{summary.maintenanceEntries}</span>
          ) : null}
        </button>
      ) : null}
    </section>
  );
}
