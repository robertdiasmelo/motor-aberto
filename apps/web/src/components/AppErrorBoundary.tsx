import type { ReactNode } from "react";
import { Component } from "react";
import { CONTACT_EMAIL } from "../contact";
import { buildProblemReportMailto, recordDiagnostic } from "../diagnostics";

type AppErrorBoundaryProps = { children: ReactNode };
type AppErrorBoundaryState = { hasError: boolean };

/** Última barreira da aplicação: evita tela branca em erro inesperado de renderização. */
export class AppErrorBoundary extends Component<AppErrorBoundaryProps, AppErrorBoundaryState> {
  override state: AppErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): AppErrorBoundaryState {
    return { hasError: true };
  }

  override componentDidCatch(error: Error): void {
    recordDiagnostic("render", "AppErrorBoundary", error);
  }

  override render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="app-error" role="alert" data-testid="app-error">
          <span className="app-error__eyebrow">Motor Aberto</span>
          <h1>Algo deu errado.</h1>
          <p>
            O aplicativo encontrou um problema inesperado. Recarregue a página para continuar — o
            progresso salvo neste aparelho não será perdido.
          </p>
          <button
            type="button"
            className="app-error__button"
            onClick={() => window.location.reload()}
          >
            Recarregar página
          </button>
          <a className="info-link" href={buildProblemReportMailto(CONTACT_EMAIL)}>
            Relatar o problema por e-mail
          </a>
        </div>
      );
    }

    return this.props.children;
  }
}
