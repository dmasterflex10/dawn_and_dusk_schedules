import { describe, expect, it } from "vitest";
import {
  actionsMatch,
  buildDefaultActionForEntity,
  buildOppositeActions,
  hexToRgb,
  rgbToHex,
  summarizeAction,
} from "../utils/action-helpers";
import { slugifyEntityName } from "../utils/clipboard";

describe("action-helpers", () => {
  it("builds domain-aware default actions without forcing light brightness", () => {
    const light = buildDefaultActionForEntity("light.kitchen");
    expect(light.service).toBe("light.turn_on");
    expect(light.data).toEqual({});

    const cover = buildDefaultActionForEntity("cover.blinds");
    expect(cover.service).toBe("cover.open_cover");

    const climate = buildDefaultActionForEntity("climate.hall");
    expect(climate.service).toBe("climate.set_temperature");
  });

  it("auto-fills opposite actions and skips non-invertible services", () => {
    const res = buildOppositeActions([
      {
        service: "light.turn_on",
        target: { entity_id: "light.living" },
        data: { brightness_pct: 60 },
      },
      {
        service: "switch.turn_off",
        target: { entity_id: "switch.fan" },
        data: {},
      },
      {
        service: "cover.set_cover_position",
        target: { entity_id: "cover.blinds" },
        data: { position: 80 },
      },
      {
        service: "climate.set_temperature",
        target: { entity_id: "climate.hall" },
        data: { temperature: 21 },
      },
      {
        service: "lock.lock",
        target: { entity_id: "lock.front_door" },
        data: {},
      },
      {
        service: "scene.turn_on",
        target: { entity_id: "scene.movie" },
        data: {},
      },
    ]);

    expect(res.skippedCount).toBe(1);
    expect(res.actions).toEqual([
      { service: "light.turn_off", target: { entity_id: "light.living" }, data: {} },
      { service: "switch.turn_on", target: { entity_id: "switch.fan" }, data: {} },
      { service: "cover.close_cover", target: { entity_id: "cover.blinds" }, data: {} },
      { service: "climate.turn_off", target: { entity_id: "climate.hall" }, data: {} },
      { service: "lock.unlock", target: { entity_id: "lock.front_door" }, data: {} },
    ]);
  });

  it("summarizes light, cover, and climate actions clearly", () => {
    expect(
      summarizeAction({
        service: "light.turn_on",
        target: { entity_id: "light.desk" },
        data: { brightness_pct: 60, color_temp_kelvin: 3000 },
      })
    ).toBe("light.desk · 60% 3000K");

    expect(
      summarizeAction({
        service: "cover.set_cover_position",
        target: { entity_id: "cover.shade" },
        data: { position: 40 },
      })
    ).toBe("cover.shade · 40%");

    expect(
      summarizeAction({
        service: "climate.set_temperature",
        target: { entity_id: "climate.living" },
        data: { hvac_mode: "heat", temperature: 21.5 },
      })
    ).toBe("climate.living · heat 21.5°");
  });

  it("converts RGB <-> Hex accurately", () => {
    expect(rgbToHex([255, 128, 0])).toBe("#ff8000");
    expect(hexToRgb("#ff8000")).toEqual([255, 128, 0]);
  });

  it("matches action lists for autofill toggle state", () => {
    const start = [
      { service: "light.turn_on", target: { entity_id: "light.lamp" }, data: {} },
    ];
    const opposite = buildOppositeActions(start).actions;
    expect(actionsMatch(opposite, [
      { service: "light.turn_off", target: { entity_id: "light.lamp" }, data: {} },
    ])).toBe(true);

    const updatedStart = [
      ...start,
      { service: "switch.turn_on", target: { entity_id: "switch.fan" }, data: {} },
    ];
    expect(actionsMatch(opposite, buildOppositeActions(updatedStart).actions)).toBe(false);
  });

  it("handles lock defaults and read-only entities without fake turn_on", () => {
    const lockAct = buildDefaultActionForEntity("lock.front");
    expect(lockAct.service).toBe("lock.lock");

    const personAct = buildDefaultActionForEntity("person.alex");
    expect(personAct.service).toBe("");
    expect(summarizeAction(personAct)).toBe("person.alex · No action selected");
  });

  it("slugifies schedule names to match Home Assistant entity IDs", () => {
    expect(slugifyEntityName("Evening Living Room")).toBe("evening_living_room");
    expect(slugifyEntityName("  Porch Light #1! ")).toBe("porch_light_1");
  });
});
