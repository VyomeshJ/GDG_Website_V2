import { redirect } from "next/navigation";
import AuthForm from "@/components/guild/AuthForm";
import { session } from "@/lib/neon/server";
import { configured } from "@/lib/neon/auth";

type JoinProps = { searchParams: Promise<{ mode?: string }> };

export async function generateMetadata({ searchParams }: JoinProps) {
  const { mode } = await searchParams;
  return {
    title:
      mode === "signin"
        ? "Log in"
        : mode === "admin"
          ? "Admin sign in"
          : "Join us",
  };
}

export default async function Join({ searchParams }: JoinProps) {
  const { mode } = await searchParams;
  const auth = await session();
  if (auth) redirect(mode === "admin" && auth.admin ? "/admin" : "/account");
  const form = mode === "signin" || mode === "admin" ? mode : "signup";
  return <AuthForm key={form} mode={form} configured={configured} />;
}
