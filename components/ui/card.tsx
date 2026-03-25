import { cn } from "@/lib/utils";

export function Card({
  className,
  children
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return <div className={cn("rounded-[28px] border border-border bg-card/90 shadow-soft", className)}>{children}</div>;
}
