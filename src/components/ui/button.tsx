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
    variant === "primary" && "bg-pill font-semibold text-[#1f1418] shadow-[0_0_0_2px_#1f1418,3px_3px_0_#1f1418] hover:-translate-y-px hover:shadow-[0_0_0_2px_#1f1418,4px_4px_0_#1f1418]",
    variant === "secondary" && "bg-sheet text-ink shadow-[0_0_0_1.5px_var(--ink)] hover:bg-rule-soft",
    variant === "ghost" && "text-faded hover:bg-rule-soft hover:text-ink",
    variant === "danger" && "text-postmark hover:bg-postmark/10",
    variant === "light" && "bg-white font-semibold text-[#1f1418] shadow-[0_0_0_2px_#1f1418] hover:bg-pill",
    className,
  );

export const Button = forwardRef<HTMLButtonElement, Props>(function Button({ variant, size, className, ...p }, ref) {
  return <button ref={ref} {...p} className={buttonCls(variant, size, className)} />;
});
