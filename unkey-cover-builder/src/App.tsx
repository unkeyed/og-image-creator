import { useRef } from "react";
import { CoverStateProvider } from "@/hooks/useCoverState";
import { useExport } from "@/hooks/useExport";
import { Sidebar } from "@/components/layout/Sidebar";
import { TemplateStrip } from "@/components/layout/TemplateStrip";
import { CoverPreview } from "@/components/cover/CoverPreview";
import { CoverRenderer } from "@/components/cover/CoverRenderer";
import { TooltipProvider } from "@/components/ui/tooltip";

function AppShell() {
  const hdRef = useRef<HTMLDivElement>(null);
  const ogRef = useRef<HTMLDivElement>(null);

  const { downloadHD, downloadOG, copyToClipboard, exporting } = useExport({
    rendererRef: hdRef,
    ogRendererRef: ogRef,
  });

  return (
    <div className="h-full w-full flex bg-background text-foreground overflow-hidden">
      {/* Left sidebar */}
      <Sidebar
        onExportHD={downloadHD}
        onExportOG={downloadOG}
        onCopy={copyToClipboard}
        exporting={exporting}
      />

      {/* Main canvas area */}
      <main className="flex-1 flex flex-col min-w-0 min-h-0">
        {/* Top bar: template selector */}
        <div className="flex items-stretch border-b border-border shrink-0">
          <div className="flex-1 min-w-0 overflow-x-auto">
            <TemplateStrip />
          </div>
        </div>

        {/* Canvas — takes ALL remaining space */}
        <div className="flex-1 min-h-0">
          <CoverPreview rendererRef={hdRef} />
        </div>
      </main>

      {/* Hidden OG renderer (1200×630) for OG export — offscreen */}
      <div
        aria-hidden="true"
        style={{
          position: "fixed",
          left: -9999,
          top: -9999,
          pointerEvents: "none",
          opacity: 0,
        }}
      >
        <CoverRenderer ref={ogRef} width={1200} height={630} />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <CoverStateProvider>
      <TooltipProvider delayDuration={300}>
        <AppShell />
      </TooltipProvider>
    </CoverStateProvider>
  );
}
