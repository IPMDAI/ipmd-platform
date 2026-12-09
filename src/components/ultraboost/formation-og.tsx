import { ImageResponse } from "next/og";
import { getUniverseBrand } from "@/components/ultraboost/universe-brand";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { getCertificate, getUpcomingBySlug, getUpcomingGroups } from "@/data/upcoming-bootcamps";

import { getUniverse } from "@/data/universes";

/**
 * Aperçu de partage (WhatsApp, Facebook, LinkedIn…) d'une formation, au format
 * affiche : logo officiel de l'univers, image de la formation, titre en gros,
 * certificat, dates, volume horaire, frais, lieu et ipmd.pro. Aucune longue
 * description. Couleurs unies, 1200 × 630. Généré à partir des données réelles
 * (src/data/upcoming-bootcamps.ts) : une information absente n'est pas affichée.
 * Commun aux univers UltraBoost, UltraJobs, UltraExecutive et SeniorsHub.
 */
export const OG_SIZE = { width: 1200, height: 630 };

async function dataUri(publicPath: string, mime: string) {
  const buf = await readFile(path.join(process.cwd(), "public", decodeURI(publicPath)));
  return `data:${mime};base64,${buf.toString("base64")}`;
}

const mimeOf = (p: string) =>
  p.endsWith(".svg") ? "image/svg+xml" : /\.jpe?g$/i.test(p) ? "image/jpeg" : "image/png";

const RED = "#E01228";
const INK = "#0B1220";
const MUTED = "#6B7280";
const PHOTO_W = 470;

function InfoCell({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", width: "50%", paddingRight: 20, marginTop: 16 }}>
      <div style={{ display: "flex", fontSize: 15, color: MUTED, letterSpacing: 2 }}>{label.toUpperCase()}</div>
      <div style={{ display: "flex", marginTop: 4, fontSize: accent ? 30 : 23, lineHeight: 1.2, color: accent ? RED : INK }}>
        {value}
      </div>
    </div>
  );
}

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

  const title = b?.title ?? `Bootcamps ${name}`;
  const titleSize = title.length <= 28 ? 56 : title.length <= 52 ? 46 : 38;

  const cells: { label: string; value: string; accent?: boolean }[] = [];
  if (b?.date) cells.push({ label: "Dates", value: b.date });
  if (b?.location) cells.push({ label: "Lieu", value: b.location });
  if (b?.volume) cells.push({ label: "Volume horaire", value: b.volume });
  if (b?.price) cells.push({ label: "Frais de participation", value: b.price, accent: true });

  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: "#ffffff" }}>
        {photo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={photo}
            alt=""
            width={PHOTO_W}
            height={630}
            style={{ width: PHOTO_W, height: 630, objectFit: "cover", objectPosition: "center" }}
          />
        )}
        <div style={{ display: "flex", width: 10, height: 630, background: "#FBBF24" }} />

        <div style={{ display: "flex", flexDirection: "column", flex: 1, borderTop: `10px solid ${RED}` }}>
          <div style={{ display: "flex", flexDirection: "column", flex: 1, padding: "30px 44px 0 44px" }}>
            {/* Univers : logo officiel + nom */}
            <div style={{ display: "flex", alignItems: "center" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={logo} alt="" width={62} height={62} style={{ objectFit: "contain" }} />
              <div style={{ display: "flex", flexDirection: "column", marginLeft: 16 }}>
                <div style={{ display: "flex", fontSize: 34, color: brand?.nameColor ?? INK, letterSpacing: -1 }}>{name}</div>
                <div style={{ display: "flex", fontSize: 14, color: MUTED, letterSpacing: 3 }}>{tagline}</div>
              </div>
            </div>

            {/* Titre */}
            <div style={{ display: "flex", marginTop: 26, fontSize: 18, color: RED, letterSpacing: 3 }}>
              {(format?.label ?? "Bootcamp").toUpperCase()}
            </div>
            <div style={{ display: "flex", marginTop: 6, fontSize: titleSize, lineHeight: 1.08, color: INK, letterSpacing: -1.5 }}>
              {title}
            </div>

            {certificate && (
              <div style={{ display: "flex", marginTop: 14 }}>
                <div
                  style={{
                    display: "flex",
                    fontSize: 20,
                    color: "#92400E",
                    background: "#FEF3C7",
                    border: "2px solid #F59E0B",
                    borderRadius: 999,
                    padding: "5px 16px",
                  }}
                >
                  {certificate}
                </div>
              </div>
            )}

            {/* Informations clés */}
            <div style={{ display: "flex", flexWrap: "wrap", marginTop: 6 }}>
              {cells.map((c) => (
                <InfoCell key={c.label} {...c} />
              ))}
            </div>
          </div>

          {/* Pied : ipmd.pro */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              height: 58,
              padding: "0 44px",
              background: RED,
              color: "#ffffff",
            }}
          >
            <div style={{ display: "flex", fontSize: 26, letterSpacing: 0.5 }}>ipmd.pro</div>
            <div style={{ display: "flex", fontSize: 18, letterSpacing: 1 }}>Inscription en ligne</div>
          </div>
        </div>
      </div>
    ),
    OG_SIZE,
  );
}
