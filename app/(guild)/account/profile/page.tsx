import Questionnaire from "@/components/guild/Questionnaire";
import { redirect } from "next/navigation";
import { memberData } from "@/lib/neon/server";
export const metadata = { title: "Member profile" };
export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ apply?: string; path?: string }>;
}) {
  const { user, profile, admin } = await memberData();
  const { path: intent, apply } = await searchParams;
  if (profile && intent === "executive") redirect("/account/executive");
  if (intent && (profile || admin)) redirect("/account");
  return (
    <Questionnaire
      profile={profile}
      userId={user.id}
      initial={
        profile?.member_type ?? (intent === "returning" ? "returning" : "new")
      }
      applyAfter={!profile && (intent === "executive" || apply === "yes")}
    />
  );
}
