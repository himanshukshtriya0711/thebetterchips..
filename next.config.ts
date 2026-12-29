import type { NextConfig } from "next";

const dev = process.env.NODE_ENV === "development";

// What the pages may load, and from where. Razorpay opens the payment window, Instagram plays the linked reels.
// Scripts inside the page are allowed ('unsafe-inline') because finished pages are stored and can't carry a new secret for every visit.
const POLICY = {
  "default-src": "'self'",
  "script-src": `'self' 'unsafe-inline' https://checkout.razorpay.com${dev ? " 'unsafe-eval'" : ""}`,
  "style-src": "'self' 'unsafe-inline'",
  "img-src": "'self' data: blob: https://*.razorpay.com",
  "font-src": "'self'",
  "media-src": "'self' blob:",
  "connect-src": `'self' https://*.razorpay.com${dev ? " ws:" : ""}`,
  "frame-src": "https://*.razorpay.com https://www.instagram.com",
  "worker-src": "'self' blob:",
  "manifest-src": "'self'",
  "object-src": "'none'",
  "base-uri": "'self'",
  "form-action": "'self' https://*.razorpay.com",
  "frame-ancestors": "'none'",
};

const SAFE = [
  { key: "Content-Security-Policy", value: Object.entries(POLICY).map(([what, where]) => `${what} ${where}`).join("; ") },
  { key: "Strict-Transport-Security", value: "max-age=63072000" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), usb=()" },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  // The development database loads its own files from disk
  serverExternalPackages: ["@electric-sql/pglite"],
  headers: async () => [
    { source: "/:path*", headers: SAFE },
    // Photos and videos: kept for a day, then shown from the cache once more while the browser looks for a newer one
    ...["/img/:path*", "/video/:path*"].map((source) => ({ source, headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=2592000" }] })),
    { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    { source: "/api/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex" }] },
  ],
};

export default nextConfig;
