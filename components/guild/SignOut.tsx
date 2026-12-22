"use client";
import { LogOut } from "lucide-react";
import { useState } from "react";
import { authClient } from "@/lib/neon/browser";
export default function SignOut() {
  const [failed, setFailed] = useState(false);
  const [pending, setPending] = useState(false);
  return (
    <button
      className="g-link"
      disabled={pending}
      onClick={async () => {
        setPending(true);
        try {
          const { error } = await authClient.signOut();
          if (error) throw error;
        } catch {
          setFailed(true);
          setPending(false);
          return;
        }
        try {
          for (const key of Object.keys(sessionStorage))
            if (key.startsWith("gdg-draft-")) sessionStorage.removeItem(key);
        } catch {
          // A browser may block storage independently of the session cookie.
        }
        window.location.replace("/");
      }}
    >
      <LogOut size={16} />
      {pending ? "Signing out…" : failed ? "Retry sign out" : "Sign out"}
    </button>
  );
}
