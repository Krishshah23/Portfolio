import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** A geometric K in soft ink on the site's peach. */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#f3dccb", borderRadius: 0 }}>
        <svg viewBox="0 0 64 64" width="150" height="150">
          <rect x="16" y="12" width="9" height="40" rx="2" fill="#3d2618" />
          <polygon points="25,26 39,12 50,12 25,37" fill="#3d2618" />
          <polygon points="31,31 52,52 41,52 25,37" fill="#3d2618" />
        </svg>
      </div>
    ),
    { ...size }
  );
}
