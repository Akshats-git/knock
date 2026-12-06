"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Sparks } from "@/components/brand/sparks";
import { ACCOUNT_CHANGE_KEY } from "@/lib/account-navigation";
import { useStore } from "@/lib/store";
import type { Account } from "./account-menu";
import { CommandPalette } from "./command-palette";
import { MobileTabs, MobileTopBar } from "./mobile-nav";
import { QueuePanel } from "./queue-panel";
import { Sidebar } from "./sidebar";

export function AppShell({ account, children }: { account: Account; children: React.ReactNode }) {
  const { state } = useStore();
  useEffect(() => {
    const changed = (e: StorageEvent) => { if (e.key === ACCOUNT_CHANGE_KEY) location.reload(); };
    const restored = (e: PageTransitionEvent) => { if (e.persisted) location.reload(); };
    window.addEventListener("storage", changed);
    window.addEventListener("pageshow", restored);
    return () => {
      window.removeEventListener("storage", changed);
      window.removeEventListener("pageshow", restored);
    };
  }, []);
  const params = useSearchParams();
  useEffect(() => {
    const status = params.get("verify");
    if (!status && !params.has("verified")) return;
    if (status === "expired") toast.error("This verification link has expired. Open a draft and request a new link.");
    else if (status === "account") toast.error("Open the verification link while signed in to the account that requested it.");
    else if (params.has("verified")) toast.success("Test address confirmed. You can now send a test email.");
    const url = new URL(location.href);
    url.searchParams.delete("verify");
    url.searchParams.delete("verified");
    window.history.replaceState(null, "", url);
  }, [params]);
  const inPipeline = Object.keys(state.pipeline).length;

  return (
    <Sparks>
      <div className="min-h-dvh bg-paper md:grid md:grid-cols-[236px_minmax(0,1fr)]">
        <Sidebar account={account} counts={{ "/app/pipeline": inPipeline || undefined }} />
        <MobileTopBar account={account} />
        <main className="min-w-0 pb-24 md:pb-0">{children}</main>
        <MobileTabs />
        <CommandPalette />
        <QueuePanel />
      </div>
    </Sparks>
  );
}
