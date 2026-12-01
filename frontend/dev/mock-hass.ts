import type {
  HomeAssistant,
  IntegrationSettings,
  NonAdminPermission,
  Schedule,
  SchedulesSnapshot,
  SolarProfile,
  TimeSpec,
} from "../src/types";
import {
  doesEntityMatchScheduleName,
  slugifyEntityName,
} from "../src/utils/clipboard";

const BASE_SOLAR_TIMES: Record<string, string> = {
  astronomical_dawn: "05:31",
  nautical_dawn: "06:12",
  dawn: "06:53",
  sunrise: "07:32",
  solar_noon: "12:18",
  sunset: "17:04",
  dusk: "17:43",
  nautical_dusk: "18:24",
  astronomical_dusk: "19:05",
  solar_midnight: "00:18",
};

function todayDateStr(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function addMinutesToClock(hhmm: string, offsetMinutes: number): string {
  const [h, m] = hhmm.split(":").map(Number);
  const total = (((h * 60 + m + offsetMinutes) % 1440) + 1440) % 1440;
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

function resolveMockTimeSpec(spec: TimeSpec | null, dateStr: string): string | null {
  if (!spec) return null;
  let hhmm: string;
  if (spec.kind === "fixed") {
    hhmm = spec.time || "08:00";
  } else {
    const base = BASE_SOLAR_TIMES[spec.sun_event || "sunset"] || "18:00";
    hhmm = addMinutesToClock(base, spec.offset_minutes || 0);
  }
  if (spec.clamp_min && hhmm < spec.clamp_min) {
    hhmm = spec.clamp_min;
  }
  if (spec.clamp_max && hhmm > spec.clamp_max) {
    hhmm = spec.clamp_max;
  }
  return `${dateStr}T${hhmm}:00+00:00`;
}

function buildSolarProfile(dateStr: string, weekday: number): SolarProfile {
  const events = Object.fromEntries(
    Object.entries(BASE_SOLAR_TIMES).map(([k, v]) => [k, `${dateStr}T${v}:00+00:00`])
  ) as SolarProfile["events"];
  return { date: dateStr, weekday, events };
}

export function createMockHass() {
  const dateStr = todayDateStr();
  let isAdmin = true;
  let settings: IntegrationSettings = {
    panel_title: "Schedules",
    panel_icon: "mdi:calendar-clock",
    non_admin_permission: "full",
  };
  let listener: ((snap: SchedulesSnapshot) => void) | null = null;

  let schedules: Schedule[] = [
    {
      id: "evening_living",
      name: "Evening Living Room",
      icon: "mdi:lightbulb",
      enabled: true,
      group: "Lighting",
      tags: ["evening", "indoor"],
      area_id: "living_room",
      binary_sensor_entity_id: "binary_sensor.evening_living_room_active",
      switch_entity_id: "switch.evening_living_room_enabled",
      conditions: [
        {
          type: "state",
          entity_id: "person.alex",
          state: "home",
          not_state: null,
          attribute: null,
          above: null,
          below: null,
          zone: null,
          sun_state: null,
        },
      ],
      condition_mode: "all",
      condition_affects_binary_sensor: false,
      created_at: `${dateStr}T09:00:00+00:00`,
      updated_at: `${dateStr}T09:00:00+00:00`,
      entries: [
        {
          id: "e1",
          entry_type: "window",
          label: "Dusk glow",
          weekdays: [0, 1, 2, 3, 4, 5, 6],
          start: {
            kind: "sun",
            time: null,
            sun_event: "sunset",
            offset_minutes: -15,
            clamp_min: null,
            clamp_max: null,
          },
          end: {
            kind: "fixed",
            time: "23:00",
            sun_event: null,
            offset_minutes: 0,
            clamp_min: null,
            clamp_max: null,
          },
          at: null,
          crosses_midnight: false,
          pulse_seconds: 2,
          start_actions: [
            {
              service: "light.turn_on",
              target: { entity_id: "light.living_room_lamp" },
              data: { brightness_pct: 75, color_temp_kelvin: 2700 },
            },
          ],
          end_actions: [
            {
              service: "light.turn_off",
              target: { entity_id: "light.living_room_lamp" },
              data: {},
            },
          ],
          actions: [],
          start_conditions: [],
          start_condition_mode: "all",
          end_conditions: [],
          end_condition_mode: "all",
        },
      ],
    },
    {
      id: "porch_night",
      name: "Porch Security Light",
      icon: "mdi:weather-night",
      enabled: true,
      group: "Security",
      tags: ["outdoor"],
      area_id: "porch",
      binary_sensor_entity_id: "binary_sensor.porch_security_light_active",
      switch_entity_id: "switch.porch_security_light_enabled",
      conditions: [],
      condition_mode: "all",
      condition_affects_binary_sensor: false,
      created_at: `${dateStr}T09:00:00+00:00`,
      updated_at: `${dateStr}T09:00:00+00:00`,
      entries: [
        {
          id: "e2",
          entry_type: "window",
          label: "Overnight",
          weekdays: [0, 1, 2, 3, 4, 5, 6],
          start: {
            kind: "sun",
            time: null,
            sun_event: "dusk",
            offset_minutes: 10,
            clamp_min: null,
            clamp_max: null,
          },
          end: {
            kind: "sun",
            time: null,
            sun_event: "sunrise",
            offset_minutes: -10,
            clamp_min: null,
            clamp_max: null,
          },
          at: null,
          crosses_midnight: true,
          pulse_seconds: 2,
          start_actions: [
            {
              service: "switch.turn_on",
              target: { entity_id: "switch.porch_light" },
              data: {},
            },
          ],
          end_actions: [
            {
              service: "switch.turn_off",
              target: { entity_id: "switch.porch_light" },
              data: {},
            },
          ],
          actions: [],
          start_conditions: [],
          start_condition_mode: "all",
          end_conditions: [],
          end_condition_mode: "all",
        },
      ],
    },
    {
      id: "morning_blinds",
      name: "Morning Blinds",
      icon: "mdi:blinds",
      enabled: true,
      group: "Climate",
      tags: ["weekday"],
      area_id: "bedroom",
      binary_sensor_entity_id: "binary_sensor.morning_blinds_active",
      switch_entity_id: "switch.morning_blinds_enabled",
      conditions: [],
      condition_mode: "all",
      condition_affects_binary_sensor: false,
      created_at: `${dateStr}T09:00:00+00:00`,
      updated_at: `${dateStr}T09:00:00+00:00`,
      entries: [
        {
          id: "e3",
          entry_type: "point",
          label: "Open blinds",
          weekdays: [0, 1, 2, 3, 4],
          start: null,
          end: null,
          at: {
            kind: "sun",
            time: null,
            sun_event: "sunrise",
            offset_minutes: 30,
            clamp_min: "07:00",
            clamp_max: null,
          },
          crosses_midnight: false,
          pulse_seconds: 2,
          start_actions: [],
          end_actions: [],
          actions: [
            {
              service: "cover.set_cover_position",
              target: { entity_id: "cover.bedroom_blinds" },
              data: { position: 85 },
            },
          ],
          start_conditions: [],
          start_condition_mode: "all",
          end_conditions: [],
          end_condition_mode: "all",
        },
      ],
    },
  ];

  function buildSnapshot(): SchedulesSnapshot {
    const now = new Date();
    const enriched = schedules.map((s) => ({
      ...s,
      entities_match_name:
        doesEntityMatchScheduleName(
          s.binary_sensor_entity_id,
          "binary_sensor",
          "active",
          s.name
        ) &&
        doesEntityMatchScheduleName(
          s.switch_entity_id,
          "switch",
          "enabled",
          s.name
        ),
      runtime: {
        is_active: s.id === "evening_living" && s.enabled,
        active_entry_id: s.id === "evening_living" ? "e1" : null,
        active_entry_label: s.id === "evening_living" ? "Dusk glow" : null,
        next_trigger: resolveMockTimeSpec(
          s.entries[0]?.start ?? s.entries[0]?.at ?? null,
          dateStr
        ),
        last_triggered: null,
        conditions_met: true,
        resolved_entries: s.entries.map((e) => ({
          entry_id: e.id,
          entry_type: e.entry_type,
          is_active_now: s.id === "evening_living" && s.enabled,
          skipped_today: false,
          next_start: resolveMockTimeSpec(e.start, dateStr),
          next_end: resolveMockTimeSpec(e.end, dateStr),
          today_start: resolveMockTimeSpec(e.start, dateStr),
          today_end: resolveMockTimeSpec(e.end, dateStr),
          next_at: resolveMockTimeSpec(e.at, dateStr),
          today_at: resolveMockTimeSpec(e.at, dateStr),
        })),
      },
    }));

    return {
      now: `${dateStr}T${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}:00+00:00`,
      time_zone: "UTC",
      schedules: enriched,
      solar_today: buildSolarProfile(dateStr, (now.getDay() + 6) % 7),
      solar_week: Array.from({ length: 7 }, (_, i) => buildSolarProfile(dateStr, i)),
      areas: [
        { area_id: "living_room", name: "Living Room" },
        { area_id: "bedroom", name: "Bedroom" },
        { area_id: "porch", name: "Front Porch" },
      ],
      permissions: {
        is_admin: isAdmin,
        non_admin_permission: settings.non_admin_permission,
        can_view: true,
        can_toggle: isAdmin || settings.non_admin_permission !== "view_only",
        can_run: isAdmin || settings.non_admin_permission !== "view_only",
        can_edit: isAdmin || settings.non_admin_permission === "full",
        can_manage_settings: isAdmin,
      },
      settings,
    };
  }

  function push(): void {
    if (listener) listener(buildSnapshot());
  }

  const hass: HomeAssistant = {
    user: { id: "u1", name: "Alex", is_admin: isAdmin },
    areas: {
      living_room: { area_id: "living_room", name: "Living Room" },
      bedroom: { area_id: "bedroom", name: "Bedroom" },
      porch: { area_id: "porch", name: "Front Porch" },
    },
    states: {
      "light.living_room_lamp": {
        entity_id: "light.living_room_lamp",
        state: "on",
        attributes: { friendly_name: "Living Room Lamp" },
      },
      "switch.porch_light": {
        entity_id: "switch.porch_light",
        state: "off",
        attributes: { friendly_name: "Porch Light" },
      },
      "cover.bedroom_blinds": {
        entity_id: "cover.bedroom_blinds",
        state: "open",
        attributes: { friendly_name: "Bedroom Blinds" },
      },
      "climate.main_thermostat": {
        entity_id: "climate.main_thermostat",
        state: "heat",
        attributes: {
          friendly_name: "Main Thermostat",
          hvac_modes: ["heat", "cool", "heat_cool", "off"],
          preset_modes: ["none", "frost", "eco", "comfort", "boost"],
          preset_mode: "comfort",
          temperature: 21,
        },
      },
      "person.alex": {
        entity_id: "person.alex",
        state: "home",
        attributes: { friendly_name: "Alex" },
      },
      "sun.sun": {
        entity_id: "sun.sun",
        state: "above_horizon",
        attributes: { friendly_name: "Sun" },
      },
    },
    services: {},
    callService: async () => {},
    callWS: async <T,>(msg: Record<string, unknown>): Promise<T> => {
      const type = String(msg.type || "");
      if (type.endsWith("/list")) return buildSnapshot() as T;
      if (type.endsWith("/preview_sun")) {
        const res = resolveMockTimeSpec(msg.time_spec as TimeSpec, dateStr);
        return { today: res, next: res } as T;
      }
      if (type.endsWith("/run_schedule")) {
        return {
          success: true,
          error: null,
          snapshot: buildSnapshot(),
        } as T;
      }
      if (type.endsWith("/test_actions")) {
        return {
          success: true,
          error: null,
          ...(msg.schedule_id ? { snapshot: buildSnapshot() } : {}),
        } as T;
      }
      if (type.endsWith("/toggle")) {
        schedules = schedules.map((s) =>
          s.id === msg.schedule_id
            ? { ...s, enabled: msg.enabled !== undefined ? Boolean(msg.enabled) : !s.enabled }
            : s
        );
        const snap = buildSnapshot();
        push();
        return { snapshot: snap } as T;
      }
      if (type.endsWith("/create")) {
        const raw = JSON.parse(JSON.stringify(msg.schedule)) as Partial<Schedule>;
        const id = `sched_${Date.now().toString(36)}`;
        const slug = slugifyEntityName(String(raw.name || "")) || id;
        const created: Schedule = {
          ...(raw as Schedule),
          id,
          binary_sensor_entity_id: `binary_sensor.${slug}_active`,
          switch_entity_id: `switch.${slug}_enabled`,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
        schedules = [...schedules, created];
        const snap = buildSnapshot();
        push();
        return { snapshot: snap } as T;
      }
      if (type.endsWith("/update")) {
        const raw = JSON.parse(JSON.stringify(msg.schedule)) as Partial<Schedule>;
        schedules = schedules.map((s) =>
          s.id === msg.schedule_id ? { ...s, ...raw, id: s.id } : s
        );
        const snap = buildSnapshot();
        push();
        return { snapshot: snap } as T;
      }
      if (type.endsWith("/delete")) {
        schedules = schedules.filter((s) => s.id !== msg.schedule_id);
        const snap = buildSnapshot();
        push();
        return { snapshot: snap } as T;
      }
      if (type.endsWith("/rename_entities")) {
        const sid = String(msg.schedule_id || "");
        const newName = String(msg.new_name || "").trim();
        const slug =
          newName
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "_")
            .replace(/^_+|_+$/g, "") || sid;
        const bsId = `binary_sensor.${slug}_active`;
        const swId = `switch.${slug}_enabled`;
        schedules = schedules.map((s) =>
          s.id === sid
            ? {
                ...s,
                name: newName || s.name,
                binary_sensor_entity_id: bsId,
                switch_entity_id: swId,
              }
            : s
        );
        const snap = buildSnapshot();
        push();
        return {
          binary_sensor_entity_id: bsId,
          switch_entity_id: swId,
          snapshot: snap,
        } as T;
      }
      if (type.endsWith("/settings/update")) {
        settings = {
          ...settings,
          ...(msg.non_admin_permission
            ? { non_admin_permission: msg.non_admin_permission as NonAdminPermission }
            : {}),
        };
        const snap = buildSnapshot();
        push();
        return snap as T;
      }
      return {} as T;
    },
    connection: {
      subscribeMessage: async <T,>(cb: (m: T) => void) => {
        listener = cb as unknown as (s: SchedulesSnapshot) => void;
        return () => {
          listener = null;
        };
      },
    },
  };

  return {
    hass,
    setRole(nextAdmin: boolean) {
      isAdmin = nextAdmin;
      hass.user = { id: "u1", name: "Alex", is_admin: isAdmin };
      push();
    },
    setPolicy(policy: NonAdminPermission) {
      settings = { ...settings, non_admin_permission: policy };
      push();
    },
  };
}
