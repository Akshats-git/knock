import { AppShell } from "@/components/shell";
import { StoreProvider } from "@/lib/store";
import { QueueProvider } from "@/lib/queue";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <StoreProvider>
      <QueueProvider>
        <AppShell>{children}</AppShell>
      </QueueProvider>
    </StoreProvider>
  );
}
