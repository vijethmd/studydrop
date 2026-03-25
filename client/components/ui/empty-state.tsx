import { Card } from "@/components/ui/card";

export function EmptyState({
  title,
  description,
  action
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <Card className="flex min-h-64 flex-col items-center justify-center gap-3 border-dashed p-8 text-center">
      <div className="rounded-full bg-accent px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
        StudyDrop
      </div>
      <h3 className="text-xl font-semibold text-foreground">{title}</h3>
      <p className="max-w-md text-sm leading-6 text-muted-foreground">{description}</p>
      {action}
    </Card>
  );
}
