import { forwardRef, type ButtonHTMLAttributes } from "react";

type Variant = "default" | "primary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  active?: boolean;
}

const base =
  "inline-flex items-center justify-center gap-2 font-display font-bold uppercase tracking-wide border-2 border-ink transition-transform duration-100 select-none disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none disabled:translate-x-0 disabled:translate-y-0";

const sizes: Record<Size, string> = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-4 py-2.5 text-sm",
  lg: "px-6 py-3.5 text-base",
};

export const RetroButton = forwardRef<HTMLButtonElement, Props>(
  ({ variant = "default", size = "md", active, className = "", ...rest }, ref) => {
    const variantCls =
      active
        ? "bg-ink text-paper shadow-retro hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-retro-sm"
        : variant === "primary"
        ? "bg-coral text-paper shadow-retro hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-retro-sm"
        : variant === "danger"
        ? "bg-ink text-paper shadow-retro hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-retro-sm"
        : variant === "ghost"
        ? "bg-transparent text-ink hover:bg-ink/5"
        : "bg-paper text-ink shadow-retro hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-retro-sm";
    return (
      <button
        ref={ref}
        className={`${base} ${sizes[size]} ${variantCls} ${className}`}
        {...rest}
      />
    );
  }
);
RetroButton.displayName = "RetroButton";
