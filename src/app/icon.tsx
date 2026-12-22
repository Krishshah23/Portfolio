import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

/** A geometric K in brass on the kitchen's dark stone. */
export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#17130f", borderRadius: 8 }}>
        <svg viewBox="0 0 64 64" width="30" height="30">
          <rect x="16" y="12" width="9" height="40" rx="2" fill="#f1d79a" />
          <polygon points="25,26 39,12 50,12 25,37" fill="#f1d79a" />
          <polygon points="31,31 52,52 41,52 25,37" fill="#f1d79a" />
        </svg>
      </div>
    ),
    { ...size }
  );
}
