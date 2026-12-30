import type { ReactNode } from "react";
import { Link, NavLink } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { Button } from "@/components/ui/button";
import { ThemePicker } from "@/features/theme/ThemePicker";
import { usePageTitle } from "@/shared/hooks/use-page-title";
import { namedPage } from "@/shared/seo/page-title";
import { cn } from "@/shared/lib/utils";
import { EXTRAS } from "./extras";

/** An outside link inside running text. */
export function TextLink({
  href,
  strong = false,
  children,
}: {
  href: string;
  strong?: boolean;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={cn(
        "underline underline-offset-2",
        strong
          ? "text-foreground hover:text-metal-ink"
          : "hover:text-foreground",
      )}
    >
      {children}
    </a>
  );
}

/** The frame the side pages share: way back, way across, title, small print. */
export function ExtrasPage({
  title,
  intro,
  footnote,
  children,
}: {
  title: string;
  intro: ReactNode;
  footnote: ReactNode;
  children: ReactNode;
}) {
  usePageTitle(namedPage(title));

  return (
    <div className="mx-auto min-h-dvh max-w-6xl px-4 pb-16 pt-6 sm:px-6 sm:pt-8">
      <div className="flex items-center justify-between">
        <Button asChild variant="ghost" size="sm" className="-ml-2">
          <Link to="/">
            <ArrowLeft className="size-4" />
            All titles
          </Link>
        </Button>
        <div className="flex items-center gap-3">
          <ThemePicker />
          <Link
            to="/"
            aria-label="Marvel Order"
            className="transition-opacity hover:opacity-80"
          >
            <BrandLogo className="size-8" />
          </Link>
        </div>
      </div>

      <nav aria-label="Doomsday extras" className="mt-6 flex gap-5 border-b">
        {EXTRAS.map((extra) => (
          <NavLink
            key={extra.path}
            to={extra.path}
            className={({ isActive }) =>
              cn(
                "-mb-px border-b-2 pb-2 font-display text-sm font-semibold tracking-wide transition-colors",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/70",
                isActive
                  ? "border-metal-strong text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground",
              )
            }
          >
            {extra.title}
          </NavLink>
        ))}
      </nav>

      <header className="mt-6">
        <h1 className="text-4xl font-bold leading-[0.95] tracking-tight text-balance sm:text-6xl">
          {title}
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-muted-foreground sm:text-base">
          {intro}
        </p>
      </header>

      {children}

      <p className="mt-14 max-w-3xl text-[11px] leading-relaxed text-muted-foreground">
        {footnote} Comics art from the{" "}
        <TextLink href="https://marvel.fandom.com/">Marvel Database</TextLink>,
        © Marvel. Actor photos from{" "}
        <TextLink href="https://www.themoviedb.org/">TMDB</TextLink>.
      </p>
    </div>
  );
}
