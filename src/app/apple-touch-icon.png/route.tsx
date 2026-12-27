import { ImageResponse } from "next/og";

// Home-screen icon for iOS, served at /apple-touch-icon.png. Rendered to a
// PNG once at build time. It is the same three-node mark as public/icon.svg.
export const dynamic = "force-static";

const size = { width: 180, height: 180 };

export function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0b0c0e",
        }}
      >
        <svg width="132" height="132" viewBox="0 0 32 32">
          <path
            d="M9.5 21.5 16 10.5M16 10.5l7 8.5M9.5 21.5 23 19"
            stroke="#c5f24a"
            strokeWidth="1.75"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="16" cy="10.5" r="3" fill="#c5f24a" />
          <circle cx="9.5" cy="21.5" r="2.5" fill="#c5f24a" />
          <circle cx="23" cy="19" r="2.5" fill="#c5f24a" />
        </svg>
      </div>
    ),
    size,
  );
}
