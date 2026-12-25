import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production";
const apiUrl = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(
  /\/+$/,
  ""
);

let apiPattern: {
  protocol: "http" | "https";
  hostname: string;
  port?: string;
  pathname: string;
} | null = null;
try {
  const parsed = new URL(apiUrl);
  apiPattern = {
    protocol: parsed.protocol === "https:" ? "https" : "http",
    hostname: parsed.hostname,
    ...(parsed.port ? { port: parsed.port } : {}),
    pathname: "/uploads/**",
  };
} catch {
  apiPattern = null;
}

const imgSources = Array.from(
  new Set([
    "'self'",
    "data:",
    "blob:",
    "https://res.cloudinary.com",
    "http://localhost:5000",
    apiUrl,
  ])
).join(" ");

const cspDirectives = [
  "default-src 'self'",
  `connect-src 'self' ${apiUrl} https://api.stripe.com https://challenges.cloudflare.com https://www.google.com`,
  `img-src ${imgSources}`,
  `script-src 'self' 'unsafe-inline' ${isProd ? "" : "'unsafe-eval'"} https://challenges.cloudflare.com https://www.google.com https://www.gstatic.com`,
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self' data: https://fonts.gstatic.com",
  "frame-src https://js.stripe.com https://checkout.stripe.com https://challenges.cloudflare.com https://www.google.com",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

const nextConfig: NextConfig = {
  images: {
    dangerouslyAllowLocalIP: !isProd,
    remotePatterns: [
      ...(apiPattern ? [apiPattern] : []),
      {
        protocol: "http",
        hostname: "localhost",
        port: "5000",
        pathname: "/uploads/**",
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/**",
      },
    ],
  },
  async headers() {
    const securityHeaders = [
      { key: "X-Frame-Options", value: "DENY" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      {
        key: "Permissions-Policy",
        value: "camera=(), microphone=(), geolocation=()",
      },
      { key: "Content-Security-Policy", value: cspDirectives },
    ];

    if (isProd) {
      securityHeaders.push({
        key: "Strict-Transport-Security",
        value: "max-age=31536000; includeSubDomains; preload",
      });
    }

    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
