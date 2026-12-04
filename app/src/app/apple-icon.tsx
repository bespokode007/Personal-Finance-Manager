import { ImageResponse } from "next/og";

// iPhone home-screen icon; iOS ignores SVG icons. iOS rounds the corners itself.
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", background: "#2563EB", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 96, fontWeight: 600 }}>
        ₹
      </div>
    ),
    size,
  );
}
