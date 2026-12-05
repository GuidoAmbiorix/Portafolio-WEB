import { cn } from "@/lib/utils";

export function Textarea({
  className,
  ...props
}: React.ComponentProps<"textarea">) {
  return (
    <textarea
      className={cn(
        "glass-card w-full rounded-xl border-white/10 p-4 text-sm text-secondary placeholder:text-secondary/40 outline-none focus:border-accent/50",
        className
      )}
      {...props}
    />
  );
}
