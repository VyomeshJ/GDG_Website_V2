"use client";

export default function MemberError({ reset }: { reset: () => void }) {
  return (
    <section className="g-panel g-narrow">
      <h1>Couldn’t load your account</h1>
      <p>
        Check your connection and try again. If the issue continues, email
        council@uoagdg.com.
      </p>
      <button className="g-btn" onClick={reset}>
        Try again
      </button>
    </section>
  );
}
