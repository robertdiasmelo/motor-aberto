import type { Vehicle } from "@motor-aberto/schema";
import { useRef } from "react";
import { vehicleSubtitle, vehicleTitle } from "../vehicleCollection";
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
  onSelectVehicle: (vehicleId: string) => void;
  onClose: () => void;
};

export function VehicleSheet({
  currentVehicleId,
  activeVehicles,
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
          Cada laboratório reúne catálogo, procedimentos, quiz e modelos próprios.
        </p>

        <section className="vehicle-sheet__section" aria-labelledby="vehicle-active-title">
          <div className="vehicle-sheet__section-head">
            <h3 id="vehicle-active-title">Disponível agora</h3>
            <span className="badge badge--verified">
              {activeVehicles.length} {activeVehicles.length === 1 ? "ativo" : "ativos"}
            </span>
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
      </section>
    </>
  );
}
