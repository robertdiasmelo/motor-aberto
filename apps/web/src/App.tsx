import type { Assembly, Part, Source } from "@motor-aberto/schema";
import type { ReactNode } from "react";
import { useMemo, useState } from "react";
import { catalog, collectDescendantIds } from "./content";
import ProceduresView from "./procedures/ProceduresView";
import QuizView from "./quiz/QuizView";
import { normalizeSearch } from "./search";
import type { CameraPreset } from "./viewer/EngineViewer";
import LazyEngineViewer from "./viewer/LazyEngineViewer";
import { PART_VIEW_BY_ID, PART_VIEWS } from "./viewer/partViews";
import { ViewerControls } from "./viewer/ViewerControls";

type ViewMode = "catalog" | "3d" | "procedures" | "quiz";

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
        {has3D ? <span className="badge">3D procedural</span> : null}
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
              : "Geometria procedural detalhada disponível no viewer."}
        </p>
      </DetailSection>

      {mode === "catalog" ? (
        <button type="button" className="detail__cta" disabled={!has3D} onClick={onOpen3D}>
          {has3D ? "Ver no 3D" : "Sem geometria 3D ainda"}
        </button>
      ) : (
        <p className="detail__viewer-note">
          Geometria procedural esquemática. As dimensões reais entram depois da modelagem/GLB.
        </p>
      )}
      <p className="detail__id">{part.id}</p>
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
    viewMode === "quiz"
      ? "Quiz de identificação"
      : viewMode === "procedures"
        ? "Procedimentos guiados"
        : viewMode === "3d"
          ? "Vista 3D — long block"
          : (selectedAssembly?.name ?? "Motor AP-1600");

  const subtitle =
    viewMode === "quiz"
      ? "Fixe o nome, a função e a montagem de cada peça com perguntas geradas do próprio catálogo."
      : viewMode === "procedures"
        ? "Pratique a sequência de desmontagem/montagem com ferramentas, segurança e destaque das peças no 3D."
        : viewMode === "3d"
          ? "Geometria procedural detalhada para validar explosão, seleção, rótulos, câmera, materiais e luz. As dimensões reais entram com a modelagem/GLB."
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

      <main
        className={`shell ${viewMode === "procedures" ? "shell--procedures" : ""} ${viewMode === "quiz" ? "shell--quiz" : ""}`}
      >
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
            Conteúdo revisado contra manuais. Conferência física no veículo pendente.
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
            <button
              type="button"
              role="tab"
              id="tab-procedures"
              aria-selected={viewMode === "procedures"}
              aria-controls="panel-procedures"
              onClick={() => setViewMode("procedures")}
            >
              Procedimentos
            </button>
            <button
              type="button"
              role="tab"
              id="tab-quiz"
              aria-selected={viewMode === "quiz"}
              aria-controls="panel-quiz"
              onClick={() => setViewMode("quiz")}
            >
              Quiz
            </button>
          </div>

          <div className="breadcrumb">
            <span>
              {catalog.vehicle.model} {catalog.vehicle.trim}
            </span>
            <span aria-hidden="true">/</span>
            <span>{catalog.vehicle.engine.family}</span>
            {viewMode === "quiz" ? (
              <>
                <span aria-hidden="true">/</span>
                <strong>Quiz</strong>
              </>
            ) : viewMode === "procedures" ? (
              <>
                <span aria-hidden="true">/</span>
                <strong>Procedimentos</strong>
              </>
            ) : viewMode === "3d" ? (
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

          {viewMode === "quiz" ? (
            <div role="tabpanel" id="panel-quiz" aria-labelledby="tab-quiz">
              <QuizView parts={catalog.parts} assemblies={catalog.system.assemblies} />
            </div>
          ) : viewMode === "procedures" ? (
            <div role="tabpanel" id="panel-procedures" aria-labelledby="tab-procedures">
              <ProceduresView
                parts={catalog.parts}
                procedures={catalog.procedures}
                assemblies={catalog.system.assemblies}
                systemName={catalog.system.name}
                selectedPartId={selectedPartId}
                onSelectPart={setSelectedPartId}
              />
            </div>
          ) : viewMode === "3d" ? (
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
                {viewerParts.length} de {PART_VIEWS.length} peças mapeadas · geometria procedural
              </div>

              <LazyEngineViewer
                parts={catalog.parts}
                selectedPartId={selectedPartId}
                onSelectPart={setSelectedPartId}
                explode={explode / 100}
                showLabels={showLabels}
                transparent={transparent}
                cameraPreset={cameraPreset}
                focusPartIds={focusPartIds}
              />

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
                {viewMode === "procedures"
                  ? "Inicie um procedimento para ver as ferramentas, a segurança e as peças destacadas."
                  : viewMode === "3d"
                    ? "Selecione uma peça no 3D ou na lista de peças."
                    : "Selecione uma peça para ver a ficha técnica."}
              </p>
              <p className="placeholder__hint">
                {viewMode === "procedures"
                  ? "O progresso fica salvo neste navegador."
                  : viewMode === "3d"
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
        <span>Conteúdo revisado contra manuais · não substitui o manual do fabricante.</span>
      </footer>
    </>
  );
}
