import { useState } from "react";
import { SwitchPill } from "@/components/court-time/switch-pill";
import { useI18n } from "@/i18n";
import { initials, players, regionName, type RegionId } from "@/lib/armenia";
import { cn } from "@/lib/utils";

export function ArmeniaLeaderboard({
  region,
  highlight,
}: {
  region: RegionId;
  /** id of the player to mark as "you" */
  highlight?: string;
}) {
  const { t, tr, lang, num } = useI18n();
  const [mode, setMode] = useState<"national" | "regional">("national");
  const list = players
    .filter((p) => mode === "national" || p.region === region)
    .sort((a, b) => b.points - a.points)
    .slice(0, 10);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="text-[40px]">{t.leaderboard.title}</h2>
        <SwitchPill
          size="sm"
          label={t.leaderboard.scope}
          value={mode}
          onChange={setMode}
          options={[
            { value: "national", label: t.leaderboard.national },
            { value: "regional", label: regionName(region, lang) },
          ]}
        />
      </div>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-[13px] text-muted-foreground">
            <tr className="border-b-2 border-line-strong">
              <th scope="col" className="w-12 py-2 pr-2 pl-1 font-medium">
                {t.leaderboard.rank}
              </th>
              <th scope="col" className="py-2 pr-2 font-medium">
                {t.leaderboard.player}
              </th>
              <th scope="col" className="py-2 pr-2 font-medium">
                {t.leaderboard.marz}
              </th>
              <th scope="col" className="py-2 pr-2 text-right font-medium">
                {t.leaderboard.points}
              </th>
              <th scope="col" className="py-2 pr-1 text-right font-medium">
                {t.leaderboard.games}
              </th>
            </tr>
          </thead>
          <tbody>
            {list.map((p, i) => {
              const me = p.id === highlight;
              const name = tr(p.name);
              return (
                <tr
                  key={p.id}
                  className={cn(
                    "border-b border-line",
                    me && "bg-[color-mix(in_oklab,var(--ball)_14%,var(--board))]",
                  )}
                >
                  <td className={cn("num py-2.5 pr-2 pl-1 text-[22px]", i < 3 && "text-ball-ink")}>
                    {i + 1}
                  </td>
                  <td className="py-2.5 pr-2">
                    <span className="flex items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className="grid size-8 shrink-0 place-items-center rounded-full border-2 border-line-strong text-[11px] font-bold"
                      >
                        {initials(name)}
                      </span>
                      <span className="font-medium">
                        {name}
                        {me && (
                          <span className="ml-2 text-[13px] text-ball-ink">
                            {t.leaderboard.you}
                          </span>
                        )}
                      </span>
                    </span>
                  </td>
                  <td className="py-2.5 pr-2 text-muted-foreground">
                    {regionName(p.region, lang)}
                  </td>
                  <td className="tnum py-2.5 pr-2 text-right font-semibold">{num(p.points)}</td>
                  <td className="tnum py-2.5 pr-1 text-right text-muted-foreground">{p.games}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {list.length === 0 && (
          <p className="py-6 text-center text-muted-foreground">
            {t.leaderboard.empty(regionName(region, lang))}
          </p>
        )}
      </div>
    </div>
  );
}
