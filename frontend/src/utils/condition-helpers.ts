import type { ConditionSpec, HomeAssistant } from "../types";
import {
  formatPresetLabel,
  getEntityDomain,
  getEntityFriendlyName,
} from "./action-helpers";

export interface StateOption {
  value: string;
  label: string;
}

const ON_OFF_DOMAINS = new Set([
  "light",
  "switch",
  "input_boolean",
  "binary_sensor",
  "automation",
  "script",
  "humidifier",
  "siren",
  "remote",
  "fan",
]);

export function getStateOptionsForEntity(
  entityId: string | null | undefined,
  hass?: HomeAssistant
): StateOption[] | null {
  const domain = getEntityDomain(entityId || undefined);
  if (!domain) return null;

  if (ON_OFF_DOMAINS.has(domain)) {
    return [
      { value: "on", label: "On" },
      { value: "off", label: "Off" },
    ];
  }

  if (domain === "cover") {
    return [
      { value: "open", label: "Open" },
      { value: "closed", label: "Closed" },
      { value: "opening", label: "Opening" },
      { value: "closing", label: "Closing" },
    ];
  }

  if (domain === "climate") {
    return [
      { value: "heat", label: "Heat" },
      { value: "cool", label: "Cool" },
      { value: "heat_cool", label: "Auto / Heat-Cool" },
      { value: "auto", label: "Auto" },
      { value: "dry", label: "Dry" },
      { value: "fan_only", label: "Fan Only" },
      { value: "off", label: "Off" },
    ];
  }

  if (domain === "media_player") {
    return [
      { value: "playing", label: "Playing" },
      { value: "paused", label: "Paused" },
      { value: "idle", label: "Idle" },
      { value: "on", label: "On" },
      { value: "off", label: "Off" },
      { value: "standby", label: "Standby" },
    ];
  }

  if (domain === "lock") {
    return [
      { value: "locked", label: "Locked" },
      { value: "unlocked", label: "Unlocked" },
    ];
  }

  if (domain === "person" || domain === "device_tracker") {
    const opts: StateOption[] = [
      { value: "home", label: "Home" },
      { value: "not_home", label: "Away (not_home)" },
    ];
    const seen = new Set(["home", "not_home"]);
    for (const [id, st] of Object.entries(hass?.states || {})) {
      if (!id.startsWith("zone.")) continue;
      const shortName = id.slice("zone.".length);
      const fn =
        typeof st.attributes?.friendly_name === "string" &&
        st.attributes.friendly_name.trim()
          ? st.attributes.friendly_name.trim()
          : shortName;
      const zoneValue = fn.toLowerCase() === "home" ? "home" : fn;
      if (seen.has(zoneValue.toLowerCase())) continue;
      seen.add(zoneValue.toLowerCase());
      opts.push({ value: zoneValue, label: fn });
    }
    return opts;
  }

  if (domain === "vacuum") {
    return [
      { value: "cleaning", label: "Cleaning" },
      { value: "docked", label: "Docked" },
      { value: "paused", label: "Paused" },
      { value: "idle", label: "Idle" },
      { value: "returning", label: "Returning" },
    ];
  }

  if (domain === "alarm_control_panel") {
    return [
      { value: "disarmed", label: "Disarmed" },
      { value: "armed_home", label: "Armed Home" },
      { value: "armed_away", label: "Armed Away" },
      { value: "armed_night", label: "Armed Night" },
      { value: "triggered", label: "Triggered" },
    ];
  }

  if (domain === "sun") {
    return [
      { value: "above_horizon", label: "Above Horizon (Day)" },
      { value: "below_horizon", label: "Below Horizon (Night)" },
    ];
  }

  if (domain === "select" || domain === "input_select") {
    const rawOpts = entityId ? hass?.states?.[entityId]?.attributes?.options : undefined;
    if (Array.isArray(rawOpts) && rawOpts.length > 0) {
      const stringOpts = rawOpts.filter((o): o is string => typeof o === "string");
      if (stringOpts.length > 0) {
        return stringOpts.map((o) => ({ value: o, label: o }));
      }
    }
    return null;
  }

  return null;
}

export function getDefaultStateForEntity(
  entityId: string | null | undefined,
  hass?: HomeAssistant
): string {
  const options = getStateOptionsForEntity(entityId, hass);
  if (options && options.length > 0) {
    return options[0].value;
  }
  const current = entityId ? hass?.states?.[entityId]?.state : undefined;
  if (current && current !== "unavailable" && current !== "unknown") {
    return current;
  }
  return "on";
}

function formatAttributeParts(attrs: Record<string, unknown> | undefined): string[] {
  if (!attrs) return [];
  const parts: string[] = [];
  if (typeof attrs.brightness_pct === "number") {
    parts.push(`${attrs.brightness_pct}%`);
  }
  if (typeof attrs.color_temp_kelvin === "number") {
    parts.push(`${attrs.color_temp_kelvin}K`);
  } else if (typeof attrs.kelvin === "number") {
    parts.push(`${attrs.kelvin}K`);
  }
  if (Array.isArray(attrs.rgb_color)) {
    parts.push(`RGB(${attrs.rgb_color.join(",")})`);
  }
  if (typeof attrs.current_position === "number") {
    parts.push(`${attrs.current_position}%`);
  } else if (typeof attrs.position === "number") {
    parts.push(`${attrs.position}%`);
  }
  if (typeof attrs.temperature === "number") {
    parts.push(`${attrs.temperature}°`);
  }
  if (typeof attrs.preset_mode === "string" && attrs.preset_mode) {
    parts.push(formatPresetLabel(attrs.preset_mode));
  }
  if (typeof attrs.percentage === "number") {
    parts.push(`${attrs.percentage}%`);
  }
  if (typeof attrs.volume_level === "number") {
    parts.push(`Vol ${Math.round(attrs.volume_level * 100)}%`);
  }
  return parts;
}

export function summarizeCondition(
  cond: ConditionSpec,
  hass?: HomeAssistant
): string {
  if (cond.type === "sun") {
    return cond.sun_state === "above_horizon"
      ? "Sun · Above Horizon"
      : "Sun · Below Horizon";
  }

  const name = cond.entity_id
    ? getEntityFriendlyName(hass, cond.entity_id)
    : "Select entity";

  if (cond.type === "zone") {
    const z = cond.zone || "home";
    const zoneLabel = z.startsWith("zone.") ? getEntityFriendlyName(hass, z) : z;
    return `${name} · In ${zoneLabel}`;
  }

  if (cond.type === "numeric_state") {
    const bounds: string[] = [];
    if (cond.above !== null && cond.above !== undefined) bounds.push(`> ${cond.above}`);
    if (cond.below !== null && cond.below !== undefined) bounds.push(`< ${cond.below}`);
    return bounds.length ? `${name} · ${bounds.join(" & ")}` : `${name} · Numeric`;
  }

  const parts: string[] = [];
  if (cond.state) {
    const opts = getStateOptionsForEntity(cond.entity_id, hass);
    const match = opts?.find((o) => o.value === cond.state);
    const stateLabel = match ? match.label : cond.state;
    parts.push(cond.attribute ? `${cond.attribute}=${stateLabel}` : stateLabel);
  }
  if (cond.not_state) {
    parts.push(`≠ ${cond.not_state}`);
  }
  parts.push(...formatAttributeParts(cond.attributes));

  return parts.length ? `${name} · ${parts.join(" · ")}` : `${name} · Any state`;
}
