import { clsx } from "clsx";
import { forwardRef } from "react";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "light";
type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant; size?: "sm" | "md" | "lg" };

export const buttonCls = (variant: ButtonVariant = "secondary", size: "sm" | "md" | "lg" = "md", className?: string) =>
  clsx(
    "inline-flex items-center justify-center gap-1.5 rounded-full font-medium whitespace-nowrap select-none",
    "transition-[background-color,color,box-shadow,transform] duration-150 ease-out active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45",
    size === "sm" && "h-8 px-3 text-[13px]",
    size === "md" && "h-9 px-4 text-[14px]",
    size === "lg" && "h-12 px-6 text-[15px]",
    variant === "primary" && "bg-cobalt text-white shadow-[0_6px_16px_-6px_rgba(51,85,255,0.55)] hover:bg-cobalt-deep",
    variant === "secondary" && "bg-sheet text-ink shadow-[0_0_0_1px_var(--rule)] hover:shadow-[0_0_0_1px_var(--ink-faded)]",
    variant === "ghost" && "text-faded hover:bg-rule-soft hover:text-ink",
    variant === "danger" && "text-postmark hover:bg-postmark/10",
    variant === "light" && "bg-white text-cobalt-deep shadow-[0_8px_24px_-8px_rgba(0,0,0,0.25)] hover:bg-white/90",
    className,
  );

export const Button = forwardRef<HTMLButtonElement, Props>(function Button({ variant, size, className, ...p }, ref) {
  return <button ref={ref} {...p} className={buttonCls(variant, size, className)} />;
});
