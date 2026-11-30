import type { ResolvedEntryInfo, Schedule, ScheduleEntry, SunEventKey, TimeSpec } from "../types";

export const WEEKDAY_SHORT = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const WEEKDAY_LETTER = ["M", "T", "W", "T", "F", "S", "S"];

export const SUN_EVENT_OPTIONS: { value: SunEventKey; label: string; short: string; icon: string }[] = [
  { value: "astronomical_dawn", label: "Astronomical Dawn", short: "Astro Dawn", icon: "mdi:weather-night" },
  { value: "nautical_dawn", label: "Nautical Dawn", short: "Naut Dawn", icon: "mdi:weather-sunset-up" },
  { value: "dawn", label: "Civil Dawn", short: "Dawn", icon: "mdi:weather-sunset-up" },
  { value: "sunrise", label: "Sunrise", short: "Sunrise", icon: "mdi:weather-sunrise" },
  { value: "solar_noon", label: "Solar Noon", short: "Solar Noon", icon: "mdi:white-balance-sunny" },
  { value: "sunset", label: "Sunset", short: "Sunset", icon: "mdi:weather-sunset" },
  { value: "dusk", label: "Civil Dusk", short: "Dusk", icon: "mdi:weather-sunset-down" },
  { value: "nautical_dusk", label: "Nautical Dusk", short: "Naut Dusk", icon: "mdi:weather-sunset-down" },
  { value: "astronomical_dusk", label: "Astronomical Dusk", short: "Astro Dusk", icon: "mdi:weather-night" },
  { value: "solar_midnight", label: "Solar Midnight", short: "Solar Midnight", icon: "mdi:weather-night" },
];

export function getSunEventMeta(key: SunEventKey | null | undefined) {
  return SUN_EVENT_OPTIONS.find((item) => item.value === key) ?? SUN_EVENT_OPTIONS[5];
}

export function formatSignedOffset(minutes: number): string {
  if (!minutes) return "";
  return minutes < 0
    ? `${Math.abs(minutes)}m before`
    : `${minutes}m after`;
}

export type SunCategory =
  | "dawn"
  | "sunrise"
  | "solar_noon"
  | "sunset"
  | "dusk"
  | "solar_midnight";

export type TwilightKind = "civil" | "nautical" | "astronomical";

export function decomposeSunEvent(event: SunEventKey | null | undefined): {
  category: SunCategory;
  twilight: TwilightKind;
} {
  switch (event) {
    case "astronomical_dawn":
      return { category: "dawn", twilight: "astronomical" };
    case "nautical_dawn":
      return { category: "dawn", twilight: "nautical" };
    case "dawn":
      return { category: "dawn", twilight: "civil" };
    case "astronomical_dusk":
      return { category: "dusk", twilight: "astronomical" };
    case "nautical_dusk":
      return { category: "dusk", twilight: "nautical" };
    case "dusk":
      return { category: "dusk", twilight: "civil" };
    case "sunrise":
      return { category: "sunrise", twilight: "civil" };
    case "solar_noon":
      return { category: "solar_noon", twilight: "civil" };
    case "solar_midnight":
      return { category: "solar_midnight", twilight: "civil" };
    case "sunset":
    default:
      return { category: "sunset", twilight: "civil" };
  }
}

export function composeSunEvent(
  category: SunCategory,
  twilight: TwilightKind
): SunEventKey {
  if (category === "dawn") {
    if (twilight === "astronomical") return "astronomical_dawn";
    if (twilight === "nautical") return "nautical_dawn";
    return "dawn";
  }
  if (category === "dusk") {
    if (twilight === "astronomical") return "astronomical_dusk";
    if (twilight === "nautical") return "nautical_dusk";
    return "dusk";
  }
  return category;
}

export function formatTimeSpecRule(spec: TimeSpec | null | undefined): string {
  if (!spec) return "--:--";
  if (spec.kind === "fixed") {
    return spec.time || "--:--";
  }
  const meta = getSunEventMeta(spec.sun_event);
  if (!spec.offset_minutes) return meta.short;
  return spec.offset_minutes < 0
    ? `${Math.abs(spec.offset_minutes)}m before ${meta.short}`
    : `${spec.offset_minutes}m after ${meta.short}`;
}

export function formatIsoClock(iso: string | null | undefined): string {
  if (!iso) return "--:--";
  const match = iso.match(/T(\d{2}):(\d{2})/);
  if (match) return `${match[1]}:${match[2]}`;
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return "--:--";
  return `${String(dt.getHours()).padStart(2, "0")}:${String(dt.getMinutes()).padStart(2, "0")}`;
}

export function formatTimeSpecWithResolved(
  spec: TimeSpec | null | undefined,
  resolvedIso: string | null | undefined
): string {
  if (!spec) return "--:--";
  if (spec.kind === "fixed") {
    return spec.time || formatIsoClock(resolvedIso);
  }
  const rule = formatTimeSpecRule(spec);
  if (!resolvedIso) return rule;
  return `${rule} · ${formatIsoClock(resolvedIso)}`;
}

export function formatWeekdaysSummary(weekdays: number[]): string {
  const sorted = [...new Set(weekdays)].sort((a, b) => a - b);
  if (sorted.length === 7) return "Every day";
  if (sorted.join(",") === "0,1,2,3,4") return "Weekdays";
  if (sorted.join(",") === "5,6") return "Weekends";
  return sorted.map((d) => WEEKDAY_SHORT[d] ?? "?").join(", ");
}

export function formatNextTriggerHuman(iso: string | null | undefined, nowIso?: string): string {
  if (!iso) return "No upcoming run";
  const target = new Date(iso);
  if (Number.isNaN(target.getTime())) return "Unknown";
  const clock = formatIsoClock(iso);
  const base = nowIso ? new Date(nowIso) : new Date();
  const targetDay = iso.slice(0, 10);
  const todayStr = (nowIso ? nowIso : base.toISOString()).slice(0, 10);
  if (targetDay === todayStr) return `Today ${clock}`;

  const tomorrowDate = new Date(base.getTime() + 86_400_000);
  const tomorrowStr = `${tomorrowDate.getFullYear()}-${String(tomorrowDate.getMonth() + 1).padStart(2, "0")}-${String(tomorrowDate.getDate()).padStart(2, "0")}`;
  if (targetDay === tomorrowStr) return `Tomorrow ${clock}`;

  const dayName = target.toLocaleDateString(undefined, { weekday: "short" });
  return `${dayName} ${clock}`;
}

export function isoToMinutesOfDay(iso: string | null | undefined): number | null {
  if (!iso) return null;
  const match = iso.match(/T(\d{2}):(\d{2})/);
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

export interface TimelineSegment {
  schedule: Schedule;
  entry: ScheduleEntry;
  weekday: number;
  startMin: number;
  endMin: number;
  isPoint: boolean;
  startLabel: string;
  endLabel: string;
  hasSunStart: boolean;
  hasSunEnd: boolean;
  isActiveNow: boolean;
}

/**
 * Compute timeline bars & markers for a given weekday (0=Mon .. 6=Sun),
 * splitting overnight windows cleanly across day boundaries.
 */
export function buildTimelineSegmentsForDay(
  schedules: Schedule[],
  targetWeekday: number,
  resolvedLookup: Map<string, ResolvedEntryInfo>
): TimelineSegment[] {
  const segments: TimelineSegment[] = [];
  const prevWeekday = (targetWeekday + 6) % 7;

  for (const sched of schedules) {
    for (const entry of sched.entries) {
      const resolved = resolvedLookup.get(`${sched.id}:${entry.id}`);
      if (entry.entry_type === "point") {
        if (!entry.weekdays.includes(targetWeekday)) continue;
        const pointIso = resolved?.next_at ?? resolved?.today_at;
        const min =
          entry.at?.kind === "fixed" && entry.at.time
            ? Number(entry.at.time.slice(0, 2)) * 60 + Number(entry.at.time.slice(3, 5))
            : isoToMinutesOfDay(pointIso);
        if (min === null) continue;
        segments.push({
          schedule: sched,
          entry,
          weekday: targetWeekday,
          startMin: min,
          endMin: min,
          isPoint: true,
          startLabel: formatTimeSpecWithResolved(entry.at, pointIso),
          endLabel: "",
          hasSunStart: entry.at?.kind === "sun",
          hasSunEnd: false,
          isActiveNow: Boolean(resolved?.is_active_now),
        });
        continue;
      }

      // Window entry starting on targetWeekday
      const startIso = resolved?.today_start ?? resolved?.next_start;
      const endIso = resolved?.today_end ?? resolved?.next_end;
      const sMin =
        entry.start?.kind === "fixed" && entry.start.time
          ? Number(entry.start.time.slice(0, 2)) * 60 + Number(entry.start.time.slice(3, 5))
          : isoToMinutesOfDay(startIso);
      const eMin =
        entry.end?.kind === "fixed" && entry.end.time
          ? Number(entry.end.time.slice(0, 2)) * 60 + Number(entry.end.time.slice(3, 5))
          : isoToMinutesOfDay(endIso);

      if (sMin === null || eMin === null) continue;

      if (entry.weekdays.includes(targetWeekday)) {
        if (!entry.crosses_midnight) {
          if (sMin < eMin) {
            segments.push({
              schedule: sched,
              entry,
              weekday: targetWeekday,
              startMin: sMin,
              endMin: eMin,
              isPoint: false,
              startLabel: formatTimeSpecWithResolved(entry.start, startIso),
              endLabel: formatTimeSpecWithResolved(entry.end, endIso),
              hasSunStart: entry.start?.kind === "sun",
              hasSunEnd: entry.end?.kind === "sun",
              isActiveNow: Boolean(resolved?.is_active_now),
            });
          }
        } else {
          // Part 1: startMin -> 1440 on targetWeekday
          segments.push({
            schedule: sched,
            entry,
            weekday: targetWeekday,
            startMin: sMin,
            endMin: 1440,
            isPoint: false,
            startLabel: formatTimeSpecWithResolved(entry.start, startIso),
            endLabel: formatTimeSpecWithResolved(entry.end, endIso),
            hasSunStart: entry.start?.kind === "sun",
            hasSunEnd: entry.end?.kind === "sun",
            isActiveNow: Boolean(resolved?.is_active_now),
          });
        }
      }

      // Part 2: spillover from prevWeekday (0 -> endMin on targetWeekday)
      if (entry.crosses_midnight && entry.weekdays.includes(prevWeekday) && eMin > 0) {
        segments.push({
          schedule: sched,
          entry,
          weekday: targetWeekday,
          startMin: 0,
          endMin: eMin,
          isPoint: false,
          startLabel: formatTimeSpecWithResolved(entry.start, startIso),
          endLabel: formatTimeSpecWithResolved(entry.end, endIso),
          hasSunStart: entry.start?.kind === "sun",
          hasSunEnd: entry.end?.kind === "sun",
          isActiveNow: Boolean(resolved?.is_active_now),
        });
      }
    }
  }

  return segments.sort((a, b) => a.startMin - b.startMin);
}
