"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { buttonCls, type ButtonVariant } from "@/components/ui";

/** Signs in to the shared demo account with a sample student loaded. */
export function useDemo() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function open() {
    setBusy(true);
    try {
      const res = await fetch("/api/auth/demo", { method: "POST" });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error);
      router.push(j.next);
      router.refresh();
    } catch {
      toast.error("Could not open the demo account. Try again.");
      setBusy(false);
    }
  }
  return { busy, open };
}

export function DemoButton({ children = "Try the demo", variant = "secondary", size = "md", className }: { children?: React.ReactNode; variant?: ButtonVariant; size?: "sm" | "md" | "lg"; className?: string }) {
  const { busy, open } = useDemo();
  return (
    <button type="button" disabled={busy} className={buttonCls(variant, size, className)} onClick={open}>
      {busy && <Loader2 size={15} className="animate-spin motion-reduce:animate-none" />}
      {children}
    </button>
  );
}
