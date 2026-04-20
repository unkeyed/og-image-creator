import { useCallback, useState, type RefObject } from "react";
import { toPng } from "html-to-image";

interface ExportOptions {
  rendererRef: RefObject<HTMLDivElement | null>;
  ogRendererRef: RefObject<HTMLDivElement | null>;
}

export function useExport({ rendererRef, ogRendererRef }: ExportOptions) {
  const [exporting, setExporting] = useState(false);

  const waitForFonts = async () => {
    await document.fonts.ready;
  };

  const captureNode = async (
    node: HTMLDivElement,
    width: number,
    height: number,
  ): Promise<string> => {
    await waitForFonts();
    return toPng(node, {
      width,
      height,
      pixelRatio: 1,
      cacheBust: true,
    });
  };

  const downloadDataUrl = (dataUrl: string, filename: string) => {
    const link = document.createElement("a");
    link.download = filename;
    link.href = dataUrl;
    link.click();
  };

  const downloadHD = useCallback(async () => {
    if (!rendererRef.current || exporting) return;
    setExporting(true);
    try {
      const dataUrl = await captureNode(rendererRef.current, 1920, 1080);
      downloadDataUrl(dataUrl, "cover-1920x1080.png");
    } finally {
      setExporting(false);
    }
  }, [rendererRef, exporting]);

  const downloadOG = useCallback(async () => {
    if (!ogRendererRef.current || exporting) return;
    setExporting(true);
    try {
      const dataUrl = await captureNode(ogRendererRef.current, 1200, 630);
      downloadDataUrl(dataUrl, "cover-1200x630.png");
    } finally {
      setExporting(false);
    }
  }, [ogRendererRef, exporting]);

  const copyToClipboard = useCallback(async (): Promise<boolean> => {
    if (!rendererRef.current || exporting) return false;
    setExporting(true);
    try {
      const dataUrl = await captureNode(rendererRef.current, 1920, 1080);
      const res = await fetch(dataUrl);
      const blob = await res.blob();
      await navigator.clipboard.write([
        new ClipboardItem({ "image/png": blob }),
      ]);
      return true;
    } catch {
      return false;
    } finally {
      setExporting(false);
    }
  }, [rendererRef, exporting]);

  return { downloadHD, downloadOG, copyToClipboard, exporting };
}
