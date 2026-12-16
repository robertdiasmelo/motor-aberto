import type { PlannedVehicle, Vehicle } from "@motor-aberto/schema";
import { useRef } from "react";
import {
  POWERTRAIN_LABELS,
  plannedVehicleMeta,
  vehicleSubtitle,
  vehicleTitle,
} from "../vehicleCollection";
import { Icon } from "./Icon";
import { useFocusTrap } from "./useFocusTrap";

export type ActiveVehicleOption = {
  id: string;
  vehicle: Vehicle;
  hasViewer: boolean;
};

type VehicleSheetProps = {
  currentVehicleId: string;
  activeVehicles: readonly ActiveVehicleOption[];
  planned: readonly PlannedVehicle[];
  onSelectVehicle: (vehicleId: string) => void;
  onClose: () => void;
};

export function VehicleSheet({
  currentVehicleId,
  activeVehicles,
  planned,
  onSelectVehicle,
  onClose,
}: VehicleSheetProps) {
  const dialogRef = useRef<HTMLElement>(null);
  useFocusTrap(dialogRef);

  return (
    <>
      <button
        type="button"
        className="sheet-backdrop sheet-backdrop--vehicle"
        aria-label="Fechar seletor de veículos"
        onClick={onClose}
      />
      <section
        ref={dialogRef}
        id="vehicle-sheet"
        tabIndex={-1}
        className="vehicle-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="vehicle-sheet-title"
        data-testid="vehicle-sheet"
      >
        <div className="vehicle-sheet__head">
          <div>
            <span className="eyebrow">Coleção Motor Aberto</span>
            <h2 id="vehicle-sheet-title">Escolha o laboratório</h2>
          </div>
          <button
            type="button"
            className="icon-button"
            aria-label="Fechar seletor de veículos"
            onClick={onClose}
          >
            <Icon name="close" />
          </button>
        </div>

        <p className="vehicle-sheet__intro">
          O laboratório cresce por veículos completos: cada um tem catálogo, procedimentos, quiz e
          modelos próprios. Comece pelo Gol G2 e acompanhe a evolução da mecânica dos carburados aos
          elétricos.
        </p>

        <section className="vehicle-sheet__section" aria-labelledby="vehicle-active-title">
          <div className="vehicle-sheet__section-head">
            <h3 id="vehicle-active-title">Disponível agora</h3>
            <span className="badge badge--verified">{activeVehicles.length} ativo</span>
          </div>
          <ul className="vehicle-list">
            {activeVehicles.map(({ id, vehicle, hasViewer }) => {
              const current = id === currentVehicleId;
              return (
                <li key={id}>
                  <button
                    type="button"
                    className={`vehicle-option${current ? " is-current" : ""}`}
                    data-testid="vehicle-option"
                    data-vehicle-id={id}
                    aria-pressed={current}
                    onClick={() => onSelectVehicle(id)}
                  >
                    <span className="vehicle-option__mark" aria-hidden="true">
                      <Icon name="car" size={20} />
                    </span>
                    <span className="vehicle-option__body">
                      <strong>{vehicleTitle(vehicle)}</strong>
                      <small>{vehicleSubtitle(vehicle)}</small>
                    </span>
                    <span className="vehicle-option__badge">
                      {current ? (
                        <span className="badge badge--verified">
                          <Icon name="check" size={12} /> em uso
                        </span>
                      ) : (
                        <span className="badge">abrir</span>
                      )}
                      {hasViewer ? null : <span className="badge badge--info">3D em preparo</span>}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="vehicle-sheet__section" aria-labelledby="vehicle-planned-title">
          <div className="vehicle-sheet__section-head">
            <h3 id="vehicle-planned-title">Próximos laboratórios</h3>
            <span className="badge badge--info">em breve</span>
          </div>
          <p className="vehicle-sheet__hint">
            Trilha de evolução planejada: carburado → injeção moderna → híbrido → elétrico. Os
            veículos abaixo já têm o tipo de trem de força reservado no schema; o conteúdo entra
            quando o Gol G2 estiver completo.
          </p>
          <ol className="vehicle-roadmap">
            {planned.map((item, index) => (
              <li
                key={item.id}
                className="vehicle-planned"
                data-testid="planned-vehicle"
                data-planned-id={item.id}
              >
                <span className="vehicle-planned__index" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="vehicle-planned__body">
                  <div className="vehicle-planned__title">
                    <strong>{item.title}</strong>
                    <span className="badge">{POWERTRAIN_LABELS[item.powertrain]}</span>
                  </div>
                  <p className="vehicle-planned__meta">{plannedVehicleMeta(item)}</p>
                  <p className="vehicle-planned__headline">{item.headline}</p>
                  <ul className="vehicle-planned__focus" aria-label="O que este laboratório ensina">
                    {item.learningFocus.map((focus) => (
                      <li key={focus}>{focus}</li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <p className="vehicle-sheet__note">
          O Gol G2 segue como foco principal até o esquema dele ficar 100%.
        </p>
      </section>
    </>
  );
}
