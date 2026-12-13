import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "V and J Web Design and Hosting, Elkton, Maryland";
export const runtime = "edge";

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "#0C2A30", color: "white",
        backgroundImage: "linear-gradient(0deg, rgba(120, 200, 205, 0.12) 2px, transparent 2px), linear-gradient(90deg, rgba(120, 200, 205, 0.12) 2px, transparent 2px)", backgroundSize: "96px 96px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ width: 72, height: 72, borderRadius: 16, background: "#F0B93A", color: "#0C2A30", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 34, fontWeight: 800 }}>VJ</div>
          <div style={{ fontSize: 34, fontWeight: 700 }}>V and J Web Design and Hosting</div>
        </div>
        <div style={{ fontSize: 68, fontWeight: 800, lineHeight: 1.05, maxWidth: 980 }}>Websites, apps and hosting, built to your specifications.</div>
        <div style={{ fontSize: 30, color: "#F0B93A" }}>Elkton, Maryland · (302) 385-1122</div>
      </div>
    ),
    size,
  );
}
