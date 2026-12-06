import SplitText from "@/components/reactbits/SplitText";

/** Page title row. A plain-string title rises in word by word; actions sit on the right on wide screens. */
export function PageHeader({ title, sub, children, className = "px-4 md:px-10" }: { title: React.ReactNode; sub?: React.ReactNode; children?: React.ReactNode; className?: string }) {
  return (
    <div className={`flex flex-col gap-4 pt-7 pb-6 sm:flex-row sm:items-end sm:justify-between md:pt-10 ${className}`}>
      <div className="min-w-0">
        <h1 className="display text-[32px] md:text-[42px]">
          {typeof title === "string" ? (
            <SplitText text={title} tag="span" splitType="words" delay={45} duration={0.6} from={{ opacity: 0, y: 18 }} to={{ opacity: 1, y: 0 }} trigger="load" textAlign="left" />
          ) : (
            title
          )}
        </h1>
        {sub && <div className="mt-2 max-w-[60ch] text-[14.5px] text-faded">{sub}</div>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}
