import { Download, Loader2 } from "lucide-react";
import { useRef, type ChangeEvent } from "react";
import { getTemplate } from "@/data/templates";
import { useCoverState, useCoverDispatch } from "@/hooks/useCoverState";
import { TextField } from "@/components/editor/TextField";
import { CodeEditor } from "@/components/editor/CodeEditor";
import { ColorSelector } from "@/components/editor/ColorSelector";
import { BackgroundSelector } from "@/components/editor/BackgroundSelector";
import { ExportBar } from "@/components/layout/ExportBar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

interface SidebarProps {
  onExportHD: () => void;
  onExportOG: () => void;
  onCopy: () => Promise<boolean>;
  exporting: boolean;
}

function normalizePartnerLogoSvg(raw: string): string | null {
  const parser = new DOMParser();
  const doc = parser.parseFromString(raw, "image/svg+xml");
  if (doc.querySelector("parsererror")) {
    return null;
  }

  const svg = doc.documentElement;
  if (!svg || svg.tagName.toLowerCase() !== "svg") {
    return null;
  }

  svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  svg.setAttribute("preserveAspectRatio", "xMidYMid meet");

  const normalized = new XMLSerializer().serializeToString(doc);
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(normalized)}`;
}

export function Sidebar({ onExportHD, onExportOG, onCopy, exporting }: SidebarProps) {
  const state = useCoverState();
  const dispatch = useCoverDispatch();
  const template = getTemplate(state.templateId);
  const showColorPicker = template.id !== "code-highlight";
  const isCoBrandTemplate = template.id === "co-brand";
  const partnerLogoInputRef = useRef<HTMLInputElement | null>(null);
  const titleMaxChars = template.fields.title?.maxChars ?? 50;

  const handlePartnerLogoUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const isSvgType = file.type === "image/svg+xml";
    const isSvgName = file.name.toLowerCase().endsWith(".svg");
    if (!isSvgType && !isSvgName) {
      event.target.value = "";
      return;
    }

    const raw = await file.text();
    if (!/<svg[\s>]/i.test(raw)) {
      event.target.value = "";
      return;
    }

    const dataUrl = normalizePartnerLogoSvg(raw);
    if (!dataUrl) {
      event.target.value = "";
      return;
    }

    dispatch({ type: "SET_PARTNER_LOGO", value: dataUrl });
    dispatch({ type: "SET_PARTNER_LOGO_FILENAME", value: file.name });
    dispatch({ type: "SET_PARTNER_MODE", value: "logo" });
    event.target.value = "";
  };

  const handlePartnerLogoRemove = () => {
    dispatch({ type: "SET_PARTNER_LOGO", value: null });
    dispatch({ type: "SET_PARTNER_LOGO_FILENAME", value: null });
    dispatch({ type: "SET_PARTNER_MODE", value: "text" });
  };

  return (
    <aside className="sidebar-root w-[340px] h-full bg-card border-r border-border flex flex-col shrink-0 font-sans">
      {/* Header */}
      <div
        className="h-[52px] flex items-center px-5 border-b border-border shrink-0"
        style={{ paddingLeft: "20px" }}
      >
        <span className="text-sm font-semibold text-foreground tracking-tight">
          Cover Builder
        </span>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto overscroll-contain">

        {/* ── Content section ── */}
        {(template.fields.title || template.fields.description || template.fields.code) && (
          <>
            <div
              className="px-5 pt-5 pb-5 flex flex-col gap-4"
              style={{
                marginTop: "20px",
                marginBottom: "20px",
                marginLeft: "20px",
                marginRight: "20px",
              }}
            >
              <h3
                className="text-xs font-semibold text-muted-foreground uppercase tracking-wider select-none"
              >
                Content
              </h3>

              <div className="flex flex-col gap-4">
                {isCoBrandTemplate ? (
                  <div className="flex flex-col gap-4">
                    <Tabs
                      value={state.partnerIdentityMode}
                      onValueChange={(value) =>
                        dispatch({ type: "SET_PARTNER_MODE", value: value as "text" | "logo" })
                      }
                      className="flex flex-col gap-3"
                    >
                      <TabsList className="inline-flex h-10 w-fit items-center rounded-full border border-border/60 bg-muted/40 p-1">
                        <TabsTrigger
                          value="text"
                          className="h-8 flex-none rounded-full text-sm font-medium text-muted-foreground transition-colors data-[state=active]:!bg-border/60 data-[state=active]:text-foreground data-[state=active]:shadow-sm"
                          style={{ paddingLeft: "12px", paddingRight: "12px", marginLeft: "4px" }}
                        >
                          Text
                        </TabsTrigger>
                        <TabsTrigger
                          value="logo"
                          className="mr-[4px] h-8 flex-none rounded-full text-sm font-medium text-muted-foreground transition-colors data-[state=active]:!bg-border/60 data-[state=active]:text-foreground data-[state=active]:shadow-sm"
                          style={{ paddingLeft: "12px", paddingRight: "12px", marginRight: "4px" }}
                        >
                          Logo
                        </TabsTrigger>
                      </TabsList>

                      <TabsContent value="text" className="mt-0">
                        {template.fields.title && (
                          <TextField
                            label={template.fields.title.label}
                            value={state.title}
                            onChange={(v) => dispatch({ type: "SET_TITLE", value: v })}
                            maxChars={template.fields.title.maxChars}
                            placeholder={template.fields.title.placeholder}
                            multiline={template.fields.title.type === "textarea"}
                            maxLines={template.fields.title.maxLines}
                          />
                        )}
                      </TabsContent>

                      <TabsContent value="logo" className="mt-0">
                        <div className="flex flex-col gap-2">
                          <Label htmlFor="partner-logo-upload" className="text-sm">
                            Partner Logo
                          </Label>
                          <Input
                            ref={partnerLogoInputRef}
                            id="partner-logo-upload"
                            type="file"
                            accept=".svg,image/svg+xml"
                            onChange={handlePartnerLogoUpload}
                            className="hidden"
                          />
                          <div className="flex items-center gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => partnerLogoInputRef.current?.click()}
                              className="h-8 text-xs"
                              style={{ paddingLeft: "12px", paddingRight: "12px" }}
                            >
                              {state.partnerLogoDataUrl ? "Replace" : "Upload SVG"}
                            </Button>
                            <span className="truncate text-xs text-muted-foreground">
                              {state.partnerLogoDataUrl
                                ? state.partnerLogoFilename ?? "1 file selected"
                                : "No file selected"}
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            SVG only • Transparent background • White monochrome
                          </p>
                          {state.partnerLogoDataUrl && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={handlePartnerLogoRemove}
                              className="h-8 w-fit text-xs text-muted-foreground hover:text-foreground"
                              style={{ paddingLeft: "12px", paddingRight: "12px" }}
                            >
                              Remove
                            </Button>
                          )}
                        </div>
                      </TabsContent>
                    </Tabs>
                  </div>
                ) : (
                  (template.fields.title || template.fields.description) && (
                    <div className="flex flex-col gap-4">
                      {template.fields.title && (
                        <TextField
                          label={template.fields.title.label}
                          value={state.title}
                          onChange={(v) => dispatch({ type: "SET_TITLE", value: v })}
                          maxChars={titleMaxChars}
                          placeholder={template.fields.title.placeholder}
                          multiline={template.fields.title.type === "textarea"}
                          maxLines={template.fields.title.maxLines}
                        />
                      )}

                      {template.fields.description && (
                        <TextField
                          label={template.fields.description.label}
                          value={state.description}
                          onChange={(v) => dispatch({ type: "SET_DESCRIPTION", value: v })}
                          maxChars={template.fields.description.maxChars}
                          placeholder={template.fields.description.placeholder}
                          multiline={template.fields.description.type === "textarea"}
                          maxLines={template.fields.description.maxLines}
                        />
                      )}
                    </div>
                  )
                )}

                {template.fields.code && (
                  <CodeEditor
                    label={template.fields.code.label}
                    value={state.code}
                    onChange={(v) => dispatch({ type: "SET_CODE", value: v })}
                    maxChars={template.fields.code.maxChars}
                    maxLines={template.fields.code.maxLines}
                    placeholder={template.fields.code.placeholder}
                    filenameValue={state.codeFilename}
                    onFilenameChange={(v) =>
                      dispatch({ type: "SET_CODE_FILENAME", value: v })
                    }
                  />
                )}
              </div>
            </div>
            <Separator />
          </>
        )}

        {showColorPicker && (
          <>
            {/* ── Color section ── */}
            <div
              className="px-5 pt-5 pb-5 space-y-4"
              style={{
                marginTop: "20px",
                marginBottom: "20px",
                marginLeft: "20px",
                marginRight: "20px",
              }}
            >
              <h3
                className="text-xs font-semibold text-muted-foreground uppercase tracking-wider select-none"
                style={{ paddingBottom: "16px" }}
              >
                Color
              </h3>
              <ColorSelector
                selectedId={state.colorPreset}
                onChange={(id) => dispatch({ type: "SET_COLOR", value: id })}
              />
            </div>

            <Separator />
          </>
        )}

        {/* ── Background section ── */}
        <div
          className="px-5 pt-5 pb-5 space-y-4"
          style={{
            marginTop: "20px",
            marginBottom: "20px",
            marginLeft: "20px",
            marginRight: "20px",
          }}
        >
          <h3
            className="text-xs font-semibold text-muted-foreground uppercase tracking-wider select-none"
            style={{ paddingBottom: "16px" }}
          >
            Background
          </h3>
          <BackgroundSelector
            selectedId={state.backgroundPreset}
            onChange={(id) => dispatch({ type: "SET_BACKGROUND", value: id })}
            mode={template.supportedBackgrounds}
            templateId={template.id}
          />
        </div>

        {!isCoBrandTemplate && (
          <>
            <Separator />

            {/* ── Logo section ── */}
            <div
              className="px-5 pt-5 pb-6 space-y-4"
              style={{
                marginTop: "20px",
                marginBottom: "20px",
                marginLeft: "20px",
                marginRight: "20px",
              }}
            >
              <h3
                className="text-xs font-semibold text-muted-foreground uppercase tracking-wider select-none"
                style={{ paddingBottom: "16px" }}
              >
                Branding
              </h3>
              <div className="flex items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <Label htmlFor="logo-toggle" className="text-sm font-medium cursor-pointer">
                    Add logo
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Pinned to the top-right corner
                  </p>
                </div>
                <Switch
                  id="logo-toggle"
                  checked={state.showLogo}
                  onCheckedChange={(checked) =>
                    dispatch({ type: "SET_SHOW_LOGO", value: checked })
                  }
                />
              </div>
            </div>
          </>
        )}

      </div>

      {/* Export buttons */}
      <div
        className="p-4 border-t border-border shrink-0 flex flex-col gap-3"
        style={{
          paddingTop: "20px",
          marginBottom: "0px",
          marginRight: "0px",
          marginLeft: "0px",
          paddingRight: "20px",
          paddingBottom: "20px",
          paddingLeft: "20px",
        }}
      >
        <div className="flex gap-3">
          <Button
            onClick={onExportHD}
            disabled={exporting}
            size="lg"
            className="flex-1 gap-2 text-xs"
          >
            {exporting ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <Download size={14} />
            )}
            {exporting ? "Exporting…" : "HD 1920×1080"}
          </Button>
          <Button
            onClick={onExportOG}
            disabled={exporting}
            variant="secondary"
            size="lg"
            className="flex-1 gap-2 text-xs"
          >
            {exporting ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <Download size={14} />
            )}
            {exporting ? "Exporting…" : "OG 1200×630"}
          </Button>
        </div>

        <ExportBar onCopy={onCopy} exporting={exporting} />
      </div>
    </aside>
  );
}
