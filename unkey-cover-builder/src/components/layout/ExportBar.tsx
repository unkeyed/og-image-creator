import { Copy, Check } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

interface ExportBarProps {
  onCopy: () => Promise<boolean>;
  exporting: boolean;
}

export function ExportBar({
  onCopy,
  exporting,
}: ExportBarProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const success = await onCopy();
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="w-full">
      <Button
        variant="ghost"
        size="lg"
        onClick={handleCopy}
        disabled={exporting}
        className="w-full justify-center gap-2 bg-transparent text-xs hover:bg-white/5"
      >
        {copied ? (
          <Check size={14} className="text-success" />
        ) : (
          <Copy size={14} />
        )}
        {copied ? "Copied" : "Copy to clipboard"}
      </Button>
    </div>
  );
}
