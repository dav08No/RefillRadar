import { ImageResponse } from "next/og";

const SIZES = new Set([96, 180, 192, 512]);

/** PNG-Icons für Manifest, Apple-Home-Bildschirm und Push. */
export async function GET(request: Request, { params }: RouteContext<"/pwa-icons/[size]">) {
  const size = Number((await params).size);
  if (!SIZES.has(size)) return new Response("Not found", { status: 404 });
  const maskable = new URL(request.url).searchParams.has("maskable");
  // Maskable/Apple: vollflächig, Bildmarke in der sicheren Zone (80 %)
  const full = maskable || size === 180;
  const mark = full ? size * 0.72 : size;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: full ? "#0d5c66" : "transparent",
        }}
      >
        <svg width={mark} height={mark} viewBox="0 0 32 32">
          <circle cx="16" cy="16" r="15" fill="#0d5c66" />
          <circle cx="16" cy="16" r="10" fill="none" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="1.5" />
          <circle cx="16" cy="16" r="5" fill="none" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="1.5" />
          <path d="M16 16 L16 1 A15 15 0 0 1 29.4 9.2 Z" fill="#ffffff" fillOpacity="0.28" />
          <path d="M16 16 L16 1" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
          <circle cx="22.5" cy="9" r="2.6" fill="#f0a92b" stroke="#ffffff" strokeWidth="1.2" />
        </svg>
      </div>
    ),
    { width: size, height: size, headers: { "Cache-Control": "public, max-age=604800, immutable" } },
  );
}
