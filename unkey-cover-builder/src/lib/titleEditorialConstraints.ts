export type TitleEditorialEditableField = "title" | "description";

interface MeasureOptions {
  fontFamily: string;
  fontSize: number;
  fontWeight: number;
  maxWidth: number;
  letterSpacing: number;
}

interface ApplyConstraintsInput {
  title: string;
  description: string;
  activeField?: TitleEditorialEditableField | null;
  descriptionMaxChars?: number;
  scale?: number;
}

interface WrappedLine {
  end: number;
}

export interface TitleEditorialConstraintResult {
  title: string;
  description: string;
  titleLineCount: number;
  descriptionLineCount: number;
  wasTruncated: boolean;
}

export const TITLE_EDITORIAL_TITLE_MAX_CHARS = 30;
const TITLE_EDITORIAL_DESCRIPTION_MAX_CHARS = 80;
const TITLE_EDITORIAL_MAX_LINES = 3;
const TITLE_EDITORIAL_COMBINED_CLAMP_LINES = 2;
const DEFAULT_MEASURE_SCALE = 1920 / 448;
const TITLE_BASE_FONT_SIZE = 34;
const TITLE_BASE_MAX_WIDTH = 260;
const TITLE_BASE_LETTER_SPACING = -0.68;
const DESCRIPTION_BASE_FONT_SIZE = 14;
const DESCRIPTION_BASE_MAX_WIDTH = 209;
const DESCRIPTION_BASE_LETTER_SPACING = -0.35;

function clampChars(value: string, maxChars: number): string {
  return value.slice(0, maxChars);
}

function createTitleMeasureOptions(scale: number): MeasureOptions {
  return {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: TITLE_BASE_FONT_SIZE * scale,
    fontWeight: 400,
    maxWidth: TITLE_BASE_MAX_WIDTH * scale,
    letterSpacing: TITLE_BASE_LETTER_SPACING * scale,
  };
}

function createDescriptionMeasureOptions(scale: number): MeasureOptions {
  return {
    fontFamily: "'Inter', sans-serif",
    fontSize: DESCRIPTION_BASE_FONT_SIZE * scale,
    fontWeight: 400,
    maxWidth: DESCRIPTION_BASE_MAX_WIDTH * scale,
    letterSpacing: DESCRIPTION_BASE_LETTER_SPACING * scale,
  };
}

function createMeasureContext(options: MeasureOptions): CanvasRenderingContext2D | null {
  if (typeof document === "undefined") {
    return null;
  }

  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) {
    return null;
  }

  context.font = `${options.fontWeight} ${options.fontSize}px ${options.fontFamily}`;
  return context;
}

function measureTextWidth(
  text: string,
  options: MeasureOptions,
  context: CanvasRenderingContext2D | null,
): number {
  if (text.length === 0) return 0;

  const letterSpacingWidth = Math.max(text.length - 1, 0) * options.letterSpacing;

  if (!context) {
    const approximateGlyphWidth = options.fontSize * 0.58;
    return text.length * approximateGlyphWidth + letterSpacingWidth;
  }

  return context.measureText(text).width + letterSpacingWidth;
}

function isBreakOpportunity(char: string): boolean {
  return char === " " || char === "\t";
}

function wrapParagraphLines(
  paragraph: string,
  paragraphStart: number,
  options: MeasureOptions,
  context: CanvasRenderingContext2D | null,
  lines: WrappedLine[],
) {
  let lineStart = 0;

  while (lineStart < paragraph.length) {
    let index = lineStart;
    let lastBreakIndex = -1;

    while (index < paragraph.length) {
      const candidateEnd = index + 1;
      const candidate = paragraph.slice(lineStart, candidateEnd);
      const fits = measureTextWidth(candidate, options, context) <= options.maxWidth;

      if (fits || index === lineStart) {
        if (isBreakOpportunity(paragraph[index])) {
          lastBreakIndex = candidateEnd;
        }
        index = candidateEnd;
      } else {
        break;
      }
    }

    if (index >= paragraph.length) {
      lines.push({ end: paragraphStart + paragraph.length });
      break;
    }

    const lineEnd = lastBreakIndex > lineStart ? lastBreakIndex : index;
    lines.push({ end: paragraphStart + lineEnd });
    lineStart = lineEnd;
  }
}

function wrapTextLines(text: string, options: MeasureOptions): WrappedLine[] {
  if (text.length === 0) return [];

  const context = createMeasureContext(options);
  const lines: WrappedLine[] = [];
  let paragraphStart = 0;

  while (paragraphStart <= text.length) {
    const newlineIndex = text.indexOf("\n", paragraphStart);
    const paragraphEnd = newlineIndex === -1 ? text.length : newlineIndex;
    const paragraph = text.slice(paragraphStart, paragraphEnd);

    if (paragraph.length === 0) {
      lines.push({ end: paragraphEnd });
    } else {
      wrapParagraphLines(paragraph, paragraphStart, options, context, lines);
    }

    if (newlineIndex === -1) {
      break;
    }

    paragraphStart = newlineIndex + 1;
  }

  return lines;
}

function measureWrappedLineCount(text: string, options: MeasureOptions): number {
  return wrapTextLines(text, options).length;
}

function truncateToMaxLines(text: string, maxLines: number, options: MeasureOptions): string {
  if (text.length === 0) return text;
  const wrappedLines = wrapTextLines(text, options);
  if (wrappedLines.length <= maxLines) return text;
  const lastVisibleLine = wrappedLines[maxLines - 1];
  if (!lastVisibleLine) return "";
  return text.slice(0, lastVisibleLine.end);
}

export function applyTitleEditorialConstraints({
  title,
  description,
  activeField,
  descriptionMaxChars = TITLE_EDITORIAL_DESCRIPTION_MAX_CHARS,
  scale = DEFAULT_MEASURE_SCALE,
}: ApplyConstraintsInput): TitleEditorialConstraintResult {
  const titleMeasureOptions = createTitleMeasureOptions(scale);
  const descriptionMeasureOptions = createDescriptionMeasureOptions(scale);
  const initialTitle = clampChars(title, TITLE_EDITORIAL_TITLE_MAX_CHARS);
  const initialDescription = clampChars(description, descriptionMaxChars);

  let nextTitle = truncateToMaxLines(
    initialTitle,
    TITLE_EDITORIAL_MAX_LINES,
    titleMeasureOptions,
  );
  let nextDescription = truncateToMaxLines(
    initialDescription,
    TITLE_EDITORIAL_MAX_LINES,
    descriptionMeasureOptions,
  );

  let titleLineCount = measureWrappedLineCount(nextTitle, titleMeasureOptions);
  let descriptionLineCount = measureWrappedLineCount(
    nextDescription,
    descriptionMeasureOptions,
  );

  if (titleLineCount >= TITLE_EDITORIAL_MAX_LINES && descriptionLineCount >= TITLE_EDITORIAL_MAX_LINES) {
    if (activeField === "description") {
      nextTitle = truncateToMaxLines(
        nextTitle,
        TITLE_EDITORIAL_COMBINED_CLAMP_LINES,
        titleMeasureOptions,
      );
    } else {
      nextDescription = truncateToMaxLines(
        nextDescription,
        TITLE_EDITORIAL_COMBINED_CLAMP_LINES,
        descriptionMeasureOptions,
      );
    }

    titleLineCount = measureWrappedLineCount(nextTitle, titleMeasureOptions);
    descriptionLineCount = measureWrappedLineCount(
      nextDescription,
      descriptionMeasureOptions,
    );
  }

  return {
    title: nextTitle,
    description: nextDescription,
    titleLineCount,
    descriptionLineCount,
    wasTruncated: nextTitle !== title || nextDescription !== description,
  };
}
