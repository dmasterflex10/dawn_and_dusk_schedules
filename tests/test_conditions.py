"""Unit tests for schedule condition evaluation."""

from __future__ import annotations

import unittest

from tests.conftest import FakeHass, install_ha_stubs

install_ha_stubs()

from custom_components.dawn_and_dusk_schedules.conditions import evaluate_conditions  # noqa: E402
from custom_components.dawn_and_dusk_schedules.models import ConditionSpec  # noqa: E402


class TestConditions(unittest.TestCase):
    def setUp(self) -> None:
        self.hass = FakeHass()
        self.hass.states.set("person.alex", "home", {"friendly_name": "Alex"})
        self.hass.states.set("sensor.lux", "45.5", {"unit_of_measurement": "lx"})
        self.hass.states.set("sun.sun", "below_horizon")
        self.hass.states.set("zone.work", "0", {"friendly_name": "Work"})

    def test_state_and_numeric_all_mode(self) -> None:
        conds = [
            ConditionSpec(type="state", entity_id="person.alex", state="home"),
            ConditionSpec(type="numeric_state", entity_id="sensor.lux", below=100),
            ConditionSpec(type="sun", sun_state="below_horizon"),
        ]
        self.assertTrue(evaluate_conditions(conds, "all", self.hass))

        self.hass.states.set("sensor.lux", "150")
        self.assertFalse(evaluate_conditions(conds, "all", self.hass))
        self.assertTrue(evaluate_conditions(conds, "any", self.hass))

    def test_zone_and_unavailable_handling(self) -> None:
        cond = [ConditionSpec(type="zone", entity_id="person.alex", zone="home")]
        self.assertTrue(evaluate_conditions(cond, "all", self.hass))

        self.hass.states.set("person.alex", "unavailable")
        self.assertFalse(evaluate_conditions(cond, "all", self.hass))

    def test_state_condition_with_light_attributes(self) -> None:
        self.hass.states.set(
            "light.lamp",
            "on",
            {
                "brightness": 204,  # ~80%
                "color_temp_kelvin": 2720,
                "rgb_color": [255, 178, 92],
            },
        )
        cond = ConditionSpec(
            type="state",
            entity_id="light.lamp",
            state="on",
            attributes={
                "brightness_pct": 80,
                "color_temp_kelvin": 2700,
                "rgb_color": [255, 180, 90],
            },
        )
        self.assertTrue(evaluate_conditions([cond], "all", self.hass))

        # Legacy mired fallback when color_temp_kelvin absent (~370 mireds = 2702K)
        self.hass.states.set(
            "light.lamp",
            "on",
            {
                "brightness": 204,
                "color_temp": 370,
                "rgb_color": [255, 180, 90],
            },
        )
        self.assertTrue(evaluate_conditions([cond], "all", self.hass))

        # Mismatch on RGB channel > tolerance
        self.hass.states.set(
            "light.lamp",
            "on",
            {
                "brightness": 204,
                "color_temp_kelvin": 2700,
                "rgb_color": [100, 180, 90],
            },
        )
        self.assertFalse(evaluate_conditions([cond], "all", self.hass))

    def test_state_condition_with_cover_climate_fan_media_attributes(self) -> None:
        self.hass.states.set("cover.blinds", "open", {"current_position": 51})
        self.hass.states.set("climate.thermostat", "heat", {"temperature": 21.0})
        self.hass.states.set("fan.ceiling", "on", {"percentage": 50})
        self.hass.states.set("media_player.speaker", "playing", {"volume_level": 0.4})

        conds = [
            ConditionSpec(
                type="state",
                entity_id="cover.blinds",
                state="open",
                attributes={"current_position": 50},
            ),
            ConditionSpec(
                type="state",
                entity_id="climate.thermostat",
                state="heat",
                attributes={"temperature": 21.0},
            ),
            ConditionSpec(
                type="state",
                entity_id="fan.ceiling",
                state="on",
                attributes={"percentage": 50},
            ),
            ConditionSpec(
                type="state",
                entity_id="media_player.speaker",
                state="playing",
                attributes={"volume_level": 0.4},
            ),
        ]
        self.assertTrue(evaluate_conditions(conds, "all", self.hass))

        self.hass.states.set("climate.thermostat", "heat", {"temperature": 23.0})
        self.assertFalse(evaluate_conditions(conds, "all", self.hass))

    def test_condition_spec_attributes_round_trip(self) -> None:
        with_attrs = ConditionSpec(
            type="state",
            entity_id="light.lamp",
            state="on",
            attributes={"brightness_pct": 80, "color_temp_kelvin": 2700},
        )
        restored = ConditionSpec.from_dict(with_attrs.to_dict())
        self.assertEqual(
            restored.attributes, {"brightness_pct": 80, "color_temp_kelvin": 2700}
        )

        without_attrs = ConditionSpec.from_dict(
            {"type": "state", "entity_id": "switch.fan", "state": "on"}
        )
        self.assertEqual(without_attrs.attributes, {})

    def test_state_condition_with_climate_preset_mode(self) -> None:
        self.hass.states.set("climate.vtherm", "heat", {"preset_mode": "comfort"})
        cond_comfort = [
            ConditionSpec(
                type="state",
                entity_id="climate.vtherm",
                state="heat",
                attributes={"preset_mode": "comfort"},
            )
        ]
        self.assertTrue(evaluate_conditions(cond_comfort, "all", self.hass))

        self.hass.states.set("climate.vtherm", "heat", {"preset_mode": "eco"})
        self.assertFalse(evaluate_conditions(cond_comfort, "all", self.hass))

        # Preset "none" matches both None and "none"
        cond_none = [
            ConditionSpec(
                type="state",
                entity_id="climate.vtherm",
                state="heat",
                attributes={"preset_mode": "none"},
            )
        ]
        self.hass.states.set("climate.vtherm", "heat", {"preset_mode": None})
        self.assertTrue(evaluate_conditions(cond_none, "all", self.hass))
        self.hass.states.set("climate.vtherm", "heat", {"preset_mode": "none"})
        self.assertTrue(evaluate_conditions(cond_none, "all", self.hass))
        self.hass.states.set("climate.vtherm", "heat", {"preset_mode": "boost"})
        self.assertFalse(evaluate_conditions(cond_none, "all", self.hass))


if __name__ == "__main__":
    unittest.main()
