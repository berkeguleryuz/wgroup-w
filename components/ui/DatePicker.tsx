"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import { useLocale, useTranslations } from "next-intl";

import { Select } from "@/components/ui/Select";
import {
  addDays,
  addMonths,
  dayToDate,
  localDay,
  monthGrid,
} from "@/lib/calendar-days";

const WIDTH = 292;
const GAP = 6;
const EDGE = 8;
const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"));
const MINUTES = Array.from({ length: 12 }, (_, i) =>
  String(i * 5).padStart(2, "0"),
);

const DAY_KEYS: Record<string, (day: string) => string> = {
  ArrowLeft: (day) => addDays(day, -1),
  ArrowRight: (day) => addDays(day, 1),
  ArrowUp: (day) => addDays(day, -7),
  ArrowDown: (day) => addDays(day, 7),
  PageUp: (day) => addMonths(day, -1),
  PageDown: (day) => addMonths(day, 1),
};

/**
 * Date field with our own calendar. It sends the same text as the native
 * inputs: `YYYY-MM-DD`, or `YYYY-MM-DDTHH:mm` with `withTime`.
 */
export function DatePicker({
  id,
  name,
  defaultValue = "",
  withTime = false,
  required = false,
}: {
  id: string;
  name: string;
  defaultValue?: string;
  withTime?: boolean;
  required?: boolean;
}) {
  const t = useTranslations("calendar");
  const locale = useLocale();
  const dateLocale =
    locale === "tr" ? "tr-TR" : locale === "de" ? "de-DE" : "en-US";
  const calendarId = useId();
  const valueId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const calendarRef = useRef<HTMLDivElement>(null);

  // The hidden input is the real field; this mirrors it for display.
  const [value, setValue] = useState(defaultValue);
  const [time, setTime] = useState(defaultValue.slice(11, 16) || "09:00");
  // Only set while open. `cursor` is the day the keyboard is on, and its month
  // is the one shown.
  const [view, setView] = useState<{ today: string; cursor: string } | null>(
    null,
  );
  const open = view !== null;
  const day = value.slice(0, 10);

  // React resets the form after a server action, which only the input notices.
  useEffect(() => {
    const form = inputRef.current?.form;
    if (!form) return;
    const onReset = () =>
      setTimeout(() => setValue(inputRef.current?.value ?? ""));
    form.addEventListener("reset", onReset);
    return () => form.removeEventListener("reset", onReset);
  }, []);

  // The calendar sits in the browser's top layer, so nothing can clip it, but
  // it has to follow the field by hand.
  useEffect(() => {
    if (!open) return;
    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);
    return () => {
      window.removeEventListener("scroll", place, true);
      window.removeEventListener("resize", place);
    };
  }, [open]);

  function place() {
    const calendar = calendarRef.current;
    const field = triggerRef.current?.getBoundingClientRect();
    if (!calendar || !field) return;
    const { clientWidth, clientHeight } = document.documentElement;
    const below = clientHeight - field.bottom;
    const up =
      below < calendar.offsetHeight + GAP + EDGE && field.top > below;
    const left = Math.min(field.left, clientWidth - WIDTH - EDGE);
    calendar.style.left = `${Math.max(EDGE, left)}px`;
    calendar.style.top = up ? "auto" : `${field.bottom + GAP}px`;
    calendar.style.bottom = up ? `${clientHeight - field.top + GAP}px` : "auto";
  }

  function focusCursor() {
    calendarRef.current
      ?.querySelector<HTMLElement>("[data-cursor]")
      ?.focus({ preventScroll: true });
  }

  function save(nextDay: string, nextTime: string) {
    const next = nextDay && withTime ? `${nextDay}T${nextTime}` : nextDay;
    if (inputRef.current) inputRef.current.value = next;
    setValue(next);
  }

  function pick(nextDay: string) {
    save(nextDay, time);
    // With a time there is one more thing to choose.
    if (nextDay && withTime) {
      setView((v) => v && { ...v, cursor: nextDay });
    } else {
      calendarRef.current?.hidePopover();
    }
  }

  function changeTime(nextTime: string) {
    setTime(nextTime);
    if (day) save(day, nextTime);
  }

  function onDayKey(event: KeyboardEvent) {
    const move = DAY_KEYS[event.key];
    if (!move || !view) return;
    event.preventDefault();
    flushSync(() => setView({ ...view, cursor: move(view.cursor) }));
    focusCursor();
  }

  const format = (d: string, options?: Intl.DateTimeFormatOptions) =>
    dayToDate(d).toLocaleDateString(dateLocale, {
      timeZone: "UTC",
      ...options,
    });
  const shiftMonth = (count: number) =>
    setView((v) => v && { ...v, cursor: addMonths(v.cursor, count) });

  return (
    <div className="relative">
      <input
        ref={inputRef}
        type="text"
        hidden
        name={name}
        defaultValue={defaultValue}
        required={required}
        // The browser cannot point at a hidden field, so an empty required
        // date opens the calendar instead.
        onInvalid={(event) => {
          event.preventDefault();
          calendarRef.current?.showPopover();
        }}
      />
      <button
        ref={triggerRef}
        id={id}
        type="button"
        popoverTarget={calendarId}
        aria-haspopup="dialog"
        aria-describedby={valueId}
        className="flex h-11 w-full min-w-44 items-center justify-between gap-3 rounded-11 border border-border bg-background px-3 text-left text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-foreground/20"
      >
        <span
          id={valueId}
          className={`tabular-nums ${day ? "" : "text-muted-foreground"}`}
        >
          {day
            ? `${format(day)}${withTime ? `, ${value.slice(11, 16)}` : ""}`
            : t("pick")}
        </span>
        <Icon className="size-4 text-muted-foreground">
          <path d="M3.5 7.5 H16.5 M6.5 2.5 V5 M13.5 2.5 V5 M5 4 H15 A1.5 1.5 0 0 1 16.5 5.5 V15 A1.5 1.5 0 0 1 15 16.5 H5 A1.5 1.5 0 0 1 3.5 15 V5.5 A1.5 1.5 0 0 1 5 4 Z" />
        </Icon>
      </button>

      <div
        ref={calendarRef}
        id={calendarId}
        popover="auto"
        role="dialog"
        aria-label={t("pick")}
        style={{ width: WIDTH }}
        className="fixed inset-auto m-0 rounded-11 border border-border bg-near-white p-3 text-sm text-foreground shadow-[0_20px_50px_-20px_rgb(var(--shadow-rgb)/0.55)] dark:bg-muted"
        onBeforeToggle={(event) => {
          if (event.newState !== "open") return;
          const today = localDay(new Date());
          setView({ today, cursor: day || today });
        }}
        onToggle={(event) => {
          if (event.newState === "open") {
            place();
            focusCursor();
          } else {
            setView(null);
          }
        }}
      >
        {view ? (
          <>
            <div className="flex items-center">
              <NavButton label={t("prevYear")} onClick={() => shiftMonth(-12)}>
                <path d="M10 5 L5 10 L10 15 M15 5 L10 10 L15 15" />
              </NavButton>
              <NavButton label={t("prevMonth")} onClick={() => shiftMonth(-1)}>
                <path d="M12.5 5 L7.5 10 L12.5 15" />
              </NavButton>
              <p aria-live="polite" className="flex-1 text-center font-medium">
                {format(view.cursor, { month: "long", year: "numeric" })}
              </p>
              <NavButton label={t("nextMonth")} onClick={() => shiftMonth(1)}>
                <path d="M7.5 5 L12.5 10 L7.5 15" />
              </NavButton>
              <NavButton label={t("nextYear")} onClick={() => shiftMonth(12)}>
                <path d="M5 5 L10 10 L5 15 M10 5 L15 10 L10 15" />
              </NavButton>
            </div>

            <div
              className="mt-2 grid grid-cols-7 text-center"
              onKeyDown={onDayKey}
            >
              {monthGrid(view.cursor).map((d, i, days) => (
                <DayCell
                  key={d}
                  weekday={
                    i < 7 ? format(days[i], { weekday: "short" }) : undefined
                  }
                  label={format(d, { dateStyle: "full" })}
                  number={Number(d.slice(8))}
                  selected={d === day}
                  today={d === view.today}
                  cursor={d === view.cursor}
                  otherMonth={d.slice(0, 7) !== view.cursor.slice(0, 7)}
                  onPick={() => pick(d)}
                />
              ))}
            </div>

            {withTime ? (
              <div className="mt-3 flex items-center gap-2 border-t border-border pt-3">
                <span className="flex-1">{t("time")}</span>
                <Select
                  size="sm"
                  aria-label={t("hour")}
                  value={time.slice(0, 2)}
                  onChange={(e) =>
                    changeTime(`${e.target.value}:${time.slice(3)}`)
                  }
                >
                  {HOURS.map((h) => (
                    <option key={h}>{h}</option>
                  ))}
                </Select>
                <Select
                  size="sm"
                  aria-label={t("minute")}
                  value={time.slice(3)}
                  onChange={(e) =>
                    changeTime(`${time.slice(0, 2)}:${e.target.value}`)
                  }
                >
                  {MINUTES.map((m) => (
                    <option key={m}>{m}</option>
                  ))}
                </Select>
              </div>
            ) : null}

            <div className="mt-2 flex justify-between">
              <TextButton onClick={() => pick(view.today)}>
                {t("today")}
              </TextButton>
              {withTime ? (
                <TextButton onClick={() => calendarRef.current?.hidePopover()}>
                  {t("done")}
                </TextButton>
              ) : day && !required ? (
                <TextButton onClick={() => pick("")}>{t("clear")}</TextButton>
              ) : null}
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}

function DayCell({
  weekday,
  label,
  number,
  selected,
  today,
  cursor,
  otherMonth,
  onPick,
}: {
  /** Column name, on the first row only. */
  weekday?: string;
  label: string;
  number: number;
  selected: boolean;
  today: boolean;
  cursor: boolean;
  otherMonth: boolean;
  onPick: () => void;
}) {
  const color = selected
    ? "bg-primary font-medium text-primary-foreground"
    : `hover:bg-foreground/10 ${otherMonth ? "text-muted-foreground/60" : ""}`;
  return (
    <div>
      {weekday ? (
        <span
          aria-hidden
          className="block pb-1 text-xs leading-6 text-muted-foreground"
        >
          {weekday}
        </span>
      ) : null}
      <button
        type="button"
        aria-label={label}
        aria-pressed={selected}
        aria-current={today ? "date" : undefined}
        tabIndex={cursor ? 0 : -1}
        data-cursor={cursor ? "" : undefined}
        onClick={onPick}
        className={`h-9 w-full rounded-11 tabular-nums focus:outline-none focus-visible:ring-2 focus-visible:ring-foreground/40 ${color} ${
          today ? "font-semibold underline underline-offset-4" : ""
        }`}
      >
        {number}
      </button>
    </div>
  );
}

function NavButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="flex size-9 items-center justify-center rounded-11 text-muted-foreground hover:bg-foreground/10 hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-foreground/40"
    >
      <Icon className="size-4">{children}</Icon>
    </button>
  );
}

function TextButton({
  onClick,
  children,
}: {
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="h-9 rounded-11 px-3 font-medium hover:bg-foreground/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-foreground/40"
    >
      {children}
    </button>
  );
}

function Icon({
  className,
  children,
}: {
  className: string;
  children: ReactNode;
}) {
  return (
    <svg
      viewBox="0 0 20 20"
      className={`shrink-0 ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {children}
    </svg>
  );
}
