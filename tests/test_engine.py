"""Unit tests for ScheduleManager engine, catch-up logic, pulses, and permissions."""

from __future__ import annotations

from datetime import datetime, timezone
import types
import unittest
from unittest.mock import patch
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from tests.conftest import FakeHass, install_ha_stubs

install_ha_stubs()

from homeassistant.helpers.storage import Store  # noqa: E402

from custom_components.dawn_and_dusk_schedules.const import (  # noqa: E402
    EVENT_TRIGGERED,
    PERM_FULL,
    PERM_TOGGLE_ONLY,
    PERM_VIEW_ONLY,
    RUN_STATUS_SUCCESS,
)
from custom_components.dawn_and_dusk_schedules.engine import (  # noqa: E402
    ScheduleManager,
    make_run_history_key,
    sync_schedule_device_area,
)
from custom_components.dawn_and_dusk_schedules.models import (  # noqa: E402
    ActionSpec,
    ConditionSpec,
    RunRecord,
    Schedule,
    ScheduleEntry,
    TimeSpec,
)
from custom_components.dawn_and_dusk_schedules.websocket_api import (  # noqa: E402
    _attach_entity_ids,
    get_user_permissions,
    rename_schedule_entities,
)

try:
    TZ = ZoneInfo("Europe/London")
except ZoneInfoNotFoundError:
    TZ = timezone.utc


class TestScheduleEngine(unittest.IsolatedAsyncioTestCase):
    def setUp(self) -> None:
        Store._buckets.clear()

    async def test_startup_catchup_runs_once_if_missed_and_skips_if_already_succeeded(
        self,
    ) -> None:
        """Core user requirement:
        1. If HA reboots mid-window and start actions did NOT succeed yet -> run them now.
        2. If HA reboots again mid-window after they already succeeded -> do NOT re-run.
        """
        current_now = datetime(2026, 11, 29, 19, 15, tzinfo=TZ)
        hass = FakeHass()

        sched = Schedule(
            id="evening",
            name="Evening Lamp",
            enabled=True,
            entries=[
                ScheduleEntry(
                    id="win1",
                    entry_type="window",
                    weekdays=[0, 1, 2, 3, 4, 5, 6],
                    start=TimeSpec(kind="fixed", time="18:00"),
                    end=TimeSpec(kind="fixed", time="23:00"),
                    start_actions=[
                        ActionSpec(
                            service="light.turn_on",
                            target={"entity_id": "light.living"},
                            data={"brightness_pct": 80},
                        )
                    ],
                )
            ],
        )

        # Seed store as if schedule existed before reboot at 19:15 (missed 18:00 start)
        manager1 = ScheduleManager(hass, now_provider=lambda: current_now)
        manager1._schedules[sched.id] = sched
        await manager1.async_save()

        await manager1.async_start()

        # Binary sensor should be active AND missed start action must have executed once
        self.assertTrue(manager1.get_runtime("evening").is_active)
        self.assertEqual(len(hass.services.calls), 1)
        self.assertEqual(hass.services.calls[0][0], "light")

        win_start = datetime(2026, 11, 29, 18, 0, tzinfo=TZ)
        key = make_run_history_key("evening", "win1", win_start)
        self.assertEqual(manager1.get_run_history()[key].status, RUN_STATUS_SUCCESS)

        # Simulate a second HA reboot at 20:00 inside the same window
        hass_after_reboot = FakeHass()
        later_now = datetime(2026, 11, 29, 20, 0, tzinfo=TZ)
        manager2 = ScheduleManager(hass_after_reboot, now_provider=lambda: later_now)
        await manager2.async_load()
        await manager2.async_start()

        # Binary sensor stays ON, but actions MUST NOT re-run because 18:00 already succeeded
        self.assertTrue(manager2.get_runtime("evening").is_active)
        self.assertEqual(len(hass_after_reboot.services.calls), 0)

    async def test_startup_catchup_retries_if_previous_run_failed(self) -> None:
        current_now = datetime(2026, 11, 29, 19, 15, tzinfo=TZ)
        failing_hass = FakeHass(fail_services={"light.turn_on"})

        sched = Schedule(
            id="retry_test",
            name="Retry Lamp",
            enabled=True,
            entries=[
                ScheduleEntry(
                    id="win1",
                    entry_type="window",
                    weekdays=[0, 1, 2, 3, 4, 5, 6],
                    start=TimeSpec(kind="fixed", time="18:00"),
                    end=TimeSpec(kind="fixed", time="23:00"),
                    start_actions=[
                        ActionSpec(
                            service="light.turn_on",
                            target={"entity_id": "light.living"},
                        )
                    ],
                )
            ],
        )

        m1 = ScheduleManager(failing_hass, now_provider=lambda: current_now)
        m1._schedules[sched.id] = sched
        await m1.async_start()

        win_start = datetime(2026, 11, 29, 18, 0, tzinfo=TZ)
        key = make_run_history_key("retry_test", "win1", win_start)
        self.assertEqual(m1.get_run_history()[key].status, "failed")

        # Next reboot when service is healthy should catch up and succeed
        healthy_hass = FakeHass()
        m2 = ScheduleManager(healthy_hass, now_provider=lambda: current_now)
        await m2.async_load()
        await m2.async_start()
        self.assertEqual(len(healthy_hass.services.calls), 1)
        self.assertEqual(m2.get_run_history()[key].status, RUN_STATUS_SUCCESS)

    async def test_point_event_fires_actions_and_pulses_binary_sensor(self) -> None:
        clock = {"now": datetime(2026, 11, 29, 7, 59, 50, tzinfo=TZ)}
        hass = FakeHass()
        manager = ScheduleManager(hass, now_provider=lambda: clock["now"])
        await manager.async_start()

        sched = await manager.async_create_schedule(
            {
                "name": "Morning Bell",
                "entries": [
                    {
                        "id": "p1",
                        "entry_type": "point",
                        "weekdays": [0, 1, 2, 3, 4, 5, 6],
                        "at": {"kind": "fixed", "time": "08:00"},
                        "pulse_seconds": 3,
                        "actions": [
                            {
                                "service": "switch.turn_on",
                                "target": {"entity_id": "switch.kettle"},
                            }
                        ],
                    }
                ],
            }
        )

        # Advance clock to 08:00:00 and trigger tick
        clock["now"] = datetime(2026, 11, 29, 8, 0, 0, tzinfo=TZ)
        await manager.async_handle_timer_tick()

        self.assertEqual(len(hass.services.calls), 1)
        self.assertTrue(manager.get_runtime(sched.id).is_active)
        self.assertTrue(
            any(ev[0] == EVENT_TRIGGERED and ev[1]["phase"] == "point" for ev in hass.bus.events)
        )

        # Advance clock past 3-second pulse -> binary sensor turns OFF
        clock["now"] = datetime(2026, 11, 29, 8, 0, 4, tzinfo=TZ)
        await manager.async_handle_timer_tick()
        self.assertFalse(manager.get_runtime(sched.id).is_active)

    async def test_condition_affects_binary_sensor_option(self) -> None:
        now = datetime(2026, 11, 29, 19, 0, tzinfo=TZ)
        hass = FakeHass()
        hass.states.set("person.alex", "not_home")
        manager = ScheduleManager(hass, now_provider=lambda: now)
        await manager.async_start()

        s_independent = await manager.async_create_schedule(
            {
                "name": "Independent BS",
                "entries": [
                    {
                        "entry_type": "window",
                        "start": {"kind": "fixed", "time": "18:00"},
                        "end": {"kind": "fixed", "time": "22:00"},
                    }
                ],
                "conditions": [
                    {"type": "state", "entity_id": "person.alex", "state": "home"}
                ],
                "condition_affects_binary_sensor": False,
            }
        )
        s_gated = await manager.async_create_schedule(
            {
                "name": "Gated BS",
                "entries": [
                    {
                        "entry_type": "window",
                        "start": {"kind": "fixed", "time": "18:00"},
                        "end": {"kind": "fixed", "time": "22:00"},
                    }
                ],
                "conditions": [
                    {"type": "state", "entity_id": "person.alex", "state": "home"}
                ],
                "condition_affects_binary_sensor": True,
            }
        )

        self.assertTrue(manager.get_runtime(s_independent.id).is_active)
        self.assertFalse(manager.get_runtime(s_gated.id).is_active)

    async def test_separate_start_and_end_conditions(self) -> None:
        clock = {"now": datetime(2026, 11, 29, 17, 59, 50, tzinfo=TZ)}
        hass = FakeHass()
        hass.states.set("person.alex", "home")
        hass.states.set("input_boolean.override", "off")

        manager = ScheduleManager(hass, now_provider=lambda: clock["now"])
        await manager.async_start()

        await manager.async_create_schedule(
            {
                "name": "Separate Conditions",
                "entries": [
                    {
                        "id": "w1",
                        "entry_type": "window",
                        "weekdays": [0, 1, 2, 3, 4, 5, 6],
                        "start": {"kind": "fixed", "time": "18:00"},
                        "end": {"kind": "fixed", "time": "22:00"},
                        "start_actions": [
                            {
                                "service": "light.turn_on",
                                "target": {"entity_id": "light.living"},
                            }
                        ],
                        "start_conditions": [
                            {"type": "state", "entity_id": "person.alex", "state": "home"}
                        ],
                        "end_actions": [
                            {
                                "service": "light.turn_off",
                                "target": {"entity_id": "light.living"},
                            }
                        ],
                        "end_conditions": [
                            {
                                "type": "state",
                                "entity_id": "input_boolean.override",
                                "state": "on",
                            }
                        ],
                    }
                ],
            }
        )

        # Start fires because start_condition (person.alex == home) is met
        clock["now"] = datetime(2026, 11, 29, 18, 0, 0, tzinfo=TZ)
        await manager.async_handle_timer_tick()
        self.assertEqual(len(hass.services.calls), 1)
        self.assertEqual(hass.services.calls[0][1], "turn_on")

        # End does NOT fire because end_condition (override == on) is NOT met
        clock["now"] = datetime(2026, 11, 29, 22, 0, 0, tzinfo=TZ)
        await manager.async_handle_timer_tick()
        self.assertEqual(len(hass.services.calls), 1)

    async def test_point_event_respects_entry_conditions(self) -> None:
        clock = {"now": datetime(2026, 11, 29, 7, 59, 50, tzinfo=TZ)}
        hass = FakeHass()
        hass.states.set("person.alex", "not_home")

        manager = ScheduleManager(hass, now_provider=lambda: clock["now"])
        await manager.async_start()

        await manager.async_create_schedule(
            {
                "name": "Point Condition",
                "entries": [
                    {
                        "id": "p1",
                        "entry_type": "point",
                        "weekdays": [0, 1, 2, 3, 4, 5, 6],
                        "at": {"kind": "fixed", "time": "08:00"},
                        "actions": [
                            {
                                "service": "switch.turn_on",
                                "target": {"entity_id": "switch.kettle"},
                            }
                        ],
                        "start_conditions": [
                            {"type": "state", "entity_id": "person.alex", "state": "home"}
                        ],
                    }
                ],
            }
        )

        clock["now"] = datetime(2026, 11, 29, 8, 0, 0, tzinfo=TZ)
        await manager.async_handle_timer_tick()
        self.assertEqual(len(hass.services.calls), 0)

    async def test_delayed_timer_tick_fires_window_start_and_end_without_duplicating(
        self,
    ) -> None:
        clock = {"now": datetime(2026, 11, 29, 17, 59, 55, tzinfo=TZ)}
        hass = FakeHass()
        manager = ScheduleManager(hass, now_provider=lambda: clock["now"])
        await manager.async_start()

        await manager.async_create_schedule(
            {
                "name": "Delayed Tick",
                "entries": [
                    {
                        "id": "w1",
                        "entry_type": "window",
                        "weekdays": [0, 1, 2, 3, 4, 5, 6],
                        "start": {"kind": "fixed", "time": "18:00"},
                        "end": {"kind": "fixed", "time": "19:00"},
                        "start_actions": [
                            {"service": "light.turn_on", "target": {"entity_id": "light.a"}}
                        ],
                        "end_actions": [
                            {"service": "light.turn_off", "target": {"entity_id": "light.a"}}
                        ],
                    }
                ],
            }
        )

        # Simulate timer waking up 10 seconds late after 18:00
        clock["now"] = datetime(2026, 11, 29, 18, 0, 10, tzinfo=TZ)
        await manager.async_handle_timer_tick()
        self.assertEqual(len(hass.services.calls), 1)
        self.assertEqual(hass.services.calls[0][1], "turn_on")

        # Simulate timer waking up 10 seconds late after 19:00
        clock["now"] = datetime(2026, 11, 29, 19, 0, 10, tzinfo=TZ)
        await manager.async_handle_timer_tick()
        self.assertEqual(len(hass.services.calls), 2)
        self.assertEqual(hass.services.calls[1][1], "turn_off")

        # Another tick 5 seconds later must NOT duplicate window_end
        clock["now"] = datetime(2026, 11, 29, 19, 0, 15, tzinfo=TZ)
        await manager.async_handle_timer_tick()
        self.assertEqual(len(hass.services.calls), 2)

    def test_permission_matrix(self) -> None:
        self.assertTrue(get_user_permissions(False, PERM_FULL)["can_edit"])
        self.assertTrue(get_user_permissions(False, PERM_FULL)["can_toggle"])
        self.assertTrue(get_user_permissions(False, PERM_FULL)["can_run"])
        self.assertFalse(get_user_permissions(False, PERM_FULL)["can_manage_settings"])

        self.assertFalse(get_user_permissions(False, PERM_TOGGLE_ONLY)["can_edit"])
        self.assertTrue(get_user_permissions(False, PERM_TOGGLE_ONLY)["can_toggle"])
        self.assertTrue(get_user_permissions(False, PERM_TOGGLE_ONLY)["can_run"])

        self.assertFalse(get_user_permissions(False, PERM_VIEW_ONLY)["can_edit"])
        self.assertFalse(get_user_permissions(False, PERM_VIEW_ONLY)["can_toggle"])
        self.assertFalse(get_user_permissions(False, PERM_VIEW_ONLY)["can_run"])
        self.assertTrue(get_user_permissions(False, PERM_VIEW_ONLY)["can_view"])

        self.assertTrue(get_user_permissions(True, PERM_VIEW_ONLY)["can_edit"])
        self.assertTrue(get_user_permissions(True, PERM_VIEW_ONLY)["can_run"])
        self.assertTrue(get_user_permissions(True, PERM_VIEW_ONLY)["can_manage_settings"])

    async def test_run_schedule_phase_executes_start_and_end_and_tracks_result(self) -> None:
        hass = FakeHass()
        hass.states.set("light.living_lamp", "on")
        current_now = datetime(2026, 11, 29, 12, 0, tzinfo=TZ)
        manager = ScheduleManager(hass, now_provider=lambda: current_now)
        sched = Schedule(
            id="s_run",
            name="Living Lamp",
            entries=[
                ScheduleEntry(
                    id="e1",
                    entry_type="window",
                    weekdays=[0, 1, 2, 3, 4, 5, 6],
                    start=TimeSpec(kind="fixed", time="18:00"),
                    end=TimeSpec(kind="fixed", time="22:00"),
                    start_actions=[
                        ActionSpec(
                            service="light.turn_on",
                            target={"entity_id": "light.living_lamp"},
                        )
                    ],
                    end_actions=[
                        ActionSpec(
                            service="light.turn_off",
                            target={"entity_id": "light.living_lamp"},
                        )
                    ],
                )
            ],
        )
        manager._schedules[sched.id] = sched

        res_start = await manager.async_run_schedule_phase("s_run", "start")
        self.assertTrue(res_start["success"])
        self.assertEqual(hass.services.calls[-1][:2], ("light", "turn_on"))

        res_end = await manager.async_run_schedule_phase("s_run", "end")
        self.assertTrue(res_end["success"])
        self.assertEqual(hass.services.calls[-1][:2], ("light", "turn_off"))
        self.assertEqual(manager.get_runtime("s_run").last_run_status, "success")

        sched_no_end = Schedule(
            id="s_point",
            name="Point Only",
            entries=[
                ScheduleEntry(
                    id="p1",
                    entry_type="point",
                    at=TimeSpec(kind="fixed", time="08:00"),
                    actions=[
                        ActionSpec(
                            service="light.turn_on",
                            target={"entity_id": "light.living_lamp"},
                        )
                    ],
                )
            ],
        )
        manager._schedules[sched_no_end.id] = sched_no_end
        with self.assertRaises(ValueError):
            await manager.async_run_schedule_phase("s_point", "end")

    def test_rename_schedule_entities_updates_ids_and_handles_collisions(self) -> None:
        hass = FakeHass()
        entities = {
            "binary_sensor.old_name_active": ("binary_sensor", "dawn_and_dusk_schedules_s1_active"),
            "switch.old_name_enabled": ("switch", "dawn_and_dusk_schedules_s1_enabled"),
            "binary_sensor.evening_lamps_active": ("binary_sensor", "other_entity"),
        }
        device_updates: list[tuple[str, str]] = []

        class _FakeEntReg:
            def async_get_entity_id(self, domain: str, _plat: str, uid: str) -> str | None:
                for eid, (d, u) in entities.items():
                    if d == domain and u == uid:
                        return eid
                return None

            def async_get(self, entity_id: str) -> object | None:
                return entities.get(entity_id)

            def async_update_entity(self, entity_id: str, new_entity_id: str) -> None:
                val = entities.pop(entity_id)
                entities[new_entity_id] = val

        class _FakeDevReg:
            def async_get_device(self, identifiers: set[tuple[str, str]]) -> object:
                return types.SimpleNamespace(id="dev_1")

            def async_update_device(self, device_id: str, name: str) -> None:
                device_updates.append((device_id, name))

        with (
            patch(
                "custom_components.dawn_and_dusk_schedules.websocket_api.er.async_get",
                return_value=_FakeEntReg(),
            ),
            patch(
                "custom_components.dawn_and_dusk_schedules.websocket_api.dr.async_get",
                return_value=_FakeDevReg(),
            ),
        ):
            res = rename_schedule_entities(hass, "s1", "Evening Lamps")

        # binary_sensor.evening_lamps_active was taken by another entity -> suffix _2
        self.assertEqual(res["binary_sensor_entity_id"], "binary_sensor.evening_lamps_active_2")
        self.assertEqual(res["switch_entity_id"], "switch.evening_lamps_enabled")
        self.assertEqual(device_updates, [("dev_1", "Evening Lamps")])

    def test_notify_settings_changed_notifies_subscribers(self) -> None:
        hass = FakeHass()
        manager = ScheduleManager(hass)
        calls: list[str] = []
        unsub = manager.subscribe(lambda: calls.append("notified"))
        manager.notify_settings_changed()
        self.assertEqual(calls, ["notified"])
        unsub()
        manager.notify_settings_changed()
        self.assertEqual(calls, ["notified"])

    def test_sync_schedule_device_area_updates_and_ignores_unknown(self) -> None:
        hass = FakeHass()
        device_updates: list[tuple[str, str | None]] = []
        device_obj = types.SimpleNamespace(id="dev_1", area_id=None)

        class _FakeDevReg:
            def async_get_device(self, identifiers: set[tuple[str, str]]) -> object:
                return device_obj

            def async_update_device(self, device_id: str, area_id: str | None = None) -> None:
                device_obj.area_id = area_id
                device_updates.append((device_id, area_id))

        class _FakeAreaReg:
            def async_list_areas(self) -> list[object]:
                return [types.SimpleNamespace(id="living_room", name="Living Room")]

        with (
            patch(
                "custom_components.dawn_and_dusk_schedules.engine.dr.async_get",
                return_value=_FakeDevReg(),
            ),
            patch(
                "custom_components.dawn_and_dusk_schedules.engine.ar.async_get",
                return_value=_FakeAreaReg(),
            ),
        ):
            sync_schedule_device_area(hass, "s1", "living_room")
            self.assertEqual(device_obj.area_id, "living_room")
            sync_schedule_device_area(hass, "s1", "missing_area")
            self.assertEqual(device_obj.area_id, "living_room")
            sync_schedule_device_area(hass, "s1", None)
            self.assertIsNone(device_obj.area_id)
        self.assertEqual(device_updates, [("dev_1", "living_room"), ("dev_1", None)])

    async def test_issue_detection_and_last_run_failure_tracking(self) -> None:
        hass = FakeHass(fail_services={"light.turn_on"})
        hass.states.set("light.living_lamp", "on")
        hass.states.set("person.alex", "home")

        class _FakeAreaReg:
            def async_list_areas(self) -> list[object]:
                return [types.SimpleNamespace(id="living_room", name="Living Room")]

        current_now = datetime(2026, 11, 29, 19, 0, tzinfo=TZ)
        manager = ScheduleManager(hass, now_provider=lambda: current_now)
        sched = Schedule(
            id="s_health",
            name="Health Check",
            area_id="removed_area",
            entries=[
                ScheduleEntry(
                    id="e1",
                    entry_type="window",
                    weekdays=[0, 1, 2, 3, 4, 5, 6],
                    start=TimeSpec(kind="fixed", time="18:00"),
                    end=TimeSpec(kind="fixed", time="22:00"),
                    start_actions=[
                        ActionSpec(
                            service="light.turn_on",
                            target={"entity_id": "light.missing_lamp"},
                        )
                    ],
                    start_conditions=[
                        ConditionSpec(
                            type="state",
                            entity_id="person.missing_person",
                            state="home",
                        )
                    ],
                )
            ],
        )
        manager._schedules[sched.id] = sched

        with patch(
            "custom_components.dawn_and_dusk_schedules.engine.ar.async_get",
            return_value=_FakeAreaReg(),
        ):
            snap = manager.build_snapshot()
            rt_data = snap["schedules"][0]["runtime"]
            self.assertEqual(len(rt_data["issues"]), 3)
            self.assertTrue(any("removed_area" in m for m in rt_data["issues"]))
            self.assertTrue(any("light.missing_lamp" in m for m in rt_data["issues"]))
            self.assertTrue(any("person.missing_person" in m for m in rt_data["issues"]))

            # Fix schedule references -> issues clear
            await manager.async_update_schedule(
                sched.id,
                {
                    "area_id": "living_room",
                    "entries": [
                        ScheduleEntry(
                            id="e1",
                            entry_type="window",
                            weekdays=[0, 1, 2, 3, 4, 5, 6],
                            start=TimeSpec(kind="fixed", time="18:00"),
                            end=TimeSpec(kind="fixed", time="22:00"),
                            start_actions=[
                                ActionSpec(
                                    service="light.turn_on",
                                    target={"entity_id": "light.living_lamp"},
                                )
                            ],
                            start_conditions=[
                                ConditionSpec(
                                    type="state",
                                    entity_id="person.alex",
                                    state="home",
                                )
                            ],
                        ).to_dict()
                    ],
                },
            )
            rt_after_fail = manager.build_snapshot()["schedules"][0]["runtime"]
            self.assertEqual(rt_after_fail["issues"], [])
            self.assertEqual(rt_after_fail["last_run_status"], "failed")
            self.assertIn("light.turn_on", rt_after_fail["last_run_error"])

            # Clear failing service and run manual action -> clears failure state
            hass.services.fail_for.clear()
            current_now = datetime(2026, 11, 29, 19, 1, tzinfo=TZ)
            res = await manager.async_test_actions(
                [{"service": "light.turn_on", "target": {"entity_id": "light.living_lamp"}}],
                schedule_id=sched.id,
            )
            self.assertTrue(res["success"])
            rt_after_ok = manager.build_snapshot()["schedules"][0]["runtime"]
            self.assertEqual(rt_after_ok["last_run_status"], "success")
            self.assertIsNone(rt_after_ok["last_run_error"])

    async def test_climate_set_preset_mode_splits_hvac_mode_and_preset_calls(self) -> None:
        hass = FakeHass()
        manager = ScheduleManager(hass)

        res_heat = await manager.async_test_actions(
            [
                {
                    "service": "climate.set_preset_mode",
                    "target": {"entity_id": "climate.vtherm_living"},
                    "data": {"hvac_mode": "heat", "preset_mode": "comfort"},
                }
            ]
        )
        self.assertTrue(res_heat["success"])
        self.assertEqual(
            hass.services.calls,
            [
                (
                    "climate",
                    "set_hvac_mode",
                    {"hvac_mode": "heat"},
                    {"entity_id": "climate.vtherm_living"},
                ),
                (
                    "climate",
                    "set_preset_mode",
                    {"preset_mode": "comfort"},
                    {"entity_id": "climate.vtherm_living"},
                ),
            ],
        )

        hass.services.calls.clear()
        res_off = await manager.async_test_actions(
            [
                {
                    "service": "climate.set_preset_mode",
                    "target": {"entity_id": "climate.vtherm_living"},
                    "data": {"hvac_mode": "off", "preset_mode": "frost"},
                }
            ]
        )
        self.assertTrue(res_off["success"])
        self.assertEqual(
            hass.services.calls,
            [
                (
                    "climate",
                    "set_preset_mode",
                    {"preset_mode": "frost"},
                    {"entity_id": "climate.vtherm_living"},
                ),
                (
                    "climate",
                    "set_hvac_mode",
                    {"hvac_mode": "off"},
                    {"entity_id": "climate.vtherm_living"},
                ),
            ],
        )

    def test_attach_entity_ids_sets_entities_match_name_accurately(self) -> None:
        hass = FakeHass()
        entities = {
            "binary_sensor.evening_lamps_active": (
                "binary_sensor",
                "dawn_and_dusk_schedules_s1_active",
            ),
            "switch.evening_lamps_enabled": (
                "switch",
                "dawn_and_dusk_schedules_s1_enabled",
            ),
            "binary_sensor.evening_lamps_active_2": (
                "binary_sensor",
                "dawn_and_dusk_schedules_s2_active",
            ),
            "switch.evening_lamps_enabled_2": (
                "switch",
                "dawn_and_dusk_schedules_s2_enabled",
            ),
            "binary_sensor.old_name_active": (
                "binary_sensor",
                "dawn_and_dusk_schedules_s3_active",
            ),
            "switch.old_name_enabled": (
                "switch",
                "dawn_and_dusk_schedules_s3_enabled",
            ),
        }

        class _FakeEntReg:
            def async_get_entity_id(self, domain: str, _plat: str, uid: str) -> str | None:
                for eid, (d, u) in entities.items():
                    if d == domain and u == uid:
                        return eid
                return None

            def async_get(self, entity_id: str) -> object | None:
                return entities.get(entity_id)

        snapshot = {
            "schedules": [
                {"id": "s1", "name": "EVENING LAMPS"},
                {"id": "s2", "name": "Evening Lamps"},
                {"id": "s3", "name": "New Name"},
            ]
        }
        with patch(
            "custom_components.dawn_and_dusk_schedules.websocket_api.er.async_get",
            return_value=_FakeEntReg(),
        ):
            enriched = _attach_entity_ids(hass, snapshot)

        self.assertTrue(enriched["schedules"][0]["entities_match_name"])
        self.assertTrue(enriched["schedules"][1]["entities_match_name"])
        self.assertFalse(enriched["schedules"][2]["entities_match_name"])


if __name__ == "__main__":
    unittest.main()
