import { Link } from "@tanstack/react-router";
import { Moon, Sun } from "lucide-react";

import { Logo } from "@/components/court-time/logo";
import { SwitchPill } from "@/components/court-time/switch-pill";
import { Button } from "@/components/ui/button";
import { LANG_LABEL, useI18n } from "@/i18n";
import { LANGS, useBoard } from "@/lib/prefs";

export function BoardSwitch({ size = "sm" }: { size?: "sm" | "md" }) {
  const [board, setBoard] = useBoard();
  const { t } = useI18n();
  return (
    <SwitchPill
      label={t.board.label}
      size={size}
      value={board}
      onChange={setBoard}
      options={[
        {
          value: "day",
          label: <Sun className="size-4" aria-label={t.board.dayShort} />,
          title: t.board.day,
        },
        {
          value: "night",
          label: <Moon className="size-4" aria-label={t.board.nightShort} />,
          title: t.board.night,
        },
      ]}
    />
  );
}

/** Հայ / Рус / Eng — each language named in itself, so anyone can find their own. */
export function LangSwitch() {
  const { lang, setLang, t } = useI18n();
  return (
    <SwitchPill
      label={t.language.label}
      size="sm"
      value={lang}
      onChange={setLang}
      options={LANGS.map((l) => ({
        value: l,
        title: LANG_LABEL[l].name,
        label: (
          <span lang={l} className="px-px">
            {LANG_LABEL[l].short}
          </span>
        ),
      }))}
    />
  );
}

export function SiteHeader() {
  const { t } = useI18n();
  const links = [
    { to: "/courts", label: t.nav.courts },
    { to: "/matchmaking", label: t.nav.runs },
    { to: "/dashboard", label: t.nav.stats },
    { to: "/profile", label: t.nav.profile },
  ] as const;

  return (
    <header className="sticky top-0 z-40 border-b-2 border-line-strong bg-background/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-4 px-5 sm:px-8 lg:gap-6">
        <Logo />

        <nav
          aria-label={t.nav.main}
          className="hidden h-full min-w-0 items-stretch gap-0.5 lg:flex xl:gap-1"
        >
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="flex items-center border-b-[3px] border-transparent px-2.5 pt-[3px] text-[15px] font-medium whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground xl:px-3"
              activeProps={{ className: "border-ball! text-foreground!" }}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2.5">
          <LangSwitch />
          <BoardSwitch />
          {/* between lg and xl the nav already has Courts, and the row runs out of room */}
          <Button
            asChild
            variant="ember"
            size="sm"
            className="hidden md:inline-flex lg:hidden xl:inline-flex"
          >
            <Link to="/courts">{t.nav.bookCourt}</Link>
          </Button>
        </div>
      </div>

      <nav
        aria-label={t.nav.mainMobile}
        className="flex gap-1 overflow-x-auto border-t border-line px-3 lg:hidden"
      >
        {links.map((l) => (
          <Link
            key={l.to}
            to={l.to}
            className="shrink-0 border-b-[3px] border-transparent px-3 py-2.5 text-sm font-medium text-muted-foreground"
            activeProps={{ className: "border-ball! text-foreground!" }}
          >
            {l.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
