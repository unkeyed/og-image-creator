import { getBackgroundOptions } from "@/data/backgrounds";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface BackgroundSelectorProps {
  selectedId: string;
  onChange: (id: string) => void;
  mode: "texture" | "gradient";
  templateId: string;
}

export function BackgroundSelector({
  selectedId,
  onChange,
  mode,
  templateId,
}: BackgroundSelectorProps) {
  const options = getBackgroundOptions(mode, templateId);

  return (
    <div className="flex gap-3 flex-wrap">
      {options.map((bg) => {
        const texturePreviewSrc = bg.thumbnailSrc ?? bg.layers?.[0]?.src;
        const texturePreviewOpacity = bg.thumbnailSrc ? 1 : (bg.layers?.[0]?.opacity ?? 1);

        return (
          <Tooltip key={bg.id}>
            <TooltipTrigger asChild>
              <button
                onClick={() => onChange(bg.id)}
                className={cn(
                  "w-20 h-12 rounded-lg border-2 overflow-hidden transition-colors relative cursor-pointer",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background",
                  selectedId === bg.id
                    ? "border-foreground shadow-[0_0_0_1px_rgba(255,255,255,0.12)]"
                    : "border-transparent hover:border-border-bright",
                )}
              >
                {bg.type === "texture" ? (
                  <div className="absolute inset-0 bg-black">
                    {texturePreviewSrc && (
                      <img
                        src={texturePreviewSrc}
                        alt={bg.name}
                        className="absolute inset-0 w-full h-full object-cover"
                        style={{ opacity: texturePreviewOpacity }}
                      />
                    )}
                  </div>
                ) : (
                  <div
                    className="absolute inset-0"
                    style={{ background: bg.gradient }}
                  />
                )}
                <span className="absolute inset-x-0 bottom-0 text-[9px] font-medium text-white bg-black/60 px-1 py-0.5 text-center">
                  {bg.name}
                </span>
              </button>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-xs">
              {bg.name}
            </TooltipContent>
          </Tooltip>
        );
      })}
    </div>
  );
}
