import type { FluidSpec, Part, Source } from "@motor-aberto/schema";
import type { ReactNode } from "react";
import {
  APPLICABILITY_LABELS,
  CONFIDENCE_LABELS,
  DATA_STATUS_LABELS,
  KIND_LABELS,
  KIT_TYPE_LABELS,
  REVIEW_LABELS,
} from "../partLabels";
import { Icon } from "./Icon";

function DetailSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="detail__section">
      <h3>{title}</h3>
      {children}
    </section>
  );
}

function ReviewBadge({ status }: { status: Part["review"]["status"] }) {
  return <span className={`badge badge--${status}`}>{REVIEW_LABELS[status]}</span>;
}

function ConfidenceBadge({ confidence }: { confidence: Part["confidence"] }) {
  return <span className={`badge badge--${confidence}`}>{CONFIDENCE_LABELS[confidence]}</span>;
}

function evidenceBadge(status: "reviewed" | "to-confirm") {
  return <span className={`badge badge--data-${status}`}>{DATA_STATUS_LABELS[status]}</span>;
}

export default function PartWorkshop({
  part,
  sources,
  systemFluids,
  sourceNames,
  threeDText,
  showViewerNote,
  has3D,
}: {
  part: Part;
  sources: readonly Source[];
  systemFluids: readonly FluidSpec[];
  sourceNames: (sourceIds: readonly string[]) => string;
  threeDText: string;
  showViewerNote: boolean;
  has3D: boolean;
}) {
  return (
    <div
      role="tabpanel"
      id="part-layer-workshop"
      aria-labelledby="part-layer-tab-workshop"
      className="detail__layer part-technical__body"
      data-testid="part-technical-details"
    >
      {part.applicability ? (
        <p className="detail__applicability" data-testid="part-applicability">
          <strong>Aplicação:</strong> {APPLICABILITY_LABELS[part.applicability.status]}
          {part.applicability.note ? ` — ${part.applicability.note}` : ""}
        </p>
      ) : null}

      {part.technicalFacts.length > 0 ? (
        <DetailSection title="Dados técnicos">
          <div className="fact-table-wrap">
            <table className="fact-table">
              <thead>
                <tr>
                  <th scope="col">Dado</th>
                  <th scope="col">Valor</th>
                  <th scope="col">Situação</th>
                </tr>
              </thead>
              <tbody>
                {part.technicalFacts.map((fact) => (
                  <tr key={fact.id}>
                    <th scope="row">{fact.label}</th>
                    <td>
                      <strong>
                        {fact.value}
                        {fact.unit ? ` ${fact.unit}` : ""}
                      </strong>
                      {fact.note ? <small>{fact.note}</small> : null}
                      {fact.sources.length > 0 ? (
                        <small>Fonte: {sourceNames(fact.sources)}</small>
                      ) : null}
                    </td>
                    <td>
                      {evidenceBadge(fact.status)}
                      <small>{CONFIDENCE_LABELS[fact.confidence]}</small>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </DetailSection>
      ) : null}

      {systemFluids.length > 0 ? (
        <DetailSection title="Insumos e capacidades do sistema">
          <ul className="fluid-list">
            {systemFluids.map((fluid) => (
              <li key={fluid.id}>
                <strong>
                  {fluid.name}
                  {fluid.capacity ? ` — ${fluid.capacity}` : ""}
                </strong>
                <span>{fluid.specification}</span>
                {fluid.note ? <small>{fluid.note}</small> : null}
                <span className="fluid-list__meta">
                  {evidenceBadge(fluid.status)}
                  {fluid.sources.length > 0 ? (
                    <small>Fonte: {sourceNames(fluid.sources)}</small>
                  ) : null}
                </span>
              </li>
            ))}
          </ul>
        </DetailSection>
      ) : null}

      {part.kits.length > 0 ? (
        <DetailSection title="Kits e micro-peças">
          <div className="kit-list">
            {part.kits.map((kit) => (
              <article key={kit.id} className="kit-card">
                <header className="kit-card__head">
                  <strong>{kit.name}</strong>
                  <span className="badge badge--kind">{KIT_TYPE_LABELS[kit.type]}</span>
                  {evidenceBadge(kit.status)}
                </header>
                {kit.description ? <p>{kit.description}</p> : null}
                {kit.applicability ? (
                  <p className="detail__applicability">
                    <strong>Aplicação:</strong> {APPLICABILITY_LABELS[kit.applicability.status]}
                    {kit.applicability.note ? ` — ${kit.applicability.note}` : ""}
                  </p>
                ) : null}
                <div className="fact-table-wrap">
                  <table className="kit-table">
                    <thead>
                      <tr>
                        <th scope="col">Item</th>
                        <th scope="col">Qtd.</th>
                        <th scope="col">Medida e posição</th>
                        <th scope="col">Torque</th>
                        <th scope="col">OEM</th>
                        <th scope="col">Situação</th>
                      </tr>
                    </thead>
                    <tbody>
                      {kit.items.map((item) => (
                        <tr key={item.id}>
                          <th scope="row">
                            {item.name}
                            {item.note ? <small>{item.note}</small> : null}
                          </th>
                          <td>{item.quantity}</td>
                          <td>
                            {item.specification ?? "—"}
                            {item.position ? <small>{item.position}</small> : null}
                          </td>
                          <td>{item.torque ?? "—"}</td>
                          <td>{item.oemNumbers.length > 0 ? item.oemNumbers.join(" · ") : "—"}</td>
                          <td>
                            {evidenceBadge(item.status)}
                            {item.sources.length > 0 ? (
                              <small>Fonte: {sourceNames(item.sources)}</small>
                            ) : null}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {kit.sources.length > 0 ? (
                  <small className="kit-card__source">Fonte: {sourceNames(kit.sources)}</small>
                ) : null}
              </article>
            ))}
          </div>
        </DetailSection>
      ) : null}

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
        {sources.length > 0 ? (
          <ul className="source-list">
            {sources.map((source) => (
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
        <p>{threeDText}</p>
      </DetailSection>

      {showViewerNote ? (
        <p className="detail__viewer-note">
          O modelo 3D é ilustrativo: ajuda a localizar as peças, mas não serve para medidas.
        </p>
      ) : null}
      <p className="detail__id">{part.id}</p>
    </div>
  );
}
