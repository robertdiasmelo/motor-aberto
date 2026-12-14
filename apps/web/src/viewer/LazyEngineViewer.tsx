import { lazy, Suspense } from "react";
import type { EngineViewerProps } from "./EngineViewer";

const EngineViewer = lazy(() => import("./EngineViewer"));

export default function LazyEngineViewer(props: EngineViewerProps) {
  return (
    <Suspense fallback={<div className="viewer-loading">Carregando viewer 3D…</div>}>
      <EngineViewer {...props} />
    </Suspense>
  );
}
