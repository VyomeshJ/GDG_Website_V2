import { redirect } from "next/navigation";
import Questionnaire from "@/components/guild/Questionnaire";
import { memberData } from "@/lib/neon/server";
export const metadata = { title: "Executive application" };
export default async function ExecutivePage() {
  const { user, profile, applications } = await memberData();
  if (!profile) redirect("/account/profile?apply=yes");
  if (applications.some((a) => a.status !== "declined"))
    redirect("/account#executive");
  return (
    <Questionnaire
      profile={profile}
      userId={user.id}
      initial="executive"
      executive
    />
  );
}
