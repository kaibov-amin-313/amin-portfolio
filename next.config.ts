import type { NextConfig } from 'next'

// The 404 page gets its Content-Security-Policy per request in src/proxy.ts (it carries a fresh nonce).
const securityHeaders = [
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  { key: 'Cross-Origin-Resource-Policy', value: 'same-origin' },
]

// The home page has no inline code or styles, so its policy needs no nonce and the page can sit in the CDN cache.
const homePolicy = [
  "default-src 'none'",
  "script-src 'self'",
  "worker-src 'self'",
  "style-src 'self'",
  "img-src 'self' data:",
  "media-src 'self'",
  "font-src 'self'",
  "connect-src 'self'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'",
].join('; ')

// Case pages of the previous version → their chapters
const moved = {
  aua: 'aua',
  cascade: 'cascade',
  'almaty-suborbital': 'almaty-hub',
  'bashir-co': 'bashir-co',
  lyhackathon: 'lyhackathon',
}

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async rewrites() {
    return { beforeFiles: [{ source: '/', destination: '/index.html' }], afterFiles: [], fallback: [] }
  },
  async redirects() {
    return [
      { source: '/index.html', destination: '/', permanent: true },
      ...Object.entries(moved).map(([from, to]) => ({
        source: `/projects/${from}`,
        destination: `/#${to}`,
        permanent: true,
      })),
    ]
  },
  async headers() {
    return [
      { source: '/(.*)', headers: securityHeaders },
      { source: '/', headers: [{ key: 'Content-Security-Policy', value: homePolicy }] },
      { source: '/story/(.*)', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
      // Certificates open inside this site's own viewer, so they may be framed by this origin only.
      {
        source: '/certificates/(.*)',
        headers: [
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Content-Security-Policy', value: "frame-ancestors 'self'" },
        ],
      },
    ]
  },
}

export default nextConfig
