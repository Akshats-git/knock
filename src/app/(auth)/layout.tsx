import { Wordmark } from "@/components/brand/wordmark";
import { AuthAside } from "@/components/auth/auth-aside";
import { Sparks } from "@/components/brand/sparks";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="force-light grid min-h-dvh bg-paper text-ink lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="flex flex-col px-5 py-6 sm:px-10">
        <Wordmark />
        <main className="flex flex-1 items-center justify-center py-12">
          <Sparks>
            <div className="flex h-full items-center justify-center">{children}</div>
          </Sparks>
        </main>
      </div>
      <AuthAside />
    </div>
  );
}
