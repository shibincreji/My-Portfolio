import { ImageResponse } from "next/og";
import { site } from "@/content/site";

// The preview image shown when the site is shared, served at /og.png.
// A route handler marked force-static is rendered once at build time and the
// static export writes it out as a real .png file, so any static host serves
// it with the right content type. It uses the dark palette from globals.css.
export const dynamic = "force-static";

const size = { width: 1200, height: 630 };

export function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          background: "#0b0c0e",
          color: "#eceef1",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 26,
            letterSpacing: 4,
            textTransform: "uppercase",
            color: "#c5f24a",
          }}
        >
          {site.role} / {site.location}
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              fontSize: 112,
              fontWeight: 700,
              letterSpacing: -4,
              lineHeight: 1,
            }}
          >
            {site.name}
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 32,
              maxWidth: 900,
              fontSize: 38,
              lineHeight: 1.35,
              color: "#9ba1ab",
            }}
          >
            {site.headline}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center" }}>
          <div
            style={{
              display: "flex",
              width: 72,
              height: 6,
              borderRadius: 3,
              background: "#c5f24a",
            }}
          />
        </div>
      </div>
    ),
    size,
  );
}
