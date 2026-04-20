import type { CoverState } from "@/hooks/useCoverState";
import type { ColorPreset } from "@/data/colors";

interface Props {
  state: CoverState;
  color: ColorPreset;
  width: number;
  height: number;
  horizonMetricsOneLineDescription?: boolean;
  horizonMetricsOneLineDescriptionBottom?: number;
}

export function MetricsStat({
  state,
  color,
  width,
  height,
  horizonMetricsOneLineDescription = false,
  horizonMetricsOneLineDescriptionBottom = (height * 80) / 1080,
}: Props) {
  const S = width / 448;
  const contentLeft = (width * 52) / 1920;
  const contentOffsetY = (height * 70) / 1080;
  const accentBottom = (height * 116) / 1080;

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: contentOffsetY,
        bottom: 0,
      }}
    >
      {/* Metric content: vertically centered in the full frame */}
      <div
        style={{
          position: "absolute",
          top: height / 2 - contentOffsetY,
          left: contentLeft,
          transform: "translateY(-50%)",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <p
          style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontWeight: 400,
            fontSize: 94 * S,
            lineHeight: 1.05,
            letterSpacing: `${-1.88 * S}px`,
            color: "rgba(255,255,255,0.6)",
            margin: 0,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            maxWidth: 387 * S,
          }}
        >
          {state.title || "$0"}
        </p>

        {state.description && !horizonMetricsOneLineDescription && (
          <p
            style={{
              fontFamily: "'Inter', sans-serif",
              fontWeight: 400,
              fontSize: 14 * S,
              lineHeight: 1.4,
              letterSpacing: `${-0.35 * S}px`,
              color: "#71717a",
              margin: 0,
              marginTop: 10 * S,
              maxWidth: 323 * S,
              whiteSpace: "pre-wrap",
              wordBreak: "break-word",
            }}
          >
            {state.description}
          </p>
        )}

      </div>

      {state.description && horizonMetricsOneLineDescription && (
        <p
          style={{
            position: "absolute",
            left: contentLeft,
            bottom: horizonMetricsOneLineDescriptionBottom,
            fontFamily: "'Inter', sans-serif",
            fontWeight: 400,
            fontSize: 14 * S,
            lineHeight: 1.4,
            letterSpacing: `${-0.35 * S}px`,
            color: "#71717a",
            margin: 0,
            maxWidth: 323 * S,
            whiteSpace: "pre-wrap",
            wordBreak: "break-word",
          }}
        >
          {state.description}
        </p>
      )}

      {state.backgroundPreset !== "horizon" && (
        <div
          style={{
            position: "absolute",
            left: contentLeft,
            bottom: accentBottom,
            width: 61 * S,
            height: 6 * S,
            backgroundColor: color.accent,
          }}
        />
      )}
    </div>
  );
}
