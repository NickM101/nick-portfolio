import type { ReactElement } from "react";
import { CONTACT_QR_COLORS, QR_QUIET_ZONE, qrCenterMarkSpan, type QrMatrix } from "@/lib/qr";
import { QrDownloadButton } from "./qr-download-button";

interface ContactQrProps {
  matrix: QrMatrix;
  href: string;
  name: string;
  downloadBase: string;
}

const SVG_ID = "contact-qr-code";

function isFinderModule(row: number, col: number, size: number): boolean {
  const inTop = row < 7;
  const inBottom = row >= size - 7;
  const inLeft = col < 7;
  const inRight = col >= size - 7;
  return (inTop && inLeft) || (inTop && inRight) || (inBottom && inLeft);
}

function isInsideLogo(row: number, col: number, size: number, span: number): boolean {
  const start = Math.floor((size - span) / 2);
  return row >= start && row < start + span && col >= start && col < start + span;
}

function QrSvg({ matrix, name }: { matrix: QrMatrix; name: string }): ReactElement {
  const { size, modules } = matrix;
  const margin = QR_QUIET_ZONE;
  const total = size + margin * 2;
  const logoSpan = qrCenterMarkSpan(size);
  const logoCenter = margin + size / 2;
  const logoSize = logoSpan - 0.8;
  const logoInner = logoSize - 1.2;
  const nSize = logoInner * 0.56;
  const nScale = nSize / 64;
  const nOffset = logoCenter - 32 * nScale;

  const finders: Array<{ row: number; col: number }> = [
    { row: 0, col: 0 },
    { row: 0, col: size - 7 },
    { row: size - 7, col: 0 },
  ];

  const dots: ReactElement[] = [];
  for (let row = 0; row < size; row += 1) {
    for (let col = 0; col < size; col += 1) {
      if (!modules[row][col]) continue;
      if (isFinderModule(row, col, size)) continue;
      if (isInsideLogo(row, col, size, logoSpan)) continue;
      dots.push(
        <rect
          key={`${row}-${col}`}
          x={margin + col - 0.02}
          y={margin + row - 0.02}
          width={1.04}
          height={1.04}
          rx={0.3}
          fill={CONTACT_QR_COLORS.foreground}
        />,
      );
    }
  }

  return (
    <svg
      id={SVG_ID}
      viewBox={`0 0 ${total} ${total}`}
      role="img"
      aria-label={`QR code to save ${name} to your contacts`}
      className="block size-full"
      shapeRendering="geometricPrecision"
    >
      <title>Save {name} to your contacts</title>
      <rect width={total} height={total} fill={CONTACT_QR_COLORS.background} />
      {dots}
      {finders.map(({ row, col }) => {
        const x = margin + col;
        const y = margin + row;
        return (
          <g key={`${row}-${col}`}>
            <rect x={x} y={y} width={7} height={7} rx={1.7} fill={CONTACT_QR_COLORS.foreground} />
            <rect
              x={x + 1}
              y={y + 1}
              width={5}
              height={5}
              rx={1.15}
              fill={CONTACT_QR_COLORS.background}
            />
            <rect x={x + 2} y={y + 2} width={3} height={3} rx={0.85} fill={CONTACT_QR_COLORS.accent} />
          </g>
        );
      })}
      <g>
        <rect
          x={logoCenter - logoSize / 2}
          y={logoCenter - logoSize / 2}
          width={logoSize}
          height={logoSize}
          rx={logoSize * 0.26}
          fill={CONTACT_QR_COLORS.background}
        />
        <rect
          x={logoCenter - logoInner / 2}
          y={logoCenter - logoInner / 2}
          width={logoInner}
          height={logoInner}
          rx={logoInner * 0.24}
          fill={CONTACT_QR_COLORS.accent}
        />
        <path
          d="M18 48V16h6l16 22V16h6v32h-6L24 26v22z"
          transform={`translate(${nOffset} ${nOffset}) scale(${nScale})`}
          fill={CONTACT_QR_COLORS.background}
        />
      </g>
    </svg>
  );
}

export function ContactQr({ matrix, href, name, downloadBase }: ContactQrProps): ReactElement {
  return (
    <div className="mt-5 border-t border-current/10 pt-5">
      <p className="label text-muted">Scan to save my contact</p>
      <div className="mt-3 flex items-center gap-4">
        <div className="size-28 shrink-0 overflow-hidden rounded-2xl border border-ink/10 bg-card p-1.5 shadow-[inset_0_0_0_1px_var(--color-line)] sm:size-32">
          <QrSvg matrix={matrix} name={name} />
        </div>
        <div className="min-w-0">
          <p className="text-base leading-snug font-medium">Point your phone camera here to add me.</p>
          <p className="mt-1.5 text-xs leading-relaxed text-muted">
            Opens <span className="font-mono text-[0.7rem]">/connect</span> and saves a contact card with my details.
          </p>
          <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <a
              href={href}
              className="inline-flex items-center gap-1 text-xs font-medium text-muted underline decoration-current/30 underline-offset-2 transition-colors hover:text-ink hover:decoration-ink"
            >
              Download .vcf
            </a>
            <QrDownloadButton targetId={SVG_ID} format="svg" filename={downloadBase} label="SVG" />
            <QrDownloadButton targetId={SVG_ID} format="png" filename={downloadBase} label="PNG" />
          </div>
        </div>
      </div>
    </div>
  );
}
