import QRCode from "qrcode";

export interface QrMatrix {
  /** Number of modules per side, excluding the quiet zone. */
  size: number;
  /** Row-major matrix; `true` marks a dark module. */
  modules: readonly (readonly boolean[])[];
}

export interface QrColors {
  background: string;
  foreground: string;
  accent: string;
}

export const CONTACT_QR_COLORS: QrColors = {
  background: "#faf5ec",
  foreground: "#211a14",
  accent: "#a83a14",
};

export const QR_QUIET_ZONE = 4;

/** Encodes text as a high-error-correction QR matrix suitable for a center mark. */
export function createQrMatrix(text: string): QrMatrix {
  const code = QRCode.create(text, { errorCorrectionLevel: "H" });
  const { size, data } = code.modules;
  const modules = Array.from({ length: size }, (_, row) =>
    Array.from({ length: size }, (_, col) => data[row * size + col] === 1),
  );
  return { size, modules };
}

/** Module span reserved for the center mark; keeps it clear of the finder patterns. */
export function qrCenterMarkSpan(size: number): number {
  return Math.max(5, Math.round(size * 0.16));
}
