import type { Procedure } from "@motor-aberto/schema";
import { type FormEvent, useId, useMemo, useRef, useState } from "react";
import { Icon } from "../components/Icon";
import { useFocusTrap } from "../components/useFocusTrap";
import {
  addMaintenanceEntry,
  formatMaintenanceDate,
  MAINTENANCE_NOTE_MAX,
  type MaintenanceEntry,
  maintenanceLogToCsv,
  readMaintenanceLog,
  removeMaintenanceEntry,
  todayIsoDate,
  validateMaintenanceDraft,
  writeMaintenanceLog,
} from "./maintenanceLog";

type MaintenanceLogDialogProps = {
  vehicleId: string;
  procedures: Procedure[];
  initialProcedureId?: string | null;
  onClose: () => void;
};

export default function MaintenanceLogDialog({
  vehicleId,
  procedures,
  initialProcedureId = null,
  onClose,
}: MaintenanceLogDialogProps) {
  const dialogRef = useRef<HTMLElement>(null);
  useFocusTrap(dialogRef);
  const fieldId = useId();
  const [entries, setEntries] = useState<MaintenanceEntry[]>(() => readMaintenanceLog(vehicleId));
  const [date, setDate] = useState(() => todayIsoDate());
  const [km, setKm] = useState("");
  const [procedureId, setProcedureId] = useState(() =>
    initialProcedureId && procedures.some((procedure) => procedure.id === initialProcedureId)
      ? initialProcedureId
      : "",
  );
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);

  const procedureTitleById = useMemo(
    () => new Map(procedures.map((procedure) => [procedure.id, procedure.title])),
    [procedures],
  );
  const lastOilChange = useMemo(
    () =>
      entries
        .filter((entry) => entry.procedureId === "proc.engine.oil-change" && entry.km !== undefined)
        .sort((a, b) => b.date.localeCompare(a.date))[0],
    [entries],
  );

  const persist = (next: MaintenanceEntry[]) => {
    setEntries(next);
    writeMaintenanceLog(vehicleId, next);
  };

  const downloadCsv = () => {
    const csv = maintenanceLogToCsv(entries, procedureTitleById);
    const blob = new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "motor-aberto-diario-manutencao.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsedKm = km.trim() === "" ? undefined : Number(km.replace(",", "."));
    const draft = {
      date,
      km: parsedKm,
      procedureId: procedureId || undefined,
      note: note.trim() || undefined,
    };
    const validation = validateMaintenanceDraft(draft);
    if (validation) {
      setError(validation);
      return;
    }
    setError(null);
    const id = `mnt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    persist(addMaintenanceEntry(entries, draft, id));
    setKm("");
    setProcedureId("");
    setNote("");
  };

  return (
    <>
      <button
        type="button"
        className="sheet-backdrop"
        aria-label="Fechar diário de manutenção"
        onClick={onClose}
      />
      <section
        ref={dialogRef}
        id="maintenance-sheet"
        tabIndex={-1}
        className="help-sheet maintenance-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="maintenance-title"
        data-testid="maintenance-sheet"
      >
        <div className="help-sheet__head">
          <div>
            <span className="eyebrow">Seu carro</span>
            <h2 id="maintenance-title">Diário de manutenção</h2>
          </div>
          <button
            type="button"
            className="icon-button"
            aria-label="Fechar diário de manutenção"
            onClick={onClose}
          >
            <Icon name="close" />
          </button>
        </div>

        <p className="maintenance-sheet__note">
          Registros ficam salvos apenas neste aparelho e entram no backup de progresso. Anote o que
          foi feito, a quilometragem e a data para consultar depois.
        </p>

        <form className="maintenance-form" onSubmit={handleSubmit} noValidate>
          <div className="maintenance-form__row">
            <label htmlFor={`${fieldId}-date`}>
              Data
              <input
                id={`${fieldId}-date`}
                type="date"
                value={date}
                onChange={(event) => setDate(event.target.value)}
                required
              />
            </label>
            <label htmlFor={`${fieldId}-km`}>
              Quilometragem (opcional)
              <input
                id={`${fieldId}-km`}
                type="number"
                inputMode="numeric"
                min={0}
                max={9999999}
                placeholder="Ex.: 125000"
                value={km}
                onChange={(event) => setKm(event.target.value)}
              />
            </label>
          </div>

          <label htmlFor={`${fieldId}-procedure`}>
            Procedimento relacionado (opcional)
            <select
              id={`${fieldId}-procedure`}
              value={procedureId}
              onChange={(event) => setProcedureId(event.target.value)}
            >
              <option value="">Sem procedimento</option>
              {procedures.map((procedure) => (
                <option key={procedure.id} value={procedure.id}>
                  {procedure.title}
                </option>
              ))}
            </select>
          </label>

          <label htmlFor={`${fieldId}-note`}>
            Observação (opcional)
            <textarea
              id={`${fieldId}-note`}
              rows={3}
              maxLength={MAINTENANCE_NOTE_MAX}
              placeholder="Ex.: óleo 15W-40 e filtro trocados, sem vazamentos."
              value={note}
              onChange={(event) => setNote(event.target.value)}
            />
          </label>

          {error ? (
            <p className="maintenance-form__error" role="alert">
              {error}
            </p>
          ) : null}

          <button type="submit" className="primary-button">
            Registrar no diário
          </button>
        </form>

        {lastOilChange?.km !== undefined ? (
          <p className="maintenance-sheet__hint" data-testid="oil-change-hint">
            Última troca de óleo: {lastOilChange.km.toLocaleString("pt-BR")} km em{" "}
            {formatMaintenanceDate(lastOilChange.date)}. Próxima referência do manual:{" "}
            {(lastOilChange.km + 10_000).toLocaleString("pt-BR")} km (10.000 km; uso severo pode
            exigir 5.000 km).
          </p>
        ) : null}

        <section className="maintenance-list" aria-label="Registros de manutenção">
          <div className="maintenance-list__head">
            <h3>
              Registros <span>{entries.length}</span>
            </h3>
            <button
              type="button"
              className="maintenance-list__export"
              disabled={entries.length === 0}
              onClick={downloadCsv}
            >
              <Icon name="download" size={14} />
              Baixar CSV
            </button>
          </div>
          {entries.length === 0 ? (
            <p className="maintenance-list__empty">Nenhum registro ainda.</p>
          ) : (
            <ol>
              {entries.map((entry) => (
                <li key={entry.id} data-testid="maintenance-entry">
                  <div className="maintenance-entry__head">
                    <strong>{formatMaintenanceDate(entry.date)}</strong>
                    {entry.km !== undefined ? (
                      <span>{entry.km.toLocaleString("pt-BR")} km</span>
                    ) : null}
                    <button
                      type="button"
                      className="icon-button"
                      aria-label={`Remover registro de ${formatMaintenanceDate(entry.date)}`}
                      onClick={() => persist(removeMaintenanceEntry(entries, entry.id))}
                    >
                      <Icon name="trash" size={15} />
                    </button>
                  </div>
                  {entry.procedureId ? (
                    <p className="maintenance-entry__procedure">
                      {procedureTitleById.get(entry.procedureId) ?? entry.procedureId}
                    </p>
                  ) : null}
                  {entry.note ? <p>{entry.note}</p> : null}
                </li>
              ))}
            </ol>
          )}
        </section>
      </section>
    </>
  );
}
