/**
 * Renders the real Unkey logo extracted from Figma.
 * Uses the SVG asset at /unkey-logo.svg (47×16 viewBox).
 */
interface UnkeyLogoProps {
  /** Width in cover pixels (at 1920×1080 scale) */
  width?: number;
  height?: number;
  className?: string;
  style?: React.CSSProperties;
}

export function UnkeyLogo({
  width = 47,
  height = 16,
  className,
  style,
}: UnkeyLogoProps) {
  return (
    <img
      src="/unkey-logo.svg"
      alt="Unkey"
      width={width}
      height={height}
      className={className}
      style={{ display: "block", ...style }}
    />
  );
}
