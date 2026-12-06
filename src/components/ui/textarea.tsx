import { cn } from "@/lib/utils";
import { fieldBase } from "./field";

export function Textarea({
  className,
  ...props
}: React.ComponentProps<"textarea">) {
  return <textarea className={cn(fieldBase, "p-4", className)} {...props} />;
}
