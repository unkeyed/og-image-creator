export interface FieldDefinition {
  type: "text" | "textarea" | "code";
  required: boolean;
  maxChars: number;
  maxLines?: number;
  placeholder: string;
  label: string;
}

export interface TemplateDefaults {
  title: string;
  description: string;
  code: string;
  codeFilename: string;
  colorPreset: string;
  backgroundPreset: string;
}

export interface TemplateDefinition {
  id: string;
  label: string;
  description: string;
  fields: Record<string, FieldDefinition>;
  supportedBackgrounds: "texture" | "gradient";
  defaults: TemplateDefaults;
}

export const templates: TemplateDefinition[] = [
  {
    id: "title-editorial",
    label: "Title Editorial",
    description: "Title with optional description and accent bar",
    fields: {
      title: {
        type: "text",
        required: true,
        maxChars: 30,
        placeholder: "Rolling our own flow editor",
        label: "Title",
      },
      description: {
        type: "textarea",
        required: false,
        maxChars: 80,
        maxLines: 3,
        placeholder: "How we built a custom flow editor for our API gateway",
        label: "Description (optional)",
      },
    },
    supportedBackgrounds: "texture",
    defaults: {
      title: "Rolling our own flow editor",
      description: "How we built a custom node-based editor for our API gateway",
      code: "",
      codeFilename: "index.ts",
      colorPreset: "blue",
      backgroundPreset: "ascii-1",
    },
  },
  {
    id: "co-brand",
    label: "Co-brand / Partner",
    description: "Centered partnership with large partner name",
    fields: {
      title: {
        type: "text",
        required: true,
        maxChars: 12,
        placeholder: "tRPC",
        label: "Partner Name",
      },
    },
    supportedBackgrounds: "texture",
    defaults: {
      title: "tRPC",
      description: "",
      code: "",
      codeFilename: "",
      colorPreset: "blue",
      backgroundPreset: "ascii-1",
    },
  },
  {
    id: "metrics-stat",
    label: "Metrics / Stat",
    description: "Large number or metric as the focal point",
    fields: {
      title: {
        type: "text",
        required: true,
        maxChars: 8,
        placeholder: "$1.5M",
        label: "Metric",
      },
      description: {
        type: "text",
        required: false,
        maxChars: 50,
        placeholder: "API calls processed per day",
        label: "Description (optional)",
      },
    },
    supportedBackgrounds: "texture",
    defaults: {
      title: "$1.5M",
      description: "API calls processed per day",
      code: "",
      codeFilename: "",
      colorPreset: "orange",
      backgroundPreset: "dot-matrix",
    },
  },
  {
    id: "code-highlight",
    label: "Code Highlight",
    description: "Dark code editor panel with syntax highlighting",
    fields: {
      code: {
        type: "code",
        required: true,
        maxChars: 500,
        maxLines: 8,
        placeholder: `const { result } = await unkey.keys.verify({
  key: "sk_123",
  apiId: "api_abc",
});

if (result.valid) {
  // process request
}`,
        label: "Code",
      },
      codeFilename: {
        type: "text",
        required: false,
        maxChars: 30,
        placeholder: "index.ts",
        label: "Filename",
      },
    },
    supportedBackgrounds: "gradient",
    defaults: {
      title: "",
      description: "",
      code: `const { result } = await unkey.keys.verify({
  key: "sk_123",
  apiId: "api_abc",
});

if (result.valid) {
  // process request
}`,
      codeFilename: "index.ts",
      colorPreset: "blue",
      backgroundPreset: "deep-blue",
    },
  },
];

export function getTemplate(id: string): TemplateDefinition {
  return templates.find((t) => t.id === id) ?? templates[0];
}
