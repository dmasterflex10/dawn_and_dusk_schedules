import { describe, expect, it } from "vitest";
import type { HomeAssistant } from "../types";
import {
  getDefaultStateForEntity,
  getStateOptionsForEntity,
  summarizeCondition,
} from "../utils/condition-helpers";

const mockHass = {
  states: {
    "light.living_room_lamp": {
      entity_id: "light.living_room_lamp",
      state: "on",
      attributes: { friendly_name: "Living Room Lamp" },
    },
    "cover.bedroom_blinds": {
      entity_id: "cover.bedroom_blinds",
      state: "open",
      attributes: { friendly_name: "Bedroom Blinds" },
    },
    "climate.main_thermostat": {
      entity_id: "climate.main_thermostat",
      state: "heat",
      attributes: { friendly_name: "Main Thermostat" },
    },
    "person.alex": {
      entity_id: "person.alex",
      state: "home",
      attributes: { friendly_name: "Alex" },
    },
    "zone.work": {
      entity_id: "zone.work",
      state: "0",
      attributes: { friendly_name: "Work" },
    },
    "input_select.mode": {
      entity_id: "input_select.mode",
      state: "Evening",
      attributes: { friendly_name: "House Mode", options: ["Morning", "Evening", "Night"] },
    },
    "sensor.outdoor_temp": {
      entity_id: "sensor.outdoor_temp",
      state: "18.5",
      attributes: { friendly_name: "Outdoor Temp" },
    },
  },
} as unknown as HomeAssistant;

describe("condition-helpers", () => {
  it("returns domain-aware state options and null for generic sensors", () => {
    expect(getStateOptionsForEntity("light.living_room_lamp", mockHass)?.map((o) => o.value)).toEqual([
      "on",
      "off",
    ]);
    expect(getStateOptionsForEntity("climate.main_thermostat", mockHass)?.map((o) => o.value)).toContain(
      "heat_cool"
    );
    expect(getStateOptionsForEntity("person.alex", mockHass)).toEqual([
      { value: "home", label: "Home" },
      { value: "not_home", label: "Away (not_home)" },
      { value: "Work", label: "Work" },
    ]);
    expect(getStateOptionsForEntity("input_select.mode", mockHass)?.map((o) => o.value)).toEqual([
      "Morning",
      "Evening",
      "Night",
    ]);
    expect(getStateOptionsForEntity("sensor.outdoor_temp", mockHass)).toBeNull();
  });

  it("picks sensible defaults for entities", () => {
    expect(getDefaultStateForEntity("light.living_room_lamp", mockHass)).toBe("on");
    expect(getDefaultStateForEntity("cover.bedroom_blinds", mockHass)).toBe("open");
    expect(getDefaultStateForEntity("lock.front_door", mockHass)).toBe("locked");
    expect(getDefaultStateForEntity("sensor.outdoor_temp", mockHass)).toBe("18.5");
  });

  it("summarizes state, attribute, numeric, zone, and sun conditions", () => {
    expect(
      summarizeCondition(
        {
          type: "state",
          entity_id: "light.living_room_lamp",
          state: "on",
          not_state: null,
          attribute: null,
          attributes: { brightness_pct: 80, color_temp_kelvin: 2700 },
          above: null,
          below: null,
          zone: null,
          sun_state: null,
        },
        mockHass
      )
    ).toBe("Living Room Lamp · On · 80% · 2700K");

    expect(
      summarizeCondition(
        {
          type: "state",
          entity_id: "cover.bedroom_blinds",
          state: "open",
          not_state: null,
          attribute: null,
          attributes: { current_position: 50 },
          above: null,
          below: null,
          zone: null,
          sun_state: null,
        },
        mockHass
      )
    ).toBe("Bedroom Blinds · Open · 50%");

    expect(
      summarizeCondition(
        {
          type: "state",
          entity_id: "climate.main_thermostat",
          state: "heat",
          not_state: null,
          attribute: null,
          attributes: { preset_mode: "eco" },
          above: null,
          below: null,
          zone: null,
          sun_state: null,
        },
        mockHass
      )
    ).toBe("Main Thermostat · Heat · Eco");

    expect(
      summarizeCondition(
        {
          type: "sun",
          entity_id: null,
          state: null,
          not_state: null,
          attribute: null,
          above: null,
          below: null,
          zone: null,
          sun_state: "below_horizon",
        },
        mockHass
      )
    ).toBe("Sun · Below Horizon");
  });
});
