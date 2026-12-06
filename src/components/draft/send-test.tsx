"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, MailCheck, Send, X } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { toast } from "sonner";
import { Button, inputCls } from "@/components/ui";
import { loadCv, useStore } from "@/lib/store";
import type { useDraftSession } from "./use-draft-session";

export function SendTest({ personId, subject, body, kind, disabled, session, sessionError, refresh }: { personId: string; subject: string; body: string; kind: string; disabled?: boolean } & ReturnType<typeof useDraftSession>) {
  const { userId, state, update } = useStore();
  const [attach, setAttach] = useState(false);
  const attachment = state.profileSource === "cv" && state.cvName && state.cvId;
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [phase, setPhase] = useState<"idle" | "linking" | "linkSent" | "sending">("idle");
  const [verifyError, setVerifyError] = useState("");
  const [preview, setPreview] = useState(false);
  const key = kind === "first" ? personId : `${personId}:${kind}`;
  const inputRef = useRef<HTMLInputElement>(null);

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
    const at = new Date().toISOString();
    update((s) => {
      const item = s.pipeline[personId];
      const draft = s.drafts[key];
      if (!item || !draft || !s.confirmed || s.profileRevision !== state.profileRevision) return s;
      const sameLetter = draft.body === body && draft.subject === subject && draft.profileRevision === state.profileRevision;
      return {
        ...s,
        drafts: sameLetter ? { ...s.drafts, [key]: { ...draft, testSentAt: at, testSentLabel: label } } : s.drafts,
        pipeline: { ...s.pipeline, [personId]: { ...item, events: [...item.events, { at, what: label === "Preview" ? "Previewed test send" : "Test email sent to yourself" }] } },
      };
    });
  }

  async function send() {
    if (!session || phase === "sending") return;
    if (!subject.trim() || !body.trim()) return toast.error("Add a subject and email body before sending.");
    if (subject.length > 200 || body.length > 5000) return toast.error("Use a subject up to 200 characters and an email body up to 5,000 characters.");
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
      fd.append("expectedEmail", session.email);
      fd.append("accountId", userId);
      if (attach && attachment) fd.append("cv", await loadCv(userId, attachment));
      const res = await fetch("/api/send", { method: "POST", body: fd });
      const j = await res.json();
      if (!res.ok) {
        if (res.status === 401 || res.status === 409) void refresh();
        throw new Error(j.error);
      }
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
      if (!disabled && session && (phase === "idle" || (phase === "linkSent" && session.email))) send();
    };
  });

  async function startVerify(e: React.FormEvent) {
    e.preventDefault();
    setVerifyError("");
    setPhase("linking");
    try {
      const res = await fetch("/api/verify/start", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, next: location.pathname + location.search }) });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error);
      if (j.mode === "preview") {
        setOpen(false);
        setPhase("idle");
        setPreview(true);
        stamp("Preview");
        void refresh();
      } else setPhase("linkSent");
    } catch (err) {
      setVerifyError((err as Error).message || "Could not send a verification link. Try again.");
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
        {session && !session.smtp ? "Preview test email" : "Send test to me"}
      </Button>
      {sessionError && <Button variant="ghost" onClick={refresh}>Retry email settings</Button>}

      {open && !session?.email && (
        <Modal label="Confirm your address" className="items-center justify-center p-4" onClose={() => { setOpen(false); setPhase("idle"); }}>
          <div className="relative w-full max-w-sm rounded-xl bg-sheet p-5 shadow-lift">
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
                {verifyError && <p role="alert" className="mt-2 text-postmark">{verifyError}</p>}
                <Button variant="primary" className="mt-2 w-full" disabled={phase === "linking"}>
                  {phase === "linking" && <Loader2 size={15} className="animate-spin motion-reduce:animate-none" />} Send me the link
                </Button>
              </form>
            )}
          </div>
        </Modal>
      )}

      {preview && <PreviewDialog subject={subject} body={body} onClose={() => setPreview(false)} />}
    </div>
  );
}

function PreviewDialog({ subject, body, onClose }: { subject: string; body: string; onClose: () => void }) {
  return (
    <Modal label="Test send preview" className="items-end justify-center p-4 sm:items-center" onClose={onClose}>
      <div className="max-h-full w-full max-w-lg overflow-y-auto rounded-2xl bg-sheet p-6 shadow-lift">
        <p className="display text-[24px]">Preview of the test email</p>
        <p className="mt-1 text-[13px] text-faded">This deployment has no mail server configured, so nothing was sent. With SMTP set, this exact email goes to your confirmed address only.</p>
        <div className="mt-4 rounded-lg bg-inland p-4 text-[13px]">
          <div><span className="text-faded">Subject:</span> {subject}</div>
          <pre className="mt-3 font-serif text-[15px] leading-relaxed whitespace-pre-wrap break-words">{body}</pre>
        </div>
        <div className="mt-3 flex justify-end">
          <Button onClick={onClose}>Close</Button>
        </div>
      </div>
    </Modal>
  );
}
