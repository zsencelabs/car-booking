"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronDown, Clock } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

const STEP_MINUTES = 15;

/** Every pickup slot in a day, as `HH:mm`. */
const SLOTS = Array.from({ length: (24 * 60) / STEP_MINUTES }, (_, i) => {
  const m = i * STEP_MINUTES;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
});

/** `HH:mm` as "9:15 AM". */
export function formatTimeLabel(value?: string) {
  const match = value?.match(/^(\d{2}):(\d{2})$/);
  if (!match) return "";
  const h = Number(match[1]);
  return `${h % 12 || 12}:${match[2]} ${h < 12 ? "AM" : "PM"}`;
}

/**
 * Themed time picker: a popover list of 15-minute slots. `value` is `HH:mm`.
 * Only slots from `minTime` on are listed, such as the rest of today.
 */
export function TimePicker({ id, value, onChange, minTime, placeholder = "Select a time", invalid, variant = "field", popoverClassName }: {
  id: string;
  value?: string;
  onChange: (value: string) => void;
  minTime?: string;
  placeholder?: string;
  invalid?: boolean;
  /** `bare` drops the border and icons, for a trigger sitting inside a labelled segment of its own. */
  variant?: "field" | "bare";
  /** Extra classes for the popup, e.g. `dark` when the trigger sits in a dark-themed section. */
  popoverClassName?: string;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const listRef = useRef<HTMLDivElement>(null);
  const label = formatTimeLabel(value);
  const slots = minTime ? SLOTS.filter((slot) => slot >= minTime) : SLOTS;

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (next) setActive(Math.max(0, value ? slots.indexOf(value) : -1));
  }

  // Centre the chosen slot when the popup mounts (it renders in a portal, so this runs as a ref callback).
  // Stable, so it runs only when the list mounts, not on every hover re-render.
  const placeList = useCallback((list: HTMLDivElement | null) => {
    listRef.current = list;
    const el = list?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (list && el) list.scrollTop = el.offsetTop - list.clientHeight / 2 + el.offsetHeight / 2;
  }, []);

  // Then keep the keyboard-highlighted slot in view as it moves.
  useEffect(() => {
    if (open && active >= 0) document.getElementById(`${id}-slot-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [open, active, id]);

  function pick(slot: string) {
    onChange(slot);
    setOpen(false);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, slots.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    else if (e.key === "Enter" && slots[active]) { e.preventDefault(); pick(slots[active]); }
  }

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger
        id={id}
        aria-invalid={invalid}
        onKeyDown={(e) => { if (e.key === "ArrowDown" && !open) { e.preventDefault(); handleOpenChange(true); } }}
        className={variant === "bare" ? cn(
          "block w-full truncate rounded-md bg-transparent text-left text-[15px] outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
          !label && "text-muted-foreground",
        ) : cn(
          "flex h-12 w-full min-w-0 items-center gap-2 rounded-xl border border-input bg-background shadow-xs px-3 text-left sm:gap-3 sm:px-4 text-base outline-none transition-colors hover:border-foreground/30 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 data-popup-open:border-ring data-popup-open:ring-3 data-popup-open:ring-ring/50 md:text-sm dark:bg-input/30",
          invalid && "border-destructive ring-3 ring-destructive/20 hover:border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20 dark:border-destructive/50 dark:ring-destructive/40",
        )}
      >
        {variant === "bare" ? (label || placeholder) : (
          <>
            <Clock aria-hidden className="size-[18px] shrink-0 text-muted-foreground" />
            <span className={cn("min-w-0 flex-1 truncate", !label && "text-muted-foreground")}>{label || placeholder}</span>
            <ChevronDown aria-hidden className={cn("size-4 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")} />
          </>
        )}
      </PopoverTrigger>

      <PopoverContent align="start" sideOffset={8} initialFocus={listRef} className={cn("w-44 rounded-2xl p-1.5", popoverClassName)}>
        <div
          ref={placeList}
          tabIndex={-1}
          role="listbox"
          aria-label="Pickup time"
          aria-activedescendant={active >= 0 ? `${id}-slot-${active}` : undefined}
          onKeyDown={onKeyDown}
          className="relative max-h-64 overflow-y-auto overscroll-contain outline-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {slots.length === 0 && (
            <p className="px-3 py-2 text-sm text-muted-foreground">No times left today. Pick another date.</p>
          )}
          {slots.map((slot, i) => {
            const selected = slot === value;
            return (
              <div
                key={slot}
                id={`${id}-slot-${i}`}
                data-index={i}
                role="option"
                aria-selected={selected}
                onMouseDown={(e) => { e.preventDefault(); pick(slot); }}
                onMouseEnter={() => setActive(i)}
                className={cn(
                  "cursor-pointer rounded-lg px-3 py-2 text-sm tabular-nums text-popover-foreground transition-colors",
                  selected ? "bg-primary font-medium text-primary-foreground" : i === active && "bg-muted",
                )}
              >
                {formatTimeLabel(slot)}
              </div>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}
