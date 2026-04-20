import { colorPresets } from "@/data/colors";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface ColorSelectorProps {
  selectedId: string;
  onChange: (id: string) => void;
}

export function ColorSelector({ selectedId, onChange }: ColorSelectorProps) {
  return (
    <div className="flex gap-3 flex-wrap">
      {colorPresets.map((color) => (
        <Tooltip key={color.id}>
          <TooltipTrigger asChild>
            <button
              onClick={() => onChange(color.id)}
              className={cn(
                "w-10 h-10 rounded-lg border-2 transition-colors cursor-pointer",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background",
                selectedId === color.id
                  ? "border-foreground shadow-[0_0_0_1px_rgba(255,255,255,0.12)]"
                  : "border-transparent hover:border-border-bright",
              )}
              style={{ backgroundColor: color.overlay }}
            />
          </TooltipTrigger>
          <TooltipContent side="bottom" className="text-xs">
            {color.name}
          </TooltipContent>
        </Tooltip>
      ))}
    </div>
  );
}
