import { Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

const links = [
  { label: "Features", href: "#features" },
  { label: "About", href: "#about" },
  { label: "Privacy" },
  { label: "Terms" },
];

export default function Footer() {
  return (
    <footer className="bg-[#1A1627] px-6 pb-8 pt-6 md:px-16">
      <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
        <Link to="/" className="flex items-center gap-2 text-white">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#6B55E0]">
            <Sparkles size={16} />
          </span>
          <span className="text-2xl font-medium">
            Folio<span className="text-[#6B5BDB]">.</span>
          </span>
        </Link>

        <p className="text-[13px] text-[#8A869B] md:mr-12 md:mt-5 md:max-w-[360px]">
          Helping developers tell better stories about the work they build.
        </p>
      </div>

      <nav className="mt-8 flex flex-wrap gap-8 text-[13px] text-[#8A869B] md:pl-[270px]">
        {links.map((link) => {
          if (link.href) {
            return (
              <a
                key={link.label}
                href={link.href}
                className="transition hover:text-white"
              >
                {link.label}
              </a>
            );
          }
          return (
            <span
              key={link.label}
              aria-disabled="true"
              title="Coming soon"
              className="cursor-not-allowed text-[#5f5b6d]"
            >
              {link.label}
            </span>
          );
        })}
      </nav>

      <div className="mt-8 border-t border-white/10 pt-5 text-[11px] text-[#8A869B]">
        © 2026 Folio. Built by Group 3.
      </div>
    </footer>
  );
}
