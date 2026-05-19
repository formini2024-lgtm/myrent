import { LogoWordmark } from "@/components/logo-wordmark";
import { fr } from "@/lib/i18n/fr";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/80">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:h-16 sm:px-6">
        <LogoWordmark />
        <a
          href="#fleet"
          className="cursor-pointer rounded-full bg-brand px-4 py-2 text-xs font-medium text-brand-foreground transition-opacity hover:opacity-90 sm:text-sm"
        >
          {fr.header.cta}
        </a>
      </div>
    </header>
  );
}
