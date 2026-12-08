import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { allBootcampSlugs, getCertificate, getUpcomingBySlug, getUpcomingGroups } from "@/data/upcoming-bootcamps";

/**
 * Aperçu de partage (WhatsApp, Facebook, LinkedIn…) d'une formation UltraBoost :
 * logo UltraBoost, image, titre, certificat et description. Fond blanc, couleurs unies.
 */
const U = "ultraboost";

export const alt = "Bootcamp UltraBoost — IPMD";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamicParams = false;

export function generateStaticParams() {
  return allBootcampSlugs(U).map((slug) => ({ slug }));
}

async function dataUri(publicPath: string, mime: string) {
  const buf = await readFile(path.join(process.cwd(), "public", decodeURI(publicPath)));
  return `data:${mime};base64,${buf.toString("base64")}`;
}

const mimeOf = (p: string) =>
  p.endsWith(".svg") ? "image/svg+xml" : /\.jpe?g$/i.test(p) ? "image/jpeg" : "image/png";

export default async function OgImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const b = getUpcomingBySlug(U, slug)?.bootcamp;
  const format = b ? getUpcomingGroups(U)?.formats.find((f) => f.id === b.format) : undefined;
  const certificate = b ? getCertificate(U, b) : undefined;
  const logo = await dataUri("/images/ultraboost/logo-ultraboost.svg", "image/svg+xml");
  const photo = b?.image ? await dataUri(b.image, mimeOf(b.image)).catch(() => null) : null;
  const desc = b ? (b.description.length > 150 ? `${b.description.slice(0, 149).replace(/\s+\S*$/, "")}…` : b.description) : "";

  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: "#ffffff" }}>
        {photo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo} alt="" width={460} height={630} style={{ width: 460, height: 630, objectFit: "cover" }} />
        )}
        <div style={{ display: "flex", width: 10, height: 630, background: "#FBBF24" }} />
        <div style={{ display: "flex", flexDirection: "column", flex: 1, padding: "44px 52px", borderTop: "10px solid #E01228" }}>
          <div style={{ display: "flex", alignItems: "center" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logo} alt="" width={76} height={76} />
            <div style={{ display: "flex", flexDirection: "column", marginLeft: 18 }}>
              <div style={{ fontSize: 44, color: "#000066", letterSpacing: -1 }}>UltraBoost</div>
              <div style={{ fontSize: 17, color: "#737373", letterSpacing: 3 }}>EXECUTIVE BOOTCAMPS · IPMD</div>
            </div>
          </div>

          {format && <div style={{ marginTop: 34, fontSize: 24, color: "#E01228" }}>{format.label}</div>}
          <div style={{ marginTop: 8, fontSize: 50, lineHeight: 1.1, color: "#E01228", letterSpacing: -1 }}>
            {b?.title ?? "Bootcamps UltraBoost"}
          </div>
          {certificate && (
            <div style={{ display: "flex", marginTop: 18 }}>
              <div style={{ fontSize: 22, color: "#92400E", background: "#FFFBEB", border: "2px solid #FCD34D", borderRadius: 999, padding: "6px 18px" }}>
                {certificate}
              </div>
            </div>
          )}
          <div style={{ marginTop: 18, fontSize: 22, lineHeight: 1.4, color: "#404040" }}>{desc}</div>
          <div style={{ display: "flex", marginTop: "auto", fontSize: 20, color: "#737373" }}>ipmd.pro</div>
        </div>
      </div>
    ),
    size,
  );
}
