import { ImageResponse } from "next/og";
import { DEFAULT_BRAND_CONFIG } from "@/config/brand";

export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  const brandName = DEFAULT_BRAND_CONFIG.companyName;

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#0B1F3A",
          padding: "64px 72px",
          color: "#FFFFFF",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div
            style={{
              width: "48px",
              height: "48px",
              display: "flex",
              flexWrap: "wrap",
              gap: "4px",
              padding: "4px",
            }}
          >
            <div style={{ width: "18px", height: "18px", borderRadius: "4px", backgroundColor: "#0067B8" }} />
            <div style={{ width: "18px", height: "18px", borderRadius: "4px", backgroundColor: "#2B88D8" }} />
            <div style={{ width: "18px", height: "18px", borderRadius: "4px", backgroundColor: "#50E6FF" }} />
            <div style={{ width: "18px", height: "18px", borderRadius: "4px", backgroundColor: "#106EBE" }} />
          </div>
          <div style={{ fontSize: "28px", fontWeight: 700, letterSpacing: "-0.02em" }}>
            {brandName}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "900px" }}>
          <div
            style={{
              fontSize: "18px",
              color: "#7DD3FC",
              fontWeight: 600,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            Microsoft 365 Cloud Solutions &amp; Licensing
          </div>
          <div
            style={{
              fontSize: "62px",
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: "-0.03em",
            }}
          >
            Power Your Business with Microsoft 365.
          </div>
          <div style={{ fontSize: "24px", color: "#CBD5E1", lineHeight: 1.45 }}>
            Licensing, Exchange Online, Microsoft Teams, SharePoint, OneDrive, migration, and ongoing technical support.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(255,255,255,0.16)",
            paddingTop: "24px",
            fontSize: "16px",
            color: "#94A3B8",
          }}
        >
          <span>Independent Cloud Solutions &amp; Licensing Reseller</span>
          <span>Business · Enterprise · Personal &amp; Family</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
