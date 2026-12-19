import type { Part, Source } from "@motor-aberto/schema";
import type { KeyboardEvent as ReactKeyboardEvent, ReactNode } from "react";
import { lazy, Suspense, useEffect, useState } from "react";
import { getPartConnections, type PartConnection, type VehicleCatalogModel } from "../content";
import {
  type DetailDensity,
  type DetailLayer,
  defaultLayerForDensity,
  readDetailDensity,
  writeDetailDensity,
} from "../partDetail";
import { APPLICABILITY_LABELS } from "../partLabels";
import { markPartUnderstood } from "../progress";
import type { VehicleViewerProfile } from "../viewer/vehicleProfiles";
import { Icon } from "./Icon";
import PartPreview from "./PartPreview";

type PartDetailMode = "catalog" | "path" | "3d" | "procedures" | "diagnostics" | "quiz";

const PartWorkshop = lazy(() => import("./PartWorkshop"));

const RELATION_SOURCE_LABELS: Record<PartConnection["type"], string> = {
  fastens: "Fixa",
  sealsBetween: "Veda",
  matesWith: "Encaixa em",
  connectsFluid: "Conduz fluido para",
  connectsElectrical: "Conecta eletricamente",
  connectsMechanical: "Transmite movimento para",
};

const DETAIL_LAYERS: Array<{ id: DetailLayer; label: string }> = [
  { id: "understand", label: "Entender" },
  { id: "car", label: "No carro" },
  { id: "workshop", label: "Oficina" },
];

const RELATION_TARGET_LABELS: Record<PartConnection["type"], string> = {
  fastens: "Fixado por",
  sealsBetween: "Vedado por",
  matesWith: "Encaixa com",
  connectsFluid: "Recebe fluido de",
  connectsElectrical: "Conectado a",
  connectsMechanical: "Recebe movimento de",
};

function DetailSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="detail__section">
      <h3>{title}</h3>
      {children}
    </section>
  );
}

export default function PartDetail({
  catalog,
  viewerProfile,
  part,
  mode,
  sheetOpen,
  initialLayer = null,
  onOpen3D,
  onOpenProcedure,
  onOpenDiagnostic,
  onClose,
}: {
  catalog: VehicleCatalogModel;
  viewerProfile?: VehicleViewerProfile;
  part: Part;
  mode: PartDetailMode;
  sheetOpen: boolean;
  initialLayer?: DetailLayer | null;
  onOpen3D: () => void;
  onOpenProcedure?: (procedureId: string) => void;
  onOpenDiagnostic?: (diagnosticId: string) => void;
  onClose: () => void;
}) {
  const [density, setDensity] = useState<DetailDensity>(() =>
    readDetailDensity(catalog.vehicle.id),
  );
  const [layer, setLayer] = useState<DetailLayer>(
    () => initialLayer ?? defaultLayerForDensity(density),
  );

  useEffect(() => {
    setLayer(initialLayer ?? defaultLayerForDensity(density));
  }, [initialLayer, density]);

  useEffect(() => {
    if (layer === "understand") {
      markPartUnderstood(catalog.vehicle.id, part.id);
    }
  }, [catalog.vehicle.id, part.id, layer]);

  const changeDensity = (next: DetailDensity) => {
    setDensity(next);
    writeDetailDensity(catalog.vehicle.id, next);
  };

  const handleLayerKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>, index: number) => {
    if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) {
      return;
    }
    event.preventDefault();
    let nextIndex = index;
    if (event.key === "ArrowRight") {
      nextIndex = (index + 1) % DETAIL_LAYERS.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (index - 1 + DETAIL_LAYERS.length) % DETAIL_LAYERS.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = DETAIL_LAYERS.length - 1;
    }
    const next = DETAIL_LAYERS[nextIndex];
    if (!next) {
      return;
    }
    setLayer(next.id);
    document.getElementById(`part-layer-tab-${next.id}`)?.focus();
  };

  const assembly = catalog.assemblyById.get(part.assemblyId);
  const system = catalog.systemById.get(part.systemId);
  const view = viewerProfile?.partViewsById.get(part.id);
  const systemFocusId = viewerProfile?.partSystemFocusById.get(part.id);
  const hasDetailed3D = view !== undefined;
  const hasSystem3D = systemFocusId !== undefined;
  const has3D = hasDetailed3D || hasSystem3D;
  const ctaLabel = hasDetailed3D
    ? "Ver no 3D"
    : hasSystem3D
      ? "Ver sistema no 3D"
      : "Sem 3D disponível";
  const occurrences = catalog.occurrencesByPartId.get(part.id) ?? [];
  const occurrence = occurrences[0];
  const connections = getPartConnections(catalog, part.id);
  const relatedProcedures = catalog.procedures.filter((procedure) =>
    procedure.partIds.includes(part.id),
  );
  const relatedDiagnostics = catalog.diagnostics.filter((diagnostic) =>
    diagnostic.checks.some((check) => check.partIds.includes(part.id)),
  );
  const partSources = part.sources
    .map((sourceId) => catalog.sourceById.get(sourceId))
    .filter((source): source is Source => source !== undefined);
  const friendlyDescription = part.beginner?.description ?? part.function;
  const analogy = part.beginner?.analogy;
  const systemFluids = system?.fluidSpecs ?? [];

  const sourceNames = (sourceIds: readonly string[]): string =>
    sourceIds.map((sourceId) => catalog.sourceById.get(sourceId)?.title ?? sourceId).join(" · ");

  const threeDText = !viewerProfile
    ? "O modelo 3D deste veículo ainda está em preparação."
    : !has3D
      ? "Esta peça ainda não tem modelo em 3D."
      : view?.internal
        ? "Peça interna: ative “Ver internos” no 3D para enxergá-la."
        : hasDetailed3D
          ? "Modelo ilustrativo disponível na vista 3D do veículo."
          : "O sistema desta peça está disponível no carro completo em 3D.";

  const applicabilityNote = part.applicability ? (
    <p className="detail__applicability" data-testid="part-applicability">
      <strong>Aplicação:</strong> {APPLICABILITY_LABELS[part.applicability.status]}
      {part.applicability.note ? ` — ${part.applicability.note}` : ""}
    </p>
  ) : null;

  return (
    <aside
      className={`detail detail--part${sheetOpen ? " is-sheet-open" : ""}`}
      aria-label={`Detalhes de ${part.name}`}
    >
      <div className="detail__top">
        <span className="detail__eyebrow">{assembly?.name ?? "Peça"}</span>
        <div className="detail__top-actions">
          <fieldset className="density-toggle" aria-label="Densidade da ficha">
            <legend className="sr-only">Densidade da ficha</legend>
            <button
              type="button"
              className="density-toggle__button"
              aria-pressed={density === "essential"}
              onClick={() => changeDensity("essential")}
            >
              Essencial
            </button>
            <button
              type="button"
              className="density-toggle__button"
              aria-pressed={density === "workshop"}
              onClick={() => changeDensity("workshop")}
            >
              Oficina
            </button>
          </fieldset>
          <button
            type="button"
            className="icon-button detail__close"
            aria-label="Fechar detalhes"
            onClick={onClose}
          >
            <Icon name="close" />
          </button>
        </div>
      </div>
      <h2>{part.name}</h2>

      <div className="badges">
        {occurrence && occurrence.quantity > 1 ? (
          <span className="badge badge--info">{occurrence.quantity} unidades</span>
        ) : null}
        {part.applicability ? (
          <span className={`badge badge--app-${part.applicability.status}`}>
            {APPLICABILITY_LABELS[part.applicability.status]}
          </span>
        ) : null}
      </div>

      {viewerProfile ? <PartPreview part={part} viewerProfile={viewerProfile} /> : null}

      <div className="detail-layers" role="tablist" aria-label="Camadas da ficha">
        {DETAIL_LAYERS.map((entry, index) => (
          <button
            key={entry.id}
            type="button"
            role="tab"
            id={`part-layer-tab-${entry.id}`}
            className="detail-layers__tab"
            aria-selected={layer === entry.id}
            aria-controls={`part-layer-${entry.id}`}
            tabIndex={layer === entry.id ? 0 : -1}
            onClick={() => setLayer(entry.id)}
            onKeyDown={(event) => handleLayerKeyDown(event, index)}
          >
            {entry.label}
          </button>
        ))}
      </div>

      {layer === "understand" ? (
        <div
          role="tabpanel"
          id="part-layer-understand"
          aria-labelledby="part-layer-tab-understand"
          className="detail__layer"
        >
          <section
            className="part-friendly"
            aria-label="Explicação simples da peça"
            data-testid="part-friendly"
          >
            <span className="part-friendly__eyebrow">Entenda de um jeito simples</span>
            <p className="part-friendly__description">{friendlyDescription}</p>
            {analogy ? (
              <div className="part-friendly__analogy">
                <span className="part-friendly__analogy-label">Pense assim</span>
                <p>{analogy}</p>
              </div>
            ) : null}
            <p className="detail__location">
              <strong>Onde fica:</strong> {part.location}
            </p>
          </section>

          {mode === "catalog" ? (
            <button type="button" className="detail__cta" disabled={!has3D} onClick={onOpen3D}>
              <Icon name="cube" />
              {ctaLabel}
            </button>
          ) : null}

          {part.warnings.length > 0 ? (
            <section className="part-caution" aria-label="Cuidados importantes">
              <strong>Cuidado antes de mexer</strong>
              <ul>
                {part.warnings.map((warning) => (
                  <li key={warning}>{warning}</li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      ) : null}

      {layer === "car" ? (
        <div
          role="tabpanel"
          id="part-layer-car"
          aria-labelledby="part-layer-tab-car"
          className="detail__layer"
        >
          <DetailSection title="Onde fica">
            <p>{part.location}</p>
          </DetailSection>
          {applicabilityNote}

          {connections.length > 0 ? (
            <DetailSection title="O que se conecta a esta peça">
              <ul className="detail__connections" data-testid="part-connections">
                {connections.map((connection) => (
                  <li key={connection.id}>
                    <span className="detail__relation-label">
                      {connection.direction === "from"
                        ? RELATION_SOURCE_LABELS[connection.type]
                        : RELATION_TARGET_LABELS[connection.type]}
                    </span>
                    <span>
                      {connection.otherNames.length > 0
                        ? connection.otherNames.join(" · ")
                        : "Peça ainda não identificada"}
                    </span>
                    {connection.description ? <small>{connection.description}</small> : null}
                  </li>
                ))}
              </ul>
            </DetailSection>
          ) : null}

          {relatedProcedures.length > 0 && onOpenProcedure ? (
            <DetailSection title="Procedimentos relacionados">
              <div className="detail__link-list">
                {relatedProcedures.map((procedure) => (
                  <button
                    key={procedure.id}
                    type="button"
                    className="detail__link"
                    onClick={() => onOpenProcedure(procedure.id)}
                  >
                    <Icon name="listChecks" size={14} />
                    {procedure.title}
                  </button>
                ))}
              </div>
            </DetailSection>
          ) : null}

          {relatedDiagnostics.length > 0 && onOpenDiagnostic ? (
            <DetailSection title="Diagnósticos relacionados">
              <div className="detail__link-list">
                {relatedDiagnostics.map((diagnostic) => (
                  <button
                    key={diagnostic.id}
                    type="button"
                    className="detail__link"
                    onClick={() => onOpenDiagnostic(diagnostic.id)}
                  >
                    <Icon name="diagnostics" size={14} />
                    {diagnostic.title}
                  </button>
                ))}
              </div>
            </DetailSection>
          ) : null}

          {mode === "catalog" ? (
            <button type="button" className="detail__cta" disabled={!has3D} onClick={onOpen3D}>
              <Icon name="cube" />
              {ctaLabel}
            </button>
          ) : null}
        </div>
      ) : null}

      {layer === "workshop" ? (
        <Suspense fallback={<p className="detail__loading">Carregando dados de oficina…</p>}>
          <PartWorkshop
            part={part}
            sources={partSources}
            systemFluids={systemFluids}
            sourceNames={sourceNames}
            threeDText={threeDText}
            showViewerNote={mode !== "catalog"}
            has3D={has3D}
          />
        </Suspense>
      ) : null}
    </aside>
  );
}
