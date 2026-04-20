import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

interface TextFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  maxChars: number;
  placeholder?: string;
  multiline?: boolean;
  maxLines?: number;
  disabled?: boolean;
}

export function TextField({
  label,
  value,
  onChange,
  maxChars,
  placeholder,
  multiline = false,
  maxLines = 3,
  disabled = false,
}: TextFieldProps) {
  const isOver = value.length > maxChars;
  const charCount = `${value.length}/${maxChars}`;

  const handleChange = (newValue: string) => {
    if (multiline) {
      const lines = newValue.split("\n");
      if (lines.length > maxLines) {
        onChange(lines.slice(0, maxLines).join("\n"));
        return;
      }
    }
    onChange(newValue);
  };

  return (
    <div className={cn("flex flex-col gap-2", disabled && "opacity-50 pointer-events-none")}>
      <div className="flex items-end justify-between gap-3">
        <Label className="text-sm">{label}</Label>
        <span
          className={cn(
            "text-xs tabular-nums",
            isOver ? "text-destructive" : "text-muted-foreground",
          )}
        >
          {charCount}
        </span>
      </div>
      {multiline ? (
        <Textarea
          value={value}
          onChange={(e) => handleChange(e.target.value)}
          placeholder={placeholder}
          rows={maxLines}
          className={cn(
            "text-sm resize-none",
            isOver && "border-destructive focus-visible:ring-destructive",
          )}
        />
      ) : (
        <Input
          type="text"
          value={value}
          onChange={(e) => handleChange(e.target.value)}
          placeholder={placeholder}
          className={cn(
            "h-10 text-sm",
            isOver && "border-destructive focus-visible:ring-destructive",
          )}
        />
      )}
    </div>
  );
}
