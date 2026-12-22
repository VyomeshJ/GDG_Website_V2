"use client";
import Image from "next/image";
import { useState, useSyncExternalStore, type FormEvent } from "react";
import { authClient } from "@/lib/neon/browser";
const subscribe = () => () => {};
const paths = [
  ["new", "New member", "This is my first semester with GDG.", "g"],
  ["returning", "Returning member", "I’ve been a member before.", "r"],
  [
    "executive",
    "Executive applicant",
    "I’d like to help run the guild in 2027.",
    "b",
  ],
] as const;

type Mode = "signup" | "signin" | "admin";

export default function AuthForm({
  initial,
  configured,
}: {
  initial: Mode;
  configured: boolean;
}) {
  const ready = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const [mode, setMode] = useState(initial);
  const [email, setEmail] = useState("");
  const [path, setPath] = useState<string>("new");
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [resent, setResent] = useState(false);
  const isSignup = mode === "signup";
  function change(next: Mode) {
    setMode(next);
    setSent(false);
    setError("");
    setResent(false);
  }

  async function send(address: string) {
    setError("");
    setPending(true);
    setResent(false);
    try {
      const { error } = await authClient.emailOtp.sendVerificationOtp({
        email: address,
        type: "sign-in",
      });
      if (error) throw error;
      setEmail(address);
      setResent(sent);
      setSent(true);
    } catch (e) {
      setError(
        (e as { status?: number }).status === 429
          ? "Please wait a minute before requesting another code."
          : "We couldn’t send a code. Check the address and try again, or contact council@uoagdg.com.",
      );
    } finally {
      setPending(false);
    }
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!configured || pending) return;
    const form = new FormData(e.currentTarget);
    if (!sent) return send(String(form.get("email") ?? "").trim());
    setError("");
    setPending(true);
    try {
      const otp = String(form.get("otp") ?? "").trim();
      const { data, error } = await authClient.signIn.emailOtp({ email, otp });
      if (error || !data?.user) throw error;
      const destination =
        mode === "admin"
          ? "/admin"
          : isSignup
            ? "/account/profile?path=" + path
            : "/account";
      window.location.replace(destination);
    } catch {
      setPending(false);
      setError(
        "We couldn’t verify that code. Try the latest code in your inbox or request a new one.",
      );
    }
  }

  return (
    <div className="g-join">
      <div className="prose">
        <h1>
          {sent
            ? "Check your email"
            : isSignup
              ? "Join the guild"
              : mode === "admin"
                ? "Admin sign in"
                : "Sign in"}
        </h1>
        {sent ? (
          <p>
            We sent a six-digit code to <strong>{email}</strong>. Check your
            junk folder if you can’t find it.
          </p>
        ) : isSignup ? (
          <>
            <p>
              Join a game jam, meet teammates and show your game at Showcase
              Night or Armageddon. You can join even if you’re new to games or
              study outside UoA.
            </p>
            <p>
              Membership costs <strong>NZ$5 for one semester</strong> or{" "}
              <strong>NZ$9 for two</strong>. You won’t be charged today.
            </p>
          </>
        ) : (
          <p>
            {mode === "admin"
              ? "Use your approved council email to manage memberships and review applications."
              : "Use your membership email to check your dates or update your profile."}
          </p>
        )}
        {!sent && (
          <p className="g-switch">
            {isSignup ? "Already have an account? " : "New to the site? "}
            <button
              type="button"
              className="text-button"
              disabled={pending}
              onClick={() => change(isSignup ? "signin" : "signup")}
            >
              {isSignup ? "Sign in" : "Create an account"}
            </button>
          </p>
        )}
      </div>
      <form
        method="post"
        className="g-stack g-auth"
        onSubmit={submit}
        key={sent ? "code" : mode}
      >
        {isSignup && !sent && (
          <fieldset className="g-paths" disabled={pending}>
            <legend>Membership type</legend>
            {paths.map(([value, label, description, image]) => (
              <label key={value}>
                <input
                  type="radio"
                  name="path"
                  value={value}
                  checked={path === value}
                  onChange={() => setPath(value)}
                />
                <span>
                  <strong>{label}</strong>
                  <small>{description}</small>
                </span>
                <Image
                  src={"/assets/" + image + "_dude.png"}
                  alt=""
                  width={38}
                  height={38}
                  unoptimized
                />
              </label>
            ))}
          </fieldset>
        )}
        {sent ? (
          <label className="g-field">
            Six-digit code
            <input
              name="otp"
              type="text"
              autoFocus
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              minLength={6}
              maxLength={6}
              required
            />
          </label>
        ) : (
          <label className="g-field">
            Email address
            <input
              type="email"
              name="email"
              autoComplete="email"
              defaultValue={email}
              onChange={(e) => setEmail(e.target.value)}
              maxLength={254}
              required
            />
            <small>
              {isSignup
                ? "We’ll email you a one-time code. After verification, you’ll fill in your profile."
                : "We’ll email you a one-time sign-in code."}
            </small>
          </label>
        )}
        {!configured && (
          <p role="alert" className="g-alert">
            Sign-in is temporarily unavailable. Email{" "}
            <a href="mailto:council@uoagdg.com">council@uoagdg.com</a> for help.
          </p>
        )}
        {resent && !error && (
          <p role="status" className="g-notice">
            We sent a new code.
          </p>
        )}
        {error && (
          <p role="alert" className="g-alert">
            {error}
          </p>
        )}
        <div className="actions">
          <button
            className="g-btn"
            type="submit"
            disabled={!ready || pending || !configured}
          >
            {pending
              ? "Please wait…"
              : sent
                ? "Verify and continue"
                : "Send email code"}
          </button>
          {sent && (
            <button
              type="button"
              className="g-link"
              disabled={pending}
              onClick={() => send(email)}
            >
              Send a new code
            </button>
          )}
        </div>
        {sent && (
          <button
            type="button"
            className="g-link"
            disabled={pending}
            onClick={() => change(mode)}
          >
            Use a different email
          </button>
        )}
      </form>
    </div>
  );
}
