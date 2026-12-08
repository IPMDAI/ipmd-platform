import { ImageResponse } from "next/og";
import { getUniverseBrand } from "@/components/ultraboost/universe-brand";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { getCertificate, getUpcomingBySlug, getUpcomingGroups } from "@/data/upcoming-bootcamps";

import { getUniverse } from "@/data/universes";

/**
 * Aperçu de partage (WhatsApp, Facebook, LinkedIn…) d'une formation : logo de
 * l'univers (UltraBoost) ou de l'IPMD, image, titre, certificat et description.
 * Fond blanc, couleurs unies. Commun aux univers au design moderne.
 */
export const OG_SIZE = { width: 1200, height: 630 };

async function dataUri(publicPath: string, mime: string) {
  const buf = await readFile(path.join(process.cwd(), "public", decodeURI(publicPath)));
  return `data:${mime};base64,${buf.toString("base64")}`;
}

const mimeOf = (p: string) =>
  p.endsWith(".svg") ? "image/svg+xml" : /\.jpe?g$/i.test(p) ? "image/jpeg" : "image/png";

export async function renderFormationOg(U: string, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const b = getUpcomingBySlug(U, slug)?.bootcamp;
  const format = b ? getUpcomingGroups(U)?.formats.find((f) => f.id === b.format) : undefined;
  const certificate = b ? getCertificate(U, b) : undefined;
  const brand = getUniverseBrand(U);
  const name = getUniverse(U)?.name ?? "IPMD";
  const tagline = `${(brand?.tagline ?? "Bootcamps").toUpperCase()} · IPMD`;
  const logo = brand
    ? await dataUri(brand.logo, mimeOf(brand.logo))
    : await dataUri("/logo-ipmd.png", "image/png");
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
              <div style={{ fontSize: 44, color: brand?.nameColor ?? "#111111", letterSpacing: -1 }}>{name}</div>
              <div style={{ fontSize: 17, color: "#737373", letterSpacing: 3 }}>{tagline}</div>
            </div>
          </div>

          {format && <div style={{ marginTop: 34, fontSize: 24, color: "#E01228" }}>{format.label}</div>}
          <div style={{ marginTop: 8, fontSize: 50, lineHeight: 1.1, color: "#E01228", letterSpacing: -1 }}>
            {b?.title ?? `Bootcamps ${name}`}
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
    OG_SIZE,
  );
}
