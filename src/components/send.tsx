"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Loader2, MailCheck, Send, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";
import { Button, inputCls } from "./ui";
import { loadCv, useStore } from "@/lib/store";

interface Session { email: string | null; smtp: boolean }

export function SendTest({ personId, subject, body, kind, disabled }: { personId: string; subject: string; body: string; kind: string; disabled?: boolean }) {
  const { state, update } = useStore();
  const path = usePathname();
  const [session, setSession] = useState<Session | null>(null);
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [phase, setPhase] = useState<"idle" | "linking" | "linkSent" | "sending">("idle");
  const [preview, setPreview] = useState(false);
  const key = kind === "first" ? personId : `${personId}:${kind}`;
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch("/api/session").then((r) => r.json()).then(setSession).catch(() => setSession({ email: null, smtp: false }));
  }, []);
  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);
  // The draft page's S shortcut.
  const sendRef = useRef<() => void>(() => {});
  useEffect(() => {
    const onSend = () => sendRef.current();
    window.addEventListener("knock:send-test", onSend);
    return () => window.removeEventListener("knock:send-test", onSend);
  }, []);

  function stamp(label: string) {
    update((s) => ({ ...s, drafts: { ...s.drafts, [key]: { ...s.drafts[key], testSentAt: new Date().toISOString(), testSentLabel: label } } }));
    const prev = state.pipeline[personId] ?? { stage: "drafted" as const, notes: "", events: [] };
    update((s) => ({ ...s, pipeline: { ...s.pipeline, [personId]: { ...prev, events: [...prev.events, { at: new Date().toISOString(), what: label === "Preview" ? "Previewed test send" : "Test email sent to yourself" }] } } }));
  }

  async function send() {
    if (!session?.smtp) {
      setPreview(true);
      stamp("Preview");
      return;
    }
    if (!session.email) {
      setOpen(true);
      return;
    }
    setPhase("sending");
    try {
      const fd = new FormData();
      fd.append("personId", personId);
      fd.append("subject", subject);
      fd.append("body", body);
      const cv = await loadCv().catch(() => null);
      if (cv) fd.append("cv", new File([cv], state.cvName ?? "CV.pdf", { type: "application/pdf" }));
      const res = await fetch("/api/send", { method: "POST", body: fd });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error);
      stamp("Sent to you");
      toast.success(`Sent to ${j.to}${j.attached ? " with your CV attached" : ""}.`);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setPhase("idle");
    }
  }

  useEffect(() => {
    sendRef.current = () => {
      if (!disabled && session && phase === "idle") send();
    };
  });

  async function startVerify(e: React.FormEvent) {
    e.preventDefault();
    setPhase("linking");
    try {
      const res = await fetch("/api/verify/start", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, next: path }) });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error);
      setPhase("linkSent");
    } catch (err) {
      toast.error((err as Error).message);
      setPhase("idle");
    }
  }

  return (
    <div className="relative">
      <Button variant="primary" onClick={send} disabled={disabled || phase === "sending" || !session}>
        {phase === "sending" ? <Loader2 size={15} className="animate-spin motion-reduce:animate-none" /> : <Send size={15} />}
        Send test to me
      </Button>
      {session?.email && <p className="mt-1 text-[11.5px] text-faded">Goes to {session.email}</p>}

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.16 }}
            className="absolute bottom-full left-0 z-30 mb-2 w-[min(340px,calc(100vw-2rem))] rounded-lg bg-sheet p-4 shadow-[0_0_0_1px_var(--rule),0_16px_40px_-16px_rgba(28,43,75,0.35)]"
            role="dialog"
            aria-label="Confirm your address"
          >
            <button className="absolute top-2 right-2 rounded p-1 text-faded hover:text-ink" onClick={() => { setOpen(false); setPhase("idle"); }} aria-label="Close">
              <X size={14} />
            </button>
            {phase === "linkSent" ? (
              <div className="pr-4">
                <MailCheck size={18} className="text-verified" />
                <p className="mt-2 font-medium">Check {email}</p>
                <p className="mt-1 text-[13px] text-faded">Open the link we sent. It brings you back here, and test sends will go only to that address.</p>
              </div>
            ) : (
              <form onSubmit={startVerify} className="pr-4">
                <p className="font-medium">Where should test emails go?</p>
                <p className="mt-1 text-[13px] text-faded">We send a one-time link to prove the address is yours. Test emails can only ever go there.</p>
                <input ref={inputRef} type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@gmail.com" className={`${inputCls} mt-3`} aria-label="Your email" />
                <Button variant="primary" className="mt-2 w-full" disabled={phase === "linking"}>
                  {phase === "linking" && <Loader2 size={15} className="animate-spin motion-reduce:animate-none" />} Send me the link
                </Button>
              </form>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {preview && <PreviewDialog subject={subject} body={body} onClose={() => setPreview(false)} />}
    </div>
  );
}

function PreviewDialog({ subject, body, onClose }: { subject: string; body: string; onClose: () => void }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/25 p-4 sm:items-center" onClick={onClose}>
      <div role="dialog" aria-label="Test send preview" className="w-full max-w-lg rounded-lg bg-sheet p-5 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <p className="font-semibold">Preview of the test email</p>
        <p className="mt-1 text-[13px] text-faded">This deployment has no mail server configured, so nothing was sent. With SMTP set, this exact email goes to your confirmed address only.</p>
        <div className="mt-3 rounded-md bg-paper p-3 text-[13px]">
          <div><span className="text-faded">Subject:</span> {subject}</div>
          <pre className="mt-2 font-serif text-[14px] whitespace-pre-wrap">{body}</pre>
        </div>
        <div className="mt-3 flex justify-end">
          <Button onClick={onClose}>Close</Button>
        </div>
      </div>
    </div>
  );
}

/** The round postmark that lands on the sheet after a test send. */
export function Postmark({ label, date, replay }: { label: string; date: string; replay: string }) {
  const d = new Date(date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  const isPreview = label === "Preview";
  return (
    <motion.div
      key={replay}
      aria-label={`${label}, ${d}`}
      role="img"
      className="pointer-events-none absolute -top-1 right-2 z-10 text-postmark sm:top-1 sm:right-5"
      initial={{ opacity: 0, scale: 1.7, rotate: -4 }}
      animate={{ opacity: 0.88, scale: 1, rotate: -14 }}
      transition={{ type: "spring", stiffness: 520, damping: 22, mass: 0.9 }}
    >
      <svg width="118" height="118" viewBox="0 0 140 140" className="mix-blend-multiply dark:mix-blend-screen">
        <defs>
          <path id="pm-top" d="M 24 70 A 46 46 0 0 1 116 70" />
          <path id="pm-bottom" d="M 18 70 A 52 52 0 0 0 122 70" />
        </defs>
        <circle cx="70" cy="70" r="64" fill="none" stroke="currentColor" strokeWidth="3" />
        <circle cx="70" cy="70" r="58" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="2 3" />
        <text fontSize="13" fontWeight="700" fill="currentColor" letterSpacing="0.6">
          <textPath href="#pm-top" startOffset="50%" textAnchor="middle">{isPreview ? "Preview, not sent" : "Sent to you"}</textPath>
        </text>
        <text fontSize="10" fill="currentColor" letterSpacing="0.8" dominantBaseline="hanging">
          <textPath href="#pm-bottom" startOffset="50%" textAnchor="middle">Knock test mode</textPath>
        </text>
        <line x1="22" y1="58" x2="118" y2="58" stroke="currentColor" strokeWidth="1.2" />
        <line x1="22" y1="84" x2="118" y2="84" stroke="currentColor" strokeWidth="1.2" />
        <text x="70" y="76" fontSize="14" fontWeight="700" textAnchor="middle" fill="currentColor">{d}</text>
      </svg>
    </motion.div>
  );
}
