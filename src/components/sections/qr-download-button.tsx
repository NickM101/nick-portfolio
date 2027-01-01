"use client";

import { Download } from "lucide-react";
import type { MouseEvent, ReactElement } from "react";

interface QrDownloadButtonProps {
  targetId: string;
  format: "svg" | "png";
  filename: string;
  label: string;
}

function triggerDownload(url: string, filename: string): void {
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
}

function serializeSvg(element: SVGSVGElement): string {
  const clone = element.cloneNode(true) as SVGSVGElement;
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  clone.removeAttribute("class");
  return `<?xml version="1.0" encoding="UTF-8"?>\n${new XMLSerializer().serializeToString(clone)}`;
}

async function svgToPngBlob(svgText: string, size: number): Promise<Blob | null> {
  const svgBlob = new Blob([svgText], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(svgBlob);

  try {
    const image = new Image();
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error("Could not render QR image."));
      image.src = url;
    });

    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const context = canvas.getContext("2d");
    if (!context) return null;
    context.imageSmoothingEnabled = false;
    context.drawImage(image, 0, 0, size, size);
    return await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function QrDownloadButton({ targetId, format, filename, label }: QrDownloadButtonProps): ReactElement {
  async function handleClick(event: MouseEvent<HTMLButtonElement>): Promise<void> {
    event.preventDefault();
    const element = document.getElementById(targetId);
    if (!(element instanceof SVGSVGElement)) return;

    const svgText = serializeSvg(element);
    if (format === "svg") {
      const url = URL.createObjectURL(new Blob([svgText], { type: "image/svg+xml;charset=utf-8" }));
      triggerDownload(url, `${filename}.svg`);
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      return;
    }

    const png = await svgToPngBlob(svgText, 1024);
    if (!png) return;
    const url = URL.createObjectURL(png);
    triggerDownload(url, `${filename}.png`);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={`Download QR code as ${label}`}
      className="inline-flex items-center gap-1 text-xs font-medium text-muted underline decoration-current/30 underline-offset-2 transition-colors hover:text-ink hover:decoration-ink"
    >
      <Download size={12} aria-hidden />
      {label}
    </button>
  );
}
