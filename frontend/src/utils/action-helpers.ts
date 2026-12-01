import type { ActionSpec, HomeAssistant } from "../types";

export function getEntityDomain(entityId: string | undefined): string {
  if (!entityId || !entityId.includes(".")) return "";
  return entityId.split(".", 1)[0];
}

export function getPrimaryTargetEntity(action: ActionSpec): string {
  const ent = action.target?.entity_id;
  if (Array.isArray(ent)) return ent[0] ?? "";
  return typeof ent === "string" ? ent : "";
}

export function getEntityFriendlyName(
  hass: HomeAssistant | undefined,
  entityId: string
): string {
  if (!entityId) return "Unknown entity";
  const st = hass?.states?.[entityId];
  const fn = st?.attributes?.friendly_name;
  return typeof fn === "string" && fn.trim() ? fn : entityId;
}

export function getClimatePresets(
  entityId: string | null | undefined,
  hass?: HomeAssistant
): string[] {
  if (!entityId) return [];
  const raw = hass?.states?.[entityId]?.attributes?.preset_modes;
  if (!Array.isArray(raw)) return [];
  const presets = raw.filter(
    (p): p is string => typeof p === "string" && p.trim().length > 0
  );
  if (presets.length === 0) return [];
  if (presets.length === 1 && presets[0].toLowerCase() === "none") return [];
  return presets;
}

export function formatPresetLabel(preset: string): string {
  return preset
    .split(/[_-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function summarizeAction(
  action: ActionSpec,
  hass?: HomeAssistant
): string {
  const targetEntity = getPrimaryTargetEntity(action);
  const name = targetEntity
    ? getEntityFriendlyName(hass, targetEntity)
    : action.target?.area_id
      ? `Area: ${String(action.target.area_id)}`
      : action.service || "New Action";

  if (!action.service || !action.service.includes(".")) {
    return `${name} · No action selected`;
  }

  const [domain, service] = action.service.split(".");
  const data = action.data || {};

  if (domain === "light") {
    if (service === "turn_off") return `${name} · Off`;
    const parts: string[] = [];
    if (typeof data.brightness_pct === "number") {
      parts.push(`${data.brightness_pct}%`);
    } else if (typeof data.brightness === "number") {
      parts.push(`${Math.round((data.brightness / 255) * 100)}%`);
    }
    if (typeof data.kelvin === "number") {
      parts.push(`${data.kelvin}K`);
    } else if (typeof data.color_temp_kelvin === "number") {
      parts.push(`${data.color_temp_kelvin}K`);
    }
    if (Array.isArray(data.rgb_color)) {
      parts.push(`RGB(${data.rgb_color.join(",")})`);
    }
    if (service === "toggle") return `${name} · Toggle`;
    return parts.length ? `${name} · ${parts.join(" ")}` : `${name} · On`;
  }

  if (domain === "cover") {
    if (service === "set_cover_position" && typeof data.position === "number") {
      return `${name} · ${data.position}%`;
    }
    return `${name} · ${service.replace(/_/g, " ")}`;
  }

  if (domain === "climate") {
    const parts: string[] = [];
    if (data.hvac_mode) parts.push(String(data.hvac_mode));
    if (typeof data.temperature === "number") parts.push(`${data.temperature}°`);
    if (typeof data.preset_mode === "string" && data.preset_mode) {
      parts.push(formatPresetLabel(data.preset_mode));
    }
    if (parts.length) return `${name} · ${parts.join(" ")}`;
    if (service === "turn_off") return `${name} · Off`;
    if (service === "turn_on") return `${name} · On`;
    return `${name} · ${service}`;
  }

  if (domain === "fan" && service === "set_percentage" && typeof data.percentage === "number") {
    return `${name} · ${data.percentage}%`;
  }

  if (domain === "media_player") {
    if (service === "volume_set" && typeof data.volume_level === "number") {
      return `${name} · Vol ${Math.round(data.volume_level * 100)}%`;
    }
    return `${name} · ${service.replace("media_", "").replace(/_/g, " ")}`;
  }

  if (domain === "lock") {
    if (service === "lock") return `${name} · Lock`;
    if (service === "unlock") return `${name} · Unlock`;
  }

  if (domain === "scene" && service === "turn_on") return `${name} · Activate`;
  if (domain === "script" && service === "turn_on") return `${name} · Run`;

  if (service === "turn_on") return `${name} · On`;
  if (service === "turn_off") return `${name} · Off`;
  if (service === "toggle") return `${name} · Toggle`;
  return targetEntity ? `${name} · ${action.service}` : action.service;
}

const READ_ONLY_DOMAINS = new Set([
  "sensor",
  "binary_sensor",
  "sun",
  "zone",
  "person",
  "device_tracker",
  "weather",
  "geo_location",
  "calendar",
]);

export function buildDefaultActionForEntity(entityId: string): ActionSpec {
  const domain = getEntityDomain(entityId);
  if (!domain || READ_ONLY_DOMAINS.has(domain)) {
    return {
      service: "",
      target: { entity_id: entityId },
      data: {},
    };
  }
  switch (domain) {
    case "light":
      return {
        service: "light.turn_on",
        target: { entity_id: entityId },
        data: {},
      };
    case "cover":
      return {
        service: "cover.open_cover",
        target: { entity_id: entityId },
        data: {},
      };
    case "climate":
      return {
        service: "climate.set_temperature",
        target: { entity_id: entityId },
        data: { hvac_mode: "heat", temperature: 21 },
      };
    case "fan":
      return {
        service: "fan.turn_on",
        target: { entity_id: entityId },
        data: {},
      };
    case "media_player":
      return {
        service: "media_player.turn_on",
        target: { entity_id: entityId },
        data: {},
      };
    case "lock":
      return {
        service: "lock.lock",
        target: { entity_id: entityId },
        data: {},
      };
    case "scene":
      return {
        service: "scene.turn_on",
        target: { entity_id: entityId },
        data: {},
      };
    case "script":
      return {
        service: "script.turn_on",
        target: { entity_id: entityId },
        data: {},
      };
    default:
      return {
        service: `${domain}.turn_on`,
        target: { entity_id: entityId },
        data: {},
      };
  }
}

export function rgbToHex(rgb: unknown): string {
  if (!Array.isArray(rgb) || rgb.length < 3) return "#ffb347";
  const toHex = (n: unknown) =>
    Math.max(0, Math.min(255, Number(n) || 0))
      .toString(16)
      .padStart(2, "0");
  return `#${toHex(rgb[0])}${toHex(rgb[1])}${toHex(rgb[2])}`;
}

export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return [255, 179, 71];
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

export function buildOppositeActions(
  startActions: ActionSpec[]
): { actions: ActionSpec[]; skippedCount: number } {
  const actions: ActionSpec[] = [];
  let skippedCount = 0;

  for (const action of startActions) {
    const [domain, service] = action.service.split(".");
    const target = { ...(action.target || {}) };

    if (!domain || !service || domain === "scene" || domain === "script") {
      skippedCount += 1;
      continue;
    }

    if (service === "turn_on") {
      actions.push({ service: `${domain}.turn_off`, target, data: {} });
    } else if (service === "turn_off") {
      actions.push({ service: `${domain}.turn_on`, target, data: {} });
    } else if (service === "toggle") {
      actions.push({ service: `${domain}.toggle`, target, data: {} });
    } else if (domain === "cover") {
      if (service === "open_cover") {
        actions.push({ service: "cover.close_cover", target, data: {} });
      } else if (service === "close_cover") {
        actions.push({ service: "cover.open_cover", target, data: {} });
      } else if (service === "set_cover_position") {
        const pos = Number(action.data?.position ?? 100);
        actions.push({
          service: pos > 0 ? "cover.close_cover" : "cover.open_cover",
          target,
          data: {},
        });
      } else {
        skippedCount += 1;
      }
    } else if (domain === "lock") {
      if (service === "lock") {
        actions.push({ service: "lock.unlock", target, data: {} });
      } else if (service === "unlock") {
        actions.push({ service: "lock.lock", target, data: {} });
      } else {
        skippedCount += 1;
      }
    } else if (domain === "media_player") {
      if (service === "media_play") {
        actions.push({ service: "media_player.media_pause", target, data: {} });
      } else if (service === "media_pause") {
        actions.push({ service: "media_player.media_play", target, data: {} });
      } else {
        skippedCount += 1;
      }
    } else if (domain === "fan" && service === "set_percentage") {
      const pct = Number(action.data?.percentage ?? 50);
      actions.push({
        service: pct > 0 ? "fan.turn_off" : "fan.turn_on",
        target,
        data: {},
      });
    } else if (
      domain === "climate" &&
      (service === "set_temperature" ||
        service === "set_hvac_mode" ||
        service === "set_preset_mode")
    ) {
      actions.push({
        service: action.data?.hvac_mode === "off" ? "climate.turn_on" : "climate.turn_off",
        target,
        data: {},
      });
    } else {
      skippedCount += 1;
    }
  }

  return { actions, skippedCount };
}

function stableSortValue(val: unknown): unknown {
  if (Array.isArray(val)) {
    return val.map(stableSortValue);
  }
  if (val !== null && typeof val === "object") {
    const sorted: Record<string, unknown> = {};
    for (const k of Object.keys(val as Record<string, unknown>).sort()) {
      sorted[k] = stableSortValue((val as Record<string, unknown>)[k]);
    }
    return sorted;
  }
  return val;
}

export function actionsMatch(a: ActionSpec[], b: ActionSpec[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) {
    const actA = a[i];
    const actB = b[i];
    if (actA.service !== actB.service) return false;
    if (
      JSON.stringify(stableSortValue(actA.target || {})) !==
      JSON.stringify(stableSortValue(actB.target || {}))
    ) {
      return false;
    }
    if (
      JSON.stringify(stableSortValue(actA.data || {})) !==
      JSON.stringify(stableSortValue(actB.data || {}))
    ) {
      return false;
    }
  }
  return true;
}
