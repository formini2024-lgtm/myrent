import { Car } from "lucide-react";
import Link from "next/link";

import { fr } from "@/lib/i18n/fr";
import { cn } from "@/lib/utils";

type LogoWordmarkProps = {
  href?: string;
  className?: string;
  showTagline?: boolean;
};

export function LogoWordmark({
  href = "/",
  className,
  showTagline = true,
}: LogoWordmarkProps) {
  const content = (
    <>
      <span className="flex size-9 items-center justify-center rounded-lg bg-foreground text-background">
        <Car className="size-5" strokeWidth={2} />
      </span>
      <div className="leading-tight">
        <span className="block font-sans text-base font-bold tracking-tight sm:text-lg">
          MyRent
        </span>
        {showTagline && (
          <span className="hidden text-xs text-muted-foreground sm:block">
            {fr.header.tagline}
          </span>
        )}
      </div>
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        className={cn("flex cursor-pointer items-center gap-2.5", className)}
      >
        {content}
      </Link>
    );
  }

  return <div className={cn("flex items-center gap-2.5", className)}>{content}</div>;
}
