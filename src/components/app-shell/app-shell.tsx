"use client";

import { Sparks } from "@/components/brand/sparks";
import { useStore } from "@/lib/store";
import type { Account } from "./account-menu";
import { CommandPalette } from "./command-palette";
import { MobileTabs, MobileTopBar } from "./mobile-nav";
import { QueuePanel } from "./queue-panel";
import { Sidebar } from "./sidebar";

export function AppShell({ account, children }: { account: Account; children: React.ReactNode }) {
  const { state } = useStore();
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
