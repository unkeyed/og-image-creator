import { templates } from "@/data/templates";
import { useCoverState, useCoverDispatch } from "@/hooks/useCoverState";
import { cn } from "@/lib/utils";

export function TemplateStrip() {
  const state = useCoverState();
  const dispatch = useCoverDispatch();

  return (
    <div
      className="flex items-center gap-2 px-5 py-3 min-h-[52px]"
      style={{ paddingLeft: "20px" }}
    >
      <span className="text-xs font-medium text-muted-foreground whitespace-nowrap mr-1 select-none">
        Template:
      </span>
      {templates.map((tpl) => {
        const isActive = state.templateId === tpl.id;
        return (
          <button
            key={tpl.id}
            onClick={() =>
              dispatch({ type: "SET_TEMPLATE", templateId: tpl.id })
            }
            className={cn(
              "h-8 px-3.5 text-xs font-medium rounded-full border whitespace-nowrap transition-colors cursor-pointer",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background",
              isActive
                ? "border-border-bright bg-surface text-foreground"
                : "border-border text-muted-foreground hover:text-foreground hover:border-border-bright hover:bg-surface-hover",
            )}
            style={{ paddingLeft: "12px", paddingRight: "12px" }}
          >
            {tpl.label}
          </button>
        );
      })}
    </div>
  );
}
