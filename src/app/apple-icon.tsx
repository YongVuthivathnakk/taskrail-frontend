import { ImageResponse } from "next/og";

// iOS home-screen icon: full-bleed square (iOS rounds the corners itself)
// with the same white "T" as icon.svg, scaled from its 48px grid to 180px.
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

const scale = 180 / 48;
const px = (n: number) => n * scale;

export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        background: "#1A73E8",
        position: "relative",
      }}
    >
      {/* crossbar */}
      <div
        style={{
          position: "absolute",
          left: px(11),
          top: px(12),
          width: px(26),
          height: px(7),
          borderRadius: px(2),
          background: "#FFFFFF",
        }}
      />
      {/* stem */}
      <div
        style={{
          position: "absolute",
          left: px(20.5),
          top: px(12),
          width: px(7),
          height: px(25),
          borderRadius: px(2),
          background: "#FFFFFF",
        }}
      />
    </div>,
    { ...size },
  );
}
