import type { Assembly, Part, Source } from "@motor-aberto/schema";
import type { ReactNode } from "react";
import { lazy, Suspense, useMemo, useState } from "react";
import { catalog, collectDescendantIds } from "./content";
import type { CameraPreset } from "./viewer/EngineViewer";
import { PART_VIEW_BY_ID, PART_VIEWS } from "./viewer/partViews";

const EngineViewer = lazy(() => import("./viewer/EngineViewer"));

type ViewMode = "catalog" | "3d";

type AssemblyNodeProps = {
  assembly: Assembly;
  depth: number;
  selectedId: string | null;
  onSelect: (id: string) => void;
};

function AssemblyNode({ assembly, depth, selectedId, onSelect }: AssemblyNodeProps) {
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
          assembly={child}
          depth={depth + 1}
          selectedId={selectedId}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}

function ReviewBadge({ status }: { status: "draft" | "reviewed" | "verified" }) {
  return <span className={`badge badge--${status}`}>{status}</span>;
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
  part,
  mode,
  onOpen3D,
}: {
  part: Part;
  mode: ViewMode;
  onOpen3D: () => void;
}) {
  const assembly = catalog.assemblyById.get(part.assemblyId);
  const view = PART_VIEW_BY_ID.get(part.id);
  const has3D = view !== undefined;
  const partSources = part.sources
    .map((sourceId) => catalog.sourceById.get(sourceId))
    .filter((source): source is Source => source !== undefined);

  return (
    <aside className="detail" aria-label={`Detalhes de ${part.name}`}>
      <span className="detail__eyebrow">{assembly?.name ?? "Peça"}</span>
      <h2>{part.name}</h2>
      <p className="detail__location">{part.location}</p>

      <div className="badges">
        <ReviewBadge status={part.review.status} />
        <span className={`badge badge--${part.confidence}`}>{part.confidence}</span>
        {part.difficulty ? <span className="badge">nível {part.difficulty}/5</span> : null}
        {has3D ? <span className="badge">3D placeholder</span> : null}
      </div>

      <DetailSection title="Função">
        <p>{part.function}</p>
      </DetailSection>

      {part.material ? (
        <DetailSection title="Material">
          <p>{part.material}</p>
        </DetailSection>
      ) : null}

      {part.serviceNotes.length > 0 ? (
        <DetailSection title="Notas de serviço">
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

      {part.warnings.length > 0 ? (
        <DetailSection title="Avisos">
          <ul>
            {part.warnings.map((warning) => (
              <li key={warning}>{warning}</li>
            ))}
          </ul>
        </DetailSection>
      ) : null}

      <DetailSection title="Fontes">
        {partSources.length > 0 ? (
          <ul>
            {partSources.map((source) => (
              <li key={source.id}>{source.title}</li>
            ))}
          </ul>
        ) : (
          <p>Sem fonte registrada (rascunho).</p>
        )}
      </DetailSection>

      <DetailSection title="Revisão">
        <p>{part.review.notes ?? "Aguardando revisão técnica."}</p>
      </DetailSection>

      <DetailSection title="3D">
        <p>
          {!has3D
            ? "Ainda sem geometria 3D."
            : view.internal
              ? "Peça interna: ative “Ver internos” para visualizar."
              : "Geometria placeholder disponível no viewer."}
        </p>
      </DetailSection>

      {mode === "catalog" ? (
        <button type="button" className="detail__cta" disabled={!has3D} onClick={onOpen3D}>
          {has3D ? "Ver no 3D" : "Sem geometria 3D ainda"}
        </button>
      ) : (
        <p className="detail__viewer-note">
          Geometria esquemática. As dimensões reais entram depois da modelagem.
        </p>
      )}
      <p className="detail__id">{part.id}</p>
    </aside>
  );
}

const CAMERA_OPTIONS: Array<{ id: CameraPreset; label: string }> = [
  { id: "threeQuarter", label: "3/4" },
  { id: "front", label: "Frente" },
  { id: "side", label: "Lado" },
  { id: "top", label: "Topo" },
];

type ViewerControlsProps = {
  explode: number;
  onExplodeChange: (value: number) => void;
  showLabels: boolean;
  onToggleLabels: () => void;
  transparent: boolean;
  onToggleTransparent: () => void;
  camera: CameraPreset;
  onCameraChange: (camera: CameraPreset) => void;
  onReset: () => void;
};

function ViewerControls({
  explode,
  onExplodeChange,
  showLabels,
  onToggleLabels,
  transparent,
  onToggleTransparent,
  camera,
  onCameraChange,
  onReset,
}: ViewerControlsProps) {
  return (
    <div className="viewer-toolbar">
      <div className="viewer-control viewer-control--range">
        <label htmlFor="explode">Explodir</label>
        <input
          id="explode"
          type="range"
          min={0}
          max={100}
          step={5}
          value={explode}
          aria-label="Explodir o motor"
          onChange={(event) => onExplodeChange(Number(event.target.value))}
        />
        <span className="viewer-control__value">{explode}%</span>
      </div>

      <button
        type="button"
        className="viewer-toggle"
        aria-pressed={showLabels}
        onClick={onToggleLabels}
      >
        Rótulos
      </button>

      <button
        type="button"
        className="viewer-toggle"
        aria-pressed={transparent}
        onClick={onToggleTransparent}
      >
        Ver internos
      </button>

      <fieldset className="viewer-cameras">
        <legend>Câmera</legend>
        {CAMERA_OPTIONS.map((option) => (
          <button
            key={option.id}
            type="button"
            className="viewer-toggle"
            aria-pressed={camera === option.id}
            onClick={() => onCameraChange(option.id)}
          >
            {option.label}
          </button>
        ))}
      </fieldset>

      <button type="button" className="viewer-reset" onClick={onReset}>
        Resetar
      </button>

      <span className="viewer-placeholder-badge">Geometria placeholder</span>
    </div>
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
      <legend>Peças com geometria 3D</legend>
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

export default function App() {
  const [selectedAssemblyId, setSelectedAssemblyId] = useState<string | null>(null);
  const [selectedPartId, setSelectedPartId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [viewMode, setViewMode] = useState<ViewMode>("catalog");
  const [explode, setExplode] = useState(0);
  const [showLabels, setShowLabels] = useState(false);
  const [transparent, setTransparent] = useState(false);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>("threeQuarter");

  const activeAssemblyIds = useMemo(() => {
    if (!selectedAssemblyId) {
      return null;
    }
    return new Set(collectDescendantIds(selectedAssemblyId));
  }, [selectedAssemblyId]);

  const filteredParts = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    return catalog.parts.filter((part) => {
      if (activeAssemblyIds && !activeAssemblyIds.has(part.assemblyId)) {
        return false;
      }
      if (!normalized) {
        return true;
      }
      const haystack = [part.name, ...part.aliases, ...part.tags, part.function, part.location]
        .join(" ")
        .toLowerCase();
      return haystack.includes(normalized);
    });
  }, [activeAssemblyIds, query]);

  const viewerParts = useMemo(
    () =>
      catalog.parts.filter(
        (part) =>
          PART_VIEW_BY_ID.has(part.id) &&
          (!activeAssemblyIds || activeAssemblyIds.has(part.assemblyId)),
      ),
    [activeAssemblyIds],
  );

  const focusPartIds = useMemo(() => {
    if (!activeAssemblyIds) {
      return null;
    }
    return new Set(
      catalog.parts.filter((part) => activeAssemblyIds.has(part.assemblyId)).map((part) => part.id),
    );
  }, [activeAssemblyIds]);

  const selectedPart = selectedPartId
    ? catalog.parts.find((part) => part.id === selectedPartId)
    : undefined;
  const selectedAssembly = selectedAssemblyId
    ? catalog.assemblyById.get(selectedAssemblyId)
    : undefined;

  const handleAssemblySelect = (id: string) => {
    setSelectedAssemblyId((current) => (current === id ? null : id));
    setSelectedPartId(null);
  };

  const openPartIn3D = (part: Part) => {
    setSelectedPartId(part.id);
    if (PART_VIEW_BY_ID.get(part.id)?.internal) {
      setTransparent(true);
    }
    setViewMode("3d");
  };

  const handleViewerPartSelect = (part: Part) => {
    setSelectedPartId(part.id);
    if (PART_VIEW_BY_ID.get(part.id)?.internal) {
      setTransparent(true);
    }
  };

  const resetViewer = () => {
    setExplode(0);
    setShowLabels(false);
    setTransparent(false);
    setCameraPreset("threeQuarter");
  };

  const title =
    viewMode === "3d" ? "Vista 3D — long block" : (selectedAssembly?.name ?? "Motor AP-1600");

  const subtitle =
    viewMode === "3d"
      ? "Geometria esquemática para validar explosão, seleção, rótulos e câmera. As dimensões reais entram com o catálogo e a modelagem."
      : (selectedAssembly?.description ??
        "Explore o long block do AP-1600: cárter, bloco, cabeçote, tampa de válvulas e os componentes que fazem o motor funcionar.");

  return (
    <>
      <header className="header">
        <div className="brand">
          <div className="brand__mark" aria-hidden="true">
            MA
          </div>
          <div>
            <div className="brand__title">Motor Aberto</div>
            <div className="brand__subtitle">
              {catalog.vehicle.make} {catalog.vehicle.model} {catalog.vehicle.trim}{" "}
              {catalog.vehicle.year} · {catalog.vehicle.engine.family}
            </div>
          </div>
        </div>
        <div className="header__stats">
          <span>
            <strong>{catalog.parts.length}</strong> peças
          </span>
          <span>
            <strong>{catalog.procedures.length}</strong> procedimentos
          </span>
          <span className="badge badge--draft">MVP</span>
        </div>
      </header>

      <main className="shell">
        <aside className="sidebar" aria-label="Sistemas e montagens">
          <label className="sr-only" htmlFor="part-search">
            Buscar peça
          </label>
          <input
            id="part-search"
            className="search"
            type="search"
            placeholder="Buscar peça, função, tag..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />

          <div className="sidebar__section">
            <div className="sidebar__eyebrow">Motor AP-1600</div>
            <button
              type="button"
              className="tree__button tree__button--all"
              aria-pressed={selectedAssemblyId === null}
              onClick={() => {
                setSelectedAssemblyId(null);
                setSelectedPartId(null);
              }}
            >
              <span className="tree__label">Todas as peças</span>
              <span className="tree__count">{catalog.parts.length}</span>
            </button>
            {catalog.roots.map((assembly) => (
              <AssemblyNode
                key={assembly.id}
                assembly={assembly}
                depth={0}
                selectedId={selectedAssemblyId}
                onSelect={handleAssemblySelect}
              />
            ))}
          </div>

          <p className="sidebar__note">
            Conteúdo em rascunho. Revisão técnica e torques pendentes.
          </p>
        </aside>

        <section className="main">
          <div className="mode-tabs" role="tablist" aria-label="Modo de visualização">
            <button
              type="button"
              role="tab"
              id="tab-catalog"
              aria-selected={viewMode === "catalog"}
              aria-controls="panel-catalog"
              onClick={() => setViewMode("catalog")}
            >
              Catálogo
            </button>
            <button
              type="button"
              role="tab"
              id="tab-3d"
              aria-selected={viewMode === "3d"}
              aria-controls="panel-3d"
              onClick={() => setViewMode("3d")}
            >
              Vista 3D
            </button>
          </div>

          <div className="breadcrumb">
            <span>
              {catalog.vehicle.model} {catalog.vehicle.trim}
            </span>
            <span aria-hidden="true">/</span>
            <span>{catalog.vehicle.engine.family}</span>
            {viewMode === "3d" ? (
              <>
                <span aria-hidden="true">/</span>
                <strong>3D</strong>
              </>
            ) : selectedAssembly ? (
              <>
                <span aria-hidden="true">/</span>
                <strong>{selectedAssembly.name}</strong>
              </>
            ) : null}
          </div>

          <h1 className="page-title">{title}</h1>
          <p className="page-subtitle">{subtitle}</p>

          {viewMode === "3d" ? (
            <div
              className="viewer-panel"
              data-testid="viewer-shell"
              data-selected-part={selectedPartId ?? ""}
              data-explode={explode}
              data-labels={showLabels}
              data-transparent={transparent}
              data-camera={cameraPreset}
              role="tabpanel"
              id="panel-3d"
              aria-labelledby="tab-3d"
            >
              <div className="results" aria-live="polite">
                {viewerParts.length} de {PART_VIEWS.length} peças mapeadas · geometria placeholder
              </div>

              <Suspense fallback={<div className="viewer-loading">Carregando viewer 3D…</div>}>
                <EngineViewer
                  parts={catalog.parts}
                  selectedPartId={selectedPartId}
                  onSelectPart={setSelectedPartId}
                  explode={explode / 100}
                  showLabels={showLabels}
                  transparent={transparent}
                  cameraPreset={cameraPreset}
                  focusPartIds={focusPartIds}
                />
              </Suspense>

              <ViewerControls
                explode={explode}
                onExplodeChange={setExplode}
                showLabels={showLabels}
                onToggleLabels={() => setShowLabels((current) => !current)}
                transparent={transparent}
                onToggleTransparent={() => setTransparent((current) => !current)}
                camera={cameraPreset}
                onCameraChange={setCameraPreset}
                onReset={resetViewer}
              />

              {viewerParts.length > 0 ? (
                <ViewerParts
                  parts={viewerParts}
                  selectedPartId={selectedPartId}
                  onSelect={handleViewerPartSelect}
                />
              ) : (
                <p className="viewer-empty">Nenhuma peça mapeada nesta montagem.</p>
              )}
            </div>
          ) : (
            <div role="tabpanel" id="panel-catalog" aria-labelledby="tab-catalog">
              <div className="results" aria-live="polite">
                {filteredParts.length} peça{filteredParts.length === 1 ? "" : "s"}
                {query.trim() ? ` para “${query.trim()}”` : ""}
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
                        onClick={() => setSelectedPartId(part.id)}
                      >
                        <span className="part-card__assembly">{assembly?.name ?? "Peça"}</span>
                        <span className="part-card__title">{part.name}</span>
                        <span className="part-card__body">{part.function}</span>
                        <span className="badges">
                          <ReviewBadge status={part.review.status} />
                          <span className={`badge badge--${part.confidence}`}>
                            {part.confidence}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="empty">
                  <p>Nenhuma peça encontrada com esse filtro.</p>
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

        {selectedPart ? (
          <PartDetail
            part={selectedPart}
            mode={viewMode}
            onOpen3D={() => openPartIn3D(selectedPart)}
          />
        ) : (
          <aside className="detail detail--placeholder" aria-label="Nenhuma peça selecionada">
            <div className="placeholder">
              <div className="placeholder__mark" aria-hidden="true">
                MA
              </div>
              <p>
                {viewMode === "3d"
                  ? "Selecione uma peça no 3D ou na lista de peças."
                  : "Selecione uma peça para ver a ficha técnica."}
              </p>
              <p className="placeholder__hint">
                {viewMode === "3d"
                  ? "Arraste para girar, use a roda para zoom."
                  : "A vista 3D do long block está disponível na aba ao lado."}
              </p>
              {viewMode === "catalog" ? (
                <button type="button" className="empty__button" onClick={() => setViewMode("3d")}>
                  Abrir vista 3D
                </button>
              ) : null}
            </div>
          </aside>
        )}
      </main>

      <footer className="footer">
        <span>Motor Aberto · projeto educacional independente, sem vínculo com a Volkswagen.</span>
        <span>Conteúdo em rascunho · não substitui o manual do fabricante.</span>
      </footer>
    </>
  );
}
