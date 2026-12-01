export type TimeSpecKind = "fixed" | "sun";

export type SunEventKey =
  | "astronomical_dawn"
  | "nautical_dawn"
  | "dawn"
  | "sunrise"
  | "solar_noon"
  | "sunset"
  | "dusk"
  | "nautical_dusk"
  | "astronomical_dusk"
  | "solar_midnight";

export interface TimeSpec {
  kind: TimeSpecKind;
  time: string | null;
  sun_event: SunEventKey | null;
  offset_minutes: number;
  clamp_min: string | null;
  clamp_max: string | null;
}

export interface ActionSpec {
  service: string;
  target: {
    entity_id?: string | string[];
    device_id?: string | string[];
    area_id?: string | string[];
  };
  data: Record<string, unknown>;
}

export type ConditionType = "state" | "numeric_state" | "zone" | "sun";

export interface ConditionSpec {
  type: ConditionType;
  entity_id: string | null;
  state: string | null;
  not_state: string | null;
  attribute: string | null;
  attributes?: Record<string, unknown>;
  above: number | null;
  below: number | null;
  zone: string | null;
  sun_state: "above_horizon" | "below_horizon" | null;
}

export type EntryType = "window" | "point";

export interface ScheduleEntry {
  id: string;
  entry_type: EntryType;
  label: string;
  weekdays: number[];
  start: TimeSpec | null;
  end: TimeSpec | null;
  at: TimeSpec | null;
  crosses_midnight: boolean;
  pulse_seconds: number;
  start_actions: ActionSpec[];
  end_actions: ActionSpec[];
  actions: ActionSpec[];
  start_conditions: ConditionSpec[];
  start_condition_mode: "all" | "any";
  end_conditions: ConditionSpec[];
  end_condition_mode: "all" | "any";
}

export interface ResolvedEntryInfo {
  entry_id: string;
  entry_type: EntryType;
  is_active_now: boolean;
  skipped_today: boolean;
  next_start?: string | null;
  next_end?: string | null;
  today_start?: string | null;
  today_end?: string | null;
  next_at?: string | null;
  today_at?: string | null;
}

export interface ScheduleRuntime {
  is_active: boolean;
  active_entry_id: string | null;
  active_entry_label: string | null;
  next_trigger: string | null;
  last_triggered: string | null;
  conditions_met: boolean;
  resolved_entries: ResolvedEntryInfo[];
  last_run_status?: "success" | "failed" | null;
  last_run_error?: string | null;
  last_run_at?: string | null;
  issues?: string[];
}

export interface Schedule {
  id: string;
  name: string;
  icon: string;
  enabled: boolean;
  group: string;
  tags: string[];
  area_id: string | null;
  entries: ScheduleEntry[];
  conditions: ConditionSpec[];
  condition_mode: "all" | "any";
  condition_affects_binary_sensor: boolean;
  created_at: string;
  updated_at: string;
  binary_sensor_entity_id?: string | null;
  switch_entity_id?: string | null;
  entities_match_name?: boolean;
  runtime?: ScheduleRuntime;
}

export interface SolarProfile {
  date: string;
  weekday: number;
  events: Record<SunEventKey, string | null>;
}

export type NonAdminPermission = "full" | "toggle_only" | "view_only";

export interface UserPermissions {
  is_admin: boolean;
  non_admin_permission: NonAdminPermission;
  can_view: boolean;
  can_toggle: boolean;
  can_run?: boolean;
  can_edit: boolean;
  can_manage_settings: boolean;
}

export interface IntegrationSettings {
  panel_title: string;
  panel_icon: string;
  non_admin_permission: NonAdminPermission;
}

export interface SchedulesSnapshot {
  now: string;
  time_zone: string;
  schedules: Schedule[];
  solar_today: SolarProfile;
  solar_week: SolarProfile[];
  areas?: HassArea[];
  permissions: UserPermissions;
  settings: IntegrationSettings;
}

export interface HassEntity {
  entity_id: string;
  state: string;
  attributes: Record<string, unknown>;
}

export interface HassArea {
  area_id: string;
  name: string;
}

export interface HassServiceDef {
  name?: string;
  description?: string;
  fields?: Record<string, unknown>;
}

export interface HomeAssistant {
  states: Record<string, HassEntity>;
  areas?: Record<string, HassArea>;
  services: Record<string, Record<string, HassServiceDef>>;
  user?: {
    id: string;
    name: string;
    is_admin: boolean;
    is_owner?: boolean;
  };
  themes?: {
    darkMode?: boolean;
  };
  config?: {
    time_zone?: string;
    latitude?: number;
    longitude?: number;
  };
  callWS: <T = unknown>(msg: Record<string, unknown>) => Promise<T>;
  callService: (
    domain: string,
    service: string,
    serviceData?: Record<string, unknown>,
    target?: Record<string, unknown>
  ) => Promise<void>;
  connection: {
    subscribeMessage: <T = unknown>(
      callback: (msg: T) => void,
      subscribeMessage: Record<string, unknown>
    ) => Promise<() => void>;
  };
}

export interface PanelInfo {
  config?: Record<string, unknown>;
  title?: string;
  icon?: string;
  url_path?: string;
}
