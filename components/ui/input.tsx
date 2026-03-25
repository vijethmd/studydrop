import { forwardRef, type InputHTMLAttributes } from "react";

import { cn } from "@/lib/utils";

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(function Input({ className, ...props }, ref) {
  return (
    <input
      ref={ref}
      className={cn(
        "w-full rounded-2xl border border-border bg-background/70 px-4 py-3 text-sm text-foreground outline-none ring-0 transition placeholder:text-muted-foreground focus:border-primary/40 focus:bg-background",
        className
      )}
      {...props}
    />
  );
});
