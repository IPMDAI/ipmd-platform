import type { Metadata } from "next";
import Link from "next/link";
import { Section } from "@/components/ui/Section";
import { PageHero } from "@/components/sections/PageHero";
import {
  REGLEMENT_BOOTCAMP_ARTICLES,
  REGLEMENT_BOOTCAMP_TITLE,
  REGLEMENT_YEAR,
} from "@/data/reglement";
import { PRIVACY_URL, TERMS_VERSION } from "@/data/inscription-consents";

export const metadata: Metadata = {
  title: "Conditions d'inscription et de formation – Bootcamps IPMD",
  description:
    "Conditions d'inscription et de formation applicables aux Bootcamps et Certificats IPMD (UltraBoost, UltraJobs, UltraExecutive, SeniorsHub).",
  alternates: { canonical: "/conditions-inscription" },
};

/**
 * Page publique des conditions acceptées dans le formulaire de demande d'inscription
 * aux Bootcamps : reprend tel quel le règlement Bootcamps & Certificats en vigueur
 * (src/data/reglement.ts), sans texte ajouté.
 */
export default function ConditionsInscriptionPage() {
  return (
    <>
      <PageHero
        eyebrow="Bootcamps & Certificats"
        title="Conditions d'inscription et de formation"
        description={`${REGLEMENT_BOOTCAMP_TITLE} · ${REGLEMENT_YEAR}`}
      />
      <Section variant="white">
        <div className="mx-auto max-w-3xl">
          <p className="text-sm text-black/55">
            Version en vigueur : <strong className="text-ipmd-black">{TERMS_VERSION}</strong>. Le traitement de vos
            données est décrit dans notre{" "}
            <Link href={PRIVACY_URL} className="font-semibold text-ipmd-red underline underline-offset-2">
              politique de confidentialité
            </Link>
            .
          </p>
          <div className="mt-8 space-y-7">
            {REGLEMENT_BOOTCAMP_ARTICLES.map((a) => (
              <section key={a.n}>
                <h2 className="text-base font-extrabold tracking-tight text-ipmd-red">
                  Article {a.n} — {a.title}
                </h2>
                <div className="mt-2 space-y-2 text-[15px] leading-relaxed text-black/75">
                  {a.body.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      </Section>
    </>
  );
}
