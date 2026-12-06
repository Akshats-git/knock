"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Loader2, MailCheck, Send, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";
import { Button, inputCls } from "@/components/ui";
import { loadCv, useStore } from "@/lib/store";

interface Session { email: string | null; smtp: boolean }

export function SendTest({ personId, subject, body, kind, disabled }: { personId: string; subject: string; body: string; kind: string; disabled?: boolean }) {
  const { userId, state, update } = useStore();
  const [attach, setAttach] = useState(false);
  const attachment = state.profileSource === "cv" && state.cvName && state.cvId;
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
      if (attach && attachment) fd.append("cv", await loadCv(userId, attachment));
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
      {attachment && (
        <label className="mb-2 flex items-center gap-2 text-[13px]">
          <input type="checkbox" checked={attach} onChange={(e) => setAttach(e.target.checked)} />
          Attach {state.cvName}
        </label>
      )}
      {state.cvName && !attachment && <p className="text-[13px]">Upload your PDF again to attach it.</p>}
      <Button variant="primary" onClick={send} disabled={disabled || phase === "sending" || !session} title={session?.email ? `Goes to ${session.email}` : undefined}>
        {phase === "sending" ? <Loader2 size={15} className="animate-spin motion-reduce:animate-none" /> : <Send size={15} />}
        Send test to me
      </Button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.16 }}
            className="absolute bottom-full left-0 z-30 mb-2 w-[min(360px,calc(100vw-2rem))] rounded-xl bg-sheet p-5 shadow-lift"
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
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/30 p-4 backdrop-blur-[2px] sm:items-center" onClick={onClose}>
      <div role="dialog" aria-label="Test send preview" className="w-full max-w-lg rounded-2xl bg-sheet p-6 shadow-lift" onClick={(e) => e.stopPropagation()}>
        <p className="display text-[24px]">Preview of the test email</p>
        <p className="mt-1 text-[13px] text-faded">This deployment has no mail server configured, so nothing was sent. With SMTP set, this exact email goes to your confirmed address only.</p>
        <div className="mt-4 rounded-lg bg-inland p-4 text-[13px]">
          <div><span className="text-faded">Subject:</span> {subject}</div>
          <pre className="mt-3 font-serif text-[15px] leading-relaxed whitespace-pre-wrap">{body}</pre>
        </div>
        <div className="mt-3 flex justify-end">
          <Button onClick={onClose}>Close</Button>
        </div>
      </div>
    </div>
  );
}
