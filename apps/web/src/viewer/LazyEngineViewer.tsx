import { Component, lazy, type ReactNode, Suspense } from "react";
import { recordDiagnostic } from "../diagnostics";
import type { EngineViewerProps } from "./EngineViewer";

const EngineViewer = lazy(() => import("./EngineViewer"));

type LazyViewerBoundaryProps = { children: ReactNode };
type LazyViewerBoundaryState = { hasError: boolean };

class LazyViewerBoundary extends Component<LazyViewerBoundaryProps, LazyViewerBoundaryState> {
  override state: LazyViewerBoundaryState = { hasError: false };

  static getDerivedStateFromError(): LazyViewerBoundaryState {
    return { hasError: true };
  }

  override componentDidCatch(error: Error): void {
    recordDiagnostic("render", "LazyViewerBoundary", error);
  }

  override render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="viewer-error" role="alert" data-testid="viewer-chunk-error">
          <strong>Não foi possível abrir o visualizador 3D.</strong>
          <p>
            Verifique sua conexão e recarregue a página. O catálogo, os procedimentos e o quiz
            continuam disponíveis.
          </p>
          <button
            type="button"
            className="viewer-error__retry"
            onClick={() => window.location.reload()}
          >
            Recarregar página
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default function LazyEngineViewer(props: EngineViewerProps) {
  return (
    <LazyViewerBoundary>
      <Suspense
        fallback={
          <div className="viewer-loading" role="status" aria-live="polite">
            Carregando o modelo 3D…
          </div>
        }
      >
        <EngineViewer {...props} />
      </Suspense>
    </LazyViewerBoundary>
  );
}
