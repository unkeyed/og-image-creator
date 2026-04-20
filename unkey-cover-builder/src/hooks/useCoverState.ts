import {
  createContext,
  useContext,
  useReducer,
  type Dispatch,
  type ReactNode,
} from "react";
import React from "react";
import { templates, getTemplate } from "@/data/templates";
import { isBackgroundAllowedForTemplate } from "@/data/backgrounds";
import {
  applyTitleEditorialConstraints,
  type TitleEditorialEditableField,
} from "@/lib/titleEditorialConstraints";

interface TemplateScopedState {
  title: string;
  description: string;
  code: string;
  codeFilename: string;
  partnerIdentityMode: "text" | "logo";
  partnerLogoDataUrl: string | null;
  partnerLogoFilename: string | null;
  colorPreset: string;
  backgroundPreset: string;
  showLogo: boolean;
  customBgDataUrl: string | null;
  lastEditedTextField: TitleEditorialEditableField | null;
}

export interface CoverState extends TemplateScopedState {
  templateId: string;
  stateByTemplate: Partial<Record<string, TemplateScopedState>>;
}

export type CoverAction =
  | { type: "SET_TEMPLATE"; templateId: string }
  | { type: "SET_TITLE"; value: string }
  | { type: "SET_DESCRIPTION"; value: string }
  | { type: "SET_CODE"; value: string }
  | { type: "SET_CODE_FILENAME"; value: string }
  | { type: "SET_PARTNER_MODE"; value: "text" | "logo" }
  | { type: "SET_PARTNER_LOGO"; value: string | null }
  | { type: "SET_PARTNER_LOGO_FILENAME"; value: string | null }
  | { type: "SET_COLOR"; value: string }
  | { type: "SET_BACKGROUND"; value: string }
  | { type: "SET_SHOW_LOGO"; value: boolean }
  | { type: "SET_CUSTOM_BG"; value: string | null };

function clamp(value: string, maxChars: number): string {
  return value.slice(0, maxChars);
}

function getActiveTemplateScopedState(state: CoverState): TemplateScopedState {
  return {
    title: state.title,
    description: state.description,
    code: state.code,
    codeFilename: state.codeFilename,
    partnerIdentityMode: state.partnerIdentityMode,
    partnerLogoDataUrl: state.partnerLogoDataUrl,
    partnerLogoFilename: state.partnerLogoFilename,
    colorPreset: state.colorPreset,
    backgroundPreset: state.backgroundPreset,
    showLogo: state.showLogo,
    customBgDataUrl: state.customBgDataUrl,
    lastEditedTextField: state.lastEditedTextField,
  };
}

function sanitizeTemplateScopedState(
  templateId: string,
  scopedState: TemplateScopedState,
): TemplateScopedState {
  const template = getTemplate(templateId);
  const titleMaxChars = template.fields.title?.maxChars ?? 50;
  const descriptionMaxChars = template.fields.description?.maxChars ?? 80;
  const codeMaxChars = template.fields.code?.maxChars ?? 500;
  const codeFilenameMaxChars = 30;

  let title = clamp(scopedState.title, titleMaxChars);
  let description = clamp(scopedState.description, descriptionMaxChars);

  if (templateId === "title-editorial") {
    const constrained = applyTitleEditorialConstraints({
      title,
      description,
      activeField: scopedState.lastEditedTextField,
      descriptionMaxChars,
    });
    title = constrained.title;
    description = constrained.description;
  }

  const backgroundPreset = isBackgroundAllowedForTemplate(
    scopedState.backgroundPreset,
    template.supportedBackgrounds,
    templateId,
  )
    ? scopedState.backgroundPreset
    : template.defaults.backgroundPreset;

  return {
    ...scopedState,
    title,
    description,
    code: clamp(scopedState.code, codeMaxChars),
    codeFilename: scopedState.codeFilename.slice(0, codeFilenameMaxChars),
    partnerLogoFilename: scopedState.partnerLogoDataUrl
      ? scopedState.partnerLogoFilename
      : null,
    backgroundPreset,
  };
}

function createTemplateScopedDefaults(templateId: string): TemplateScopedState {
  const template = getTemplate(templateId);

  return sanitizeTemplateScopedState(templateId, {
    title: template.defaults.title,
    description: template.defaults.description,
    code: template.defaults.code,
    codeFilename: template.defaults.codeFilename,
    partnerIdentityMode: "text",
    partnerLogoDataUrl: null,
    partnerLogoFilename: null,
    colorPreset: template.defaults.colorPreset,
    backgroundPreset: template.defaults.backgroundPreset,
    showLogo: false,
    customBgDataUrl: null,
    lastEditedTextField: null,
  });
}

function applyActiveTemplateUpdate(
  state: CoverState,
  updater: (currentScopedState: TemplateScopedState, templateId: string) => TemplateScopedState,
): CoverState {
  const currentTemplateId = state.templateId;
  const currentScopedState = getActiveTemplateScopedState(state);
  const updatedScopedState = sanitizeTemplateScopedState(
    currentTemplateId,
    updater(currentScopedState, currentTemplateId),
  );

  return {
    ...state,
    ...updatedScopedState,
    stateByTemplate: {
      ...state.stateByTemplate,
      [currentTemplateId]: updatedScopedState,
    },
  };
}

const firstTemplate = templates[0];
const firstTemplateDefaults = createTemplateScopedDefaults(firstTemplate.id);

export const initialState: CoverState = {
  templateId: firstTemplate.id,
  ...firstTemplateDefaults,
  stateByTemplate: {
    [firstTemplate.id]: firstTemplateDefaults,
  },
};

function coverReducer(state: CoverState, action: CoverAction): CoverState {
  switch (action.type) {
    case "SET_TEMPLATE": {
      if (action.templateId === state.templateId) {
        return state;
      }

      const currentTemplateId = state.templateId;
      const currentScopedState = sanitizeTemplateScopedState(
        currentTemplateId,
        getActiveTemplateScopedState(state),
      );
      const stateByTemplateWithCurrent = {
        ...state.stateByTemplate,
        [currentTemplateId]: currentScopedState,
      };

      const nextScopedState = sanitizeTemplateScopedState(
        action.templateId,
        stateByTemplateWithCurrent[action.templateId] ??
          createTemplateScopedDefaults(action.templateId),
      );

      return {
        ...state,
        templateId: action.templateId,
        ...nextScopedState,
        stateByTemplate: {
          ...stateByTemplateWithCurrent,
          [action.templateId]: nextScopedState,
        },
      };
    }
    case "SET_TITLE":
      return applyActiveTemplateUpdate(state, (currentScopedState, templateId) => {
        const template = getTemplate(templateId);
        if (templateId === "title-editorial") {
          const constrained = applyTitleEditorialConstraints({
            title: action.value,
            description: currentScopedState.description,
            activeField: "title",
            descriptionMaxChars: template.fields.description?.maxChars ?? 80,
          });
          return {
            ...currentScopedState,
            title: constrained.title,
            description: constrained.description,
            lastEditedTextField: "title",
          };
        }

        return {
          ...currentScopedState,
          title: clamp(action.value, template.fields.title?.maxChars ?? 50),
          lastEditedTextField: "title",
        };
      });
    case "SET_DESCRIPTION":
      return applyActiveTemplateUpdate(state, (currentScopedState, templateId) => {
        const template = getTemplate(templateId);
        if (templateId === "title-editorial") {
          const constrained = applyTitleEditorialConstraints({
            title: currentScopedState.title,
            description: action.value,
            activeField: "description",
            descriptionMaxChars: template.fields.description?.maxChars ?? 80,
          });
          return {
            ...currentScopedState,
            title: constrained.title,
            description: constrained.description,
            lastEditedTextField: "description",
          };
        }

        return {
          ...currentScopedState,
          description: clamp(action.value, template.fields.description?.maxChars ?? 80),
          lastEditedTextField: "description",
        };
      });
    case "SET_CODE":
      return applyActiveTemplateUpdate(state, (currentScopedState, templateId) => {
        const template = getTemplate(templateId);
        return {
          ...currentScopedState,
          code: clamp(action.value, template.fields.code?.maxChars ?? 500),
        };
      });
    case "SET_CODE_FILENAME":
      return applyActiveTemplateUpdate(state, (currentScopedState) => ({
        ...currentScopedState,
        codeFilename: action.value.slice(0, 30),
      }));
    case "SET_PARTNER_MODE":
      return applyActiveTemplateUpdate(state, (currentScopedState) => ({
        ...currentScopedState,
        partnerIdentityMode: action.value,
      }));
    case "SET_PARTNER_LOGO":
      return applyActiveTemplateUpdate(state, (currentScopedState) => ({
        ...currentScopedState,
        partnerLogoDataUrl: action.value,
        partnerLogoFilename: action.value ? currentScopedState.partnerLogoFilename : null,
      }));
    case "SET_PARTNER_LOGO_FILENAME":
      return applyActiveTemplateUpdate(state, (currentScopedState) => ({
        ...currentScopedState,
        partnerLogoFilename: action.value,
      }));
    case "SET_COLOR":
      return applyActiveTemplateUpdate(state, (currentScopedState) => ({
        ...currentScopedState,
        colorPreset: action.value,
      }));
    case "SET_BACKGROUND":
      return applyActiveTemplateUpdate(state, (currentScopedState, templateId) => {
        const template = getTemplate(templateId);
        if (
          !isBackgroundAllowedForTemplate(
            action.value,
            template.supportedBackgrounds,
            templateId,
          )
        ) {
          return currentScopedState;
        }

        return {
          ...currentScopedState,
          backgroundPreset: action.value,
        };
      });
    case "SET_SHOW_LOGO":
      return applyActiveTemplateUpdate(state, (currentScopedState) => ({
        ...currentScopedState,
        showLogo: action.value,
      }));
    case "SET_CUSTOM_BG":
      return applyActiveTemplateUpdate(state, (currentScopedState) => ({
        ...currentScopedState,
        customBgDataUrl: action.value,
      }));
    default:
      return state;
  }
}

const CoverStateContext = createContext<CoverState>(initialState);
const CoverDispatchContext = createContext<Dispatch<CoverAction>>(() => {});

export function CoverStateProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(coverReducer, initialState);
  return React.createElement(
    CoverStateContext.Provider,
    { value: state },
    React.createElement(
      CoverDispatchContext.Provider,
      { value: dispatch },
      children,
    ),
  );
}

export function useCoverState() {
  return useContext(CoverStateContext);
}

export function useCoverDispatch() {
  return useContext(CoverDispatchContext);
}
