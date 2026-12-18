import type { Part } from "@motor-aberto/schema";
import { Component, lazy, type ReactNode, Suspense } from "react";
import type { VehicleViewerProfile } from "../viewer/vehicleProfiles";

const LazyPartPreview3D = lazy(() =>
  import("../viewer/EngineViewer").then((module) => ({ default: module.PartPreview3D })),
);

class PartPreviewBoundary extends Component<
  { fallback: ReactNode; children?: ReactNode },
  { failed: boolean }
> {
  override state = { failed: false };

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }

  override render(): ReactNode {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export default function PartPreview({
  part,
  viewerProfile,
}: {
  part: Part;
  viewerProfile: VehicleViewerProfile;
}) {
  const fallbackMedia = part.media.find(
    (media) => media.type === "image" || media.type === "diagram",
  );
  const fallback = (
    <div className="part-preview part-preview--fallback" data-testid="part-preview-fallback">
      {fallbackMedia ? (
        <img src={fallbackMedia.url} alt={fallbackMedia.alt} loading="eager" decoding="async" />
      ) : null}
      <span>
        Prévia 3D indisponível neste aparelho. Use “Ver no 3D” para abrir o modelo completo.
      </span>
    </div>
  );

  return (
    <div className="part-preview-slot" data-testid="part-media">
      <PartPreviewBoundary key={part.id} fallback={fallback}>
        <Suspense
          fallback={
            <div className="part-preview part-preview--loading" role="status">
              Carregando modelo 3D de {part.name}…
            </div>
          }
        >
          <LazyPartPreview3D part={part} viewerProfile={viewerProfile} />
        </Suspense>
      </PartPreviewBoundary>
      <p className="part-preview-caption">
        Modelo 3D interativo da peça · arraste para girar em todos os ângulos
      </p>
    </div>
  );
}
