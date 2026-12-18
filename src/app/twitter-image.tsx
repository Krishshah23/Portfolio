import { ImageResponse } from "next/og";

export const alt = "Krish Shah · Computer Science Student & Full-Stack Developer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#f6f3ec", padding: 40 }}>
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            background: "#f3dccb",
            color: "#3d2618",
            borderRadius: 40,
            padding: "56px 64px",
          }}
        >
          <div style={{ fontSize: 24, color: "#6b4a37" }}>CS student &amp; full-stack developer · Ahmedabad</div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 112, fontWeight: 700, letterSpacing: -4, lineHeight: 1 }}>Krish Shah</div>
            <div style={{ fontSize: 40, marginTop: 24, letterSpacing: -1 }}>I build products and ship them to real users.</div>
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 24 }}>
            <div style={{ fontWeight: 600 }}>kreesh.me</div>
            <div style={{ display: "flex", alignItems: "center" }}>
              {["#dde8d3", "#dae6f1", "#f1e4c4", "#e5ddf1"].map((c) => (
                <div key={c} style={{ width: 28, height: 28, borderRadius: 14, background: c, marginLeft: 10, border: "2px solid #f6f3ec" }} />
              ))}
            </div>
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
