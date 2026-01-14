import { ButtonHTMLAttributes, forwardRef } from "react";
import { clsx } from "clsx";

interface ShinyButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger" | "success";
}

export const ShinyButton = forwardRef<HTMLButtonElement, ShinyButtonProps>(
  ({ className, variant = "primary", ...props }, ref) => {
    const variants = {
      primary: "bg-primary hover:bg-indigo-500 text-white shadow-primary/20",
      secondary: "bg-secondary hover:bg-secondary/80 text-secondary-foreground shadow-black/20",
      danger: "bg-destructive hover:bg-destructive/90 text-white shadow-destructive/20",
      success: "bg-emerald-500 hover:bg-emerald-600 text-white shadow-emerald-500/20",
    };

    return (
      <button
        ref={ref}
        className={clsx(
          "relative px-6 py-2.5 rounded-md font-medium text-sm transition-all duration-200",
          "shadow-lg active:scale-95 disabled:opacity-50 disabled:pointer-events-none",
          "overflow-hidden group",
          variants[variant],
          className
        )}
        {...props}
      >
        <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:animate-[shimmer_1s_infinite]" />
        {props.children}
      </button>
    );
  }
);

ShinyButton.displayName = "ShinyButton";
