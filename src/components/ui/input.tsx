import { cn } from "@/lib/utils";
import { fieldBase } from "./field";

export function Input({
  className,
  ...props
}: React.ComponentProps<"input">) {
  return <input className={cn(fieldBase, "h-11 px-4", className)} {...props} />;
}
