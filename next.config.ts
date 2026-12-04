import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production";

function resolveExtraApiOrigin(): string {
  const raw = (process.env.VITE_API_URL || "").trim();
  if (!raw) return "";
  try {
    return ` ${new URL(raw).origin}`;
  } catch {
    return "";
  }
}

const cspDirectives = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "img-src 'self' data: blob: https://res.cloudinary.com https://cdn-dynmedia-1.microsoft.com https://img-prod-cms-rt-microsoft-com.akamaized.net",
  "font-src 'self' data: https://fonts.gstatic.com",
  `connect-src 'self' https://api.paystack.co https://api.flutterwave.com https://api.cloudinary.com https://microsoft-backend.onrender.com${resolveExtraApiOrigin()}${isProd ? "" : " http://localhost:5000"}`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self' https://checkout.paystack.com https://checkout.flutterwave.com https://checkout-v3-ui-prod.f4b-flutterwave.com",
].join("; ");

const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=()",
  },
  { key: "X-DNS-Prefetch-Control", value: "on" },
  { key: "Content-Security-Policy", value: cspDirectives },
  ...(isProd
    ? [
        {
          key: "Strict-Transport-Security",
          value: "max-age=31536000; includeSubDomains",
        },
      ]
    : []),
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
  async rewrites() {
    return {
      afterFiles: [
        {
          source: "/ms-portal",
          destination: "/ms-portal/index.html",
        },
        {
          source: "/ms-portal/:path*",
          destination: "/ms-portal/index.html",
        },
      ],
    };
  },
};

export default nextConfig;
