import { cn } from "@/lib/utils";

export function Input({
  className,
  ...props
}: React.ComponentProps<"input">) {
  return (
    <input
      className={cn(
        "glass-card h-11 w-full rounded-xl border-white/10 px-4 text-sm text-secondary placeholder:text-secondary/40 outline-none focus:border-accent/50",
        className
      )}
      {...props}
    />
  );
}
