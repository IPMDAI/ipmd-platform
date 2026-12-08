import type { ReactNode } from "react";
import Image from "next/image";
import { Container } from "@/components/ui/Container";
import { Badge } from "@/components/ui/Badge";
import { getUniverseBrand } from "@/components/ultraboost/universe-brand";

interface UltraBoostHeroProps {
  eyebrow: string;
  description: string;
  children?: ReactNode;
  /** Univers dont on affiche le logo officiel (UltraBoost par défaut). */
  universeId?: string;
  /** Nom affiché à côté du logo. */
  name?: string;
}

/**
 * En-tête de la page UltraBoost : fond blanc, couleurs unies (aucun dégradé).
 * Logo officiel UltraBoost (public/images/ultraboost/logo-ultraboost.svg, non
 * modifié) + nom, et rattachement explicite à l'IPMD (logo IPMD officiel).
 */
export function UltraBoostHero({ eyebrow, description, children, universeId = "ultraboost", name = "UltraBoost" }: UltraBoostHeroProps) {
  const brand = getUniverseBrand(universeId) ?? getUniverseBrand("ultraboost")!;
  return (
    <section className="relative border-b border-neutral-200 bg-white">
      <div className="h-1 bg-ipmd-red" aria-hidden="true" />
      <Container className="py-10 sm:py-14 lg:py-16">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between lg:gap-12">
          <div className="max-w-3xl">
            <div className="flex items-center gap-4 sm:gap-6">
              <Image
                src={brand.logo}
                alt={`Logo ${name}`}
                width={112}
                height={112}
                priority
                unoptimized
                className="h-16 w-16 shrink-0 shadow-md sm:h-20 sm:w-20 lg:h-28 lg:w-28"
              />
              <div className="min-w-0">
                <h1
                  className="text-4xl font-extrabold leading-none tracking-tight sm:text-5xl lg:text-6xl"
                  style={{ color: brand.nameColor }}
                >
                  {name}
                </h1>
                <p className="mt-2 text-[11px] font-bold uppercase tracking-[0.18em] text-neutral-500 sm:text-xs">
                  {brand.tagline} <span className="text-ipmd-red">·</span> IPMD
                </p>
              </div>
            </div>

            <div className="mt-6">
              <Badge tone="red">{eyebrow}</Badge>
            </div>
            <p className="mt-4 text-base text-neutral-700 sm:text-lg">{description}</p>
            {children && <div className="mt-7">{children}</div>}
          </div>

          {/* Rattachement IPMD */}
          <div className="flex items-center gap-4 rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm sm:p-5 lg:w-80 lg:shrink-0">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white ring-1 ring-black/10">
              <Image
                src="/logo-ipmd.png"
                alt="Logo IPMD"
                width={56}
                height={56}
                className="h-full w-full object-contain"
              />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-amber-700">
                Un programme de
              </p>
              <p className="text-lg font-extrabold leading-tight text-ipmd-black">IPMD</p>
              <p className="text-xs text-neutral-500">Métiers du Digital &amp; IA</p>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
