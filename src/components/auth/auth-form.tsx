"use client";

import { finishAccountChange } from "@/lib/account-navigation";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { Button, Field, inputCls } from "@/components/ui";
import { DemoButton } from "./demo-button";

type Mode = "sign-in" | "sign-up";

export function AuthForm({ mode }: { mode: Mode }) {
  const params = useSearchParams();
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);
  const [error, setError] = useState<{ msg: string; field?: string } | null>(null);
  const isUp = mode === "sign-up";
  const nextParam = params.get("next");
  const next = nextParam && /^\/app(?:[/?#]|$)/.test(nextParam) ? nextParam : isUp ? "/app/background" : "/app";

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const body = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const res = await fetch(`/api/auth/${mode}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      const j = await res.json();
      if (!res.ok) {
        setError({ msg: j.error, field: j.field });
        setBusy(false);
        return;
      }
      finishAccountChange(next);
    } catch {
      setError({ msg: "Could not reach the server. Check that Knock is running and try again." });
      setBusy(false);
    }
  }

  const fieldErr = (f: string) => (error?.field === f ? error.msg : undefined);

  return (
    <div className="w-full max-w-[380px]">
      <h1 className="display text-[40px]">{isUp ? "Create your account" : "Welcome back"}</h1>
      <p className="mt-3 text-[15px] text-faded">
        {isUp ? "Your background, drafts and pipeline are saved in this browser for your account." : "Sign in to pick up the drafts and pipeline saved in this browser."}
      </p>

      <form onSubmit={submit} className="mt-9 space-y-4" noValidate>
        {isUp && (
          <Field label="Name" error={fieldErr("name")}>
            <input name="name" autoComplete="name" required className={inputCls} placeholder="Riya Menon" />
          </Field>
        )}
        <Field label="Email" error={fieldErr("email")}>
          <input name="email" type="email" autoComplete="email" required className={inputCls} placeholder="you@college.edu" />
        </Field>
        <Field label="Password" hint={isUp ? "At least 8 characters" : undefined} error={fieldErr("password")}>
          <span className="relative block">
            <input name="password" type={show ? "text" : "password"} autoComplete={isUp ? "new-password" : "current-password"} required className={`${inputCls} pr-10`} />
            <button type="button" onClick={() => setShow((v) => !v)} className="absolute top-1/2 right-2 -translate-y-1/2 rounded-md p-1.5 text-faded hover:text-ink" aria-label={show ? "Hide password" : "Show password"}>
              {show ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </span>
        </Field>
        {error && !error.field && <p role="alert" className="rounded-lg bg-postmark/8 px-3 py-2 text-[13px] text-postmark">{error.msg}</p>}
        <Button variant="primary" size="lg" className="w-full" disabled={busy}>
          {busy && <Loader2 size={16} className="animate-spin motion-reduce:animate-none" />}
          {isUp ? "Create account" : "Sign in"}
        </Button>
      </form>

      <div className="my-6 flex items-center gap-3 text-[12.5px] text-faded">
        <span className="h-px flex-1 bg-rule" /> or <span className="h-px flex-1 bg-rule" />
      </div>
      <DemoButton size="lg" className="w-full">Try the demo</DemoButton>

      <p className="mt-8 text-[14px] text-faded">
        {isUp ? "Already have an account? " : "New to Knock? "}
        <Link href={`/${isUp ? "sign-in" : "sign-up"}${nextParam ? `?next=${encodeURIComponent(nextParam)}` : ""}`} className="font-medium text-ink underline decoration-rule underline-offset-4 hover:decoration-ink">
          {isUp ? "Sign in" : "Create an account"}
        </Link>
      </p>
    </div>
  );
}
