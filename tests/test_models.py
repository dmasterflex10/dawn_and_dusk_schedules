"""Unit tests for Dawn & Dusk Schedules data models."""

from __future__ import annotations

import unittest

from tests.conftest import install_ha_stubs

install_ha_stubs()

from custom_components.dawn_and_dusk_schedules.models import (  # noqa: E402
    ActionSpec,
    ConditionSpec,
    Schedule,
    ScheduleEntry,
    TimeSpec,
)


class TestModels(unittest.TestCase):
    def test_schedule_round_trip(self) -> None:
        sched = Schedule(
            id="sched_1",
            name="Evening Lights",
            icon="mdi:lightbulb",
            enabled=True,
            group="Lighting",
            tags=["evening", "indoor", "evening"],  # duplicate trimmed & deduped
            entries=[
                ScheduleEntry(
                    id="e1",
                    entry_type="window",
                    label="Sunset block",
                    weekdays=[4, 0, 2],
                    start=TimeSpec(kind="sun", sun_event="sunset", offset_minutes=-15),
                    end=TimeSpec(kind="fixed", time="23:00"),
                    start_actions=[
                        ActionSpec(
                            service="light.turn_on",
                            target={"entity_id": "light.living"},
                            data={"brightness_pct": 80},
                        )
                    ],
                    end_actions=[
                        ActionSpec(
                            service="light.turn_off",
                            target={"entity_id": "light.living"},
                        )
                    ],
                    start_conditions=[
                        ConditionSpec(type="sun", sun_state="below_horizon")
                    ],
                    start_condition_mode="any",
                    end_conditions=[
                        ConditionSpec(type="state", entity_id="person.alex", state="home")
                    ],
                    end_condition_mode="all",
                ),
                ScheduleEntry(
                    id="e2",
                    entry_type="point",
                    at=TimeSpec(kind="sun", sun_event="dusk", offset_minutes=10),
                    pulse_seconds=5,
                    actions=[
                        ActionSpec(
                            service="cover.close_cover",
                            target={"entity_id": "cover.blinds"},
                        )
                    ],
                ),
            ],
            conditions=[
                ConditionSpec(type="state", entity_id="person.alex", state="home")
            ],
            condition_mode="all",
            condition_affects_binary_sensor=True,
        )

        raw = sched.to_dict()
        restored = Schedule.from_dict(raw)

        self.assertEqual(restored.id, "sched_1")
        self.assertEqual(restored.tags, ["evening", "indoor"])
        self.assertEqual(restored.entries[0].weekdays, [0, 2, 4])
        self.assertEqual(restored.entries[0].start.sun_event, "sunset")
        self.assertEqual(restored.entries[0].start.offset_minutes, -15)
        self.assertEqual(restored.entries[0].start_conditions[0].sun_state, "below_horizon")
        self.assertEqual(restored.entries[0].start_condition_mode, "any")
        self.assertEqual(restored.entries[0].end_conditions[0].entity_id, "person.alex")
        self.assertEqual(restored.entries[1].pulse_seconds, 5)
        self.assertTrue(restored.condition_affects_binary_sensor)

    def test_validation_errors(self) -> None:
        with self.assertRaises(ValueError):
            TimeSpec(kind="fixed", time="25:99")

        with self.assertRaises(ValueError):
            TimeSpec(kind="sun", sun_event="invalid_event")

        with self.assertRaises(ValueError):
            ActionSpec(service="not_a_domain_service")

        with self.assertRaises(ValueError):
            Schedule(name="   ")


if __name__ == "__main__":
    unittest.main()
