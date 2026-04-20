import { forwardRef } from "react";
import { useCoverState } from "@/hooks/useCoverState";
import { getTemplate } from "@/data/templates";
import { getBackground } from "@/data/backgrounds";
import { getColor } from "@/data/colors";
import { TitleEditorial } from "./archetypes/TitleEditorial";
import { CoBrand } from "./archetypes/CoBrand";
import { MetricsStat } from "./archetypes/MetricsStat";
import { CodeHighlight } from "./archetypes/CodeHighlight";
import { UnkeyLogo } from "@/components/shared/UnkeyLogo";

interface CoverRendererProps {
  width?: number;
  height?: number;
}

type RenderLayer = {
  src: string;
  rotation: number;
  opacity: number;
  blendMode?: string;
  scale: number;
  offsetX: number;
  offsetY: number;
};

type AsciiVariant = {
  layers: RenderLayer[];
  leftGradient: {
    xOffset: number;
    yOffset: number;
    widthRatio: number;
    heightRatio: number;
  };
};

type HorizonVariant = {
  noDescriptionFrameSrc: string;
  topFieldSrc: string;
  stripSrc: string;
  metricsOneLineTopFieldSrc: string;
  metricsOneLineStripSrc: string;
};

type DotMatrixVariant = {
  frameSrc: string;
};

type OrganicVariant = {
  frameSrc: string;
};

const HORIZON_VARIANTS: Record<string, HorizonVariant> = {
  blue: {
    noDescriptionFrameSrc: "/textures/horizon-blue-no-desc.png",
    topFieldSrc: "/textures/horizon-blue-top-field.png",
    stripSrc: "/textures/horizon-blue-strip.png",
    metricsOneLineTopFieldSrc: "/textures/horizon-blue-metrics-1line-top.png",
    metricsOneLineStripSrc: "/textures/horizon-blue-metrics-1line-strip.png",
  },
  orange: {
    noDescriptionFrameSrc: "/textures/horizon-orange-no-desc.png",
    topFieldSrc: "/textures/horizon-orange-top-field.png",
    stripSrc: "/textures/horizon-orange-strip.png",
    metricsOneLineTopFieldSrc: "/textures/horizon-orange-metrics-1line-top.png",
    metricsOneLineStripSrc: "/textures/horizon-orange-metrics-1line-strip.png",
  },
  "yellow-green": {
    noDescriptionFrameSrc: "/textures/horizon-yellow-no-desc.png",
    topFieldSrc: "/textures/horizon-yellow-top-field.png",
    stripSrc: "/textures/horizon-yellow-strip.png",
    metricsOneLineTopFieldSrc: "/textures/horizon-yellow-metrics-1line-top.png",
    metricsOneLineStripSrc: "/textures/horizon-yellow-metrics-1line-strip.png",
  },
};

const DOT_MATRIX_VARIANTS: Record<string, DotMatrixVariant> = {
  blue: {
    frameSrc: "/textures/dot-matrix-blue.png",
  },
  orange: {
    frameSrc: "/textures/dot-matrix-orange.png",
  },
  "yellow-green": {
    frameSrc: "/textures/dot-matrix-yellow.png",
  },
};

const ORGANIC_VARIANTS: Record<string, OrganicVariant> = {
  blue: {
    frameSrc: "/textures/organic-blue.png",
  },
  orange: {
    frameSrc: "/textures/organic-orange.png",
  },
  "yellow-green": {
    frameSrc: "/textures/organic-yellow.png",
  },
};

const HORIZON_TOP_IMAGE_SCALE_X = 2034.2860607254206 / 1920;
const HORIZON_TOP_IMAGE_SCALE_Y = 1144.285977655767 / 1080;
const HORIZON_TOP_IMAGE_OFFSET_X = -85.713306819171;
const HORIZON_TOP_IMAGE_OFFSET_Y = -278.28524523389;
const HORIZON_METRICS_ONE_LINE_TOP_IMAGE_OFFSET_Y = -372.57040148389;
const HORIZON_METRICS_ONE_LINE_BOUNDARY_Y_RATIO = 771.71484375 / 1080;
const HORIZON_METRICS_ONE_LINE_STRIP_Y_RATIO = 780.28515625 / 1080;
const HORIZON_METRICS_ONE_LINE_DESCRIPTION_BOTTOM = 80;

const HORIZON_BOUNDARY_LINE_WIDTH_RATIO = 822.8571166992188 / 1920;
const HORIZON_BOUNDARY_LINE_HEIGHT = 8.571428298950195;
const HORIZON_STRIP_OFFSET_X = -77.17822265625;
const HORIZON_STRIP_WIDTH_RATIO = 625.7310180664062 / 1920;
const HORIZON_STRIP_HEIGHT_RATIO = 77.14286041259766 / 1080;

const HORIZON_DESC_FONT_SIZE = 14;
const HORIZON_DESC_LINE_HEIGHT = 1.4;
const HORIZON_DESC_MAX_WIDTH = 323;
const HORIZON_DESC_PANEL_PADDING_TOP = 65;
const HORIZON_DESC_PANEL_PADDING_BOTTOM = 65;

const ASCII_FIGMA_VARIANTS: Record<string, AsciiVariant> = {
  blue: {
    layers: [
      {
        // Figma node 8118:37779 (filters/rotation/opacity baked into export)
        src: "/textures/ascii-noise-blue-layer-a.png",
        rotation: 0,
        opacity: 1,
        scale: 2195 / 1920,
        offsetX: 51,
        offsetY: 19,
      },
      {
        // Figma node 8118:37780 (filters baked into export)
        src: "/textures/ascii-noise-blue-layer-b.png",
        rotation: 0,
        opacity: 1,
        scale: 2195 / 1920,
        offsetX: 420,
        offsetY: 62,
      },
    ],
    leftGradient: {
      xOffset: 0,
      yOffset: 0,
      widthRatio: 1183 / 1920,
      heightRatio: 1204 / 1080,
    },
  },
  "yellow-green": {
    layers: [
      {
        // Figma node 8127:12416 (Yellow ASCII Noise, filtered export)
        src: "/textures/ascii-noise-yellow-layer-a.png",
        rotation: 0,
        opacity: 1,
        scale: 2195 / 1920,
        offsetX: 51,
        offsetY: 19,
      },
      {
        // Figma node 8127:12417 (Yellow ASCII Noise, filtered export)
        src: "/textures/ascii-noise-yellow-layer-b.png",
        rotation: 0,
        opacity: 1,
        scale: 2195 / 1920,
        offsetX: 420,
        offsetY: 62,
      },
    ],
    leftGradient: {
      xOffset: -21,
      yOffset: -12.71484375,
      widthRatio: 1504.2857666015625 / 1920,
      heightRatio: 1204.2857666015625 / 1080,
    },
  },
  orange: {
    layers: [
      {
        // Figma node 8127:12432 (Orange ASCII Noise, filtered export)
        src: "/textures/ascii-noise-orange-layer-a.png",
        rotation: 0,
        opacity: 1,
        scale: 2195 / 1920,
        offsetX: 51,
        offsetY: 19,
      },
      {
        // Figma node 8127:12433 (Orange ASCII Noise, filtered export)
        src: "/textures/ascii-noise-orange-layer-b.png",
        rotation: 0,
        opacity: 1,
        scale: 2195 / 1920,
        offsetX: 420,
        offsetY: 62,
      },
    ],
    leftGradient: {
      xOffset: -21,
      yOffset: -12.71484375,
      widthRatio: 1504.2857666015625 / 1920,
      heightRatio: 1204.2857666015625 / 1080,
    },
  },
};

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function measureWrappedTextLines(
  text: string,
  maxWidth: number,
  fontSize: number,
): number {
  if (!text.trim()) return 0;
  if (typeof document === "undefined") return 1;

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return 1;

  ctx.font = `${fontSize}px Inter`;

  const paragraphs = text.split("\n");
  let lines = 0;

  for (const paragraph of paragraphs) {
    if (paragraph.length === 0) {
      lines += 1;
      continue;
    }

    let currentLine = "";
    let paragraphLines = 1;

    for (const char of paragraph) {
      const candidate = currentLine + char;
      if (ctx.measureText(candidate).width <= maxWidth || currentLine.length === 0) {
        currentLine = candidate;
      } else {
        paragraphLines += 1;
        currentLine = char;
      }
    }

    lines += paragraphLines;
  }

  return lines;
}

export const CoverRenderer = forwardRef<HTMLDivElement, CoverRendererProps>(
  function CoverRenderer({ width = 1920, height = 1080 }, ref) {
    const state = useCoverState();
    const template = getTemplate(state.templateId);
    const background = getBackground(state.backgroundPreset);
    const color = getColor(state.colorPreset);
    const logoTop = (height * 44) / 1080;
    const logoLeft = (width * 52.21) / 1920;
    const logoScale = width / 448;
    const logoWidth = 47 * logoScale;
    const logoHeight = 16 * logoScale;

    const isTextureBackground = template.supportedBackgrounds === "texture";
    const isGradientBackground = template.supportedBackgrounds === "gradient";
    const isHorizon = isTextureBackground && background.id === "horizon";
    const isAsciiNoise = isTextureBackground && background.id === "ascii-1";
    const isDotMatrix = isTextureBackground && background.id === "dot-matrix";
    const isOrganic = isTextureBackground && background.id === "organic";
    const isWarmCodeBackgroundAsset = Boolean(
      isGradientBackground &&
      template.id === "code-highlight" &&
      background.id === "warm" &&
      background.renderSrc,
    );
    const isMetricsTemplate = template.id === "metrics-stat";
    const asciiVariant = isAsciiNoise ? ASCII_FIGMA_VARIANTS[state.colorPreset] : undefined;
    const horizonVariant = isHorizon
      ? HORIZON_VARIANTS[state.colorPreset] ?? HORIZON_VARIANTS.blue
      : undefined;
    const dotMatrixVariant = isDotMatrix
      ? DOT_MATRIX_VARIANTS[state.colorPreset] ?? DOT_MATRIX_VARIANTS.blue
      : undefined;
    const organicVariant = isOrganic
      ? ORGANIC_VARIANTS[state.colorPreset] ?? ORGANIC_VARIANTS.blue
      : undefined;
    const hasDescriptionField = Boolean(template.fields.description);
    const hasDescriptionText = state.description.trim().length > 0;
    const isHorizonWithDescription = Boolean(
      isHorizon && horizonVariant && hasDescriptionField && hasDescriptionText,
    );

    const descriptionFontSize = HORIZON_DESC_FONT_SIZE * (width / 448);
    const descriptionLineHeightPx = descriptionFontSize * HORIZON_DESC_LINE_HEIGHT;
    const descriptionLineCount = isHorizonWithDescription
      ? clamp(
          measureWrappedTextLines(
            state.description,
            HORIZON_DESC_MAX_WIDTH * (width / 448),
            descriptionFontSize,
          ),
          1,
          3,
        )
      : 0;
    const shouldUseHorizonMetricsOneLineFrame = Boolean(
      isHorizon &&
      horizonVariant &&
      isMetricsTemplate &&
      hasDescriptionText &&
      descriptionLineCount === 1,
    );
    const shouldUseHorizonDescriptionLayout = Boolean(
      isHorizonWithDescription && !shouldUseHorizonMetricsOneLineFrame,
    );
    const shouldUseHorizonNoDescriptionAsset = Boolean(
      isHorizon && horizonVariant && !shouldUseHorizonDescriptionLayout && !shouldUseHorizonMetricsOneLineFrame,
    );
    const descriptionTextHeight = descriptionLineCount * descriptionLineHeightPx;
    const panelPaddingTop = (height * HORIZON_DESC_PANEL_PADDING_TOP) / 1080;
    const panelPaddingBottom = (height * HORIZON_DESC_PANEL_PADDING_BOTTOM) / 1080;
    const minBottomPanelHeight = descriptionLineHeightPx + panelPaddingTop + panelPaddingBottom;
    const maxBottomPanelHeight = descriptionLineHeightPx * 3 + panelPaddingTop + panelPaddingBottom;
    const bottomPanelHeight = shouldUseHorizonDescriptionLayout
      ? clamp(
          descriptionTextHeight + panelPaddingTop + panelPaddingBottom,
          minBottomPanelHeight,
          maxBottomPanelHeight,
        )
      : 0;
    const boundaryY = height - bottomPanelHeight;
    const oneLineBoundaryY = height * HORIZON_METRICS_ONE_LINE_BOUNDARY_Y_RATIO;
    const horizonBoundaryLineHeight = (height * HORIZON_BOUNDARY_LINE_HEIGHT) / 1080;
    const horizonBoundaryLineWidth = width * HORIZON_BOUNDARY_LINE_WIDTH_RATIO;
    const horizonBoundaryColor = state.colorPreset === "blue" ? color.accentDark : color.overlay;
    const horizonStripX = (width * HORIZON_STRIP_OFFSET_X) / 1920;
    const horizonStripY = boundaryY + horizonBoundaryLineHeight;
    const oneLineHorizonStripY = height * HORIZON_METRICS_ONE_LINE_STRIP_Y_RATIO;
    const horizonStripWidth = width * HORIZON_STRIP_WIDTH_RATIO;
    const horizonStripHeight = height * HORIZON_STRIP_HEIGHT_RATIO;
    const horizonTopImageX = (width * HORIZON_TOP_IMAGE_OFFSET_X) / 1920;
    const horizonTopImageY = (height * HORIZON_TOP_IMAGE_OFFSET_Y) / 1080;
    const horizonOneLineTopImageY = (height * HORIZON_METRICS_ONE_LINE_TOP_IMAGE_OFFSET_Y) / 1080;
    const horizonTopImageWidth = width * HORIZON_TOP_IMAGE_SCALE_X;
    const horizonTopImageHeight = height * HORIZON_TOP_IMAGE_SCALE_Y;
    const metricsOneLineDescriptionBottom =
      (height * HORIZON_METRICS_ONE_LINE_DESCRIPTION_BOTTOM) / 1080;

    const textureLayers = asciiVariant?.layers ?? background.layers ?? [];
    const leftGradientX = asciiVariant ? (width * asciiVariant.leftGradient.xOffset) / 1920 : 0;
    const leftGradientY = asciiVariant ? (height * asciiVariant.leftGradient.yOffset) / 1080 : 0;
    const leftGradientWidth = asciiVariant ? width * asciiVariant.leftGradient.widthRatio : width * 0.78;
    const leftGradientHeight = asciiVariant ? height * asciiVariant.leftGradient.heightRatio : height;

    const contentProps = {
      state,
      color,
      width,
      height,
    };

    return (
      <div
        ref={ref}
        style={{
          width,
          height,
          position: "relative",
          overflow: "hidden",
          backgroundColor: "#070708",
          fontFamily: "'JetBrains Mono', monospace",
        }}
      >
        {isTextureBackground ? (
          <>
            {isHorizon && horizonVariant ? (
              shouldUseHorizonMetricsOneLineFrame ? (
                <>
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      backgroundColor: "#070708",
                    }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      left: 0,
                      top: 0,
                      width,
                      height: oneLineBoundaryY,
                      overflow: "hidden",
                    }}
                  >
                    <img
                      src={horizonVariant.metricsOneLineTopFieldSrc}
                      alt=""
                      style={{
                        position: "absolute",
                        left: horizonTopImageX,
                        top: horizonOneLineTopImageY,
                        width: horizonTopImageWidth,
                        height: horizonTopImageHeight,
                        objectFit: "cover",
                        display: "block",
                      }}
                    />
                    <div
                      style={{
                        position: "absolute",
                        inset: 0,
                        backgroundColor: color.overlay,
                        mixBlendMode: "multiply",
                      }}
                    />
                  </div>
                  <div
                    style={{
                      position: "absolute",
                      left: 0,
                      top: oneLineBoundaryY,
                      width: horizonBoundaryLineWidth,
                      height: horizonBoundaryLineHeight,
                      backgroundColor: horizonBoundaryColor,
                    }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      left: horizonStripX,
                      top: oneLineHorizonStripY,
                      width: horizonStripWidth,
                      height: horizonStripHeight,
                    }}
                  >
                    <img
                      src={horizonVariant.metricsOneLineStripSrc}
                      alt=""
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        display: "block",
                      }}
                    />
                  </div>
                </>
              ) : shouldUseHorizonDescriptionLayout ? (
                <>
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      backgroundColor: "#070708",
                    }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      left: 0,
                      top: 0,
                      width,
                      height: boundaryY,
                      overflow: "hidden",
                    }}
                  >
                    <img
                      src={horizonVariant.topFieldSrc}
                      alt=""
                      style={{
                        position: "absolute",
                        left: horizonTopImageX,
                        top: horizonTopImageY,
                        width: horizonTopImageWidth,
                        height: horizonTopImageHeight,
                        objectFit: "cover",
                        display: "block",
                      }}
                    />
                    <div
                      style={{
                        position: "absolute",
                        inset: 0,
                        backgroundColor: color.overlay,
                        mixBlendMode: "multiply",
                      }}
                    />
                  </div>
                  <div
                    style={{
                      position: "absolute",
                      left: 0,
                      top: boundaryY,
                      width: horizonBoundaryLineWidth,
                      height: horizonBoundaryLineHeight,
                      backgroundColor: horizonBoundaryColor,
                    }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      left: horizonStripX,
                      top: horizonStripY,
                      width: horizonStripWidth,
                      height: horizonStripHeight,
                    }}
                  >
                    <img
                      src={horizonVariant.stripSrc}
                      alt=""
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        display: "block",
                      }}
                    />
                  </div>
                </>
              ) : (
                <img
                  src={horizonVariant.noDescriptionFrameSrc}
                  alt=""
                  style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    display: "block",
                  }}
                />
              )
            ) : isDotMatrix && dotMatrixVariant ? (
              <img
                src={dotMatrixVariant.frameSrc}
                alt=""
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  display: "block",
                }}
              />
            ) : isOrganic && organicVariant ? (
              <img
                src={organicVariant.frameSrc}
                alt=""
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  display: "block",
                }}
              />
            ) : (
              <>
                {/* Layer 1: Texture images — centered, sized by scale, offset from center */}
                {textureLayers.map((layer, i) => (
                  <div
                    key={i}
                    style={{
                      position: "absolute",
                      left: "50%",
                      top: "50%",
                      transform: `translate(calc(-50% + ${layer.offsetX ?? 0}px), calc(-50% + ${layer.offsetY ?? 0}px))${layer.rotation ? ` rotate(${layer.rotation}deg)` : ""}`,
                      width: (layer.scale ?? 1) * width,
                      height: (layer.scale ?? 1) * height,
                      opacity: layer.opacity,
                      mixBlendMode: (layer.blendMode as React.CSSProperties["mixBlendMode"]) ?? "normal",
                    }}
                  >
                    <img
                      src={layer.src}
                      alt=""
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        display: "block",
                      }}
                    />
                  </div>
                ))}

                {/* Layer 2: Left-to-right gradient — Figma: from black at 47% to transparent at 95% */}
                <div
                  style={{
                    position: "absolute",
                    left: leftGradientX,
                    top: leftGradientY,
                    width: leftGradientWidth,
                    height: leftGradientHeight,
                    background: "linear-gradient(90deg, #000000 47.28%, rgba(0,0,0,0) 94.93%)",
                  }}
                />

                {/* Layer 3: Color overlay — mix-blend-mode: multiply */}
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    backgroundColor: color.overlay,
                    mixBlendMode: "multiply",
                  }}
                />
              </>
            )}
          </>
        ) : (
          /* Gradient background for code archetype */
          isWarmCodeBackgroundAsset ? (
            <img
              src={background.renderSrc}
              alt=""
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                objectFit: "cover",
                display: "block",
              }}
            />
          ) : (
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: background.gradient ?? "linear-gradient(180deg, #0d1137 8.12%, #263364 45.83%, #4758b0 100%)",
              }}
            />
          )
        )}

        {/* Layer 4: Diagonal shimmer — exact Figma gradient angle */}
        {!shouldUseHorizonNoDescriptionAsset && !isDotMatrix && !isOrganic && !isWarmCodeBackgroundAsset && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "linear-gradient(147.57deg, rgba(255,255,255,0.1) 1.71%, rgba(255,255,255,0) 43.79%)",
            }}
          />
        )}

        {/* Layer 5: Content */}
        {state.templateId === "title-editorial" && <TitleEditorial {...contentProps} />}
        {state.templateId === "co-brand" && <CoBrand {...contentProps} />}
        {state.templateId === "metrics-stat" && (
          <MetricsStat
            {...contentProps}
            horizonMetricsOneLineDescription={shouldUseHorizonMetricsOneLineFrame}
            horizonMetricsOneLineDescriptionBottom={metricsOneLineDescriptionBottom}
          />
        )}
        {state.templateId === "code-highlight" && <CodeHighlight {...contentProps} />}

        {state.templateId !== "co-brand" && state.showLogo && (
          <UnkeyLogo
            width={logoWidth}
            height={logoHeight}
            style={{
              position: "absolute",
              top: logoTop,
              left: logoLeft,
              pointerEvents: "none",
            }}
          />
        )}
      </div>
    );
  },
);
