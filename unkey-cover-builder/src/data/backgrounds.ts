export interface TextureLayer {
  src: string;
  rotation: number;
  opacity: number;
  blendMode?: string;
  scale?: number;
  /** Pixel offset from center at 1920x1080 */
  offsetX?: number;
  /** Pixel offset from center at 1920x1080 */
  offsetY?: number;
}

export interface BackgroundPreset {
  id: string;
  name: string;
  type: "texture" | "gradient";
  layers?: TextureLayer[];
  thumbnailSrc?: string;
  gradient?: string;
  renderSrc?: string;
  allowedTemplateIds?: string[];
}

// Figma at 448×252 scales to 1920×1080 by ~4.286x.
// All offsets converted to 1920×1080 pixel space.
const S = 1920 / 448;

export const textureBackgrounds: BackgroundPreset[] = [
  {
    id: "ascii-1",
    name: "ASCII Noise",
    type: "texture",
    thumbnailSrc: "/thumbnails/backgrounds/ascii-noise.png",
    layers: [
      {
        // Figma: ascii-depth-export (24) 2, rotated 180°, opacity 50%
        // At 448w: 512×287, offset (12, 4.5) from center
        src: "/textures/ascii-noise-1.png",
        rotation: 180,
        opacity: 0.5,
        scale: 512 / 448, // ~1.14
        offsetX: Math.round(12 * S),  // ~51
        offsetY: Math.round(4.5 * S), // ~19
      },
      {
        // Figma: ascii-depth-export (24) 1, no rotation
        // At 448w: 512×287, offset (98, 14.5) from center
        src: "/textures/ascii-noise-1.png",
        rotation: 0,
        opacity: 1,
        scale: 512 / 448,
        offsetX: Math.round(98 * S),   // ~420
        offsetY: Math.round(14.5 * S), // ~62
      },
    ],
  },
  {
    id: "horizon",
    name: "Horizon",
    type: "texture",
    thumbnailSrc: "/thumbnails/backgrounds/horizon.png",
    allowedTemplateIds: ["co-brand", "metrics-stat"],
    layers: [
      {
        src: "/textures/horizon-blue-no-desc.png",
        rotation: 0,
        opacity: 1,
        scale: 1,
        offsetX: 0,
        offsetY: 0,
      },
    ],
  },
  {
    id: "dot-matrix",
    name: "Dot Matrix",
    type: "texture",
    thumbnailSrc: "/thumbnails/backgrounds/dot-matrix.png",
    layers: [
      {
        // Dot Matrix previews use the Figma-matched blue frame; runtime rendering
        // uses color-specific frame assets in CoverRenderer.
        src: "/textures/dot-matrix-blue.png",
        rotation: 0,
        opacity: 1,
        scale: 1,
        offsetX: 0,
        offsetY: 0,
      },
    ],
  },
  {
    id: "organic",
    name: "Organic",
    type: "texture",
    thumbnailSrc: "/thumbnails/backgrounds/organic.png",
    layers: [
      {
        // Organic preview uses the Figma-matched blue frame; runtime rendering
        // uses color-specific frame assets in CoverRenderer.
        src: "/textures/organic-blue.png",
        rotation: 0,
        opacity: 1,
        scale: 1,
        offsetX: 0,
        offsetY: 0,
      },
    ],
  },
];

export const codeGradients: BackgroundPreset[] = [
  {
    id: "deep-blue",
    name: "Deep Blue",
    type: "gradient",
    gradient:
      "linear-gradient(180deg, #0d1137 8.12%, #263364 45.83%, #4758b0 100%)",
  },
  {
    id: "warm",
    name: "Warm",
    type: "gradient",
    renderSrc: "/backgrounds/code-warm.png",
    gradient:
      "linear-gradient(180deg, #1d1816 8.12%, #68312c 45.83%, #c7a86b 100%)",
  },
];

export function getBackground(id: string): BackgroundPreset {
  const all = [...textureBackgrounds, ...codeGradients];
  return all.find((b) => b.id === id) ?? textureBackgrounds[0];
}

export function getBackgroundOptions(
  mode: "texture" | "gradient",
  templateId: string,
): BackgroundPreset[] {
  const options = mode === "texture" ? textureBackgrounds : codeGradients;
  return options.filter((option) =>
    option.allowedTemplateIds
      ? option.allowedTemplateIds.includes(templateId)
      : true,
  );
}

export function isBackgroundAllowedForTemplate(
  backgroundId: string,
  mode: "texture" | "gradient",
  templateId: string,
): boolean {
  return getBackgroundOptions(mode, templateId).some((option) => option.id === backgroundId);
}
