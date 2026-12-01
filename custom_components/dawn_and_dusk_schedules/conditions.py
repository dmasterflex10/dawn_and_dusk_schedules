"""Condition evaluation for Dawn & Dusk Schedules."""

from __future__ import annotations

from typing import Any, Callable

from .models import ConditionSpec

StateGetter = Callable[[str], Any]


def _get_state_obj(hass_or_getter: Any, entity_id: str) -> Any:
    if callable(hass_or_getter):
        return hass_or_getter(entity_id)
    return hass_or_getter.states.get(entity_id)


def _to_float(val: Any) -> float | None:
    if isinstance(val, bool) or val is None:
        return None
    try:
        return float(val)
    except (TypeError, ValueError):
        return None


def _match_expected_attributes(state_obj: Any, expected: dict[str, Any]) -> bool:
    """Check domain-aware and generic expected entity attributes with device tolerances."""
    attrs = getattr(state_obj, "attributes", None) or {}
    for key, exp_val in expected.items():
        if key == "brightness_pct":
            exp_num = _to_float(exp_val)
            if exp_num is None:
                return False
            actual_pct = _to_float(attrs.get("brightness_pct"))
            if actual_pct is None:
                raw_b = _to_float(attrs.get("brightness"))
                if raw_b is None:
                    return False
                actual_pct = (raw_b / 255.0) * 100.0
            if abs(actual_pct - exp_num) > 2.0:
                return False
            continue

        if key in ("color_temp_kelvin", "kelvin"):
            exp_num = _to_float(exp_val)
            if exp_num is None:
                return False
            actual_k = _to_float(attrs.get("color_temp_kelvin"))
            if actual_k is None:
                actual_k = _to_float(attrs.get("kelvin"))
            if actual_k is None:
                mireds = _to_float(attrs.get("color_temp"))
                if mireds is not None and mireds > 0:
                    actual_k = 1_000_000.0 / mireds
            if actual_k is None or abs(actual_k - exp_num) > 75.0:
                return False
            continue

        if key == "rgb_color":
            actual_rgb = attrs.get("rgb_color")
            if (
                not isinstance(actual_rgb, (list, tuple))
                or not isinstance(exp_val, (list, tuple))
                or len(actual_rgb) < 3
                or len(exp_val) < 3
            ):
                return False
            for i in range(3):
                a_ch = _to_float(actual_rgb[i])
                e_ch = _to_float(exp_val[i])
                if a_ch is None or e_ch is None or abs(a_ch - e_ch) > 12.0:
                    return False
            continue

        if key in ("current_position", "position"):
            exp_num = _to_float(exp_val)
            if exp_num is None:
                return False
            actual_pos = _to_float(attrs.get("current_position"))
            if actual_pos is None:
                actual_pos = _to_float(attrs.get("position"))
            if actual_pos is None or abs(actual_pos - exp_num) > 2.0:
                return False
            continue

        if key == "percentage":
            exp_num = _to_float(exp_val)
            actual_pct = _to_float(attrs.get("percentage"))
            if exp_num is None or actual_pct is None or abs(actual_pct - exp_num) > 2.0:
                return False
            continue

        if key == "temperature":
            exp_num = _to_float(exp_val)
            actual_temp = _to_float(attrs.get("temperature"))
            if exp_num is None or actual_temp is None or abs(actual_temp - exp_num) > 0.25:
                return False
            continue

        if key == "volume_level":
            exp_num = _to_float(exp_val)
            actual_vol = _to_float(attrs.get("volume_level"))
            if exp_num is None or actual_vol is None or abs(actual_vol - exp_num) > 0.03:
                return False
            continue

        if key == "preset_mode":
            actual_preset = attrs.get("preset_mode")
            exp_str = str(exp_val)
            if exp_str.lower() == "none":
                if actual_preset is not None and str(actual_preset).lower() != "none":
                    return False
            elif actual_preset is None or str(actual_preset) != exp_str:
                return False
            continue

        if key not in attrs or attrs.get(key) is None:
            return False
        actual_val = attrs.get(key)
        a_num = _to_float(actual_val)
        e_num = _to_float(exp_val)
        if a_num is not None and e_num is not None:
            if abs(a_num - e_num) > 1e-6:
                return False
        elif actual_val != exp_val and str(actual_val) != str(exp_val):
            return False

    return True


def evaluate_single_condition(cond: ConditionSpec, state_source: Any) -> bool:
    """Evaluate a single ConditionSpec against Home Assistant state."""
    if cond.type == "sun":
        sun_state = _get_state_obj(state_source, "sun.sun")
        if sun_state is None:
            return False
        if cond.sun_state:
            return str(sun_state.state) == cond.sun_state
        return True

    assert cond.entity_id is not None
    state_obj = _get_state_obj(state_source, cond.entity_id)
    if state_obj is None:
        return False

    current_state = str(state_obj.state)
    if current_state in ("unavailable", "unknown"):
        return False

    if cond.type == "state":
        raw_val = (
            state_obj.attributes.get(cond.attribute)
            if cond.attribute
            else current_state
        )
        val_str = str(raw_val)
        if cond.state is not None and val_str != str(cond.state):
            return False
        if cond.not_state is not None and val_str == str(cond.not_state):
            return False
        if cond.attributes:
            return _match_expected_attributes(state_obj, cond.attributes)
        return True

    if cond.type == "numeric_state":
        raw_val = (
            state_obj.attributes.get(cond.attribute)
            if cond.attribute
            else current_state
        )
        try:
            num_val = float(raw_val)
        except (TypeError, ValueError):
            return False
        if cond.above is not None and not (num_val > cond.above):
            return False
        if cond.below is not None and not (num_val < cond.below):
            return False
        return True

    if cond.type == "zone":
        target_zone = cond.zone or "home"
        if target_zone.startswith("zone."):
            zone_obj = _get_state_obj(state_source, target_zone)
            zone_friendly = (
                zone_obj.attributes.get("friendly_name") if zone_obj else None
            )
            short_name = target_zone.split(".", 1)[1]
            return current_state == short_name or (
                zone_friendly is not None and current_state == str(zone_friendly)
            )
        return current_state == target_zone

    return False


def evaluate_conditions(
    conditions: list[ConditionSpec],
    mode: str,
    state_source: Any,
) -> bool:
    """Evaluate a list of ConditionSpec objects using 'all' (AND) or 'any' (OR)."""
    if not conditions:
        return True
    if mode == "any":
        return any(evaluate_single_condition(c, state_source) for c in conditions)
    return all(evaluate_single_condition(c, state_source) for c in conditions)
