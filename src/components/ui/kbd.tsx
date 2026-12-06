export function Kbd({ children }: { children: React.ReactNode }) {
  return <kbd className="inline-flex h-5 min-w-5 items-center justify-center rounded-[5px] bg-sheet px-1 font-sans text-[11px] text-faded shadow-[inset_0_0_0_1px_var(--rule),0_1px_0_var(--rule)]">{children}</kbd>;
}
