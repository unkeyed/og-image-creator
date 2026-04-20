import type { CoverState } from "@/hooks/useCoverState";
import type { ColorPreset } from "@/data/colors";
import { applyTitleEditorialConstraints } from "@/lib/titleEditorialConstraints";

interface Props {
  state: CoverState;
  color: ColorPreset;
  width: number;
  height: number;
}

/**
 * Title Editorial — from Figma node 7072:36863
 * All dimensions from Figma at 448×252 display size, scaled via S.
 */
export function TitleEditorial({ state, color, width, height }: Props) {
  const S = width / 448;
  const contentLeft = (width * 52) / 1920;
  const contentOffsetY = (height * 70) / 1080;
  const accentBottom = (height * 116) / 1080;
  const titleDescriptionGap = (height * 68) / 1080;
  const constrained = applyTitleEditorialConstraints({
    title: state.title,
    description: state.description,
    activeField: state.lastEditedTextField,
    scale: S,
  });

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
      {/* Text content: vertically centered in the full frame */}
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
        {constrained.title && (
          <p
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontWeight: 400,
              fontSize: 34 * S,
              lineHeight: "100%",
              letterSpacing: `${-0.68 * S}px`,
              color: "rgba(255,255,255,0.6)",
              margin: 0,
              whiteSpace: "pre-wrap",
              wordBreak: "break-word",
              maxWidth: 260 * S,
            }}
          >
            {constrained.title}
          </p>
        )}

        {constrained.description && (
          <p
            style={{
              fontFamily: "'Inter', sans-serif",
              fontWeight: 400,
              fontSize: 14 * S,
              lineHeight: 1.4,
              letterSpacing: `${-0.35 * S}px`,
              color: "#71717a",
              margin: 0,
              marginTop: titleDescriptionGap,
              whiteSpace: "pre-wrap",
              wordBreak: "break-word",
              maxWidth: 209 * S,
            }}
          >
            {constrained.description}
          </p>
        )}

      </div>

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
