import type { CoverState } from "@/hooks/useCoverState";
import type { ColorPreset } from "@/data/colors";
import { UnkeyLogo } from "@/components/shared/UnkeyLogo";

interface Props {
  state: CoverState;
  color: ColorPreset;
  width: number;
  height: number;
}

export function CoBrand({ state, color, width, height }: Props) {
  const S = width / 448;
  const contentLeft = (width * 52) / 1920;
  const accentBottom = (height * 116) / 1080;
  const lockupScale = 0.76;
  const unkeyInternalOpacity = 0.6;
  const lockupMarkOpacity = 0.6;
  const unkeyRenderedOpacity = lockupMarkOpacity / unkeyInternalOpacity;
  const unkeyWidth = 110 * S * lockupScale;
  const unkeyHeight = 38 * S * lockupScale;
  const separatorSize = 22 * S * lockupScale;
  const partnerTextSize = 32 * S * lockupScale;
  const lockupGap = 16 * S * lockupScale;
  const partnerIsLogo = state.partnerIdentityMode === "logo" && !!state.partnerLogoDataUrl;
  const partnerLogoDelta = (height * 40) / 1080;
  const partnerLogoHeight = Math.max(1, unkeyHeight - partnerLogoDelta);

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div
        style={{
          position: "absolute",
          top: height / 2,
          left: contentLeft,
          transform: "translateY(-50%)",
          display: "flex",
          alignItems: "center",
          gap: lockupGap,
        }}
      >
        <UnkeyLogo width={unkeyWidth} height={unkeyHeight} style={{ opacity: unkeyRenderedOpacity }} />
        <span
          style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontWeight: 400,
            fontSize: separatorSize,
            color: color.accentDark,
            lineHeight: 1,
          }}
        >
          ×
        </span>

        {partnerIsLogo ? (
          <img
            src={state.partnerLogoDataUrl ?? undefined}
            alt={state.title || "Partner logo"}
            style={{
              display: "block",
              height: partnerLogoHeight,
              maxWidth: 240 * S,
              width: "auto",
              objectFit: "contain",
              opacity: lockupMarkOpacity,
            }}
          />
        ) : (
          <span
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontWeight: 400,
              fontSize: partnerTextSize,
              lineHeight: 1.05,
              letterSpacing: `${0.96 * S * lockupScale}px`,
              color: "rgba(255,255,255,0.6)",
              maxWidth: 230 * S,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {state.title || "Partner"}
          </span>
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
