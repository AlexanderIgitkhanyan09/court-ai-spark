import { Link } from "@tanstack/react-router";

import { useI18n } from "@/i18n";
import { cn } from "@/lib/utils";

export function BallMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("size-7", className)} aria-hidden="true">
      <circle cx="12" cy="12" r="11" fill="var(--ball)" />
      <g fill="none" stroke="var(--c-marker)" strokeWidth="1.4" strokeLinecap="round">
        <path d="M12 1v22M1 12h22" />
        <path d="M4.3 4.3c3.4 3 3.4 12.4 0 15.4M19.7 4.3c-3.4 3-3.4 12.4 0 15.4" />
      </g>
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  const { t } = useI18n();
  return (
    <Link
      to="/"
      className={cn("flex shrink-0 items-center gap-2 rounded-full", className)}
      aria-label={t.nav.home}
    >
      <BallMark />
      {/* the wordmark is Latin in every language; on the narrowest phones the ball stands alone */}
      <span
        lang="en"
        className="hidden font-display text-[26px] leading-none font-extrabold tracking-[-0.01em] min-[440px]:inline"
      >
        CourtTime
      </span>
    </Link>
  );
}
