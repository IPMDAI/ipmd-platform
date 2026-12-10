import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Sidebar } from "@/components/espace/Sidebar";
import { CommandPalette } from "@/components/espace/CommandPalette";
import { TutorLauncher } from "@/components/espace/TutorLauncher";
import { getNavForRole } from "@/lib/nav";
import { canAnyStaff } from "@/lib/staff-access";
import { roleLabels, LEARNER_ROLES } from "@/lib/dashboards";
import { CURRENT_ACADEMIC_YEAR } from "@/lib/referentiel";

export default async function EspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();

  // Non connecté : les pages gèrent la redirection ; pas de chrome d'app.
  if (!supabase) return <>{children}</>;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return <>{children}</>;

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, email, role, avatar_url")
    .eq("id", user.id)
    .single();

  const role = profile?.role ?? "etudiant";
  const userName = profile?.full_name || profile?.email || "Mon compte";
  // Staff (Équipes & Accès) : lien Candidatures si `view_candidatures` sur ≥1 univers
  // (super_admin l'a déjà via ADMIN_NAV ; on évite l'appel pour lui).
  const canViewCandidatures =
    role === "super_admin" || role === "admin" ? false : await canAnyStaff("view_candidatures");
  const groups = getNavForRole(role, { canViewCandidatures });

  // Badges de compteur sur le menu (admins).
  let badges: Record<string, { count: number; alert: boolean }> = {};
  if (role === "admin" || role === "super_admin") {
    const [cand, msg, fil, mod, inbox, reports] = await Promise.all([
      supabase.from("inscription_requests").select("*", { count: "exact", head: true }).eq("status", "nouveau"),
      supabase.from("contact_messages").select("*", { count: "exact", head: true }),
      supabase.from("filieres").select("*", { count: "exact", head: true }).eq("status", "en_attente"),
      supabase.from("modules").select("*", { count: "exact", head: true }).eq("status", "en_attente").eq("academic_year", CURRENT_ACADEMIC_YEAR),
      supabase.from("internal_messages").select("*", { count: "exact", head: true }).eq("status", "nouveau").eq("archived", false),
      supabase.from("content_reports").select("*", { count: "exact", head: true }).eq("status", "open"),
    ]);
    const toValidate = (fil.count ?? 0) + (mod.count ?? 0);
    badges = {
      "/espace/candidatures": { count: cand.count ?? 0, alert: false },
      "/espace/messages": { count: msg.count ?? 0, alert: false },
      "/espace/messagerie": { count: inbox.count ?? 0, alert: (inbox.count ?? 0) > 0 },
      "/espace/moderation": { count: reports.count ?? 0, alert: (reports.count ?? 0) > 0 },
      "/espace/classes": { count: toValidate, alert: toValidate > 0 },
    };
  } else if (role === "scolarite" || role === "pedagogie") {
    const inbox = await supabase
      .from("internal_messages")
      .select("*", { count: "exact", head: true })
      .eq("status", "nouveau");
    const n = inbox.count ?? 0;
    if (n > 0) badges["/espace/messagerie"] = { count: n, alert: true };
  }

  // Comptes de l'administration sans double authentification : rappel discret.
  let mfaReminder = false;
  if (role === "super_admin" || role === "admin") {
    const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    mfaReminder = aal?.nextLevel === "aal1";
  }

  const flatItems = groups.flatMap((g) =>
    g.items.map((it) => ({ ...it, group: g.title }))
  );

  return (
    <div className="min-h-screen bg-ipmd-light lg:flex print:block print:min-h-0">
      <div className="contents print:hidden">
        <Sidebar
          groups={groups}
          badges={badges}
          roleLabel={roleLabels[role] ?? role}
          userName={userName}
          avatarUrl={profile?.avatar_url ?? null}
        />
      </div>
      <main className="min-w-0 flex-1">
        {mfaReminder && (
          <div className="border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-center text-sm text-ipmd-black print:hidden">
            🔐 Protégez ce compte d&apos;administration : activez la double authentification.{" "}
            <Link href="/espace/securite" className="font-bold text-ipmd-red underline">Activer maintenant</Link>
          </div>
        )}
        {children}
      </main>
      <CommandPalette items={flatItems} />
      {LEARNER_ROLES.has(role) && (
        <div className="contents print:hidden">
          <TutorLauncher firstName={userName.split(" ")[0]} />
        </div>
      )}
    </div>
  );
}
