import { useRef, useEffect, useState } from "react";
import { CoverRenderer } from "./CoverRenderer";

interface CoverPreviewProps {
  rendererRef: React.RefObject<HTMLDivElement | null>;
}

export function CoverPreview({ rendererRef }: CoverPreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.35);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const update = () => {
      const rect = container.getBoundingClientRect();
      // Leave generous padding around the cover
      const padX = 80;
      const padY = 60;
      const availW = rect.width - padX * 2;
      const availH = rect.height - padY * 2;
      if (availW <= 0 || availH <= 0) return;

      const scaleX = availW / 1920;
      const scaleY = availH / 1080;
      setScale(Math.min(scaleX, scaleY, 1));
    };

    const observer = new ResizeObserver(update);
    observer.observe(container);
    update();

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      className="w-full h-full flex items-center justify-center"
      style={{ background: "radial-gradient(ellipse at center, #0f0f18 0%, #040406 100%)" }}
    >
      <div
        style={{
          width: 1920,
          height: 1080,
          transform: `scale(${scale})`,
          transformOrigin: "center center",
          flexShrink: 0,
        }}
      >
        <div
          style={{
            width: 1920,
            height: 1080,
            borderRadius: 12 / scale,
            overflow: "hidden",
            boxShadow: `0 ${40 / scale}px ${120 / scale}px rgba(0,0,0,0.6), 0 0 0 ${1 / scale}px rgba(255,255,255,0.06)`,
          }}
        >
          <CoverRenderer ref={rendererRef} width={1920} height={1080} />
        </div>
      </div>
    </div>
  );
}
