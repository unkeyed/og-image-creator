import type { CoverState } from "@/hooks/useCoverState";
import type { ColorPreset } from "@/data/colors";

interface Props {
  state: CoverState;
  color: ColorPreset;
  width: number;
  height: number;
}

interface TokenSpan {
  text: string;
  color: string;
}

const SYN = {
  keyword: "#92a4ea",
  string: "#21d29d",
  comment: "#777a88",
  default: "#c7c9d1",
  punctuation: "#9194a1",
  number: "#e8a86e",
  lineNumber: "#777a88",
  editorBg: "#0b0c0e",
  editorBorder: "#2e3038",
  fileLabelText: "#e3e4e9",
};

function tokenizeLine(line: string): TokenSpan[] {
  const tokens: TokenSpan[] = [];
  let rest = line;

  while (rest.length > 0) {
    const commentMatch = rest.match(/^(\/\/.*)$/);
    if (commentMatch) {
      tokens.push({ text: commentMatch[1], color: SYN.comment });
      break;
    }

    const stringMatch = rest.match(
      /^("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)/,
    );
    if (stringMatch) {
      tokens.push({ text: stringMatch[1], color: SYN.string });
      rest = rest.slice(stringMatch[1].length);
      continue;
    }

    const keywordMatch = rest.match(
      /^(const|let|var|function|return|if|else|for|while|do|switch|case|break|continue|new|this|class|import|export|from|default|async|await|try|catch|throw|typeof|instanceof|in|of|true|false|null|undefined|void|remaining|apiId)\b/,
    );
    if (keywordMatch) {
      tokens.push({ text: keywordMatch[1], color: SYN.keyword });
      rest = rest.slice(keywordMatch[1].length);
      continue;
    }

    const numberMatch = rest.match(/^(\d+(\.\d+)?)/);
    if (numberMatch) {
      tokens.push({ text: numberMatch[1], color: SYN.number });
      rest = rest.slice(numberMatch[1].length);
      continue;
    }

    const punctMatch = rest.match(/^([{}()\[\];:,.<>=!&|?+\-*/~^%@#])/);
    if (punctMatch) {
      tokens.push({ text: punctMatch[1], color: SYN.punctuation });
      rest = rest.slice(1);
      continue;
    }

    const wsMatch = rest.match(/^(\s+)/);
    if (wsMatch) {
      tokens.push({ text: wsMatch[1], color: SYN.default });
      rest = rest.slice(wsMatch[1].length);
      continue;
    }

    const idMatch = rest.match(/^(\w+)/);
    if (idMatch) {
      tokens.push({ text: idMatch[1], color: SYN.default });
      rest = rest.slice(idMatch[1].length);
      continue;
    }

    tokens.push({ text: rest[0], color: SYN.default });
    rest = rest.slice(1);
  }

  return tokens;
}

export function CodeHighlight({ state, color, width }: Props) {
  const S = width / 448;

  const codeLines = (state.code || "").split("\n").slice(0, 8);
  const filename = state.codeFilename || "index.ts";

  const panelW = 325.67 * S;
  const tabH = 38.8 * S;
  const fontSize = 10.2 * S;
  const lineH = 14.56 * S;
  const gutterW = 28.3 * S;
  const iconHeight = 12.94 * S;
  const iconWidth = (iconHeight * 49) / 56;

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      {/* Code panel: centered in full canvas */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div style={{ width: panelW, backgroundColor: SYN.editorBg, overflow: "hidden" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              height: tabH,
              borderBottom: `2px solid ${SYN.editorBorder}`,
              padding: `0 ${9.7 * S}px`,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 3.2 * S, paddingLeft: 4 * S }}>
              <img
                src="/icons/code-highlight-file-icon.svg"
                alt=""
                style={{
                  width: iconWidth,
                  height: iconHeight,
                  display: "block",
                  flexShrink: 0,
                }}
              />
              <span
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontWeight: 500,
                  fontSize: 11.3 * S,
                  lineHeight: `${16.2 * S}px`,
                  letterSpacing: `${-0.26 * S}px`,
                  color: SYN.fileLabelText,
                }}
              >
                {filename}
              </span>
            </div>
          </div>

          <div style={{ padding: `${4.2 * S}px 0 ${7.3 * S}px 0` }}>
            {codeLines.map((line, i) => (
              <div key={i} style={{ display: "flex", alignItems: "flex-start" }}>
                <div
                  style={{
                    width: gutterW,
                    flexShrink: 0,
                    textAlign: "right",
                    padding: `${0.81 * S}px ${8.1 * S}px`,
                  }}
                >
                  <span
                    style={{
                      fontFamily: "'JetBrains Mono', monospace",
                      fontWeight: 400,
                      fontSize,
                      lineHeight: `${lineH}px`,
                      color: SYN.lineNumber,
                    }}
                  >
                    {i + 1}
                  </span>
                </div>
                <div style={{ padding: `0 ${9.7 * S}px`, overflow: "hidden", flex: 1 }}>
                  <span
                    style={{
                      fontFamily: "'JetBrains Mono', monospace",
                      fontWeight: 400,
                      fontSize,
                      lineHeight: `${lineH}px`,
                      whiteSpace: "pre",
                    }}
                  >
                    {tokenizeLine(line).map((token, j) => (
                      <span key={j} style={{ color: token.color }}>
                        {token.text}
                      </span>
                    ))}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
