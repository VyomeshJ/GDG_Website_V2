"use client";
import Image from "next/image";
import { useState, useSyncExternalStore, type FormEvent } from "react";
import { ArrowRight, Check, MailCheck } from "lucide-react";
import { authClient } from "@/lib/neon/browser";
const subscribe = () => () => {};
const paths = [
  ["new", "New member", "I’m joining GDG for the first time.", "g"],
  ["returning", "Returning member", "I’ve been a member before.", "r"],
  ["executive", "Executive applicant", "I’d like to help run the guild.", "b"],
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
      <section className="g-intro">
        <div className="g-row">
          <div className="g-kicker">
            <span className="g-pixel" /> UoA Game Developer Guild
          </div>
          {isSignup && !sent && (
            <button
              type="button"
              className="g-link g-mobile-signin"
              onClick={() => change("signin")}
            >
              Sign in
            </button>
          )}
        </div>
        <h1>
          {isSignup ? (
            <>
              Join the <em>Guild</em>
            </>
          ) : (
            <>
              Your guild <em>account</em>
            </>
          )}
        </h1>
        {isSignup ? (
          <>
            <p>
              Meet teammates, enter game jams and earn awards. Show your work
              at Showcase Nights and Armageddon. Beginners, graduates and people
              outside UoA are welcome.
            </p>
            <fieldset className="g-paths" disabled={pending || sent}>
              <legend>Choose your path</legend>
              {paths.map(([value, label, description, image]) => (
                <label key={value} data-selected={path === value}>
                  <input
                    type="radio"
                    name="path"
                    value={value}
                    checked={path === value}
                    onChange={() => setPath(value)}
                    className="sr-only"
                  />
                  <Image
                    src={`/assets/${image}_dude.png`}
                    alt=""
                    width={54}
                    height={54}
                    unoptimized
                  />
                  <span>
                    <strong>{label}</strong>
                    <small>{description}</small>
                  </span>
                  <span className="g-check">
                    {path === value && <Check size={15} strokeWidth={3} />}
                  </span>
                </label>
              ))}
            </fieldset>
            <p className="g-price">
              NZ$5 per semester <span>•</span> NZ$9 for two <span>•</span> No
              charge today
            </p>
          </>
        ) : (
          <>
            <p>
              {mode === "admin"
                ? "Use your approved club email. Council access is checked each time you sign in."
                : "Check your membership dates, update your details and find out what’s happening at GDG."}
            </p>
            <div className="g-party" aria-hidden="true">
              {["g", "r", "b"].map((letter) => (
                <Image
                  key={letter}
                  src={`/assets/${letter}_dude.png`}
                  width={110}
                  height={110}
                  alt=""
                  unoptimized
                />
              ))}
            </div>
          </>
        )}
      </section>

      <section className="g-panel g-auth">
        {sent && <MailCheck size={36} className="g-accent mb-4" />}
        <h2>
          {sent
            ? "Check your email"
            : isSignup
              ? "Create account"
              : mode === "admin"
                ? "Admin sign in"
                : "Welcome back"}
        </h2>
        <p>
          {sent ? (
            <>
              Enter the code sent to <strong>{email}</strong>. Check your junk
              folder if it hasn’t arrived.
            </>
          ) : isSignup ? (
            "We’ll send you a one-time code. Verify your email, then finish your member profile."
          ) : (
            "Use the email you registered with. We’ll send you a one-time sign-in code."
          )}
        </p>
        <form
          method="post"
          className="g-stack"
          onSubmit={submit}
          key={sent ? "code" : mode}
        >
          {sent ? (
            <label className="g-field">
              Email code
              <input
                name="otp"
                type="text"
                autoFocus
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                minLength={6}
                maxLength={6}
                placeholder="6-digit code"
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
                placeholder="you@example.com"
                required
              />
            </label>
          )}
          {!configured && (
            <p className="g-alert">
              Account setup is temporarily unavailable. Contact
              council@uoagdg.com for help.
            </p>
          )}
          {resent && !error && (
            <p role="status" className="g-notice">
              A new code is on its way.
            </p>
          )}
          {error && (
            <p role="alert" className="g-alert">
              {error}
            </p>
          )}
          <button
            className="g-btn"
            type="submit"
            disabled={!ready || pending || !configured}
          >
            {pending
              ? "Please wait…"
              : sent
                ? "Verify and continue"
                : "Send email code"}{" "}
            <ArrowRight size={18} />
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
        </form>
        <div className="g-switch">
          {sent ? (
            <button
              className="g-link"
              disabled={pending}
              onClick={() => change(mode)}
            >
              Use a different email
            </button>
          ) : (
            <>
              {isSignup ? "Already have an account? " : "New to the website? "}
              <button
                className="g-link"
                disabled={pending}
                onClick={() => change(isSignup ? "signin" : "signup")}
              >
                {isSignup ? "Sign in" : "Create account"}
              </button>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
