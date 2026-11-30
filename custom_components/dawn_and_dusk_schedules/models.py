"""Data models and validation for Dawn & Dusk Schedules."""

from __future__ import annotations

from dataclasses import dataclass, field
import re
from typing import Any
from uuid import uuid4

from .const import (
    RUN_STATUS_FAILED,
    RUN_STATUS_SKIPPED_CONDITIONS,
    RUN_STATUS_SUCCESS,
    SUN_EVENTS,
)

_TIME_RE = re.compile(r"^([01]\d|2[0-3]):([0-5]\d)$")
_SERVICE_RE = re.compile(r"^[a-z0-9_]+\.[a-z0-9_]+$")

VALID_TIME_KINDS = ("fixed", "sun")
VALID_ENTRY_TYPES = ("window", "point")
VALID_CONDITION_TYPES = ("state", "numeric_state", "zone", "sun")
VALID_CONDITION_MODES = ("all", "any")
VALID_RUN_STATUSES = (
    RUN_STATUS_SUCCESS,
    RUN_STATUS_FAILED,
    RUN_STATUS_SKIPPED_CONDITIONS,
)


def _new_id() -> str:
    return uuid4().hex[:12]


def _validate_hhmm(value: str | None, field_name: str) -> str | None:
    if value is None or value == "":
        return None
    if not isinstance(value, str) or not _TIME_RE.match(value):
        raise ValueError(f"{field_name} must be HH:MM (24-hour), got {value!r}")
    return value


@dataclass
class TimeSpec:
    """Represents either a fixed local clock time or an astronomical sun event with offset."""

    kind: str = "fixed"
    time: str | None = "08:00"
    sun_event: str | None = None
    offset_minutes: int = 0
    clamp_min: str | None = None
    clamp_max: str | None = None

    def __post_init__(self) -> None:
        if self.kind not in VALID_TIME_KINDS:
            raise ValueError(f"Invalid TimeSpec kind: {self.kind!r}")
        if self.kind == "fixed":
            validated = _validate_hhmm(self.time or "08:00", "time")
            self.time = validated
            self.sun_event = None
            self.offset_minutes = 0
        else:
            if self.sun_event not in SUN_EVENTS:
                raise ValueError(f"Invalid sun_event: {self.sun_event!r}")
            self.offset_minutes = int(self.offset_minutes or 0)
            if not -720 <= self.offset_minutes <= 720:
                raise ValueError("offset_minutes must be between -720 and 720")
            self.time = None
        self.clamp_min = _validate_hhmm(self.clamp_min, "clamp_min")
        self.clamp_max = _validate_hhmm(self.clamp_max, "clamp_max")

    def to_dict(self) -> dict[str, Any]:
        return {
            "kind": self.kind,
            "time": self.time,
            "sun_event": self.sun_event,
            "offset_minutes": self.offset_minutes,
            "clamp_min": self.clamp_min,
            "clamp_max": self.clamp_max,
        }

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> TimeSpec:
        return cls(
            kind=str(data.get("kind", "fixed")),
            time=data.get("time"),
            sun_event=data.get("sun_event"),
            offset_minutes=int(data.get("offset_minutes", 0) or 0),
            clamp_min=data.get("clamp_min"),
            clamp_max=data.get("clamp_max"),
        )


@dataclass
class ActionSpec:
    """Represents a Home Assistant service call."""

    service: str
    target: dict[str, Any] = field(default_factory=dict)
    data: dict[str, Any] = field(default_factory=dict)

    def __post_init__(self) -> None:
        if not isinstance(self.service, str) or not _SERVICE_RE.match(self.service):
            raise ValueError(
                f"service must be formatted as 'domain.service', got {self.service!r}"
            )
        self.target = dict(self.target or {})
        self.data = dict(self.data or {})

    def to_dict(self) -> dict[str, Any]:
        return {
            "service": self.service,
            "target": dict(self.target),
            "data": dict(self.data),
        }

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> ActionSpec:
        return cls(
            service=str(data["service"]),
            target=dict(data.get("target") or {}),
            data=dict(data.get("data") or {}),
        )


@dataclass
class ConditionSpec:
    """Represents a condition guarding schedule execution."""

    type: str = "state"
    entity_id: str | None = None
    state: str | None = None
    not_state: str | None = None
    attribute: str | None = None
    attributes: dict[str, Any] = field(default_factory=dict)
    above: float | None = None
    below: float | None = None
    zone: str | None = None
    sun_state: str | None = None  # "above_horizon" | "below_horizon"

    def __post_init__(self) -> None:
        if self.type not in VALID_CONDITION_TYPES:
            raise ValueError(f"Invalid condition type: {self.type!r}")
        if self.type in ("state", "numeric_state", "zone") and not self.entity_id:
            raise ValueError(f"Condition type {self.type!r} requires entity_id")
        self.attributes = dict(self.attributes or {})
        if self.above is not None:
            self.above = float(self.above)
        if self.below is not None:
            self.below = float(self.below)

    def to_dict(self) -> dict[str, Any]:
        return {
            "type": self.type,
            "entity_id": self.entity_id,
            "state": self.state,
            "not_state": self.not_state,
            "attribute": self.attribute,
            "attributes": dict(self.attributes),
            "above": self.above,
            "below": self.below,
            "zone": self.zone,
            "sun_state": self.sun_state,
        }

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> ConditionSpec:
        return cls(
            type=str(data.get("type", "state")),
            entity_id=data.get("entity_id"),
            state=data.get("state"),
            not_state=data.get("not_state"),
            attribute=data.get("attribute"),
            attributes=dict(data.get("attributes") or {}),
            above=data.get("above"),
            below=data.get("below"),
            zone=data.get("zone"),
            sun_state=data.get("sun_state"),
        )


@dataclass
class ScheduleEntry:
    """A single time window (Start -> End) or point event (At Time) within a schedule."""

    id: str = field(default_factory=_new_id)
    entry_type: str = "window"
    label: str = ""
    weekdays: list[int] = field(default_factory=lambda: [0, 1, 2, 3, 4, 5, 6])
    start: TimeSpec | None = None
    end: TimeSpec | None = None
    at: TimeSpec | None = None
    crosses_midnight: bool = False
    pulse_seconds: int = 2
    start_actions: list[ActionSpec] = field(default_factory=list)
    end_actions: list[ActionSpec] = field(default_factory=list)
    actions: list[ActionSpec] = field(default_factory=list)
    start_conditions: list[ConditionSpec] = field(default_factory=list)
    start_condition_mode: str = "all"
    end_conditions: list[ConditionSpec] = field(default_factory=list)
    end_condition_mode: str = "all"

    def __post_init__(self) -> None:
        if not self.id:
            self.id = _new_id()
        if self.entry_type not in VALID_ENTRY_TYPES:
            raise ValueError(f"Invalid entry_type: {self.entry_type!r}")
        if self.start_condition_mode not in VALID_CONDITION_MODES:
            raise ValueError(
                f"Invalid start_condition_mode: {self.start_condition_mode!r}"
            )
        if self.end_condition_mode not in VALID_CONDITION_MODES:
            raise ValueError(
                f"Invalid end_condition_mode: {self.end_condition_mode!r}"
            )
        cleaned_days = sorted({int(d) for d in self.weekdays})
        if not cleaned_days or any(d < 0 or d > 6 for d in cleaned_days):
            raise ValueError("weekdays must contain integers in range 0..6")
        self.weekdays = cleaned_days
        self.pulse_seconds = max(1, min(60, int(self.pulse_seconds or 2)))

        if self.entry_type == "window":
            if self.start is None:
                self.start = TimeSpec(kind="fixed", time="18:00")
            if self.end is None:
                self.end = TimeSpec(kind="fixed", time="22:00")
            self.at = None
        else:
            if self.at is None:
                self.at = TimeSpec(kind="fixed", time="08:00")
            self.start = None
            self.end = None

    def to_dict(self) -> dict[str, Any]:
        return {
            "id": self.id,
            "entry_type": self.entry_type,
            "label": self.label,
            "weekdays": list(self.weekdays),
            "start": self.start.to_dict() if self.start else None,
            "end": self.end.to_dict() if self.end else None,
            "at": self.at.to_dict() if self.at else None,
            "crosses_midnight": self.crosses_midnight,
            "pulse_seconds": self.pulse_seconds,
            "start_actions": [a.to_dict() for a in self.start_actions],
            "end_actions": [a.to_dict() for a in self.end_actions],
            "actions": [a.to_dict() for a in self.actions],
            "start_conditions": [c.to_dict() for c in self.start_conditions],
            "start_condition_mode": self.start_condition_mode,
            "end_conditions": [c.to_dict() for c in self.end_conditions],
            "end_condition_mode": self.end_condition_mode,
        }

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> ScheduleEntry:
        entry_type = str(data.get("entry_type", "window"))
        start_raw = data.get("start")
        end_raw = data.get("end")
        at_raw = data.get("at")
        return cls(
            id=str(data.get("id") or _new_id()),
            entry_type=entry_type,
            label=str(data.get("label") or ""),
            weekdays=[int(d) for d in (data.get("weekdays") or [0, 1, 2, 3, 4, 5, 6])],
            start=TimeSpec.from_dict(start_raw) if isinstance(start_raw, dict) else None,
            end=TimeSpec.from_dict(end_raw) if isinstance(end_raw, dict) else None,
            at=TimeSpec.from_dict(at_raw) if isinstance(at_raw, dict) else None,
            crosses_midnight=bool(data.get("crosses_midnight", False)),
            pulse_seconds=int(data.get("pulse_seconds", 2) or 2),
            start_actions=[
                ActionSpec.from_dict(a) for a in (data.get("start_actions") or [])
            ],
            end_actions=[
                ActionSpec.from_dict(a) for a in (data.get("end_actions") or [])
            ],
            actions=[ActionSpec.from_dict(a) for a in (data.get("actions") or [])],
            start_conditions=[
                ConditionSpec.from_dict(c) for c in (data.get("start_conditions") or [])
            ],
            start_condition_mode=str(data.get("start_condition_mode", "all")),
            end_conditions=[
                ConditionSpec.from_dict(c) for c in (data.get("end_conditions") or [])
            ],
            end_condition_mode=str(data.get("end_condition_mode", "all")),
        )


@dataclass
class Schedule:
    """Top-level user schedule definition."""

    id: str = field(default_factory=_new_id)
    name: str = "New Schedule"
    icon: str = "mdi:calendar-clock"
    enabled: bool = True
    group: str = ""
    tags: list[str] = field(default_factory=list)
    area_id: str | None = None
    entries: list[ScheduleEntry] = field(default_factory=list)
    conditions: list[ConditionSpec] = field(default_factory=list)
    condition_mode: str = "all"
    condition_affects_binary_sensor: bool = False
    created_at: str = ""
    updated_at: str = ""

    def __post_init__(self) -> None:
        if not self.id:
            self.id = _new_id()
        self.name = (self.name or "").strip()
        if not self.name:
            raise ValueError("Schedule name cannot be empty")
        self.icon = (self.icon or "mdi:calendar-clock").strip()
        self.group = (self.group or "").strip()
        self.tags = sorted({str(t).strip() for t in self.tags if str(t).strip()})
        if self.condition_mode not in VALID_CONDITION_MODES:
            raise ValueError(f"Invalid condition_mode: {self.condition_mode!r}")

    def to_dict(self) -> dict[str, Any]:
        return {
            "id": self.id,
            "name": self.name,
            "icon": self.icon,
            "enabled": self.enabled,
            "group": self.group,
            "tags": list(self.tags),
            "area_id": self.area_id,
            "entries": [e.to_dict() for e in self.entries],
            "conditions": [c.to_dict() for c in self.conditions],
            "condition_mode": self.condition_mode,
            "condition_affects_binary_sensor": self.condition_affects_binary_sensor,
            "created_at": self.created_at,
            "updated_at": self.updated_at,
        }

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> Schedule:
        return cls(
            id=str(data.get("id") or _new_id()),
            name=str(data.get("name") or "New Schedule"),
            icon=str(data.get("icon") or "mdi:calendar-clock"),
            enabled=bool(data.get("enabled", True)),
            group=str(data.get("group") or ""),
            tags=[str(t) for t in (data.get("tags") or [])],
            area_id=data.get("area_id") or None,
            entries=[ScheduleEntry.from_dict(e) for e in (data.get("entries") or [])],
            conditions=[
                ConditionSpec.from_dict(c) for c in (data.get("conditions") or [])
            ],
            condition_mode=str(data.get("condition_mode", "all")),
            condition_affects_binary_sensor=bool(
                data.get("condition_affects_binary_sensor", False)
            ),
            created_at=str(data.get("created_at") or ""),
            updated_at=str(data.get("updated_at") or ""),
        )


@dataclass
class RunRecord:
    """Persisted execution record for startup/reboot catch-up deduplication."""

    status: str
    ran_at: str
    error: str | None = None

    def __post_init__(self) -> None:
        if self.status not in VALID_RUN_STATUSES:
            raise ValueError(f"Invalid RunRecord status: {self.status!r}")

    def to_dict(self) -> dict[str, Any]:
        return {
            "status": self.status,
            "ran_at": self.ran_at,
            "error": self.error,
        }

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> RunRecord:
        return cls(
            status=str(data["status"]),
            ran_at=str(data["ran_at"]),
            error=data.get("error"),
        )
