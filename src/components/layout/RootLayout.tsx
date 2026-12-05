import { Header } from "./Header";
import { PageTransition } from "./PageTransition";
import { WhatsAppButton } from "./WhatsAppButton";
import { useSmoothScroll } from "@/lib/useSmoothScroll";

export function RootLayout() {
  useSmoothScroll();
  return (
    <div className="flex min-h-svh flex-col">
      <Header />
      <PageTransition />
      <WhatsAppButton />
    </div>
  );
}
