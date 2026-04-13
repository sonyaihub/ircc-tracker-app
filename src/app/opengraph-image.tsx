import { ImageResponse } from "next/og";
import { siteConfig } from "@/lib/site-config";

// Use the Node runtime so we can transcode the WebP background through `sharp`.
export const runtime = "nodejs";

export const alt =
  "IRCC Processing Times Tracker — Canadian immigration processing times, updated daily.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const BG_URL = siteConfig.heroImageUrl;

// Every string we render in the image — used to subset the Google font
// so the fetched TTF only carries the glyphs we actually need.
const TEXT = {
  kicker: "LIVE · UPDATED DAILY",
  title1: "IRCC",
  title2: "Processing",
  title3: "Times",
  subtitle:
    "Canadian immigration — PR, work permits, citizenship & family sponsorship.",
  rightTopKicker: "IMMIGRATION CANADA",
  rightTopValue: "IRCC · 2026",
  rightBottomKicker: "OPEN SOURCE · BUILT WITH CONVEX",
  rightBottomValue: siteConfig.domain,
} as const;

const FONT_SUBSET = Object.values(TEXT).join(" ");

async function loadGoogleFont(
  family: string,
  weight: number,
  text: string,
): Promise<ArrayBuffer> {
  const familyParam = family.replace(/ /g, "+");
  const url = `https://fonts.googleapis.com/css2?family=${familyParam}:wght@${weight}&text=${encodeURIComponent(text)}`;
  const css = await (await fetch(url)).text();
  const match = css.match(
    /src:\s*url\((.+?)\)\s*format\('(opentype|truetype)'\)/,
  );
  if (!match) {
    throw new Error(
      `Could not resolve ${family} @ ${weight} (satori needs TTF/OTF, not WOFF2)`,
    );
  }
  const res = await fetch(match[1]);
  if (!res.ok) {
    throw new Error(`Font download failed: ${res.status} ${res.statusText}`);
  }
  return res.arrayBuffer();
}

async function loadBackgroundAsPngDataUri(): Promise<string | null> {
  if (!BG_URL) return null;
  const res = await fetch(BG_URL);
  if (!res.ok) {
    throw new Error(`Background fetch failed: ${res.status}`);
  }
  const src = Buffer.from(await res.arrayBuffer());
  // satori (inside next/og) only decodes PNG/JPEG/GIF/SVG — not WebP — so
  // transcode via sharp, which ships as a default Next server-external package.
  const sharp = (await import("sharp")).default;
  const png = await sharp(src)
    .resize(size.width, size.height, { fit: "cover", position: "center" })
    .png({ compressionLevel: 9 })
    .toBuffer();
  return `data:image/png;base64,${png.toString("base64")}`;
}

export default async function Image() {
  const [bgSrc, manropeRegular, manropeBold, manropeExtraBold] =
    await Promise.all([
      loadBackgroundAsPngDataUri(),
      loadGoogleFont("Manrope", 400, FONT_SUBSET),
      loadGoogleFont("Manrope", 700, FONT_SUBSET),
      loadGoogleFont("Manrope", 800, FONT_SUBSET),
    ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          fontFamily: "Manrope",
          color: "white",
          backgroundColor: "#0a0e14",
        }}
      >
        {/* Hero background photo (optional — falls back to solid color) */}
        {bgSrc && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={bgSrc}
            width={size.width}
            height={size.height}
            alt=""
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        )}

        {/* Side-darken so the left/right text columns stay legible */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            display: "flex",
            backgroundImage:
              "linear-gradient(90deg, rgba(8,12,18,0.94) 0%, rgba(8,12,18,0.28) 32%, rgba(8,12,18,0.28) 68%, rgba(8,12,18,0.94) 100%)",
          }}
        />
        {/* Top/bottom vignette for depth */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            display: "flex",
            backgroundImage:
              "linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0) 32%, rgba(0,0,0,0) 68%, rgba(0,0,0,0.7) 100%)",
          }}
        />

        {/* Hairline rules top + bottom */}
        <div
          style={{
            position: "absolute",
            top: 64,
            left: 72,
            right: 72,
            height: 1,
            backgroundColor: "rgba(255,255,255,0.14)",
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: 64,
            left: 72,
            right: 72,
            height: 1,
            backgroundColor: "rgba(255,255,255,0.14)",
            display: "flex",
          }}
        />

        {/* Content frame */}
        <div
          style={{
            position: "absolute",
            top: 84,
            left: 72,
            right: 72,
            bottom: 84,
            display: "flex",
            justifyContent: "space-between",
          }}
        >
          {/* LEFT COLUMN */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              maxWidth: 700,
            }}
          >
            {/* Live indicator */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                fontSize: 16,
                letterSpacing: 4,
                fontWeight: 700,
                color: "rgba(255,255,255,0.9)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  width: 10,
                  height: 10,
                  borderRadius: 9999,
                  backgroundColor: "#22c55e",
                  boxShadow: "0 0 14px rgba(34,197,94,0.9)",
                }}
              />
              <div style={{ display: "flex" }}>{TEXT.kicker}</div>
            </div>

            {/* Stacked title */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                fontWeight: 800,
                fontSize: 120,
                lineHeight: 0.94,
                letterSpacing: -5,
                color: "white",
                textShadow: "0 6px 32px rgba(0,0,0,0.55)",
                marginTop: -8,
              }}
            >
              <div style={{ display: "flex" }}>{TEXT.title1}</div>
              <div style={{ display: "flex" }}>{TEXT.title2}</div>
              <div style={{ display: "flex" }}>{TEXT.title3}</div>
            </div>

            {/* Subtitle */}
            <div
              style={{
                display: "flex",
                fontSize: 22,
                fontWeight: 400,
                color: "rgba(255,255,255,0.86)",
                lineHeight: 1.35,
                maxWidth: 620,
              }}
            >
              {TEXT.subtitle}
            </div>
          </div>

          {/* RIGHT COLUMN */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              alignItems: "flex-end",
            }}
          >
            {/* Top right */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-end",
              }}
            >
              <div
                style={{
                  display: "flex",
                  fontSize: 14,
                  fontWeight: 700,
                  letterSpacing: 3,
                  color: "rgba(255,255,255,0.68)",
                }}
              >
                {TEXT.rightTopKicker}
              </div>
              <div
                style={{
                  display: "flex",
                  fontSize: 30,
                  fontWeight: 700,
                  letterSpacing: -0.5,
                  marginTop: 8,
                  color: "white",
                  textShadow: "0 4px 24px rgba(0,0,0,0.5)",
                }}
              >
                {TEXT.rightTopValue}
              </div>
            </div>

            {/* Bottom right */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-end",
              }}
            >
              <div
                style={{
                  display: "flex",
                  fontSize: 13,
                  fontWeight: 700,
                  letterSpacing: 3,
                  color: "rgba(255,255,255,0.55)",
                }}
              >
                {TEXT.rightBottomKicker}
              </div>
              <div
                style={{
                  display: "flex",
                  fontSize: 22,
                  fontWeight: 700,
                  color: "rgba(255,255,255,0.96)",
                  marginTop: 8,
                }}
              >
                {TEXT.rightBottomValue}
              </div>
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        {
          name: "Manrope",
          data: manropeRegular,
          weight: 400,
          style: "normal",
        },
        { name: "Manrope", data: manropeBold, weight: 700, style: "normal" },
        {
          name: "Manrope",
          data: manropeExtraBold,
          weight: 800,
          style: "normal",
        },
      ],
    },
  );
}
