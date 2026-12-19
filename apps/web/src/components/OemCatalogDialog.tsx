import { useEffect, useMemo, useRef, useState } from "react";
import { type OemCatalogData, searchOemCatalog } from "../oemCatalog";
import { Icon } from "./Icon";
import { useFocusTrap } from "./useFocusTrap";

const OEM_CATALOG_URL = "/catalog/gol-g2-2008-oem.json";
const RESULTS_LIMIT = 60;

export default function OemCatalogDialog({ onClose }: { onClose: () => void }) {
  const dialogRef = useRef<HTMLElement>(null);
  useFocusTrap(dialogRef);
  const [data, setData] = useState<OemCatalogData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const [only505, setOnly505] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch(OEM_CATALOG_URL, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        return response.json() as Promise<OemCatalogData>;
      })
      .then((payload) => setData(payload))
      .catch((reason: unknown) => {
        if (controller.signal.aborted) {
          return;
        }
        setError(reason instanceof Error ? reason.message : "Falha ao carregar o catálogo.");
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const trimmedQuery = query.trim();
  const search = useMemo(
    () =>
      data
        ? searchOemCatalog(data, trimmedQuery, { only505, limit: RESULTS_LIMIT })
        : { total: 0, results: [] },
    [data, trimmedQuery, only505],
  );

  return (
    <>
      <button
        type="button"
        className="sheet-backdrop"
        aria-label="Fechar consulta ao catálogo OEM"
        onClick={onClose}
      />
      <section
        ref={dialogRef}
        id="oem-catalog-dialog"
        tabIndex={-1}
        className="help-sheet oem-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="oem-title"
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            onClose();
          }
        }}
      >
        <div className="help-sheet__head">
          <div>
            <span className="eyebrow">Nível 3 · Oficina</span>
            <h2 id="oem-title">Consulta ao catálogo OEM</h2>
          </div>
          <button
            type="button"
            className="icon-button"
            aria-label="Fechar consulta ao catálogo OEM"
            onClick={onClose}
          >
            <Icon name="close" />
          </button>
        </div>

        <p className="help-sheet__note">
          Índice de referência do catálogo Gol/Saveiro G2 (Edição 06/2008) para consulta sob
          demanda. Não é uma peça do laboratório: confira aplicação, ano e peça física antes de
          comprar ou executar serviço.
        </p>

        <div className="oem-dialog__controls">
          <label htmlFor="oem-search">Buscar por número OEM ou descrição</label>
          <input
            ref={inputRef}
            id="oem-search"
            className="search"
            type="search"
            placeholder="Ex.: 030 100 011 ou motor completo"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <label className="oem-dialog__check">
            <input
              type="checkbox"
              checked={only505}
              onChange={(event) => setOnly505(event.target.checked)}
            />
            Somente entradas que citam a aplicação 505
          </label>
        </div>

        {error ? (
          <p className="help-sheet__note" role="alert">
            Não foi possível carregar o índice OEM ({error}). Verifique a conexão e tente novamente.
          </p>
        ) : !data ? (
          <p className="oem-results__meta" role="status">
            Carregando índice OEM…
          </p>
        ) : trimmedQuery.length < 2 ? (
          <p className="oem-results__meta">
            Digite ao menos 2 caracteres para consultar {data.entryCount.toLocaleString("pt-BR")}{" "}
            entradas de referência.
          </p>
        ) : search.total === 0 ? (
          <p className="oem-results__meta" role="status">
            Nenhuma entrada encontrada para “{trimmedQuery}”. Tente outro trecho do número OEM ou da
            descrição.
          </p>
        ) : (
          <>
            <p className="oem-results__meta" role="status">
              {search.total.toLocaleString("pt-BR")} entrada{search.total === 1 ? "" : "s"}{" "}
              encontrada
              {search.total === 1 ? "" : "s"}
              {search.total > search.results.length
                ? ` · mostrando as primeiras ${search.results.length} — refine a busca`
                : ""}
              .
            </p>
            <ul className="oem-results" data-testid="oem-results">
              {search.results.map((entry) => (
                <li key={entry.id}>
                  <div className="oem-results__head">
                    <code>{entry.oem}</code>
                    {entry.mentions505 ? <span className="oem-badge">505</span> : null}
                  </div>
                  <strong>{entry.description || "(sem denominação)"}</strong>
                  <span>
                    Grupo {entry.group} · {entry.groupHeader} · Página {entry.page}
                  </span>
                  {entry.applications ? <small>{entry.applications}</small> : null}
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </>
  );
}
