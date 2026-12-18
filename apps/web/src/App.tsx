import type {
  Assembly,
  Confidence,
  Diagnostic,
  Part,
  PartKind,
  Procedure,
  Source,
} from "@motor-aberto/schema";
import type {
  KeyboardEvent as ReactKeyboardEvent,
  MouseEvent as ReactMouseEvent,
  ReactNode,
} from "react";
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { FeedbackPreferences } from "./components/FeedbackPreferences";
import { Icon, type IconName } from "./components/Icon";
import { InfoSheet, type InfoTopic } from "./components/InfoSheet";
import { OnboardingTutorial } from "./components/OnboardingTutorial";
import ProgressPanel from "./components/ProgressPanel";
import { useFocusTrap } from "./components/useFocusTrap";
import { type ActiveVehicleOption, VehicleSheet } from "./components/VehicleSheet";
import {
  collectDescendantIds,
  getCachedVehicleCatalog,
  getPartConnections,
  getVehiclePreview,
  loadVehicleCatalog,
  type PartConnection,
  type VehicleCatalogModel,
  vehicleCatalogManifest,
} from "./content";
import { recordDiagnostic } from "./diagnostics";
import DiagnosticsView from "./diagnostics/DiagnosticsView";
import MaintenanceLogDialog from "./maintenance/MaintenanceLogDialog";
import ProceduresView from "./procedures/ProceduresView";
import { markPartViewed } from "./progress";
import QuizView from "./quiz/QuizView";
import { matchesText, normalizeSearch } from "./search";
import {
  buildVehicleSearch,
  resolveVehicleId,
  vehicle3DTitle,
  vehicleDetailedTitle,
  vehicleModelTrim,
  vehiclePowertrainLabel,
  vehicleSubtitle,
} from "./vehicleCollection";
import type { CameraPreset, ViewerScene } from "./viewer/EngineViewer";
import LazyEngineViewer from "./viewer/LazyEngineViewer";
import { ViewerControls } from "./viewer/ViewerControls";
import { getVehicleViewerProfile, type VehicleViewerProfile } from "./viewer/vehicleProfiles";

type ViewMode = "catalog" | "path" | "3d" | "procedures" | "diagnostics" | "quiz";
type ReviewStatus = Part["review"]["status"];

const REVIEW_LABELS: Record<ReviewStatus, string> = {
  draft: "em revisão",
  reviewed: "revisado",
  verified: "verificado",
};

const CONFIDENCE_LABELS: Record<Confidence, string> = {
  low: "confiança baixa",
  medium: "confiança média",
  high: "confiança alta",
};

const KIND_LABELS: Record<PartKind, string> = {
  structural: "estrutural",
  fastener: "fixador",
  seal: "vedação",
  gasket: "junta",
  bearing: "rolamento",
  bushing: "bucha",
  rotating: "móvel",
  valve: "válvula",
  spring: "mola",
  belt: "correia",
  pulley: "polia",
  pump: "bomba",
  filter: "filtro",
  hose: "mangueira",
  pipe: "tubulação",
  electrical: "elétrico",
  battery: "bateria",
  electric_motor: "motor elétrico",
  inverter: "inversor",
  controller: "controlador",
  sensor: "sensor",
  actuator: "atuador",
  bracket: "suporte",
  mount: "coxim",
  other: "outro",
};

const RELATION_SOURCE_LABELS: Record<PartConnection["type"], string> = {
  fastens: "Fixa",
  sealsBetween: "Veda",
  matesWith: "Encaixa em",
  connectsFluid: "Conduz fluido para",
  connectsElectrical: "Conecta eletricamente",
  connectsMechanical: "Transmite movimento para",
};

const RELATION_TARGET_LABELS: Record<PartConnection["type"], string> = {
  fastens: "Fixado por",
  sealsBetween: "Vedado por",
  matesWith: "Encaixa com",
  connectsFluid: "Recebe fluido de",
  connectsElectrical: "Conectado a",
  connectsMechanical: "Recebe movimento de",
};

const GuidedPathView = lazy(() => import("./guided/GuidedPathView"));

const VIEW_TABS: Array<{ id: ViewMode; label: string; icon: IconName }> = [
  { id: "catalog", label: "Catálogo", icon: "book" },
  { id: "path", label: "Trilha", icon: "route" },
  { id: "3d", label: "Vista 3D", icon: "cube" },
  { id: "procedures", label: "Procedimentos", icon: "listChecks" },
  { id: "diagnostics", label: "Diagnóstico", icon: "diagnostics" },
  { id: "quiz", label: "Quiz", icon: "quiz" },
];

type AssemblyNodeProps = {
  catalog: VehicleCatalogModel;
  assembly: Assembly;
  depth: number;
  selectedId: string | null;
  onSelect: (id: string) => void;
};

function AssemblyNode({ catalog, assembly, depth, selectedId, onSelect }: AssemblyNodeProps) {
  const children = catalog.childrenByParent.get(assembly.id) ?? [];
  const count = catalog.partCountByAssembly.get(assembly.id) ?? 0;

  return (
    <div>
      <button
        type="button"
        className="tree__button"
        style={{ paddingLeft: `${10 + depth * 14}px` }}
        aria-pressed={selectedId === assembly.id}
        title={assembly.description}
        onClick={() => onSelect(assembly.id)}
      >
        <span className="tree__label">{assembly.name}</span>
        <span className="tree__count">{count}</span>
      </button>
      {children.map((child) => (
        <AssemblyNode
          key={child.id}
          catalog={catalog}
          assembly={child}
          depth={depth + 1}
          selectedId={selectedId}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}

function ReviewBadge({ status }: { status: ReviewStatus }) {
  return <span className={`badge badge--${status}`}>{REVIEW_LABELS[status]}</span>;
}

function ConfidenceBadge({ confidence }: { confidence: Confidence }) {
  return <span className={`badge badge--${confidence}`}>{CONFIDENCE_LABELS[confidence]}</span>;
}

function DetailSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="detail__section">
      <h3>{title}</h3>
      {children}
    </section>
  );
}

function PartDetail({
  catalog,
  viewerProfile,
  part,
  mode,
  sheetOpen,
  onOpen3D,
  onOpenProcedure,
  onOpenDiagnostic,
  onClose,
}: {
  catalog: VehicleCatalogModel;
  viewerProfile?: VehicleViewerProfile;
  part: Part;
  mode: ViewMode;
  sheetOpen: boolean;
  onOpen3D: () => void;
  onOpenProcedure?: (procedureId: string) => void;
  onOpenDiagnostic?: (diagnosticId: string) => void;
  onClose: () => void;
}) {
  const assembly = catalog.assemblyById.get(part.assemblyId);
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
  const partImages = part.media.filter(
    (media) => media.type === "image" || media.type === "diagram",
  );
  const friendlyDescription = part.beginner?.description ?? part.function;
  const analogy = part.beginner?.analogy;

  return (
    <aside
      className={`detail detail--part${sheetOpen ? " is-sheet-open" : ""}`}
      aria-label={`Detalhes de ${part.name}`}
    >
      <div className="detail__top">
        <span className="detail__eyebrow">{assembly?.name ?? "Peça"}</span>
        <button
          type="button"
          className="icon-button detail__close"
          aria-label="Fechar detalhes"
          onClick={onClose}
        >
          <Icon name="close" />
        </button>
      </div>
      <h2>{part.name}</h2>

      {occurrence && occurrence.quantity > 1 ? (
        <div className="badges">
          <span className="badge badge--info">{occurrence.quantity} unidades</span>
        </div>
      ) : null}

      {partImages.length > 0 ? (
        <figure className="part-gallery" data-testid="part-media">
          <div
            className={`part-gallery__grid${partImages.length > 1 ? " part-gallery__grid--multi" : ""}`}
          >
            {partImages.map((media) => (
              <div className="part-gallery__frame" key={media.id}>
                <img src={media.url} alt={media.alt} loading="eager" decoding="async" />
              </div>
            ))}
          </div>
          <figcaption>Ilustração esquemática · sem escala</figcaption>
        </figure>
      ) : null}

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

      <details className="part-technical" data-testid="part-technical-details">
        <summary>
          <span className="part-technical__title">
            <Icon name="wrench" size={14} />
            Detalhes técnicos e do manual
          </span>
          <small>
            Abra só se quiser aprofundar: notas de serviço, ferramentas, códigos e fontes.
          </small>
        </summary>
        <div className="part-technical__body">
          <DetailSection title="Para que serve (resumo técnico)">
            <p>{part.function}</p>
          </DetailSection>

          {part.material ? (
            <DetailSection title="Material">
              <p>{part.material}</p>
            </DetailSection>
          ) : null}

          {part.aliases.length > 0 ? (
            <DetailSection title="Também conhecida como">
              <p>{part.aliases.join(" · ")}</p>
            </DetailSection>
          ) : null}

          {part.oemNumbers.length > 0 ? (
            <DetailSection title="Códigos de referência (OEM)">
              <ul>
                {part.oemNumbers.map((number) => (
                  <li key={number}>{number}</li>
                ))}
              </ul>
            </DetailSection>
          ) : null}

          {part.serviceNotes.length > 0 ? (
            <DetailSection title="Notas de serviço e dados de manual">
              <ul>
                {part.serviceNotes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            </DetailSection>
          ) : null}

          {part.tools.length > 0 ? (
            <DetailSection title="Ferramentas">
              <ul>
                {part.tools.map((tool) => (
                  <li key={tool}>{tool}</li>
                ))}
              </ul>
            </DetailSection>
          ) : null}

          <DetailSection title="Revisão e confiança">
            <div className="badges">
              <ReviewBadge status={part.review.status} />
              <ConfidenceBadge confidence={part.confidence} />
              {part.difficulty ? <span className="badge">nível {part.difficulty}/5</span> : null}
              {part.kind !== "other" ? (
                <span className="badge badge--kind">{KIND_LABELS[part.kind]}</span>
              ) : null}
              {has3D ? <span className="badge badge--info">3D ilustrativo</span> : null}
            </div>
            <p>{part.review.notes ?? "Aguardando revisão técnica."}</p>
          </DetailSection>

          <DetailSection title="Fontes">
            {partSources.length > 0 ? (
              <ul className="source-list">
                {partSources.map((source) => (
                  <li key={source.id}>
                    {source.url ? (
                      <a
                        className="source-link"
                        href={source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <span>{source.title}</span>
                        <Icon name="externalLink" size={13} />
                        <span className="sr-only"> (abre em nova aba)</span>
                      </a>
                    ) : (
                      <span>{source.title}</span>
                    )}
                    {source.license ? <small>{source.license}</small> : null}
                  </li>
                ))}
              </ul>
            ) : (
              <p>Fonte ainda não cadastrada.</p>
            )}
          </DetailSection>

          <DetailSection title="No 3D">
            <p>
              {!viewerProfile
                ? "O modelo 3D deste veículo ainda está em preparação."
                : !has3D
                  ? "Esta peça ainda não tem modelo em 3D."
                  : view?.internal
                    ? "Peça interna: ative “Ver internos” no 3D para enxergá-la."
                    : hasDetailed3D
                      ? "Modelo ilustrativo disponível na vista 3D do veículo."
                      : "O sistema desta peça está disponível no carro completo em 3D."}
            </p>
          </DetailSection>

          {mode !== "catalog" ? (
            <p className="detail__viewer-note">
              O modelo 3D é ilustrativo: ajuda a localizar as peças, mas não serve para medidas.
            </p>
          ) : null}
          <p className="detail__id">{part.id}</p>
        </div>
      </details>
    </aside>
  );
}

function ViewerParts({
  parts,
  selectedPartId,
  onSelect,
}: {
  parts: Part[];
  selectedPartId: string | null;
  onSelect: (part: Part) => void;
}) {
  return (
    <fieldset className="viewer-parts">
      <legend>Peças do motor — toque para selecionar</legend>
      {parts.map((part) => (
        <button
          key={part.id}
          type="button"
          className="viewer-chip"
          data-testid="viewer-part-chip"
          data-part-id={part.id}
          aria-pressed={selectedPartId === part.id}
          onClick={() => onSelect(part)}
        >
          {part.name}
        </button>
      ))}
    </fieldset>
  );
}

function VehicleSystemsPanel({
  systems,
  detailedSceneLabel,
  selectedSystemId,
  onSelectSystem,
  relatedParts,
  relatedProcedures,
  relatedDiagnostics,
  onOpenPart,
  onOpenProcedure,
  onOpenDiagnostic,
  onOpenEngine,
}: {
  systems: VehicleViewerProfile["vehicleScene"]["systems"];
  detailedSceneLabel: string;
  selectedSystemId: string | null;
  onSelectSystem: (systemId: string | null) => void;
  relatedParts: Part[];
  relatedProcedures: Procedure[];
  relatedDiagnostics: Diagnostic[];
  onOpenPart: (partId: string) => void;
  onOpenProcedure: (procedureId: string) => void;
  onOpenDiagnostic: (diagnosticId: string) => void;
  onOpenEngine: () => void;
}) {
  const selectedSystem = selectedSystemId
    ? systems.find((system) => system.id === selectedSystemId)
    : undefined;

  return (
    <div className="vehicle-systems-panel">
      <fieldset className="viewer-parts vehicle-systems">
        <legend>Sistemas do carro — toque para destacar</legend>
        {systems.map((system) => (
          <button
            key={system.id}
            type="button"
            className="viewer-chip vehicle-system-chip"
            data-testid="vehicle-system-chip"
            data-system-id={system.id}
            aria-pressed={selectedSystemId === system.id}
            onClick={() => onSelectSystem(selectedSystemId === system.id ? null : system.id)}
          >
            <span
              className="vehicle-system-chip__dot"
              style={{ backgroundColor: system.color }}
              aria-hidden="true"
            />
            {system.name}
            <span className={`badge${system.status === "detailed" ? " badge--verified" : ""}`}>
              {system.status === "detailed" ? "detalhado" : "prévia"}
            </span>
          </button>
        ))}
      </fieldset>

      <div className="vehicle-system-info" aria-live="polite">
        {selectedSystem ? (
          <>
            <div className="vehicle-system-info__title">
              <span
                className="vehicle-system-chip__dot"
                style={{ backgroundColor: selectedSystem.color }}
                aria-hidden="true"
              />
              <h2>{selectedSystem.name}</h2>
              <span
                className={`badge${selectedSystem.status === "detailed" ? " badge--verified" : ""}`}
              >
                {selectedSystem.status === "detailed" ? "detalhado" : "prévia"}
              </span>
            </div>
            <p>{selectedSystem.description}</p>
            {selectedSystem.id === "engine" ? (
              <button type="button" className="primary-button" onClick={onOpenEngine}>
                Abrir {detailedSceneLabel.toLowerCase()}
              </button>
            ) : (
              <p className="vehicle-system-info__hint">
                Conjunto 3D montado na posição real do carro. Use “Explodir carro” para vê-lo
                separado dos demais sistemas; abaixo ficam as peças, procedimentos e diagnósticos
                deste sistema.
              </p>
            )}

            {relatedParts.length > 0 ? (
              <div className="vehicle-system-related" data-testid="vehicle-system-parts">
                <h3>Peças no catálogo</h3>
                <div className="vehicle-system-related__chips">
                  {relatedParts.map((part) => (
                    <button
                      key={part.id}
                      type="button"
                      className="viewer-chip vehicle-related-chip"
                      data-part-id={part.id}
                      onClick={() => onOpenPart(part.id)}
                    >
                      {part.name}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {relatedProcedures.length > 0 ? (
              <div className="vehicle-system-related" data-testid="vehicle-system-procedures">
                <h3>Procedimentos</h3>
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
              </div>
            ) : null}

            {relatedDiagnostics.length > 0 ? (
              <div className="vehicle-system-related" data-testid="vehicle-system-diagnostics">
                <h3>Diagnósticos</h3>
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
              </div>
            ) : null}
          </>
        ) : (
          <p>
            Toque em um sistema para destacá-lo. Ao escolher um sistema interno, a carroceria fica
            transparente para mostrar as peças dentro do carro.
          </p>
        )}
      </div>
    </div>
  );
}

function HelpSheet({ onClose }: { onClose: () => void }) {
  const dialogRef = useRef<HTMLElement>(null);
  useFocusTrap(dialogRef);

  return (
    <>
      <button
        type="button"
        className="sheet-backdrop"
        aria-label="Fechar ajuda"
        onClick={onClose}
      />
      <section
        ref={dialogRef}
        id="help-sheet"
        tabIndex={-1}
        className="help-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="help-title"
      >
        <div className="help-sheet__head">
          <div>
            <span className="eyebrow">Ajuda rápida</span>
            <h2 id="help-title">Como usar o Motor Aberto</h2>
          </div>
          <button type="button" className="icon-button" aria-label="Fechar ajuda" onClick={onClose}>
            <Icon name="close" />
          </button>
        </div>

        <ul className="help-list">
          <li>
            <span className="help-list__icon">
              <Icon name="book" />
            </span>
            <div>
              <strong>Catálogo</strong>
              <p>
                Busque uma peça pelo nome ou toque nela para ver onde fica, para que serve e quais
                ferramentas são usadas.
              </p>
            </div>
          </li>
          <li>
            <span className="help-list__icon">
              <Icon name="route" />
            </span>
            <div>
              <strong>Trilha guiada</strong>
              <p>
                Para quem está começando: siga 10 etapas em ordem, do mapa geral do carro até a
                primeira vistoria e o primeiro diagnóstico, com atividades no 3D, no catálogo, nos
                procedimentos e no quiz.
              </p>
            </div>
          </li>
          <li>
            <span className="help-list__icon">
              <Icon name="cube" />
            </span>
            <div>
              <strong>Vista 3D</strong>
              <p>
                Arraste para girar e use a roda ou dois dedos para aproximar. No teclado, foque a
                cena e use as setas para girar e +/− para aproximar. Alterne entre o sistema
                detalhado e “Carro completo”; toque em uma peça ou sistema para selecionar e use
                “Separar peças” para abrir o conjunto.
              </p>
            </div>
          </li>
          <li>
            <span className="help-list__icon">
              <Icon name="listChecks" />
            </span>
            <div>
              <strong>Procedimentos</strong>
              <p>
                Escolha um guia e siga as etapas. Use “Próxima” e “Anterior” para navegar; o
                progresso fica salvo neste aparelho.
              </p>
            </div>
          </li>
          <li>
            <span className="help-list__icon">
              <Icon name="quiz" />
            </span>
            <div>
              <strong>Quiz</strong>
              <p>
                Responda 10 perguntas rápidas para testar o que aprendeu sobre as peças do motor.
              </p>
            </div>
          </li>
        </ul>

        <p className="help-sheet__note">
          Conteúdo educativo baseado em manuais do veículo. Não substitui o manual do fabricante nem
          a avaliação de um profissional.
        </p>

        <FeedbackPreferences />

        <button type="button" className="primary-button" onClick={onClose}>
          Entendi
        </button>
      </section>
    </>
  );
}

const DEFAULT_VEHICLE_ID = vehicleCatalogManifest.defaultVehicleId;
const ACTIVE_VEHICLE_IDS = vehicleCatalogManifest.featured;
const ACTIVE_VEHICLE_OPTIONS: ActiveVehicleOption[] = ACTIVE_VEHICLE_IDS.flatMap((id) => {
  const vehicle = getVehiclePreview(id);
  return vehicle ? [{ id, vehicle, hasViewer: getVehicleViewerProfile(id) !== undefined }] : [];
});

function initialVehicleId(): string {
  if (typeof window === "undefined") {
    return DEFAULT_VEHICLE_ID;
  }
  return resolveVehicleId(window.location.search, ACTIVE_VEHICLE_IDS, DEFAULT_VEHICLE_ID);
}

const VIEW_MODE_PARAM: Record<string, ViewMode> = {
  catalogo: "catalog",
  catalog: "catalog",
  trilha: "path",
  guia: "path",
  path: "path",
  "3d": "3d",
  procedimentos: "procedures",
  procedures: "procedures",
  diagnostico: "diagnostics",
  diagnostics: "diagnostics",
  quiz: "quiz",
};

const VIEW_MODE_TO_PARAM: Record<ViewMode, string> = {
  catalog: "catalogo",
  path: "trilha",
  "3d": "3d",
  procedures: "procedimentos",
  diagnostics: "diagnostico",
  quiz: "quiz",
};

function initialQueryParam(name: string): string | null {
  if (typeof window === "undefined") {
    return null;
  }
  const value = new URLSearchParams(window.location.search).get(name)?.trim();
  return value ? value : null;
}

function initialViewMode(): ViewMode {
  const aba = initialQueryParam("aba");
  return (aba && VIEW_MODE_PARAM[aba.toLowerCase()]) || "catalog";
}

function VehicleWorkspace({
  catalog,
  onSelectVehicle,
}: {
  catalog: VehicleCatalogModel;
  onSelectVehicle: (vehicleId: string) => void;
}) {
  const [vehicleSheetOpen, setVehicleSheetOpen] = useState(false);
  const [infoTopic, setInfoTopic] = useState<InfoTopic | null>(null);
  const [selectedAssemblyId, setSelectedAssemblyId] = useState<string | null>(null);
  const [selectedPartId, setSelectedPartId] = useState<string | null>(() =>
    initialQueryParam("peca"),
  );
  const [query, setQuery] = useState("");
  const [viewMode, setViewMode] = useState<ViewMode>(initialViewMode);
  const [explode, setExplode] = useState(0);
  const [showLabels, setShowLabels] = useState(false);
  const [showExplodedLabels, setShowExplodedLabels] = useState(true);
  const [transparent, setTransparent] = useState(false);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>("threeQuarter");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [procedurePlayerActive, setProcedurePlayerActive] = useState(false);
  const [detailSheetOpen, setDetailSheetOpen] = useState(false);
  const [viewerScene, setViewerScene] = useState<ViewerScene>(() =>
    initialQueryParam("sistema") ? "vehicle" : "system",
  );
  const [selectedSystemId, setSelectedSystemId] = useState<string | null>(() =>
    initialQueryParam("sistema"),
  );
  const [procedureRequest, setProcedureRequest] = useState<{ id: string; token: number } | null>(
    null,
  );
  const [diagnosticRequest, setDiagnosticRequest] = useState<{ id: string; token: number } | null>(
    null,
  );
  const [maintenanceRequest, setMaintenanceRequest] = useState<{
    procedureId?: string;
    token: number;
  } | null>(null);

  const viewerProfile = getVehicleViewerProfile(catalog.vehicle.id);
  const homeSearch = buildVehicleSearch("", catalog.vehicle.id, DEFAULT_VEHICLE_ID);
  const homeHref = homeSearch ? `/${homeSearch}` : "/";

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }
    const params = new URLSearchParams(window.location.search);
    if (viewMode === "catalog") {
      params.delete("aba");
    } else {
      params.set("aba", VIEW_MODE_TO_PARAM[viewMode]);
    }
    if (selectedPartId) {
      params.set("peca", selectedPartId);
    } else {
      params.delete("peca");
    }
    if (viewMode === "3d" && viewerScene === "vehicle" && selectedSystemId) {
      params.set("sistema", selectedSystemId);
    } else {
      params.delete("sistema");
    }
    const query = params.toString();
    const next = `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`;
    const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (next !== current) {
      window.history.replaceState({}, "", next);
    }
  }, [viewMode, selectedPartId, selectedSystemId, viewerScene]);

  const goHome = () => {
    setViewMode("catalog");
    setSelectedAssemblyId(null);
    setSelectedPartId(null);
    setQuery("");
    setDetailSheetOpen(false);
    setFiltersOpen(false);
    setHelpOpen(false);
    setVehicleSheetOpen(false);
    setProcedurePlayerActive(false);
    setExplode(0);
    setShowLabels(false);
    setTransparent(false);
    setCameraPreset("threeQuarter");
    setViewerScene("system");
    setSelectedSystemId(null);

    if (typeof window !== "undefined") {
      const target = new URL(homeHref, window.location.origin);
      if (
        window.location.pathname !== target.pathname ||
        window.location.search !== target.search ||
        window.location.hash
      ) {
        window.history.pushState({}, "", homeHref);
      }
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  };

  const handleHomeClick = (event: ReactMouseEvent<HTMLAnchorElement>) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    event.preventDefault();
    goHome();
  };

  const switchVehicle = (nextVehicleId: string) => {
    setVehicleSheetOpen(false);
    if (nextVehicleId === catalog.vehicle.id || !ACTIVE_VEHICLE_IDS.includes(nextVehicleId)) {
      return;
    }
    onSelectVehicle(nextVehicleId);
  };

  const closeDetails = () => {
    setSelectedPartId(null);
    setDetailSheetOpen(false);
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") {
        return;
      }

      if (vehicleSheetOpen) {
        setVehicleSheetOpen(false);
      } else if (maintenanceRequest) {
        setMaintenanceRequest(null);
      } else if (infoTopic) {
        setInfoTopic(null);
      } else if (helpOpen) {
        setHelpOpen(false);
      } else if (filtersOpen) {
        setFiltersOpen(false);
      } else if (detailSheetOpen) {
        setSelectedPartId(null);
        setDetailSheetOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [vehicleSheetOpen, maintenanceRequest, infoTopic, helpOpen, filtersOpen, detailSheetOpen]);

  const activeAssemblyIds = useMemo(() => {
    if (!selectedAssemblyId) {
      return null;
    }
    return new Set(collectDescendantIds(catalog, selectedAssemblyId));
  }, [catalog, selectedAssemblyId]);

  const filteredParts = useMemo(() => {
    const normalized = normalizeSearch(query);

    return catalog.parts.filter((part) => {
      if (activeAssemblyIds && !activeAssemblyIds.has(part.assemblyId)) {
        return false;
      }
      if (!normalized) {
        return true;
      }
      const haystack = normalizeSearch(
        [part.name, ...part.aliases, ...part.tags, part.function, part.location].join(" "),
      );
      return haystack.includes(normalized);
    });
  }, [activeAssemblyIds, query, catalog]);

  const relatedSearchMatches = useMemo(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      return { procedures: [], diagnostics: [] };
    }
    const procedures = catalog.procedures.filter((procedure) =>
      matchesText(trimmed, [
        procedure.title,
        ...procedure.tools,
        ...procedure.safety,
        ...procedure.steps.flatMap((step) => [
          step.title,
          step.instruction,
          step.warning ?? "",
          step.verification ?? "",
        ]),
      ]),
    );
    const diagnostics = catalog.diagnostics.filter((diagnostic) =>
      matchesText(trimmed, [
        diagnostic.title,
        diagnostic.symptom,
        diagnostic.summary,
        diagnostic.conclusion,
        ...diagnostic.checks.flatMap((check) => [
          check.title,
          check.test,
          check.expected,
          check.ifFailed,
          check.warning ?? "",
        ]),
      ]),
    );
    return { procedures, diagnostics };
  }, [catalog, query]);

  const viewerParts = useMemo(
    () =>
      catalog.parts.filter(
        (part) =>
          (viewerProfile?.partViewsById.has(part.id) ?? false) &&
          (!activeAssemblyIds || activeAssemblyIds.has(part.assemblyId)),
      ),
    [activeAssemblyIds, catalog, viewerProfile],
  );

  const focusPartIds = useMemo(() => {
    if (!activeAssemblyIds) {
      return null;
    }
    return new Set(
      catalog.parts.filter((part) => activeAssemblyIds.has(part.assemblyId)).map((part) => part.id),
    );
  }, [activeAssemblyIds, catalog]);

  const selectedPart = selectedPartId
    ? catalog.parts.find((part) => part.id === selectedPartId)
    : undefined;
  const selectedAssembly = selectedAssemblyId
    ? catalog.assemblyById.get(selectedAssemblyId)
    : undefined;

  useEffect(() => {
    if (selectedPartId) {
      markPartViewed(catalog.vehicle.id, selectedPartId);
    }
  }, [catalog.vehicle.id, selectedPartId]);

  const progressTargets = useMemo(
    () => ({
      partIds: catalog.parts.map((part) => part.id),
      procedureIds: catalog.procedures.map((procedure) => procedure.id),
      diagnosticIds: catalog.diagnostics.map((diagnostic) => diagnostic.id),
      diagnosticCheckIds: Object.fromEntries(
        catalog.diagnostics.map((diagnostic) => [
          diagnostic.id,
          diagnostic.checks.map((check) => check.id),
        ]),
      ),
    }),
    [catalog],
  );

  const relatedBySystem = useMemo(() => {
    const partSystemId = (part: Part): string | undefined => {
      const mapped = viewerProfile?.partSystemFocusById.get(part.id);
      if (mapped) {
        return mapped;
      }
      const direct = part.systemId;
      return viewerProfile?.vehicleScene.systemsById.has(direct) ? direct : undefined;
    };
    const partsBySystem = new Map<string, Part[]>();
    const systemByPartId = new Map<string, string>();
    for (const part of catalog.parts) {
      const systemId = partSystemId(part);
      if (!systemId) {
        continue;
      }
      systemByPartId.set(part.id, systemId);
      const entries = partsBySystem.get(systemId) ?? [];
      entries.push(part);
      partsBySystem.set(systemId, entries);
    }
    const proceduresBySystem = new Map<string, Procedure[]>();
    for (const procedure of catalog.procedures) {
      const systems = new Set(
        procedure.partIds
          .map((partId) => systemByPartId.get(partId))
          .filter((systemId): systemId is string => systemId !== undefined),
      );
      for (const systemId of systems) {
        const entries = proceduresBySystem.get(systemId) ?? [];
        entries.push(procedure);
        proceduresBySystem.set(systemId, entries);
      }
    }
    const diagnosticsBySystem = new Map<string, Diagnostic[]>();
    for (const diagnostic of catalog.diagnostics) {
      const systemIds =
        diagnostic.systemId === "fuel-exhaust" ? ["fuel", "exhaust"] : [diagnostic.systemId];
      for (const systemId of systemIds) {
        const entries = diagnosticsBySystem.get(systemId) ?? [];
        if (!entries.some((entry) => entry.id === diagnostic.id)) {
          entries.push(diagnostic);
        }
        diagnosticsBySystem.set(systemId, entries);
      }
    }
    return { partsBySystem, proceduresBySystem, diagnosticsBySystem };
  }, [catalog, viewerProfile]);

  const changeViewMode = (mode: ViewMode) => {
    setViewMode(mode);
    setFiltersOpen(false);
    setDetailSheetOpen(false);
    if (mode !== "procedures") {
      setProcedurePlayerActive(false);
    }
  };

  const handleTabKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>, index: number) => {
    if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) {
      return;
    }
    event.preventDefault();
    let nextIndex = index;
    if (event.key === "ArrowRight") {
      nextIndex = (index + 1) % VIEW_TABS.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (index - 1 + VIEW_TABS.length) % VIEW_TABS.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = VIEW_TABS.length - 1;
    }
    const nextTab = VIEW_TABS[nextIndex];
    if (!nextTab) {
      return;
    }
    changeViewMode(nextTab.id);
    requestAnimationFrame(() => document.getElementById(`tab-${nextTab.id}`)?.focus());
  };

  const handleAssemblySelect = (id: string) => {
    setSelectedAssemblyId((current) => (current === id ? null : id));
    setSelectedPartId(null);
    setDetailSheetOpen(false);
    setFiltersOpen(false);
  };

  const handleAllParts = () => {
    setSelectedAssemblyId(null);
    setSelectedPartId(null);
    setDetailSheetOpen(false);
    setFiltersOpen(false);
  };

  const openPartIn3D = (part: Part) => {
    const view = viewerProfile?.partViewsById.get(part.id);
    const systemFocusId = viewerProfile?.partSystemFocusById.get(part.id);
    setSelectedPartId(part.id);
    if (view?.internal) {
      setTransparent(true);
    }
    setViewMode("3d");
    setExplode(0);
    if (view) {
      setViewerScene("system");
      setSelectedSystemId(null);
    } else if (systemFocusId) {
      setViewerScene("vehicle");
      setSelectedSystemId(systemFocusId);
    } else {
      setViewerScene("system");
      setSelectedSystemId(null);
    }
    setDetailSheetOpen(false);
    setFiltersOpen(false);
    setProcedurePlayerActive(false);
  };

  const openRelatedProcedure = (procedureId: string) => {
    setProcedureRequest({ id: procedureId, token: Date.now() });
    setSelectedPartId(null);
    setDetailSheetOpen(false);
    setFiltersOpen(false);
    changeViewMode("procedures");
  };

  const openRelatedDiagnostic = (diagnosticId: string) => {
    setDiagnosticRequest({ id: diagnosticId, token: Date.now() });
    setSelectedPartId(null);
    setDetailSheetOpen(false);
    setFiltersOpen(false);
    changeViewMode("diagnostics");
  };

  const openCatalogPart = (partId: string) => {
    setSelectedAssemblyId(null);
    setQuery("");
    setSelectedPartId(partId);
    setDetailSheetOpen(true);
    setFiltersOpen(false);
    changeViewMode("catalog");
  };

  const handleViewerPartSelect = (part: Part) => {
    setSelectedPartId(part.id);
    setDetailSheetOpen(true);
    if (viewerProfile?.partViewsById.get(part.id)?.internal) {
      setTransparent(true);
    }
  };

  const handleViewerSelectPart = (partId: string | null) => {
    setSelectedPartId(partId);
    setDetailSheetOpen(partId !== null);
  };

  const handleViewerSceneChange = (scene: ViewerScene) => {
    setViewerScene(scene);
    setExplode(0);
    setShowLabels(false);
    setShowExplodedLabels(true);
    setSelectedPartId(null);
    setDetailSheetOpen(false);
    if (scene === "vehicle") {
      setTransparent(false);
    }
  };

  const handleSelectSystem = (systemId: string | null) => {
    setSelectedSystemId(systemId);
    setSelectedPartId(null);
    setDetailSheetOpen(false);
  };

  const resetViewer = () => {
    setExplode(0);
    setShowLabels(false);
    setShowExplodedLabels(true);
    setTransparent(false);
    setCameraPreset("threeQuarter");
    setSelectedSystemId(null);
  };

  const detailedSubject =
    catalog.vehicle.powertrain === "electric"
      ? "do sistema elétrico"
      : catalog.vehicle.powertrain === "hybrid"
        ? "do sistema híbrido"
        : `do motor ${catalog.vehicle.engine?.family ?? "a combustão"}`;
  const detailedTitle = vehicleDetailedTitle(catalog.vehicle);
  const title =
    viewMode === "path"
      ? "Trilha guiada — do zero aos primeiros passos"
      : viewMode === "quiz"
        ? "Quiz de identificação"
        : viewMode === "procedures"
          ? "Procedimentos guiados"
          : viewMode === "diagnostics"
            ? "Diagnóstico rápido"
            : viewMode === "3d"
              ? viewerScene === "vehicle"
                ? "Carro completo em 3D"
                : vehicle3DTitle(catalog.vehicle)
              : (selectedAssembly?.name ?? detailedTitle);

  useEffect(() => {
    document.title = `${title} — Motor Aberto`;
  }, [title]);

  const subtitle =
    viewMode === "path"
      ? "Dez etapas com dificuldade progressiva: entenda o carro inteiro, o motor, os sistemas e pratique o primeiro diagnóstico e a primeira vistoria com segurança."
      : viewMode === "quiz"
        ? `Responda 10 perguntas geradas do catálogo para fixar o nome, a função e a montagem de cada peça do ${catalog.vehicle.model}.`
        : viewMode === "procedures"
          ? "Siga o passo a passo com ferramentas, cuidados e a peça destacada no 3D. O progresso fica salvo neste aparelho."
          : viewMode === "diagnostics"
            ? "Escolha um sintoma e siga as verificações na ordem: teste, valor esperado, o que fazer se falhar e conclusão."
            : viewMode === "3d"
              ? viewerScene === "vehicle"
                ? `Veja o ${catalog.vehicle.model} completo em 3D, toque em um sistema para isolá-lo ou use “Explodir carro” para separar todos os sistemas em camadas.`
                : viewerProfile
                  ? "Arraste para girar e use a roda ou dois dedos para aproximar. Toque em uma peça para saber o que ela faz e use “Separar peças” para ver o conjunto em partes."
                  : "O modelo 3D deste veículo ainda está em preparação. Enquanto isso, use o catálogo, os procedimentos e o quiz."
              : (selectedAssembly?.description ??
                `Toque em uma peça para ver para que serve, onde fica e como ela aparece no 3D ${detailedSubject}.`);

  const showPageHeading = !(viewMode === "procedures" && procedurePlayerActive);
  const backdropVisible =
    selectedPart !== undefined && detailSheetOpen && (viewMode === "catalog" || viewMode === "3d");

  return (
    <>
      <a className="skip-link" href="#conteudo-principal">
        Pular para o conteúdo
      </a>
      <header className="header">
        <a
          className="brand"
          href={homeHref}
          title="Voltar à página inicial"
          onClick={handleHomeClick}
        >
          <img className="brand__mark" src="/brand/icon.svg" width={42} height={42} alt="" />
          <div>
            <div className="brand__title">
              Motor <span>Aberto</span>
            </div>
            <div className="brand__subtitle">{vehicleSubtitle(catalog.vehicle)}</div>
          </div>
          <span className="sr-only">— voltar à página inicial</span>
        </a>
        <div className="header__actions">
          <button
            type="button"
            className="vehicle-switcher"
            data-testid="vehicle-switcher"
            aria-haspopup="dialog"
            aria-expanded={vehicleSheetOpen}
            aria-controls="vehicle-sheet"
            onClick={() => {
              setVehicleSheetOpen(true);
              setHelpOpen(false);
              setFiltersOpen(false);
            }}
          >
            <Icon name="car" />
            <span className="vehicle-switcher__text">
              <small>Veículo</small>
              <strong>
                {catalog.vehicle.model} {catalog.vehicle.trim} · {catalog.vehicle.year}
              </strong>
            </span>
            <Icon name="chevronDown" />
            <span className="sr-only">— trocar veículo</span>
          </button>
          <div className="header__stats">
            <span>
              <strong>{catalog.parts.length}</strong> peças
            </span>
            <span>
              <strong>{catalog.procedures.length}</strong> guias
            </span>
          </div>
          <button
            type="button"
            className="help-button"
            aria-expanded={helpOpen}
            aria-controls="help-sheet"
            aria-haspopup="dialog"
            onClick={() => {
              setHelpOpen((current) => !current);
              setFiltersOpen(false);
            }}
          >
            <Icon name="help" />
            <span>Ajuda</span>
          </button>
        </div>
      </header>

      <main
        id="conteudo-principal"
        tabIndex={-1}
        className={`shell shell--${viewMode} ${viewMode === "procedures" ? "shell--procedures" : ""} ${viewMode === "quiz" ? "shell--quiz" : ""} ${viewMode === "path" ? "shell--path" : ""}`}
      >
        {filtersOpen ? (
          <button
            type="button"
            className="sheet-backdrop sheet-backdrop--filters"
            aria-label="Fechar painel de filtros"
            onClick={() => setFiltersOpen(false)}
          />
        ) : null}

        <aside
          className={`sidebar${filtersOpen ? " is-open" : ""}`}
          id="filters-panel"
          aria-label="Sistemas e filtros"
        >
          <div className="sidebar__mobile-head">
            <strong>Buscar e filtrar</strong>
            <button
              type="button"
              className="icon-button"
              aria-label="Fechar busca e filtros"
              onClick={() => setFiltersOpen(false)}
            >
              <Icon name="close" />
            </button>
          </div>

          <div className="search-field">
            <label className="search-field__label" htmlFor="part-search">
              Buscar peça
            </label>
            <div className="search-field__control">
              <Icon name="search" />
              <input
                id="part-search"
                className="search"
                type="search"
                placeholder="Ex.: cárter, junta, vazamento"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
              {query ? (
                <button
                  type="button"
                  className="search-clear"
                  aria-label="Limpar busca"
                  onClick={() => {
                    setQuery("");
                    document.getElementById("part-search")?.focus();
                  }}
                >
                  <Icon name="close" size={15} />
                </button>
              ) : null}
            </div>
          </div>

          <div className="sidebar__section">
            <div className="sidebar__eyebrow">
              {catalog.systems.length > 1 ? "Sistemas e peças" : "Partes do motor"}
            </div>
            <button
              type="button"
              className="tree__button tree__button--all"
              aria-pressed={selectedAssemblyId === null}
              onClick={handleAllParts}
            >
              <span className="tree__label">Todas as peças</span>
              <span className="tree__count">{catalog.parts.length}</span>
            </button>
            {catalog.roots.map((assembly) => (
              <AssemblyNode
                key={assembly.id}
                catalog={catalog}
                assembly={assembly}
                depth={0}
                selectedId={selectedAssemblyId}
                onSelect={handleAssemblySelect}
              />
            ))}
          </div>

          <ProgressPanel
            vehicleId={catalog.vehicle.id}
            partIds={progressTargets.partIds}
            procedureIds={progressTargets.procedureIds}
            diagnosticIds={progressTargets.diagnosticIds}
            diagnosticCheckIds={progressTargets.diagnosticCheckIds}
            onOpenMaintenance={() => {
              setMaintenanceRequest({ token: Date.now() });
              setFiltersOpen(false);
            }}
          />

          <p className="sidebar__note">
            Conteúdo baseado em manuais do veículo. Confirme sempre no seu carro antes de mexer.
          </p>
        </aside>

        <section className="main">
          <div className="mode-tabs" role="tablist" aria-label="Áreas do Motor Aberto">
            {VIEW_TABS.map((tab, index) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`tab-${tab.id}`}
                aria-selected={viewMode === tab.id}
                aria-controls={`panel-${tab.id}`}
                tabIndex={viewMode === tab.id ? 0 : -1}
                onClick={() => changeViewMode(tab.id)}
                onKeyDown={(event) => handleTabKeyDown(event, index)}
              >
                <Icon name={tab.icon} className="mode-tabs__icon" />
                {tab.label}
              </button>
            ))}
          </div>

          {showPageHeading ? (
            <div className="page-heading">
              <nav className="breadcrumb" aria-label="Trilha de navegação">
                <span>{vehicleModelTrim(catalog.vehicle)}</span>
                <span aria-hidden="true">/</span>
                <span>{vehiclePowertrainLabel(catalog.vehicle)}</span>
                {viewMode === "path" ? (
                  <>
                    <span aria-hidden="true">/</span>
                    <strong aria-current="page">Trilha guiada</strong>
                  </>
                ) : viewMode === "quiz" ? (
                  <>
                    <span aria-hidden="true">/</span>
                    <strong aria-current="page">Quiz</strong>
                  </>
                ) : viewMode === "procedures" ? (
                  <>
                    <span aria-hidden="true">/</span>
                    <strong aria-current="page">Procedimentos</strong>
                  </>
                ) : viewMode === "diagnostics" ? (
                  <>
                    <span aria-hidden="true">/</span>
                    <strong aria-current="page">Diagnóstico</strong>
                  </>
                ) : viewMode === "3d" ? (
                  <>
                    <span aria-hidden="true">/</span>
                    <strong aria-current="page">3D</strong>
                  </>
                ) : selectedAssembly ? (
                  <>
                    <span aria-hidden="true">/</span>
                    <strong aria-current="page">{selectedAssembly.name}</strong>
                  </>
                ) : null}
              </nav>

              <h1 className="page-title">{title}</h1>
              <p className="page-subtitle">{subtitle}</p>
            </div>
          ) : null}

          {viewMode === "path" ? (
            <div role="tabpanel" id="panel-path" aria-labelledby="tab-path">
              {catalog.guidedPath ? (
                <Suspense
                  fallback={
                    <p className="guided-empty" role="status">
                      Carregando trilha guiada…
                    </p>
                  }
                >
                  <GuidedPathView
                    key={catalog.vehicle.id}
                    vehicleId={catalog.vehicle.id}
                    guidedPath={catalog.guidedPath}
                    onOpenPart={openCatalogPart}
                    onOpenSystem={(systemId) => {
                      setSelectedPartId(null);
                      setDetailSheetOpen(false);
                      setFiltersOpen(false);
                      setExplode(0);
                      setViewerScene("vehicle");
                      setSelectedSystemId(systemId ?? null);
                      changeViewMode("3d");
                    }}
                    onOpenProcedure={openRelatedProcedure}
                    onOpenDiagnostic={openRelatedDiagnostic}
                    onOpenQuiz={() => changeViewMode("quiz")}
                  />
                </Suspense>
              ) : (
                <p className="guided-empty">Trilha guiada em preparação para este veículo.</p>
              )}
            </div>
          ) : viewMode === "quiz" ? (
            <div role="tabpanel" id="panel-quiz" aria-labelledby="tab-quiz">
              <QuizView
                key={catalog.vehicle.id}
                vehicleId={catalog.vehicle.id}
                parts={catalog.parts}
                assemblies={catalog.assemblies}
                systems={catalog.systems}
              />
            </div>
          ) : viewMode === "procedures" ? (
            <div role="tabpanel" id="panel-procedures" aria-labelledby="tab-procedures">
              <ProceduresView
                key={`${catalog.vehicle.id}:${procedureRequest?.token ?? 0}`}
                vehicleId={catalog.vehicle.id}
                parts={catalog.parts}
                procedures={catalog.procedures}
                assemblies={catalog.assemblies}
                systems={catalog.systems}
                viewerProfile={viewerProfile}
                selectedPartId={selectedPartId}
                onSelectPart={setSelectedPartId}
                onPlayerChange={setProcedurePlayerActive}
                initialProcedureId={procedureRequest?.id ?? null}
                onOpenMaintenance={(procedureId) =>
                  setMaintenanceRequest({ procedureId, token: Date.now() })
                }
              />
            </div>
          ) : viewMode === "diagnostics" ? (
            <div role="tabpanel" id="panel-diagnostics" aria-labelledby="tab-diagnostics">
              <DiagnosticsView
                key={`${catalog.vehicle.id}:${diagnosticRequest?.token ?? 0}`}
                vehicleId={catalog.vehicle.id}
                diagnostics={catalog.diagnostics}
                parts={catalog.parts}
                systems={catalog.systems}
                sources={catalog.sources}
                initialDiagnosticId={diagnosticRequest?.id ?? null}
                onSelectPart={(partId) => {
                  setSelectedPartId(partId);
                  setDetailSheetOpen(true);
                }}
              />
            </div>
          ) : viewMode === "3d" ? (
            <div
              className="viewer-panel"
              data-testid="viewer-shell"
              data-selected-part={selectedPartId ?? ""}
              data-explode={explode}
              data-labels={showLabels}
              data-exploded-labels={showExplodedLabels}
              data-transparent={transparent}
              data-camera={cameraPreset}
              data-scene={viewerScene}
              data-selected-system={selectedSystemId ?? ""}
              role="tabpanel"
              id="panel-3d"
              aria-labelledby="tab-3d"
            >
              {!viewerProfile ? (
                <div className="viewer-unavailable" data-testid="viewer-unavailable">
                  <span className="viewer-unavailable__icon" aria-hidden="true">
                    <Icon name="cube" size={30} />
                  </span>
                  <h2>Modelo 3D em preparação</h2>
                  <p>
                    O {catalog.vehicle.model} já tem {catalog.parts.length} peças no catálogo,{" "}
                    {catalog.procedures.length} procedimento
                    {catalog.procedures.length === 1 ? "" : "s"} e quiz. O modelo 3D entra quando
                    este veículo for modelado.
                  </p>
                  <p className="viewer-unavailable__hint">
                    Enquanto isso, explore o catálogo, os procedimentos e o quiz.
                  </p>
                </div>
              ) : (
                <>
                  <fieldset className="scene-switch" aria-label="Cena 3D">
                    <button
                      type="button"
                      className="scene-switch__button"
                      aria-pressed={viewerScene === "system"}
                      onClick={() => handleViewerSceneChange("system")}
                    >
                      <Icon name="cube" />
                      {viewerProfile.detailedSceneLabel}
                    </button>
                    <button
                      type="button"
                      className="scene-switch__button"
                      aria-pressed={viewerScene === "vehicle"}
                      onClick={() => handleViewerSceneChange("vehicle")}
                    >
                      <Icon name="listChecks" />
                      Carro completo
                    </button>
                  </fieldset>

                  <div className="results" aria-live="polite">
                    {viewerScene === "vehicle"
                      ? `${viewerProfile.vehicleScene.systems.length} sistemas no carro · toque para isolar ou use “Explodir carro”`
                      : `${viewerParts.length} de ${viewerProfile.partViews.length} peças disponíveis · modelo ilustrativo`}
                  </div>

                  <LazyEngineViewer
                    parts={catalog.parts}
                    viewerProfile={viewerProfile}
                    selectedPartId={selectedPartId}
                    onSelectPart={handleViewerSelectPart}
                    explode={explode / 100}
                    showLabels={showLabels}
                    showExplodedLabels={showExplodedLabels}
                    transparent={transparent}
                    cameraPreset={cameraPreset}
                    focusPartIds={focusPartIds}
                    sceneMode={viewerScene}
                    selectedSystemId={selectedSystemId}
                    onSelectSystem={handleSelectSystem}
                  />

                  <p className="viewer-hint">
                    {viewerScene === "vehicle"
                      ? explode > 0
                        ? `Toque em um sistema para destacá-lo · ${
                            showExplodedLabels
                              ? "use “Ocultar nomes” para ver cada sistema sem rótulos"
                              : "os rótulos estão ocultos; use “Ocultar nomes” novamente para mostrá-los"
                          } · gire e aproxime com o mouse, os dedos ou o teclado (setas e +/−).`
                        : `Toque em um sistema para isolá-lo · use “Explodir carro” para ver todos os sistemas separados · gire e aproxime com o mouse, os dedos ou o teclado (setas e +/−).`
                      : "Arraste para girar · use a roda ou dois dedos para aproximar · no teclado, setas giram e +/− aproximam · toque em uma peça para ver os detalhes."}
                  </p>

                  <ViewerControls
                    explode={explode}
                    onExplodeChange={setExplode}
                    showLabels={
                      viewerScene === "vehicle" && explode > 0 ? showExplodedLabels : showLabels
                    }
                    onToggleLabels={() => {
                      if (viewerScene === "vehicle" && explode > 0) {
                        setShowExplodedLabels((current) => !current);
                      } else {
                        setShowLabels((current) => !current);
                      }
                    }}
                    transparent={transparent}
                    onToggleTransparent={() => setTransparent((current) => !current)}
                    camera={cameraPreset}
                    onCameraChange={setCameraPreset}
                    onReset={resetViewer}
                    variant={viewerScene}
                  />

                  {viewerScene === "vehicle" ? (
                    <VehicleSystemsPanel
                      systems={viewerProfile.vehicleScene.systems}
                      detailedSceneLabel={viewerProfile.detailedSceneLabel}
                      selectedSystemId={selectedSystemId}
                      onSelectSystem={handleSelectSystem}
                      relatedParts={
                        selectedSystemId
                          ? (relatedBySystem.partsBySystem.get(selectedSystemId) ?? [])
                          : []
                      }
                      relatedProcedures={
                        selectedSystemId
                          ? (relatedBySystem.proceduresBySystem.get(selectedSystemId) ?? [])
                          : []
                      }
                      relatedDiagnostics={
                        selectedSystemId
                          ? (relatedBySystem.diagnosticsBySystem.get(selectedSystemId) ?? [])
                          : []
                      }
                      onOpenPart={openCatalogPart}
                      onOpenProcedure={openRelatedProcedure}
                      onOpenDiagnostic={openRelatedDiagnostic}
                      onOpenEngine={() => {
                        setViewerScene("system");
                        setExplode(0);
                        setShowLabels(false);
                        setSelectedSystemId(null);
                        setSelectedPartId(null);
                        setDetailSheetOpen(false);
                      }}
                    />
                  ) : viewerParts.length > 0 ? (
                    <ViewerParts
                      parts={viewerParts}
                      selectedPartId={selectedPartId}
                      onSelect={handleViewerPartSelect}
                    />
                  ) : (
                    <p className="viewer-empty">Nenhuma peça disponível nesta parte do motor.</p>
                  )}
                </>
              )}
            </div>
          ) : (
            <div role="tabpanel" id="panel-catalog" aria-labelledby="tab-catalog">
              <button
                type="button"
                className="mobile-filter-button"
                aria-expanded={filtersOpen}
                aria-controls="filters-panel"
                onClick={() => setFiltersOpen(true)}
              >
                <Icon name="filter" />
                Buscar e filtrar
                {query.trim() ? (
                  <span className="mobile-filter-button__badge">filtro ativo</span>
                ) : null}
              </button>

              {!query.trim() && !selectedAssemblyId ? (
                <OnboardingTutorial
                  vehicleId={catalog.vehicle.id}
                  hasViewer={viewerProfile !== undefined}
                  onOpen3D={() => changeViewMode("3d")}
                  onOpenProcedures={() => changeViewMode("procedures")}
                  onOpenPath={() => changeViewMode("path")}
                  onOpenSamplePart={() => {
                    const sample =
                      catalog.partById.get("part.engine.crankcase") ?? catalog.parts[0];
                    if (sample) {
                      setSelectedPartId(sample.id);
                      setDetailSheetOpen(true);
                    }
                  }}
                />
              ) : null}

              {query.trim() &&
              (relatedSearchMatches.procedures.length > 0 ||
                relatedSearchMatches.diagnostics.length > 0) ? (
                <section
                  className="search-related"
                  data-testid="search-related"
                  aria-label="Resultados em procedimentos e diagnósticos"
                >
                  {relatedSearchMatches.diagnostics.length > 0 ? (
                    <div className="search-related__group">
                      <h2>Diagnósticos</h2>
                      <div className="detail__link-list">
                        {relatedSearchMatches.diagnostics.map((diagnostic) => (
                          <button
                            key={diagnostic.id}
                            type="button"
                            className="detail__link"
                            onClick={() => openRelatedDiagnostic(diagnostic.id)}
                          >
                            <Icon name="diagnostics" size={14} />
                            {diagnostic.title}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : null}
                  {relatedSearchMatches.procedures.length > 0 ? (
                    <div className="search-related__group">
                      <h2>Procedimentos</h2>
                      <div className="detail__link-list">
                        {relatedSearchMatches.procedures.map((procedure) => (
                          <button
                            key={procedure.id}
                            type="button"
                            className="detail__link"
                            onClick={() => openRelatedProcedure(procedure.id)}
                          >
                            <Icon name="listChecks" size={14} />
                            {procedure.title}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </section>
              ) : null}

              <div className="results" aria-live="polite">
                {filteredParts.length} peça{filteredParts.length === 1 ? "" : "s"}
                {query.trim() ? ` para “${query.trim()}”` : ""}
                {!query.trim() && selectedAssembly ? ` em ${selectedAssembly.name}` : ""}
                {!query.trim() ? " · toque em uma peça para ver a ficha" : ""}
              </div>

              {filteredParts.length > 0 ? (
                <div className="grid">
                  {filteredParts.map((part) => {
                    const assembly = catalog.assemblyById.get(part.assemblyId);
                    const isSelected = part.id === selectedPartId;

                    return (
                      <button
                        key={part.id}
                        type="button"
                        className="part-card"
                        data-testid="part-card"
                        data-part-id={part.id}
                        aria-pressed={isSelected}
                        onClick={() => {
                          setSelectedPartId(part.id);
                          setDetailSheetOpen(true);
                        }}
                      >
                        <span className="part-card__assembly">{assembly?.name ?? "Peça"}</span>
                        <span className="part-card__title">{part.name}</span>
                        <span className="part-card__body">{part.function}</span>
                        <span className="badges">
                          <ReviewBadge status={part.review.status} />
                          <ConfidenceBadge confidence={part.confidence} />
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="empty">
                  <p>Nenhuma peça encontrada com esse filtro.</p>
                  <p className="empty__hint">
                    Tente buscar por outro nome, como “cárter”, “junta” ou “óleo”.
                  </p>
                  <button
                    type="button"
                    className="empty__button"
                    onClick={() => {
                      setQuery("");
                      setSelectedAssemblyId(null);
                    }}
                  >
                    Limpar filtros
                  </button>
                </div>
              )}
            </div>
          )}
        </section>

        {backdropVisible ? (
          <button
            type="button"
            className="sheet-backdrop sheet-backdrop--detail"
            aria-label="Fechar ficha da peça"
            onClick={closeDetails}
          />
        ) : null}

        {selectedPart ? (
          <PartDetail
            catalog={catalog}
            viewerProfile={viewerProfile}
            part={selectedPart}
            mode={viewMode}
            sheetOpen={detailSheetOpen}
            onOpen3D={() => openPartIn3D(selectedPart)}
            onOpenProcedure={openRelatedProcedure}
            onOpenDiagnostic={openRelatedDiagnostic}
            onClose={closeDetails}
          />
        ) : (
          <aside className="detail detail--placeholder" aria-label="Nenhuma peça selecionada">
            <div className="placeholder">
              <div className="placeholder__icon" aria-hidden="true">
                <Icon name="cube" size={26} />
              </div>
              <p>
                {viewMode === "procedures"
                  ? "Inicie um procedimento para ver ferramentas, cuidados e a peça destacada."
                  : viewMode === "path"
                    ? "Siga a trilha na área principal. Quando quiser ver uma peça em detalhes, abra uma pelo catálogo ou por um botão da etapa."
                    : viewMode === "3d"
                      ? viewerScene === "vehicle"
                        ? "Selecione um sistema no carro ou na lista para vê-lo em destaque."
                        : viewerProfile
                          ? "Selecione uma peça no conjunto ou na lista para ver os detalhes."
                          : "Use o catálogo, os procedimentos e o quiz enquanto o 3D não chega."
                      : "Toque em uma peça para ver a ficha técnica."}
              </p>
              <p className="placeholder__hint">
                {viewMode === "procedures"
                  ? "O progresso fica salvo neste aparelho."
                  : viewMode === "3d"
                    ? viewerScene === "vehicle"
                      ? "As prévias 3D mostram onde os sistemas ficam; o conjunto detalhado pode ser aberto em separado."
                      : viewerProfile
                        ? "Arraste para girar e use dois dedos para aproximar."
                        : "O modelo 3D entra em uma próxima etapa; o conteúdo já está disponível."
                    : "Você também pode buscar pelo nome ou filtrar por parte do veículo."}
              </p>
              {viewMode === "catalog" ? (
                <button
                  type="button"
                  className="empty__button"
                  onClick={() => changeViewMode("3d")}
                >
                  Abrir vista 3D
                </button>
              ) : null}
            </div>
          </aside>
        )}
      </main>

      <footer className="footer">
        <span>Motor Aberto · projeto educacional independente, sem vínculo com as montadoras.</span>
        <span>Conteúdo baseado em manuais · não substitui o manual do fabricante.</span>
        <nav className="footer__links" aria-label="Informações do projeto">
          <button type="button" className="footer__button" onClick={() => setInfoTopic("about")}>
            Sobre
          </button>
          <button type="button" className="footer__button" onClick={() => setInfoTopic("privacy")}>
            Privacidade
          </button>
          <button type="button" className="footer__button" onClick={() => setInfoTopic("credits")}>
            Créditos e licenças
          </button>
          <a className="footer__link" href={homeHref} onClick={handleHomeClick}>
            Voltar ao início
          </a>
        </nav>
      </footer>

      {vehicleSheetOpen ? (
        <VehicleSheet
          currentVehicleId={catalog.vehicle.id}
          activeVehicles={ACTIVE_VEHICLE_OPTIONS}
          planned={vehicleCatalogManifest.planned}
          onSelectVehicle={switchVehicle}
          onClose={() => setVehicleSheetOpen(false)}
        />
      ) : null}
      {helpOpen ? <HelpSheet onClose={() => setHelpOpen(false)} /> : null}
      {infoTopic ? <InfoSheet topic={infoTopic} onClose={() => setInfoTopic(null)} /> : null}
      {maintenanceRequest ? (
        <MaintenanceLogDialog
          key={maintenanceRequest.token}
          vehicleId={catalog.vehicle.id}
          procedures={catalog.procedures}
          initialProcedureId={maintenanceRequest.procedureId ?? null}
          onClose={() => setMaintenanceRequest(null)}
        />
      ) : null}
    </>
  );
}

export default function App() {
  const [vehicleId, setVehicleId] = useState(initialVehicleId);
  const [catalog, setCatalog] = useState<VehicleCatalogModel | null>(
    () => getCachedVehicleCatalog(initialVehicleId()) ?? null,
  );
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    const handlePopState = () => {
      setVehicleId(
        resolveVehicleId(window.location.search, ACTIVE_VEHICLE_IDS, DEFAULT_VEHICLE_ID),
      );
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    const cached = getCachedVehicleCatalog(vehicleId);
    if (cached) {
      setCatalog(cached);
      setLoadError(null);
      return;
    }

    let cancelled = false;
    setCatalog(null);
    setLoadError(null);
    void loadVehicleCatalog(vehicleId)
      .then((model) => {
        if (!cancelled) {
          setCatalog(model);
        }
      })
      .catch((error: unknown) => {
        recordDiagnostic("error", "loadVehicleCatalog", error);
        if (!cancelled) {
          setCatalog(null);
          setLoadError("Não foi possível carregar o conteúdo deste veículo.");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [vehicleId]);

  const handleSelectVehicle = (nextVehicleId: string) => {
    if (!ACTIVE_VEHICLE_IDS.includes(nextVehicleId)) {
      return;
    }
    const nextSearch = buildVehicleSearch(
      window.location.search,
      nextVehicleId,
      DEFAULT_VEHICLE_ID,
    );
    window.history.pushState(
      {},
      "",
      `${window.location.pathname}${nextSearch}${window.location.hash}`,
    );
    setVehicleId(nextVehicleId);
  };

  if (!catalog) {
    return (
      <>
        <a className="skip-link" href="#conteudo-principal">
          Pular para o conteúdo
        </a>
        <main
          id="conteudo-principal"
          tabIndex={-1}
          className="app-loading"
          aria-busy={loadError === null}
        >
          <img src="/brand/icon.svg" width={42} height={42} alt="" />
          <div
            className="app-loading__message"
            role={loadError ? "alert" : "status"}
            aria-live={loadError ? "assertive" : "polite"}
          >
            <strong>{loadError ?? "Carregando o laboratório…"}</strong>
            <span>
              {loadError
                ? "Verifique sua conexão e recarregue a página."
                : "Preparando o catálogo, os procedimentos e o viewer 3D."}
            </span>
          </div>
          {loadError ? (
            <button
              type="button"
              className="primary-button"
              onClick={() => window.location.reload()}
            >
              Recarregar página
            </button>
          ) : null}
        </main>
      </>
    );
  }

  return (
    <VehicleWorkspace
      key={catalog.vehicle.id}
      catalog={catalog}
      onSelectVehicle={handleSelectVehicle}
    />
  );
}
