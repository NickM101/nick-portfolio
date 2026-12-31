import { ImageResponse } from "next/og";

export const alt = "Nick Munene — Engineer, builder, systems thinker";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const paper = "#f3ebdd";
const ink = "#211a14";
const ember = "#b8431b";
const muted = "#6b5d50";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: paper,
          color: ink,
          padding: "72px 80px",
          fontFamily: "Georgia, serif",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            right: -80,
            bottom: -140,
            width: 520,
            height: 520,
            borderRadius: 9999,
            background: ember,
            opacity: 0.14,
          }}
        />
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: 24,
            letterSpacing: "0.16em",
            textTransform: "uppercase",
            color: muted,
            fontFamily: "monospace",
          }}
        >
          <span>Portfolio / 2026</span>
          <span style={{ color: ember }}>Nairobi · Remote</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <div style={{ width: 64, height: 6, background: ember }} />
            <span style={{ fontSize: 26, letterSpacing: "0.08em", textTransform: "uppercase", color: ember, fontFamily: "monospace" }}>
              Nick Munene
            </span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
            <div style={{ fontSize: 112, lineHeight: 0.95, letterSpacing: "-0.03em", fontWeight: 700 }}>
              Engineer, builder,
            </div>
            <div
              style={{
                fontSize: 112,
                lineHeight: 0.95,
                letterSpacing: "-0.03em",
                fontWeight: 700,
                fontStyle: "italic",
                color: ember,
              }}
            >
              systems thinker.
            </div>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: `2px solid ${ink}26`,
            paddingTop: 28,
            fontFamily: "monospace",
            fontSize: 24,
            color: muted,
          }}
        >
          <span>Software engineering · Applied AI · Connected systems</span>
          <span style={{ color: ink }}>nickmunene</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
