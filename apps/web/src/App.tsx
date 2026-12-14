import type { Assembly, Part, Source } from "@motor-aberto/schema";
import type { ReactNode } from "react";
import { useMemo, useState } from "react";
import { catalog, collectDescendantIds } from "./content";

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

function PartDetail({ part }: { part: Part }) {
  const assembly = catalog.assemblyById.get(part.assemblyId);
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

      <button type="button" className="detail__cta" disabled title="Viewer 3D em construção">
        Ver no 3D (em breve)
      </button>
      <p className="detail__id">{part.id}</p>
    </aside>
  );
}

export default function App() {
  const [selectedAssemblyId, setSelectedAssemblyId] = useState<string | null>(null);
  const [selectedPartId, setSelectedPartId] = useState<string | null>(null);
  const [query, setQuery] = useState("");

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
          <div className="breadcrumb">
            <span>
              {catalog.vehicle.model} {catalog.vehicle.trim}
            </span>
            <span aria-hidden="true">/</span>
            <span>{catalog.vehicle.engine.family}</span>
            {selectedAssembly ? (
              <>
                <span aria-hidden="true">/</span>
                <strong>{selectedAssembly.name}</strong>
              </>
            ) : null}
          </div>

          <h1 className="page-title">{selectedAssembly?.name ?? "Motor AP-1600"}</h1>
          <p className="page-subtitle">
            {selectedAssembly?.description ??
              "Explore o long block do AP-1600: cárter, bloco, cabeçote, tampa de válvulas e os componentes que fazem o motor funcionar."}
          </p>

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
                    aria-pressed={isSelected}
                    onClick={() => setSelectedPartId(part.id)}
                  >
                    <span className="part-card__assembly">{assembly?.name ?? "Peça"}</span>
                    <span className="part-card__title">{part.name}</span>
                    <span className="part-card__body">{part.function}</span>
                    <span className="badges">
                      <ReviewBadge status={part.review.status} />
                      <span className={`badge badge--${part.confidence}`}>{part.confidence}</span>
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
        </section>

        {selectedPart ? (
          <PartDetail part={selectedPart} />
        ) : (
          <aside className="detail detail--placeholder" aria-label="Nenhuma peça selecionada">
            <div className="placeholder">
              <div className="placeholder__mark" aria-hidden="true">
                MA
              </div>
              <p>Selecione uma peça para ver a ficha técnica.</p>
              <p className="placeholder__hint">O viewer 3D do long block é o próximo passo.</p>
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
