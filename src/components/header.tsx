import Link from "next/link";
import { Button } from "./ui/button";

// components
import Nav from "./nav";
import MobileNav from "./MobileNav";

const Header = () => {
  return (
    <header
      className="py-6 xl:py-8 sticky top-0 z-50 backdrop-blur-lg bg-primary/85 border-b border-white/[0.08] shadow-soft"
      style={{ willChange: "transform" }}
    >
      <div className="container mx-auto flex justify-between items-center">
        {/*logo*/}
        <Link href="/" className="group">
          <h1 className="text-3xl xl:text-4xl font-bold transition-all duration-300">
            <span className="bg-gradient-accent bg-clip-text text-transparent group-hover:opacity-80">
              Guido
            </span>
            <span className="text-accent group-hover:text-cyan transition-colors duration-300">
              .
            </span>
          </h1>
        </Link>

        {/*desktop nav & hire me button*/}
        <div className="hidden xl:flex items-center gap-8">
          <Nav />
          {/* <Link href="/contact">
            <Button className="bg-gradient-accent text-white hover:shadow-glow-lg transition-all duration-300 font-semibold">
              Contrátame
            </Button>
          </Link> */}
        </div>

        {/* mobile nav*/}
        <div className="xl:hidden">
          <MobileNav></MobileNav>
        </div>
      </div>
    </header>
  );
};

export default Header;
