import { ImageResponse } from "next/og";

export const alt = "MyRent — Location de voitures en Tunisie";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background:
            "linear-gradient(145deg, #fafafa 0%, #f0f0f0 55%, #e8f5d8 100%)",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: 16,
              background: "#0a0a0a",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 36,
            }}
          >
            🚗
          </div>
          <span
            style={{
              fontSize: 42,
              fontWeight: 700,
              letterSpacing: "-0.02em",
              color: "#0a0a0a",
            }}
          >
            MyRent
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <span
            style={{
              fontSize: 64,
              fontWeight: 700,
              lineHeight: 1.05,
              letterSpacing: "-0.03em",
              color: "#0a0a0a",
              maxWidth: 900,
            }}
          >
            Location de voitures en Tunisie
          </span>
          <span
            style={{
              fontSize: 28,
              lineHeight: 1.4,
              color: "#404040",
              maxWidth: 820,
            }}
          >
            Disponibilité en ligne · Réservation WhatsApp instantanée
          </span>
        </div>

        <span style={{ fontSize: 24, color: "#5a6b4a", fontWeight: 600 }}>
          myrent.tn
        </span>
      </div>
    ),
    { ...size }
  );
}
