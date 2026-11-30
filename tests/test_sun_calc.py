"""Unit tests for astronomical sun calculations and time resolution."""

from __future__ import annotations

from datetime import date, datetime, timezone
import unittest
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from tests.conftest import install_ha_stubs

install_ha_stubs()

from custom_components.dawn_and_dusk_schedules.const import SUN_EVENTS  # noqa: E402
from custom_components.dawn_and_dusk_schedules.models import ScheduleEntry, TimeSpec  # noqa: E402
from custom_components.dawn_and_dusk_schedules.sun_calc import (  # noqa: E402
    GeoLocation,
    compute_sun_event,
    get_solar_profile,
    resolve_entry_next_times,
    resolve_time_spec_for_date,
    resolve_window_for_date,
)

LONDON = GeoLocation(latitude=51.5074, longitude=-0.1278, time_zone="Europe/London")
ARCTIC = GeoLocation(latitude=78.2232, longitude=15.6267, time_zone="Arctic/Longyearbyen")


class TestSunCalc(unittest.TestCase):
    def test_all_sun_events_resolve_in_order(self) -> None:
        d = date(2026, 6, 1)
        profile = get_solar_profile(d, LONDON)
        self.assertEqual(set(profile["events"].keys()), set(SUN_EVENTS))

        sunrise = compute_sun_event("sunrise", d, LONDON)
        noon = compute_sun_event("solar_noon", d, LONDON)
        sunset = compute_sun_event("sunset", d, LONDON)
        dusk = compute_sun_event("dusk", d, LONDON)

        self.assertIsNotNone(sunrise)
        self.assertIsNotNone(noon)
        self.assertIsNotNone(sunset)
        self.assertIsNotNone(dusk)
        assert sunrise and noon and sunset and dusk
        self.assertLess(sunrise, noon)
        self.assertLess(noon, sunset)
        self.assertLess(sunset, dusk)

    def test_offsets_and_min_max_clamping(self) -> None:
        d = date(2026, 11, 29)
        base_sunset = compute_sun_event("sunset", d, LONDON)
        assert base_sunset is not None

        spec_offset = TimeSpec(kind="sun", sun_event="sunset", offset_minutes=-20)
        resolved = resolve_time_spec_for_date(spec_offset, d, LONDON)
        assert resolved is not None
        diff_minutes = round((base_sunset - resolved).total_seconds() / 60)
        self.assertAlmostEqual(diff_minutes, 20, delta=1)

        # Clamp min forces sunrise + 0 in winter (around 07:40) to at least 08:30
        clamped_min = TimeSpec(
            kind="sun", sun_event="sunrise", offset_minutes=0, clamp_min="08:30"
        )
        res_min = resolve_time_spec_for_date(clamped_min, d, LONDON)
        assert res_min is not None
        self.assertEqual((res_min.hour, res_min.minute), (8, 30))

        # Clamp max forces sunset (around 15:56 in late Nov London) or noon to max 11:30
        clamped_max = TimeSpec(
            kind="sun", sun_event="solar_noon", offset_minutes=0, clamp_max="11:30"
        )
        res_max = resolve_time_spec_for_date(clamped_max, d, LONDON)
        assert res_max is not None
        self.assertEqual((res_max.hour, res_max.minute), (11, 30))

    def test_inverted_window_skips_unless_crosses_midnight(self) -> None:
        d = date(2026, 6, 21)  # London sunset ~ 21:21
        inverted = ScheduleEntry(
            entry_type="window",
            start=TimeSpec(kind="sun", sun_event="sunset"),
            end=TimeSpec(kind="fixed", time="20:00"),
            crosses_midnight=False,
        )
        self.assertIsNone(resolve_window_for_date(inverted, d, LONDON))

        overnight = ScheduleEntry(
            entry_type="window",
            start=TimeSpec(kind="sun", sun_event="sunset"),
            end=TimeSpec(kind="fixed", time="06:00"),
            crosses_midnight=True,
        )
        win = resolve_window_for_date(overnight, d, LONDON)
        self.assertIsNotNone(win)
        assert win is not None
        self.assertEqual(win[0].date(), date(2026, 6, 21))
        self.assertEqual(win[1].date(), date(2026, 6, 22))

    def test_polar_summer_returns_none_safely(self) -> None:
        # Svalbard in mid-June has midnight sun: no sunrise/sunset
        d = date(2026, 6, 21)
        self.assertIsNone(compute_sun_event("sunset", d, ARCTIC))

    def test_dst_spring_forward_handled_without_error(self) -> None:
        # UK clocks spring forward on Sunday 2026-03-29 at 01:00 -> 02:00
        try:
            london_tz = ZoneInfo("Europe/London")
        except ZoneInfoNotFoundError:
            self.skipTest("IANA tzdata not installed locally")
        d = date(2026, 3, 29)
        spec = TimeSpec(kind="fixed", time="01:30")
        resolved = resolve_time_spec_for_date(spec, d, LONDON)
        self.assertIsNotNone(resolved)
        assert resolved is not None
        self.assertEqual(resolved.tzinfo, london_tz)

    def test_resolve_entry_next_times_marks_active_window(self) -> None:
        entry = ScheduleEntry(
            entry_type="window",
            weekdays=[0, 1, 2, 3, 4, 5, 6],
            start=TimeSpec(kind="fixed", time="18:00"),
            end=TimeSpec(kind="fixed", time="23:00"),
        )
        now = datetime(2026, 11, 29, 19, 30, tzinfo=LONDON.tzinfo)
        info = resolve_entry_next_times(entry, now, LONDON)
        self.assertTrue(info["is_active_now"])
        self.assertFalse(info["skipped_today"])
        self.assertIn("T18:00:00", info["next_start"])
        self.assertIn("T23:00:00", info["next_end"])


if __name__ == "__main__":
    unittest.main()
