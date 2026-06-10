import type { HTMLAttributes, ReactNode } from "react";

interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  title?: ReactNode;
  eyebrow?: ReactNode;
  children: ReactNode;
}

export function RetroCard({ title, eyebrow, children, className = "", ...rest }: Props) {
  return (
    <div
      className={`bg-card border-2 border-ink shadow-retro p-4 paper-texture ${className}`}
      {...rest}
    >
      {(eyebrow || title) && (
        <div className="mb-3 pb-2 border-b border-ink/30">
          {eyebrow && (
            <div className="text-[10px] uppercase tracking-[0.2em] text-ink/60 font-bold">
              {eyebrow}
            </div>
          )}
          {title && (
            <h3 className="font-display text-lg uppercase tracking-tight text-ink leading-none mt-1">
              {title}
            </h3>
          )}
        </div>
      )}
      {children}
    </div>
  );
}
