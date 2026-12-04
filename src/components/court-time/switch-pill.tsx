import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export type SwitchOption<T extends string> = { value: T; label: ReactNode; title?: string };

/**
 * Segmented switch with a sliding thumb. Behaves as a radio group:
 * arrow keys move the choice, only the chosen option is in the tab order.
 * The thumb only slides when someone picks; a value restored on load jumps into place.
 */
export function SwitchPill<T extends string>({
  options,
  value,
  onChange,
  label,
  size = "md",
  className,
}: {
  options: SwitchOption<T>[];
  value: T;
  onChange: (v: T) => void;
  label: string;
  size?: "sm" | "md";
  className?: string;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const [touched, setTouched] = useState(false);
  const pick = (v: T) => {
    setTouched(true);
    onChange(v);
  };
  const index = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );

  function onKey(e: KeyboardEvent) {
    const step =
      e.key === "ArrowRight" || e.key === "ArrowDown"
        ? 1
        : e.key === "ArrowLeft" || e.key === "ArrowUp"
          ? -1
          : 0;
    if (!step) return;
    e.preventDefault();
    const next = (index + step + options.length) % options.length;
    pick(options[next]!.value);
    refs.current[next]?.focus();
  }

  return (
    <div
      role="radiogroup"
      aria-label={label}
      onKeyDown={onKey}
      className={cn(
        "relative inline-grid grid-flow-col auto-cols-fr rounded-full border-2 border-line-strong p-[3px]",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "absolute inset-y-[3px] left-[3px] rounded-full bg-marker",
          touched &&
            "transition-transform duration-300 ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none",
        )}
        style={{
          width: `calc((100% - 6px) / ${options.length})`,
          transform: `translateX(${index * 100}%)`,
        }}
      />
      {options.map((o, i) => {
        const on = i === index;
        return (
          <button
            key={o.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            title={o.title}
            onClick={() => pick(o.value)}
            className={cn(
              "relative z-10 flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full font-medium focus-visible:outline-offset-1",
              touched && "transition-colors duration-300",
              size === "sm" ? "h-7 px-3 text-[13px]" : "h-9 px-4 text-sm",
              on ? "text-board" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/** A single on/off switch with its label, for add-ons like camera tracking. */
export function Toggle({
  checked,
  onChange,
  children,
  id,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  children: ReactNode;
  id: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <label htmlFor={id} className="cursor-pointer">
        {children}
      </label>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative h-7 w-12 shrink-0 rounded-full border-2 transition-colors duration-300",
          checked ? "border-ball bg-ball" : "border-line-strong bg-transparent",
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            "absolute top-1/2 left-[3px] size-[18px] -translate-y-1/2 rounded-full transition-transform duration-300 ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none",
            checked ? "translate-x-[20px] bg-board" : "bg-marker",
          )}
        />
      </button>
    </div>
  );
}
