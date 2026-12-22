import { redirect } from "next/navigation";
import AuthForm from "@/components/guild/AuthForm";
import { session } from "@/lib/neon/server";
import { configured } from "@/lib/neon/auth";

export const metadata = { title: "Join us" };
export default async function Join({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string }>;
}) {
  const { mode } = await searchParams;
  const auth = await session();
  if (auth) redirect(mode === "admin" && auth.admin ? "/admin" : "/account");
  return (
    <AuthForm
      configured={configured}
      initial={mode === "signin" || mode === "admin" ? mode : "signup"}
    />
  );
}
