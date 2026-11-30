import { ImageResponse } from "next/og";

// Link-preview image (1200x630) for chat apps and social sites.
export const alt = "SplitSnap — Snap a receipt. Split the bill fairly.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #6366f1 0%, #4f46e5 50%, #312e81 100%)",
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        {/* Receipt mark: white slip with a few lines */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 14,
            width: 150,
            height: 190,
            padding: "30px 26px",
            background: "white",
            borderRadius: 18,
            marginBottom: 48,
            boxShadow: "0 20px 50px rgba(0,0,0,0.25)",
          }}
        >
          <div style={{ height: 14, width: "90%", background: "#c7d2fe", borderRadius: 7 }} />
          <div style={{ height: 14, width: "70%", background: "#c7d2fe", borderRadius: 7 }} />
          <div style={{ height: 14, width: "80%", background: "#c7d2fe", borderRadius: 7 }} />
          <div style={{ height: 14, width: "55%", background: "#4f46e5", borderRadius: 7, marginTop: 12 }} />
        </div>
        <div style={{ fontSize: 112, fontWeight: 800, letterSpacing: -3 }}>SplitSnap</div>
        <div style={{ fontSize: 44, marginTop: 16, color: "#e0e7ff" }}>
          Snap a receipt. Split the bill fairly.
        </div>
      </div>
    ),
    size
  );
}
