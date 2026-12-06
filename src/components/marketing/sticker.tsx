import { clsx } from "clsx";

/** A tilted, ink-outlined card with a picture on top and a handwritten-feel caption, like a sticker on a desk. */
export function Sticker({ caption, tilt, className, children, tileClass }: { caption: string; tilt: number; className?: string; tileClass?: string; children: React.ReactNode }) {
  return (
    <figure className={clsx("sticker w-[132px] rounded-[18px] bg-white p-2 pb-1 sm:w-[150px]", className)} style={{ rotate: `${tilt}deg` }}>
      <div className={clsx("relative flex aspect-square items-center justify-center overflow-hidden rounded-[12px]", tileClass)}>{children}</div>
      <figcaption className="py-1.5 text-center text-[12px] font-medium text-ink">{caption}</figcaption>
    </figure>
  );
}
