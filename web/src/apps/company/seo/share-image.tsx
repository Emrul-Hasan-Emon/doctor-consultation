import { ImageResponse } from "next/og";
import { getCompany } from "@/apps/company/content/company";
import { words } from "@/apps/company/content/en";

const size = { width: 1200, height: 630 };

// Every page names the picture itself: a page's own sharing details would drop
// one picked up from a file in a folder above it.
export const SHARE_IMAGE = {
  url: "/share.png",
  ...size,
  type: "image/png",
  alt: words.tagline,
};

/*
 * The picture a shared link shows, for both languages. It is in English: the
 * image maker cannot join Bangla letters correctly.
 */
export function shareImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 80,
        color: "white",
        background: "linear-gradient(135deg, #0e2c35, #081d24)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
        <div
          style={{
            width: 96,
            height: 96,
            borderRadius: 24,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "linear-gradient(135deg, #5eead4, #10b981)",
          }}
        >
          <svg
            width="60"
            height="60"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#081d24"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5" />
            <path d="M3.22 13H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27" />
          </svg>
        </div>
        <div style={{ fontSize: 44 }}>{getCompany("en").name}</div>
      </div>
      <div style={{ fontSize: 72, lineHeight: 1.2, maxWidth: 960 }}>
        {words.home.title}
      </div>
      <div style={{ fontSize: 32, color: "#99f6e4" }}>{words.tagline}</div>
    </div>,
    size,
  );
}
