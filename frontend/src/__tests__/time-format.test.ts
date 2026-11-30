import { describe, expect, it } from "vitest";
import type { ResolvedEntryInfo, Schedule } from "../types";
import {
  buildTimelineSegmentsForDay,
  composeSunEvent,
  decomposeSunEvent,
  formatTimeSpecRule,
  formatTimeSpecWithResolved,
  formatWeekdaysSummary,
  isoToMinutesOfDay,
} from "../utils/time-format";

describe("time-format utilities", () => {
  it("formats fixed and sun time specs clearly with before/after", () => {
    expect(
      formatTimeSpecRule({
        kind: "fixed",
        time: "22:30",
        sun_event: null,
        offset_minutes: 0,
        clamp_min: null,
        clamp_max: null,
      })
    ).toBe("22:30");

    expect(
      formatTimeSpecWithResolved(
        {
          kind: "sun",
          time: null,
          sun_event: "sunset",
          offset_minutes: -15,
          clamp_min: null,
          clamp_max: null,
        },
        "2026-11-29T17:42:00+00:00"
      )
    ).toBe("15m before Sunset · 17:42");

    expect(
      formatTimeSpecWithResolved(
        {
          kind: "sun",
          time: null,
          sun_event: "sunrise",
          offset_minutes: 30,
          clamp_min: null,
          clamp_max: null,
        },
        "2026-11-29T08:00:00+00:00"
      )
    ).toBe("30m after Sunrise · 08:00");
  });

  it("decomposes and composes dawn/dusk twilight kinds", () => {
    expect(decomposeSunEvent("nautical_dusk")).toEqual({
      category: "dusk",
      twilight: "nautical",
    });
    expect(decomposeSunEvent("astronomical_dawn")).toEqual({
      category: "dawn",
      twilight: "astronomical",
    });
    expect(composeSunEvent("dusk", "nautical")).toBe("nautical_dusk");
    expect(composeSunEvent("dawn", "civil")).toBe("dawn");
    expect(composeSunEvent("sunset", "astronomical")).toBe("sunset");
  });

  it("summarizes weekday groups", () => {
    expect(formatWeekdaysSummary([0, 1, 2, 3, 4, 5, 6])).toBe("Every day");
    expect(formatWeekdaysSummary([0, 1, 2, 3, 4])).toBe("Weekdays");
    expect(formatWeekdaysSummary([5, 6])).toBe("Weekends");
    expect(formatWeekdaysSummary([0, 2, 4])).toBe("Mon, Wed, Fri");
  });

  it("splits midnight-crossing sun windows onto both days in timeline", () => {
    const sched: Schedule = {
      id: "porch",
      name: "Porch",
      icon: "mdi:lightbulb",
      enabled: true,
      group: "",
      tags: [],
      area_id: null,
      conditions: [],
      condition_mode: "all",
      condition_affects_binary_sensor: false,
      created_at: "",
      updated_at: "",
      entries: [
        {
          id: "e1",
          entry_type: "window",
          label: "Overnight",
          weekdays: [0], // Monday night -> Tuesday morning
          start: {
            kind: "sun",
            time: null,
            sun_event: "sunset",
            offset_minutes: 0,
            clamp_min: null,
            clamp_max: null,
          },
          end: {
            kind: "sun",
            time: null,
            sun_event: "sunrise",
            offset_minutes: 0,
            clamp_min: null,
            clamp_max: null,
          },
          at: null,
          crosses_midnight: true,
          pulse_seconds: 2,
          start_actions: [],
          end_actions: [],
          actions: [],
          start_conditions: [],
          start_condition_mode: "all",
          end_conditions: [],
          end_condition_mode: "all",
        },
      ],
    };

    const resolvedMap = new Map<string, ResolvedEntryInfo>([
      [
        "porch:e1",
        {
          entry_id: "e1",
          entry_type: "window",
          is_active_now: false,
          skipped_today: false,
          today_start: "2026-11-30T17:00:00+00:00",
          today_end: "2026-12-01T07:30:00+00:00",
        },
      ],
    ]);

    const monSegs = buildTimelineSegmentsForDay([sched], 0, resolvedMap);
    expect(monSegs).toHaveLength(1);
    expect(monSegs[0].startMin).toBe(17 * 60);
    expect(monSegs[0].endMin).toBe(1440);
    expect(monSegs[0].hasSunStart).toBe(true);

    const tueSegs = buildTimelineSegmentsForDay([sched], 1, resolvedMap);
    expect(tueSegs).toHaveLength(1);
    expect(tueSegs[0].startMin).toBe(0);
    expect(tueSegs[0].endMin).toBe(7 * 60 + 30);
  });

  it("extracts minutes of day from ISO string", () => {
    expect(isoToMinutesOfDay("2026-11-29T18:15:00+00:00")).toBe(18 * 60 + 15);
    expect(isoToMinutesOfDay(null)).toBeNull();
  });
});
