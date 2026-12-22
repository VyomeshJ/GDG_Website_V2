"use client";
import { createAuthClient } from "@neon/auth/next";

export const authClient = createAuthClient();

// Public pages remain cacheable. Server-side checks protect private records.
export function useSignedIn(initial = false) {
  const { data, isPending } = authClient.useSession();
  return isPending ? initial : Boolean(data?.user.emailVerified);
}
