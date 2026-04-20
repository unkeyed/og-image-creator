import { useEffect } from "react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface CodeEditorProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  maxChars: number;
  maxLines?: number;
  placeholder?: string;
  filenameValue: string;
  onFilenameChange: (value: string) => void;
}

export function CodeEditor({
  label,
  value,
  onChange,
  maxChars,
  maxLines = 12,
  placeholder,
  filenameValue,
  onFilenameChange,
}: CodeEditorProps) {
  const isOver = value.length > maxChars;
  const lines = value.split("\n");
  const lineCount = lines.length;
  const isOverLines = lineCount > maxLines;
  const charCount = `${value.length}/${maxChars}`;
  const lineInfo = `${lineCount}/${maxLines} lines`;

  const handleChange = (newValue: string) => {
    const newLines = newValue.split("\n");
    if (newLines.length > maxLines) {
      onChange(newLines.slice(0, maxLines).join("\n"));
    } else {
      onChange(newValue);
    }
  };

  useEffect(() => {
    const normalizedLines = value.split("\n");
    if (normalizedLines.length > maxLines) {
      onChange(normalizedLines.slice(0, maxLines).join("\n"));
    }
  }, [maxLines, onChange, value]);

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between">
        <Label className="text-sm">{label}</Label>
        <div className="flex items-center gap-1.5">
          <span
            className={cn(
              "text-xs tabular-nums",
              isOverLines ? "text-destructive" : "text-muted-foreground",
            )}
          >
            {lineInfo}
          </span>
          <span className="text-muted-foreground/30">·</span>
          <span
            className={cn(
              "text-xs tabular-nums",
              isOver ? "text-destructive" : "text-muted-foreground",
            )}
          >
            {charCount}
          </span>
        </div>
      </div>

      {/* Filename */}
      <Input
        type="text"
        value={filenameValue}
        onChange={(e) => onFilenameChange(e.target.value)}
        placeholder="index.ts"
        className="h-9 text-xs"
      />

      {/* Code textarea with line numbers */}
      <div
        className={cn(
          "overflow-hidden rounded-md border border-input bg-input/30 shadow-xs transition-[border-color,box-shadow]",
          "focus-within:border-ring focus-within:ring-ring/50 focus-within:ring-[3px]",
          isOver || isOverLines ? "border-destructive" : "border-input",
        )}
      >
        <div className="flex">
          {/* Line numbers */}
          <div className="flex min-w-12 select-none flex-col border-r border-input bg-muted/20 px-3 py-3 text-right">
            {Array.from({ length: Math.max(lineCount, maxLines) }, (_, i) => (
              <span
                key={i}
                className="text-xs font-mono leading-5 text-muted-foreground/70"
                style={{ paddingRight: "8px" }}
              >
                {i < lineCount ? i + 1 : ""}
              </span>
            ))}
          </div>

          {/* Code content */}
          <textarea
            value={value}
            onChange={(e) => handleChange(e.target.value)}
            placeholder={placeholder}
            rows={maxLines}
            wrap="off"
            spellCheck={false}
            className="flex-1 resize-none overflow-x-auto whitespace-pre bg-transparent py-3 pr-3 font-mono text-xs leading-5 text-foreground placeholder:text-muted-foreground/70 focus:outline-none"
            style={{ paddingLeft: "8px" }}
          />
        </div>
      </div>
    </div>
  );
}
