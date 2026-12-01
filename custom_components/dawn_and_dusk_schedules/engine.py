"""Core scheduling engine for Dawn & Dusk Schedules."""

from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime, timedelta
import logging
from typing import Any, Callable

from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import area_registry as ar, device_registry as dr
from homeassistant.helpers.dispatcher import async_dispatcher_send
from homeassistant.helpers.event import async_track_point_in_time
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

from .conditions import evaluate_conditions
from .const import (
    DOMAIN,
    EVENT_TRIGGERED,
    RUN_HISTORY_RETENTION_DAYS,
    RUN_STATUS_FAILED,
    RUN_STATUS_SKIPPED_CONDITIONS,
    RUN_STATUS_SUCCESS,
    SIGNAL_SCHEDULE_REMOVED,
    SIGNAL_SCHEDULE_STATE_CHANGED,
    SIGNAL_SCHEDULES_UPDATED,
    STORAGE_KEY,
    STORAGE_VERSION,
)
from .models import ActionSpec, RunRecord, Schedule, ScheduleEntry, TimeSpec
from .sun_calc import (
    GeoLocation,
    get_solar_profile,
    get_week_solar_profiles,
    location_from_hass,
    resolve_entry_next_times,
    resolve_time_spec_for_date,
    resolve_window_for_date,
)

_LOGGER = logging.getLogger(__name__)


@dataclass
class ScheduleRuntimeState:
    """Computed live runtime metadata for a schedule."""

    is_active: bool = False
    active_entry_id: str | None = None
    active_entry_label: str | None = None
    pulse_active_until: datetime | None = None
    next_trigger: str | None = None
    last_triggered: str | None = None
    conditions_met: bool = True
    resolved_entries: list[dict[str, Any]] = field(default_factory=list)
    last_run_status: str | None = None
    last_run_error: str | None = None
    last_run_at: str | None = None
    issues: list[str] = field(default_factory=list)

    def to_dict(self) -> dict[str, Any]:
        return {
            "is_active": self.is_active,
            "active_entry_id": self.active_entry_id,
            "active_entry_label": self.active_entry_label,
            "next_trigger": self.next_trigger,
            "last_triggered": self.last_triggered,
            "conditions_met": self.conditions_met,
            "resolved_entries": list(self.resolved_entries),
            "last_run_status": self.last_run_status,
            "last_run_error": self.last_run_error,
            "last_run_at": self.last_run_at,
            "issues": list(self.issues),
        }


def make_run_history_key(
    schedule_id: str, entry_id: str, occurrence_dt: datetime
) -> str:
    """Create a deterministic key identifying one scheduled occurrence."""
    return f"{schedule_id}:{entry_id}:{occurrence_dt.isoformat()}"


def sync_schedule_device_area(
    hass: HomeAssistant, schedule_id: str, area_id: str | None
) -> None:
    """Ensure the HA device for `schedule_id` shares `area_id` (or clears it)."""
    dev_reg = dr.async_get(hass)
    device = dev_reg.async_get_device(identifiers={(DOMAIN, schedule_id)})
    if device is None:
        return
    target_area = area_id or None
    if target_area is not None:
        area_reg = ar.async_get(hass)
        valid_areas = {a.id for a in area_reg.async_list_areas()}
        if target_area not in valid_areas:
            return
    if getattr(device, "area_id", None) != target_area:
        dev_reg.async_update_device(device.id, area_id=target_area)


class ScheduleManager:
    """Manages schedule storage, astronomical resolution, timers, and execution."""

    def __init__(
        self,
        hass: HomeAssistant,
        now_provider: Callable[[], datetime] | None = None,
    ) -> None:
        self.hass = hass
        self._now_provider = now_provider or dt_util.now
        self._store: Store[dict[str, Any]] = Store(
            hass, STORAGE_VERSION, STORAGE_KEY
        )
        self._schedules: dict[str, Schedule] = {}
        self._runtime: dict[str, ScheduleRuntimeState] = {}
        self._run_history: dict[str, RunRecord] = {}
        self._unsub_timers: list[Callable[[], None]] = []
        self._subscribers: list[Callable[[], None]] = []
        self._started = False
        self._last_tick_at: datetime | None = None

    def now(self) -> datetime:
        """Return current timezone-aware local datetime."""
        current = self._now_provider()
        tz = self.location.tzinfo
        if current.tzinfo is None:
            return current.replace(tzinfo=tz)
        return current.astimezone(tz)

    @property
    def location(self) -> GeoLocation:
        return location_from_hass(self.hass)

    def list_schedules(self) -> list[Schedule]:
        return list(self._schedules.values())

    def get_schedule(self, schedule_id: str) -> Schedule | None:
        return self._schedules.get(schedule_id)

    def get_runtime(self, schedule_id: str) -> ScheduleRuntimeState:
        return self._runtime.setdefault(schedule_id, ScheduleRuntimeState())

    def get_run_history(self) -> dict[str, RunRecord]:
        return dict(self._run_history)

    def subscribe(self, cb: Callable[[], None]) -> Callable[[], None]:
        """Register a listener for any schedule or runtime change."""
        self._subscribers.append(cb)

        def _unsub() -> None:
            if cb in self._subscribers:
                self._subscribers.remove(cb)

        return _unsub

    @callback
    def notify_settings_changed(self) -> None:
        """Broadcast updated settings/permissions to active listeners without reloading."""
        self._notify_listeners()

    @callback
    def _notify_listeners(self, schedule_id: str | None = None) -> None:
        if schedule_id is not None:
            async_dispatcher_send(
                self.hass, SIGNAL_SCHEDULE_STATE_CHANGED, schedule_id
            )
        async_dispatcher_send(self.hass, SIGNAL_SCHEDULES_UPDATED)
        for cb in list(self._subscribers):
            try:
                cb()
            except Exception:  # pragma: no cover - defensive UI callback guard
                _LOGGER.exception("Error in schedule subscriber callback")

    async def async_load(self) -> None:
        """Load persisted schedules and run history from HA Store."""
        raw = await self._store.async_load()
        if not isinstance(raw, dict):
            self._schedules = {}
            self._run_history = {}
            return

        loaded_schedules: dict[str, Schedule] = {}
        for item in raw.get("schedules") or []:
            try:
                sched = Schedule.from_dict(item)
                loaded_schedules[sched.id] = sched
            except Exception:
                _LOGGER.exception("Skipping invalid stored schedule: %r", item)

        loaded_history: dict[str, RunRecord] = {}
        for key, rec in (raw.get("run_history") or {}).items():
            try:
                loaded_history[str(key)] = RunRecord.from_dict(rec)
            except Exception:
                _LOGGER.debug("Skipping invalid run_history entry %s", key)

        self._schedules = loaded_schedules
        self._run_history = loaded_history
        self._prune_run_history()

    async def async_save(self) -> None:
        """Persist schedules and pruned run history to HA Store."""
        self._prune_run_history()
        payload = {
            "schedules": [s.to_dict() for s in self._schedules.values()],
            "run_history": {k: v.to_dict() for k, v in self._run_history.items()},
        }
        await self._store.async_save(payload)

    def _prune_run_history(self) -> None:
        cutoff = self.now() - timedelta(days=RUN_HISTORY_RETENTION_DAYS)
        to_delete: list[str] = []
        for key, rec in self._run_history.items():
            try:
                ran_dt = datetime.fromisoformat(rec.ran_at)
                if ran_dt.tzinfo is None:
                    ran_dt = ran_dt.replace(tzinfo=self.location.tzinfo)
                if ran_dt < cutoff:
                    to_delete.append(key)
            except ValueError:
                to_delete.append(key)
        for key in to_delete:
            self._run_history.pop(key, None)

    async def async_start(self) -> None:
        """Start engine: evaluate active windows (with catch-up) and arm timers."""
        self._started = True
        self._last_tick_at = self.now()
        await self.async_reconcile(run_catchup=True)

    async def async_stop(self) -> None:
        """Cancel all pending timers cleanly."""
        self._started = False
        self._cancel_timers()

    def _cancel_timers(self) -> None:
        for unsub in self._unsub_timers:
            try:
                unsub()
            except Exception:
                pass
        self._unsub_timers.clear()

    def _find_active_windows(
        self, schedule: Schedule, now: datetime
    ) -> list[tuple[ScheduleEntry, datetime, datetime]]:
        """Return all currently active (entry, window_start, window_end) tuples."""
        if not schedule.enabled:
            return []
        local_now = now.astimezone(self.location.tzinfo)
        today = local_now.date()
        active: list[tuple[ScheduleEntry, datetime, datetime]] = []
        for entry in schedule.entries:
            if entry.entry_type != "window":
                continue
            for cand_date in (today - timedelta(days=1), today):
                if cand_date.weekday() not in entry.weekdays:
                    continue
                win = resolve_window_for_date(entry, cand_date, self.location)
                if win is not None and win[0] <= local_now < win[1]:
                    active.append((entry, win[0], win[1]))
                    break
        return active

    async def async_reconcile(
        self,
        *,
        run_catchup: bool = True,
        target_schedule_ids: set[str] | None = None,
    ) -> None:
        """Recompute runtime state, run missed window start actions if needed, and re-arm timers."""
        now = self.now()
        loc = self.location
        history_dirty = False

        for sched in list(self._schedules.values()):
            rt = self.get_runtime(sched.id)
            conditions_met = evaluate_conditions(
                sched.conditions, sched.condition_mode, self.hass
            )
            rt.conditions_met = conditions_met
            rt.resolved_entries = [
                resolve_entry_next_times(entry, now, loc) for entry in sched.entries
            ]

            active_windows = self._find_active_windows(sched, now)
            pulse_active = (
                sched.enabled
                and rt.pulse_active_until is not None
                and now < rt.pulse_active_until
            )

            if active_windows:
                primary_entry, win_start, _win_end = active_windows[0]
                rt.active_entry_id = primary_entry.id
                rt.active_entry_label = primary_entry.label or sched.name
                base_active = True
                if primary_entry.start_conditions:
                    conditions_met = conditions_met and evaluate_conditions(
                        primary_entry.start_conditions,
                        primary_entry.start_condition_mode,
                        self.hass,
                    )
                    rt.conditions_met = conditions_met
            elif pulse_active:
                base_active = True
            else:
                rt.active_entry_id = None
                rt.active_entry_label = None
                base_active = False

            if sched.condition_affects_binary_sensor and not conditions_met:
                rt.is_active = False
            else:
                rt.is_active = base_active

            # Compute earliest next_trigger across all entries
            rt.next_trigger = self._compute_next_trigger_iso(sched, now)

            # Mid-window catch-up check (reboot or re-enable mid-window)
            should_check_catchup = run_catchup and (
                target_schedule_ids is None or sched.id in target_schedule_ids
            )
            if should_check_catchup and active_windows:
                for entry, win_start, _win_end in active_windows:
                    key = make_run_history_key(sched.id, entry.id, win_start)
                    prior = self._run_history.get(key)
                    if prior is not None and prior.status == RUN_STATUS_SUCCESS:
                        continue
                    ran_status, err = await self._execute_entry_start(
                        sched, entry, win_start, now
                    )
                    self._run_history[key] = RunRecord(
                        status=ran_status,
                        ran_at=now.isoformat(),
                        error=err,
                    )
                    if ran_status == RUN_STATUS_SUCCESS:
                        rt.last_triggered = now.isoformat()
                    history_dirty = True

        if history_dirty:
            await self.async_save()

        for sched in list(self._schedules.values()):
            self._refresh_runtime_health(sched, self.get_runtime(sched.id))

        self._arm_next_timers(now)
        self._notify_listeners()

    @staticmethod
    def _as_str_list(val: Any) -> list[str]:
        if isinstance(val, str):
            return [val] if val.strip() else []
        if isinstance(val, (list, tuple, set)):
            return [str(v) for v in val if isinstance(v, str) and v.strip()]
        return []

    def _get_last_run_info(
        self, schedule_id: str
    ) -> tuple[str | None, str | None, str | None]:
        prefix = f"{schedule_id}:"
        best_dt: datetime | None = None
        best_rec: RunRecord | None = None
        for key, rec in self._run_history.items():
            if not key.startswith(prefix):
                continue
            if rec.status not in (RUN_STATUS_SUCCESS, RUN_STATUS_FAILED):
                continue
            try:
                ran_dt = datetime.fromisoformat(rec.ran_at)
                if ran_dt.tzinfo is None:
                    ran_dt = ran_dt.replace(tzinfo=self.location.tzinfo)
            except ValueError:
                continue
            if best_dt is None or ran_dt >= best_dt:
                best_dt = ran_dt
                best_rec = rec
        if best_rec is None:
            return None, None, None
        return (
            best_rec.status,
            best_rec.error if best_rec.status == RUN_STATUS_FAILED else None,
            best_rec.ran_at,
        )

    def _detect_schedule_issues(self, sched: Schedule) -> list[str]:
        issues: list[str] = []
        seen: set[str] = set()

        def _add_issue(msg: str) -> None:
            if msg not in seen:
                seen.add(msg)
                issues.append(msg)

        states_obj = getattr(self.hass, "states", None)
        if states_obj is not None and hasattr(states_obj, "async_entity_ids"):
            has_states = len(states_obj.async_entity_ids()) > 0
        else:
            has_states = bool(getattr(states_obj, "_data", None))

        services_obj = getattr(self.hass, "services", None)
        has_services = bool(
            services_obj is not None
            and hasattr(services_obj, "has_service")
            and hasattr(services_obj, "async_services")
            and services_obj.async_services()
        )

        area_reg = ar.async_get(self.hass)
        valid_areas = (
            {a.id for a in area_reg.async_list_areas()}
            if area_reg is not None and hasattr(area_reg, "async_list_areas")
            else set()
        )
        has_areas = bool(valid_areas)

        dev_reg = dr.async_get(self.hass)
        has_devices = bool(
            dev_reg is not None
            and getattr(dev_reg, "devices", None)
            and hasattr(dev_reg, "async_get")
        )

        if sched.area_id and has_areas and sched.area_id not in valid_areas:
            _add_issue(
                f"Area '{sched.area_id}' no longer exists — this schedule needs to be modified."
            )

        def _check_actions(actions: list[ActionSpec]) -> None:
            for action in actions:
                if has_services and "." in action.service:
                    domain, service = action.service.split(".", 1)
                    if not services_obj.has_service(domain, service):
                        _add_issue(
                            f"Action '{action.service}' is no longer available — this schedule needs to be modified."
                        )
                if has_states:
                    for eid in (
                        *self._as_str_list(action.target.get("entity_id")),
                        *self._as_str_list(action.data.get("entity_id")),
                    ):
                        if states_obj.get(eid) is None:
                            _add_issue(
                                f"Entity '{eid}' was renamed or removed — this schedule needs to be modified."
                            )
                if has_areas:
                    for aid in (
                        *self._as_str_list(action.target.get("area_id")),
                        *self._as_str_list(action.data.get("area_id")),
                    ):
                        if aid not in valid_areas:
                            _add_issue(
                                f"Target area '{aid}' no longer exists — this schedule needs to be modified."
                            )
                if has_devices:
                    for did in (
                        *self._as_str_list(action.target.get("device_id")),
                        *self._as_str_list(action.data.get("device_id")),
                    ):
                        if dev_reg.async_get(did) is None:
                            _add_issue(
                                f"Target device '{did}' no longer exists — this schedule needs to be modified."
                            )

        def _check_conditions(conditions: list[Any]) -> None:
            if not has_states:
                return
            for cond in conditions:
                if cond.type in ("state", "numeric_state", "zone") and cond.entity_id:
                    if states_obj.get(cond.entity_id) is None:
                        _add_issue(
                            f"Condition entity '{cond.entity_id}' was renamed or removed — this schedule needs to be modified."
                        )
                if cond.type == "zone" and cond.zone and cond.zone.startswith("zone."):
                    if states_obj.get(cond.zone) is None:
                        _add_issue(
                            f"Zone '{cond.zone}' was renamed or removed — this schedule needs to be modified."
                        )

        _check_conditions(sched.conditions)
        for entry in sched.entries:
            _check_actions(entry.start_actions)
            _check_actions(entry.end_actions)
            _check_actions(entry.actions)
            _check_conditions(entry.start_conditions)
            _check_conditions(entry.end_conditions)

        return issues

    def _refresh_runtime_health(
        self, sched: Schedule, rt: ScheduleRuntimeState
    ) -> None:
        status, err, ran_at = self._get_last_run_info(sched.id)
        rt.last_run_status = status
        rt.last_run_error = err
        rt.last_run_at = ran_at
        rt.issues = self._detect_schedule_issues(sched)

    def _compute_next_trigger_iso(
        self, schedule: Schedule, now: datetime
    ) -> str | None:
        if not schedule.enabled:
            return None
        candidates: list[datetime] = []
        for item in self.get_runtime(schedule.id).resolved_entries:
            for field_name in ("next_start", "next_end", "next_at"):
                raw_iso = item.get(field_name)
                if not raw_iso:
                    continue
                dt = datetime.fromisoformat(raw_iso)
                if dt > now:
                    candidates.append(dt)
        if not candidates:
            return None
        return min(candidates).isoformat()

    def _collect_upcoming_events(
        self, now: datetime
    ) -> list[tuple[datetime, str, str, str, datetime]]:
        """Collect all scheduled transition events strictly after `now` for the next 48 hours.

        Returns list of (fire_dt, kind, schedule_id, entry_id, occurrence_anchor_dt).
        """
        loc = self.location
        local_now = now.astimezone(loc.tzinfo)
        today = local_now.date()
        events: list[tuple[datetime, str, str, str, datetime]] = []

        for sched in self._schedules.values():
            if not sched.enabled:
                continue
            for entry in sched.entries:
                if entry.entry_type == "window":
                    for day_offset in (-1, 0, 1, 2):
                        cand = today + timedelta(days=day_offset)
                        if cand.weekday() not in entry.weekdays:
                            continue
                        win = resolve_window_for_date(entry, cand, loc)
                        if win is None:
                            continue
                        win_start, win_end = win
                        if win_start > local_now:
                            events.append(
                                (win_start, "window_start", sched.id, entry.id, win_start)
                            )
                        if win_end > local_now:
                            events.append(
                                (win_end, "window_end", sched.id, entry.id, win_start)
                            )
                else:
                    assert entry.at is not None
                    for day_offset in (0, 1, 2):
                        cand = today + timedelta(days=day_offset)
                        if cand.weekday() not in entry.weekdays:
                            continue
                        at_dt = resolve_time_spec_for_date(entry.at, cand, loc)
                        if at_dt is not None and at_dt > local_now:
                            events.append((at_dt, "point", sched.id, entry.id, at_dt))

        # Pulse end timers
        for sched_id, rt in self._runtime.items():
            if rt.pulse_active_until is not None and rt.pulse_active_until > local_now:
                events.append(
                    (
                        rt.pulse_active_until,
                        "pulse_end",
                        sched_id,
                        "",
                        rt.pulse_active_until,
                    )
                )

        events.sort(key=lambda item: item[0])
        return events

    def _arm_next_timers(self, now: datetime) -> None:
        self._cancel_timers()
        if not self._started:
            return

        loc = self.location
        local_now = now.astimezone(loc.tzinfo)
        events = self._collect_upcoming_events(local_now)

        # Daily 00:05 recalculation ensures solar events & DST shifts stay exact
        tomorrow = local_now.date() + timedelta(days=1)
        daily_recalc = datetime(
            tomorrow.year, tomorrow.month, tomorrow.day, 0, 5, 0, tzinfo=loc.tzinfo
        )

        next_fire_dt: datetime = daily_recalc
        if events and events[0][0] < next_fire_dt:
            next_fire_dt = events[0][0]
        if next_fire_dt <= local_now:
            next_fire_dt = local_now + timedelta(seconds=1)

        @callback
        def _on_timer(_fired_at: datetime) -> None:
            self.hass.async_create_task(self.async_handle_timer_tick())

        self._unsub_timers.append(
            async_track_point_in_time(self.hass, _on_timer, next_fire_dt)
        )

    async def async_handle_timer_tick(self) -> None:
        """Process any transitions due at `now` and re-arm the next timer."""
        now = self.now()
        lookback_start = (
            max(self._last_tick_at - timedelta(seconds=1), now - timedelta(minutes=5))
            if self._last_tick_at is not None
            else now - timedelta(seconds=60)
        )
        self._last_tick_at = now
        events = self._collect_upcoming_events(lookback_start)
        due_events = [e for e in events if e[0] <= now]

        history_dirty = False
        for fire_dt, kind, sched_id, entry_id, anchor_dt in due_events:
            sched = self._schedules.get(sched_id)
            if sched is None or not sched.enabled:
                continue
            rt = self.get_runtime(sched_id)

            if kind == "pulse_end":
                if rt.pulse_active_until is not None and rt.pulse_active_until <= now:
                    rt.pulse_active_until = None
                continue

            entry = next((e for e in sched.entries if e.id == entry_id), None)
            if entry is None:
                continue

            if kind == "window_start":
                key = make_run_history_key(sched.id, entry.id, anchor_dt)
                prior = self._run_history.get(key)
                if prior is not None and prior.status == RUN_STATUS_SUCCESS:
                    continue
                status, err = await self._execute_entry_start(
                    sched, entry, anchor_dt, now
                )
                self._run_history[key] = RunRecord(
                    status=status, ran_at=now.isoformat(), error=err
                )
                if status == RUN_STATUS_SUCCESS:
                    rt.last_triggered = now.isoformat()
                history_dirty = True

            elif kind == "window_end":
                end_key = f"{sched.id}:{entry.id}:end:{fire_dt.isoformat()}"
                if end_key in self._run_history:
                    continue
                global_met = evaluate_conditions(
                    sched.conditions, sched.condition_mode, self.hass
                )
                end_met = evaluate_conditions(
                    entry.end_conditions, entry.end_condition_mode, self.hass
                )
                if global_met and end_met:
                    ok, err = await self._execute_actions(entry.end_actions, sched.name)
                    self._run_history[end_key] = RunRecord(
                        status=RUN_STATUS_SUCCESS if ok else RUN_STATUS_FAILED,
                        ran_at=now.isoformat(),
                        error=err,
                    )
                else:
                    self._run_history[end_key] = RunRecord(
                        status=RUN_STATUS_SKIPPED_CONDITIONS,
                        ran_at=now.isoformat(),
                    )
                history_dirty = True
                self.hass.bus.async_fire(
                    EVENT_TRIGGERED,
                    {
                        "schedule_id": sched.id,
                        "schedule_name": sched.name,
                        "entry_id": entry.id,
                        "phase": "end",
                    },
                )

            elif kind == "point":
                key = make_run_history_key(sched.id, entry.id, anchor_dt)
                prior = self._run_history.get(key)
                if prior is not None and prior.status == RUN_STATUS_SUCCESS:
                    continue
                global_met = evaluate_conditions(
                    sched.conditions, sched.condition_mode, self.hass
                )
                entry_met = evaluate_conditions(
                    entry.start_conditions, entry.start_condition_mode, self.hass
                )
                if not (global_met and entry_met):
                    self._run_history[key] = RunRecord(
                        status=RUN_STATUS_SKIPPED_CONDITIONS,
                        ran_at=now.isoformat(),
                    )
                    history_dirty = True
                    continue

                ok, err = await self._execute_actions(entry.actions, sched.name)
                self._run_history[key] = RunRecord(
                    status=RUN_STATUS_SUCCESS if ok else RUN_STATUS_FAILED,
                    ran_at=now.isoformat(),
                    error=err,
                )
                history_dirty = True
                rt.last_triggered = now.isoformat()
                rt.active_entry_id = entry.id
                rt.active_entry_label = entry.label or sched.name
                rt.pulse_active_until = now + timedelta(seconds=entry.pulse_seconds)
                self.hass.bus.async_fire(
                    EVENT_TRIGGERED,
                    {
                        "schedule_id": sched.id,
                        "schedule_name": sched.name,
                        "entry_id": entry.id,
                        "phase": "point",
                    },
                )

        if history_dirty:
            await self.async_save()

        # Reconcile state without re-running catch-up on unrelated entries
        await self.async_reconcile(run_catchup=False)

    async def _execute_entry_start(
        self,
        sched: Schedule,
        entry: ScheduleEntry,
        win_start: datetime,
        now: datetime,
    ) -> tuple[str, str | None]:
        """Run window start actions if global and start conditions are met and fire trigger event."""
        global_met = evaluate_conditions(
            sched.conditions, sched.condition_mode, self.hass
        )
        start_met = evaluate_conditions(
            entry.start_conditions, entry.start_condition_mode, self.hass
        )
        if not (global_met and start_met):
            return RUN_STATUS_SKIPPED_CONDITIONS, None

        ok, err = await self._execute_actions(entry.start_actions, sched.name)
        self.hass.bus.async_fire(
            EVENT_TRIGGERED,
            {
                "schedule_id": sched.id,
                "schedule_name": sched.name,
                "entry_id": entry.id,
                "phase": "start",
                "window_start": win_start.isoformat(),
                "executed_at": now.isoformat(),
            },
        )
        if ok:
            return RUN_STATUS_SUCCESS, None
        return RUN_STATUS_FAILED, err

    async def _execute_actions(
        self, actions: list[ActionSpec], schedule_name: str
    ) -> tuple[bool, str | None]:
        """Execute a sequence of Home Assistant actions with per-action error isolation."""
        if not actions:
            return True, None

        errors: list[str] = []
        for action in actions:
            target = dict(action.target) if action.target else None
            if (
                action.service == "climate.set_preset_mode"
                and action.data.get("hvac_mode")
            ):
                preset_data = dict(action.data)
                hvac_mode = str(preset_data.pop("hvac_mode"))
                if hvac_mode == "off":
                    calls = [
                        ("climate", "set_preset_mode", preset_data),
                        ("climate", "set_hvac_mode", {"hvac_mode": "off"}),
                    ]
                else:
                    calls = [
                        ("climate", "set_hvac_mode", {"hvac_mode": hvac_mode}),
                        ("climate", "set_preset_mode", preset_data),
                    ]
            else:
                domain, service = action.service.split(".", 1)
                calls = [(domain, service, dict(action.data))]

            for domain, service, call_data in calls:
                try:
                    await self.hass.services.async_call(
                        domain,
                        service,
                        call_data,
                        target=target,
                        blocking=True,
                    )
                except Exception as exc:
                    _LOGGER.warning(
                        "Schedule '%s' failed calling %s.%s: %s",
                        schedule_name,
                        domain,
                        service,
                        exc,
                    )
                    errors.append(f"{domain}.{service}: {exc}")

        if errors:
            return False, "; ".join(errors)
        return True, None

    # ---- CRUD & Interactive Actions ----

    async def async_create_schedule(self, payload: dict[str, Any]) -> Schedule:
        """Create a new schedule, persist it, and reconcile timers."""
        now_iso = self.now().isoformat()
        data = dict(payload)
        data.pop("id", None)
        data["created_at"] = now_iso
        data["updated_at"] = now_iso
        sched = Schedule.from_dict(data)
        self._schedules[sched.id] = sched
        await self.async_save()
        sync_schedule_device_area(self.hass, sched.id, sched.area_id)
        await self.async_reconcile(run_catchup=True, target_schedule_ids={sched.id})
        return sched

    async def async_update_schedule(
        self, schedule_id: str, payload: dict[str, Any]
    ) -> Schedule:
        """Update an existing schedule, persist, and reconcile."""
        existing = self._schedules.get(schedule_id)
        if existing is None:
            raise KeyError(f"Schedule {schedule_id!r} not found")

        merged = existing.to_dict()
        merged.update(payload)
        merged["id"] = schedule_id
        merged["created_at"] = existing.created_at or self.now().isoformat()
        merged["updated_at"] = self.now().isoformat()
        updated = Schedule.from_dict(merged)
        was_enabled = existing.enabled
        self._schedules[schedule_id] = updated
        if "entries" in payload:
            for key in [
                k
                for k, rec in self._run_history.items()
                if k.startswith(f"{schedule_id}:") and rec.status == RUN_STATUS_FAILED
            ]:
                self._run_history.pop(key, None)
        await self.async_save()
        sync_schedule_device_area(self.hass, schedule_id, updated.area_id)
        # Run catch-up if schedule was just enabled or edited while active
        await self.async_reconcile(
            run_catchup=(not was_enabled and updated.enabled) or updated.enabled,
            target_schedule_ids={schedule_id},
        )
        return updated

    async def async_delete_schedule(self, schedule_id: str) -> None:
        """Delete a schedule and notify entities to clean up registry entries."""
        if schedule_id not in self._schedules:
            raise KeyError(f"Schedule {schedule_id!r} not found")
        self._schedules.pop(schedule_id, None)
        self._runtime.pop(schedule_id, None)
        for key in [k for k in self._run_history if k.startswith(f"{schedule_id}:")]:
            self._run_history.pop(key, None)
        await self.async_save()
        async_dispatcher_send(self.hass, SIGNAL_SCHEDULE_REMOVED, schedule_id)
        await self.async_reconcile(run_catchup=False)

    async def async_toggle_schedule(
        self, schedule_id: str, enabled: bool | None = None
    ) -> Schedule:
        """Enable or disable a schedule."""
        existing = self._schedules.get(schedule_id)
        if existing is None:
            raise KeyError(f"Schedule {schedule_id!r} not found")
        next_enabled = (not existing.enabled) if enabled is None else bool(enabled)
        return await self.async_update_schedule(schedule_id, {"enabled": next_enabled})

    async def _record_manual_run(
        self, sched: Schedule, ok: bool, err: str | None
    ) -> None:
        now = self.now()
        key = f"{sched.id}:manual:{now.isoformat()}"
        self._run_history[key] = RunRecord(
            status=RUN_STATUS_SUCCESS if ok else RUN_STATUS_FAILED,
            ran_at=now.isoformat(),
            error=err,
        )
        rt = self.get_runtime(sched.id)
        if ok:
            rt.last_triggered = now.isoformat()
        await self.async_save()
        self._refresh_runtime_health(sched, rt)
        self._notify_listeners(sched.id)

    async def async_run_schedule_phase(
        self, schedule_id: str, phase: str
    ) -> dict[str, Any]:
        """Execute a schedule's stored start or end actions manually."""
        sched = self._schedules.get(schedule_id)
        if sched is None:
            raise KeyError(f"Schedule {schedule_id!r} not found")
        if phase not in ("start", "end"):
            raise ValueError(f"Invalid phase {phase!r}; expected 'start' or 'end'")

        actions: list[ActionSpec] = []
        if phase == "start":
            for entry in sched.entries:
                cand = (
                    entry.start_actions
                    if entry.entry_type == "window"
                    else entry.actions
                )
                if cand:
                    actions = cand
                    break
        else:
            for entry in sched.entries:
                if entry.entry_type == "window" and entry.end_actions:
                    actions = entry.end_actions
                    break

        if not actions:
            raise ValueError(f"No {phase} actions configured for this schedule.")

        ok, err = await self._execute_actions(actions, sched.name)
        await self._record_manual_run(sched, ok, err)
        return {"success": ok, "error": err}

    async def async_test_actions(
        self, actions_raw: list[dict[str, Any]], schedule_id: str | None = None
    ) -> dict[str, Any]:
        """Immediately execute arbitrary ActionSpecs for editor testing or manual runs."""
        actions = [ActionSpec.from_dict(a) for a in actions_raw]
        sched = self._schedules.get(schedule_id) if schedule_id else None
        ok, err = await self._execute_actions(
            actions, sched.name if sched else "Test Run"
        )
        if sched is not None:
            await self._record_manual_run(sched, ok, err)
        return {"success": ok, "error": err}

    def preview_time_spec(
        self,
        spec_raw: dict[str, Any],
        weekdays: list[int] | None = None,
    ) -> dict[str, Any]:
        """Resolve a TimeSpec for today and its next occurrence for live UI preview."""
        spec = TimeSpec.from_dict(spec_raw)
        now = self.now()
        loc = self.location
        today_dt = resolve_time_spec_for_date(spec, now.date(), loc)
        allowed = weekdays if weekdays else [0, 1, 2, 3, 4, 5, 6]
        next_dt: datetime | None = None
        for offset in range(15):
            cand = now.date() + timedelta(days=offset)
            if cand.weekday() not in allowed:
                continue
            cand_dt = resolve_time_spec_for_date(spec, cand, loc)
            if cand_dt is not None and cand_dt > now:
                next_dt = cand_dt
                break
        return {
            "today": today_dt.isoformat() if today_dt else None,
            "next": next_dt.isoformat() if next_dt else None,
        }

    def build_snapshot(self) -> dict[str, Any]:
        """Build full serialized state snapshot for WebSocket list/subscribe responses."""
        now = self.now()
        loc = self.location
        schedules_out: list[dict[str, Any]] = []
        for sched in self._schedules.values():
            rt = self.get_runtime(sched.id)
            self._refresh_runtime_health(sched, rt)
            schedules_out.append(
                {
                    **sched.to_dict(),
                    "runtime": rt.to_dict(),
                }
            )
        return {
            "now": now.isoformat(),
            "time_zone": loc.time_zone,
            "schedules": schedules_out,
            "solar_today": get_solar_profile(now.date(), loc),
            "solar_week": get_week_solar_profiles(
                now.date() - timedelta(days=now.date().weekday()), loc, 7
            ),
        }
