import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AppShell } from "@/components/app-shell/app-shell";
import { currentAccount } from "@/lib/session";
import { QueueProvider } from "@/lib/queue";
import { StoreProvider } from "@/lib/store";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<ShellFallback />}>
      <SignedIn>{children}</SignedIn>
    </Suspense>
  );
}

/** Reads the account cookie per request; the proxy has already sent signed-out visitors to /sign-in. */
async function SignedIn({ children }: { children: React.ReactNode }) {
  const account = await currentAccount();
  if (!account) redirect("/sign-in");
  return (
    <StoreProvider key={account.uid} userId={account.uid} userName={account.name}>
      <QueueProvider>
        <AppShell account={{ name: account.name, email: account.email }}>{children}</AppShell>
      </QueueProvider>
    </StoreProvider>
  );
}

function ShellFallback() {
  return (
    <div className="min-h-dvh bg-paper md:grid md:grid-cols-[236px_minmax(0,1fr)]" aria-busy="true">
      <div className="hidden h-dvh border-r border-rule bg-sheet md:block" />
      <div className="h-14 border-b border-rule bg-sheet md:hidden" />
    </div>
  );
}
