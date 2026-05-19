import { MessageCircle, Phone } from "lucide-react";

import { fr } from "@/lib/i18n/fr";

const WHATSAPP_DISPLAY = "+216 55 817 131";
const WHATSAPP_LINK = "https://wa.me/21655817131";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border bg-foreground text-background">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <p className="font-sans text-lg font-bold tracking-tight">MyRent</p>
          <p className="mt-1 max-w-sm text-sm text-background/70">
            {fr.footer.description}
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:items-end">
          <a
            href={WHATSAPP_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-medium text-brand-foreground transition-opacity hover:opacity-90"
          >
            <MessageCircle className="size-4" />
            {fr.footer.whatsapp}
          </a>
          <p className="inline-flex items-center gap-2 text-sm text-background/80">
            <Phone className="size-4" />
            {WHATSAPP_DISPLAY}
          </p>
        </div>
      </div>
      <div className="border-t border-background/10 py-4 text-center text-xs text-background/50">
        © {new Date().getFullYear()} MyRent. {fr.footer.rights}
      </div>
    </footer>
  );
}
