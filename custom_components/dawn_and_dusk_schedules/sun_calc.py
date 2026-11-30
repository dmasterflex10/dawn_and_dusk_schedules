"""Astronomical sun event and schedule time resolution."""

from __future__ import annotations

from dataclasses import dataclass
from datetime import date, datetime, time, timedelta, timezone, tzinfo
import math
from typing import Any
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

try:
    from astral import LocationInfo
    from astral.sun import dawn as astral_dawn
    from astral.sun import dusk as astral_dusk
    from astral.sun import midnight as astral_midnight
    from astral.sun import noon as astral_noon
    from astral.sun import sunrise as astral_sunrise
    from astral.sun import sunset as astral_sunset

    HAS_ASTRAL = True
except ImportError:  # pragma: no cover - fallback used only when astral is absent
    HAS_ASTRAL = False

from .const import (
    SUN_EVENT_ASTRONOMICAL_DAWN,
    SUN_EVENT_ASTRONOMICAL_DUSK,
    SUN_EVENT_DAWN,
    SUN_EVENT_DUSK,
    SUN_EVENT_NAUTICAL_DAWN,
    SUN_EVENT_NAUTICAL_DUSK,
    SUN_EVENT_SOLAR_MIDNIGHT,
    SUN_EVENT_SOLAR_NOON,
    SUN_EVENT_SUNRISE,
    SUN_EVENT_SUNSET,
    SUN_EVENTS,
)
from .models import ScheduleEntry, TimeSpec


@dataclass(frozen=True)
class GeoLocation:
    """Minimal location descriptor decoupled from Home Assistant internals."""

    latitude: float
    longitude: float
    elevation: float = 0.0
    time_zone: str = "UTC"

    @property
    def tzinfo(self) -> tzinfo:
        try:
            return ZoneInfo(self.time_zone)
        except ZoneInfoNotFoundError:
            return timezone.utc


def location_from_hass(hass: Any) -> GeoLocation:
    """Build a GeoLocation from a Home Assistant instance."""
    cfg = hass.config
    return GeoLocation(
        latitude=float(getattr(cfg, "latitude", 0.0)),
        longitude=float(getattr(cfg, "longitude", 0.0)),
        elevation=float(getattr(cfg, "elevation", 0.0) or 0.0),
        time_zone=str(getattr(cfg, "time_zone", "UTC") or "UTC"),
    )


def _parse_hhmm(hhmm: str) -> time:
    hour_s, minute_s = hhmm.split(":")
    return time(int(hour_s), int(minute_s), 0)


def _localize(target_date: date, local_time: time, tz: tzinfo) -> datetime:
    """Attach timezone to local date/time cleanly across DST folds and gaps."""
    naive = datetime.combine(target_date, local_time)
    aware = naive.replace(tzinfo=tz, fold=0)
    # Check if naive falls in a DST spring-forward gap by round-tripping through UTC
    roundtrip = aware.astimezone(timezone.utc).astimezone(tz)
    if roundtrip.replace(tzinfo=None) != naive:
        # Advance forward to the valid post-transition wall time
        aware = datetime.combine(target_date, local_time, tzinfo=tz, fold=1)
        roundtrip_fold1 = aware.astimezone(timezone.utc).astimezone(tz)
        return roundtrip_fold1
    return aware


def _noaa_solar_event(
    event: str,
    target_date: date,
    location: GeoLocation,
) -> datetime | None:
    """Pure-stdlib NOAA solar calculation fallback when astral is unavailable."""
    tz = location.tzinfo
    lat_rad = math.radians(location.latitude)
    day_of_year = target_date.timetuple().tm_yday

    # Approximate solar declination & equation of time (Spencer 1971 / NOAA)
    gamma = 2.0 * math.pi / 365.0 * (day_of_year - 1)
    eq_time = 229.18 * (
        0.000075
        + 0.001868 * math.cos(gamma)
        - 0.032077 * math.sin(gamma)
        - 0.014615 * math.cos(2 * gamma)
        - 0.040849 * math.sin(2 * gamma)
    )
    decl = (
        0.006918
        - 0.399912 * math.cos(gamma)
        + 0.070257 * math.sin(gamma)
        - 0.006758 * math.cos(2 * gamma)
        + 0.000907 * math.sin(2 * gamma)
        - 0.002697 * math.cos(3 * gamma)
        + 0.00148 * math.sin(3 * gamma)
    )

    solar_noon_utc_minutes = 720.0 - 4.0 * location.longitude - eq_time
    base_utc = datetime(
        target_date.year, target_date.month, target_date.day, tzinfo=timezone.utc
    )

    if event == SUN_EVENT_SOLAR_NOON:
        return (base_utc + timedelta(minutes=solar_noon_utc_minutes)).astimezone(tz)
    if event == SUN_EVENT_SOLAR_MIDNIGHT:
        return (base_utc + timedelta(minutes=solar_noon_utc_minutes - 720.0)).astimezone(
            tz
        )

    zenith_map = {
        SUN_EVENT_SUNRISE: 90.833,
        SUN_EVENT_SUNSET: 90.833,
        SUN_EVENT_DAWN: 96.0,
        SUN_EVENT_DUSK: 96.0,
        SUN_EVENT_NAUTICAL_DAWN: 102.0,
        SUN_EVENT_NAUTICAL_DUSK: 102.0,
        SUN_EVENT_ASTRONOMICAL_DAWN: 108.0,
        SUN_EVENT_ASTRONOMICAL_DUSK: 108.0,
    }
    zenith_deg = zenith_map[event]
    cos_ha = (
        math.cos(math.radians(zenith_deg)) / (math.cos(lat_rad) * math.cos(decl))
    ) - math.tan(lat_rad) * math.tan(decl)

    if cos_ha < -1.0 or cos_ha > 1.0:
        return None  # Polar day or polar night

    ha_deg = math.degrees(math.acos(cos_ha))
    is_morning = event in (
        SUN_EVENT_SUNRISE,
        SUN_EVENT_DAWN,
        SUN_EVENT_NAUTICAL_DAWN,
        SUN_EVENT_ASTRONOMICAL_DAWN,
    )
    offset_from_noon = -4.0 * ha_deg if is_morning else 4.0 * ha_deg
    event_utc = base_utc + timedelta(minutes=solar_noon_utc_minutes + offset_from_noon)
    return event_utc.astimezone(tz)


def compute_sun_event(
    event: str,
    target_date: date,
    location: GeoLocation,
) -> datetime | None:
    """Return timezone-aware datetime for a solar event on target_date, or None in polar extremes."""
    if event not in SUN_EVENTS:
        raise ValueError(f"Unsupported sun event: {event!r}")

    if not HAS_ASTRAL:
        return _noaa_solar_event(event, target_date, location)

    tz = location.tzinfo
    loc = LocationInfo(
        name="Home",
        region="",
        timezone=location.time_zone,
        latitude=location.latitude,
        longitude=location.longitude,
    )
    observer = loc.observer
    try:
        if event == SUN_EVENT_SUNRISE:
            dt = astral_sunrise(observer, date=target_date, tzinfo=tz)
        elif event == SUN_EVENT_SUNSET:
            dt = astral_sunset(observer, date=target_date, tzinfo=tz)
        elif event == SUN_EVENT_DAWN:
            dt = astral_dawn(observer, date=target_date, depression=6.0, tzinfo=tz)
        elif event == SUN_EVENT_DUSK:
            dt = astral_dusk(observer, date=target_date, depression=6.0, tzinfo=tz)
        elif event == SUN_EVENT_NAUTICAL_DAWN:
            dt = astral_dawn(observer, date=target_date, depression=12.0, tzinfo=tz)
        elif event == SUN_EVENT_NAUTICAL_DUSK:
            dt = astral_dusk(observer, date=target_date, depression=12.0, tzinfo=tz)
        elif event == SUN_EVENT_ASTRONOMICAL_DAWN:
            dt = astral_dawn(observer, date=target_date, depression=18.0, tzinfo=tz)
        elif event == SUN_EVENT_ASTRONOMICAL_DUSK:
            dt = astral_dusk(observer, date=target_date, depression=18.0, tzinfo=tz)
        elif event == SUN_EVENT_SOLAR_NOON:
            dt = astral_noon(observer, date=target_date, tzinfo=tz)
        elif event == SUN_EVENT_SOLAR_MIDNIGHT:
            dt = astral_midnight(observer, date=target_date, tzinfo=tz)
        else:  # pragma: no cover
            return None
        return dt.replace(microsecond=0)
    except ValueError:
        return None


def resolve_time_spec_for_date(
    spec: TimeSpec,
    target_date: date,
    location: GeoLocation,
) -> datetime | None:
    """Resolve a TimeSpec to a timezone-aware datetime on target_date."""
    tz = location.tzinfo
    if spec.kind == "fixed":
        assert spec.time is not None
        dt = _localize(target_date, _parse_hhmm(spec.time), tz)
    else:
        assert spec.sun_event is not None
        base_dt = compute_sun_event(spec.sun_event, target_date, location)
        if base_dt is None:
            return None
        dt = base_dt + timedelta(minutes=spec.offset_minutes)

    # Apply optional min/max clock clamps on the resolved local date
    clamp_date = dt.date()
    if spec.clamp_min:
        min_dt = _localize(clamp_date, _parse_hhmm(spec.clamp_min), tz)
        if dt < min_dt:
            dt = min_dt
    if spec.clamp_max:
        max_dt = _localize(clamp_date, _parse_hhmm(spec.clamp_max), tz)
        if dt > max_dt:
            dt = max_dt

    return dt.replace(second=0, microsecond=0)


def resolve_window_for_date(
    entry: ScheduleEntry,
    start_date: date,
    location: GeoLocation,
) -> tuple[datetime, datetime] | None:
    """Resolve a window entry anchored to start_date, returning (start_dt, end_dt) or None if invalid/skipped."""
    if entry.entry_type != "window" or entry.start is None or entry.end is None:
        return None

    start_dt = resolve_time_spec_for_date(entry.start, start_date, location)
    if start_dt is None:
        return None

    if entry.crosses_midnight:
        end_dt = resolve_time_spec_for_date(
            entry.end, start_date + timedelta(days=1), location
        )
        if end_dt is None:
            return None
        # Even if crosses_midnight is set, handle the case where end resolves before start
        if end_dt <= start_dt:
            return None
        return (start_dt, end_dt)

    end_dt = resolve_time_spec_for_date(entry.end, start_date, location)
    if end_dt is None:
        return None
    # Non-midnight-crossing inverted window (e.g. summer sunset after fixed end): safely skip
    if start_dt >= end_dt:
        return None
    return (start_dt, end_dt)


def resolve_next_occurrence(
    spec: TimeSpec,
    weekdays: list[int],
    after: datetime,
    location: GeoLocation,
    max_days: int = 14,
) -> datetime | None:
    """Find the next resolved datetime strictly after `after` matching `weekdays`."""
    tz = location.tzinfo
    local_after = after.astimezone(tz)
    base_date = local_after.date()
    allowed = set(weekdays)

    for offset in range(max_days + 1):
        candidate_date = base_date + timedelta(days=offset)
        if candidate_date.weekday() not in allowed:
            continue
        resolved = resolve_time_spec_for_date(spec, candidate_date, location)
        if resolved is not None and resolved > local_after:
            return resolved
    return None


def resolve_entry_next_times(
    entry: ScheduleEntry,
    now: datetime,
    location: GeoLocation,
) -> dict[str, Any]:
    """Compute UI-friendly resolved timestamps for a ScheduleEntry relative to `now`."""
    tz = location.tzinfo
    local_now = now.astimezone(tz)
    today = local_now.date()

    if entry.entry_type == "window":
        assert entry.start is not None and entry.end is not None
        today_window = None
        skipped_today = False
        if today.weekday() in entry.weekdays:
            raw_start = resolve_time_spec_for_date(entry.start, today, location)
            raw_end = resolve_time_spec_for_date(
                entry.end,
                today + timedelta(days=1) if entry.crosses_midnight else today,
                location,
            )
            today_window = resolve_window_for_date(entry, today, location)
            if today_window is None and raw_start is not None and raw_end is not None:
                skipped_today = True

        # Check active window (yesterday if crosses_midnight, or today)
        active_window: tuple[datetime, datetime] | None = None
        for check_date in (today - timedelta(days=1), today):
            if check_date.weekday() not in entry.weekdays:
                continue
            win = resolve_window_for_date(entry, check_date, location)
            if win is not None and win[0] <= local_now < win[1]:
                active_window = win
                break

        # Find next upcoming window
        next_window: tuple[datetime, datetime] | None = None
        for offset in range(15):
            cand = today + timedelta(days=offset)
            if cand.weekday() not in entry.weekdays:
                continue
            win = resolve_window_for_date(entry, cand, location)
            if win is not None and win[0] > local_now:
                next_window = win
                break

        next_start = active_window[0] if active_window else (next_window[0] if next_window else None)
        next_end = active_window[1] if active_window else (next_window[1] if next_window else None)

        return {
            "entry_id": entry.id,
            "entry_type": "window",
            "is_active_now": active_window is not None,
            "skipped_today": skipped_today,
            "next_start": next_start.isoformat() if next_start else None,
            "next_end": next_end.isoformat() if next_end else None,
            "today_start": today_window[0].isoformat() if today_window else None,
            "today_end": today_window[1].isoformat() if today_window else None,
        }

    assert entry.at is not None
    next_at = resolve_next_occurrence(entry.at, entry.weekdays, local_now, location)
    today_at = (
        resolve_time_spec_for_date(entry.at, today, location)
        if today.weekday() in entry.weekdays
        else None
    )
    return {
        "entry_id": entry.id,
        "entry_type": "point",
        "is_active_now": False,
        "skipped_today": False,
        "next_at": next_at.isoformat() if next_at else None,
        "today_at": today_at.isoformat() if today_at else None,
    }


def get_solar_profile(target_date: date, location: GeoLocation) -> dict[str, Any]:
    """Return ISO timestamps for all solar events on target_date."""
    events: dict[str, str | None] = {}
    for event_name in SUN_EVENTS:
        dt = compute_sun_event(event_name, target_date, location)
        events[event_name] = dt.isoformat() if dt else None
    return {
        "date": target_date.isoformat(),
        "weekday": target_date.weekday(),
        "events": events,
    }


def get_week_solar_profiles(
    start_date: date, location: GeoLocation, days: int = 7
) -> list[dict[str, Any]]:
    """Return solar profiles for `days` consecutive dates starting at `start_date`."""
    return [
        get_solar_profile(start_date + timedelta(days=i), location)
        for i in range(days)
    ]
