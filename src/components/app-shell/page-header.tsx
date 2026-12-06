/** Page title row. Actions sit on the right on wide screens and wrap below on narrow ones. */
export function PageHeader({ title, sub, children }: { title: React.ReactNode; sub?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-4 px-4 pt-7 pb-6 sm:flex-row sm:items-end sm:justify-between md:px-10 md:pt-10">
      <div className="min-w-0">
        <h1 className="display text-[32px] md:text-[40px]">{title}</h1>
        {sub && <div className="mt-2 max-w-[60ch] text-[14.5px] text-faded">{sub}</div>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}
