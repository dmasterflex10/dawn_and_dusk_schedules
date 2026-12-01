"""WebSocket API for Dawn & Dusk Schedules (supports non-admin access with configurable tiers)."""

from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import (
    area_registry as ar,
    device_registry as dr,
    entity_registry as er,
)
from homeassistant.util import slugify

from .const import (
    CONF_NON_ADMIN_PERMISSION,
    CONF_PANEL_ICON,
    CONF_PANEL_TITLE,
    DEFAULT_PANEL_ICON,
    DEFAULT_PANEL_TITLE,
    DOMAIN,
    PERM_FULL,
    PERM_TOGGLE_ONLY,
    PERMISSION_MODES,
)
from .engine import ScheduleManager


def get_user_permissions(is_admin: bool, non_admin_mode: str) -> dict[str, Any]:
    """Compute effective UI & API permissions for a user given their role and policy."""
    if is_admin:
        return {
            "is_admin": True,
            "non_admin_permission": non_admin_mode,
            "can_view": True,
            "can_toggle": True,
            "can_run": True,
            "can_edit": True,
            "can_manage_settings": True,
        }
    return {
        "is_admin": False,
        "non_admin_permission": non_admin_mode,
        "can_view": True,
        "can_toggle": non_admin_mode in (PERM_FULL, PERM_TOGGLE_ONLY),
        "can_run": non_admin_mode in (PERM_FULL, PERM_TOGGLE_ONLY),
        "can_edit": non_admin_mode == PERM_FULL,
        "can_manage_settings": False,
    }


def _get_entry_and_manager(hass: HomeAssistant) -> tuple[Any, ScheduleManager]:
    domain_data = hass.data.get(DOMAIN) or {}
    for item in domain_data.values():
        if isinstance(item, dict) and "manager" in item:
            return item["entry"], item["manager"]
    raise RuntimeError(f"{DOMAIN} integration is not loaded")


def _get_permissions_for_connection(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection
) -> dict[str, Any]:
    entry, _manager = _get_entry_and_manager(hass)
    mode = entry.options.get(CONF_NON_ADMIN_PERMISSION, PERM_FULL)
    is_admin = bool(connection.user and connection.user.is_admin)
    return get_user_permissions(is_admin, mode)


def _attach_entity_ids(hass: HomeAssistant, snapshot: dict[str, Any]) -> dict[str, Any]:
    """Enrich schedule snapshot entries with live binary_sensor & switch entity IDs."""
    ent_reg = er.async_get(hass)
    for sched in snapshot.get("schedules", []):
        sid = sched["id"]
        cur_bs = ent_reg.async_get_entity_id(
            "binary_sensor", DOMAIN, f"{DOMAIN}_{sid}_active"
        )
        cur_sw = ent_reg.async_get_entity_id(
            "switch", DOMAIN, f"{DOMAIN}_{sid}_enabled"
        )
        sched["binary_sensor_entity_id"] = cur_bs
        sched["switch_entity_id"] = cur_sw

        slug = slugify(sched.get("name") or "")
        if slug and (cur_bs or cur_sw):
            matches = True
            if cur_bs:
                expected_bs = _pick_unique_entity_id(
                    ent_reg, "binary_sensor", f"{slug}_active", cur_bs
                )
                if cur_bs.lower() != expected_bs.lower():
                    matches = False
            if cur_sw:
                expected_sw = _pick_unique_entity_id(
                    ent_reg, "switch", f"{slug}_enabled", cur_sw
                )
                if cur_sw.lower() != expected_sw.lower():
                    matches = False
            sched["entities_match_name"] = matches
        else:
            sched["entities_match_name"] = True
    return snapshot


def _build_full_payload(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection
) -> dict[str, Any]:
    entry, manager = _get_entry_and_manager(hass)
    snapshot = _attach_entity_ids(hass, manager.build_snapshot())
    snapshot["permissions"] = _get_permissions_for_connection(hass, connection)
    area_reg = ar.async_get(hass)
    snapshot["areas"] = sorted(
        [{"area_id": a.id, "name": a.name} for a in area_reg.async_list_areas()],
        key=lambda item: item["name"].lower(),
    )
    snapshot["settings"] = {
        CONF_PANEL_TITLE: entry.options.get(CONF_PANEL_TITLE, DEFAULT_PANEL_TITLE),
        CONF_PANEL_ICON: entry.options.get(CONF_PANEL_ICON, DEFAULT_PANEL_ICON),
        CONF_NON_ADMIN_PERMISSION: entry.options.get(
            CONF_NON_ADMIN_PERMISSION, PERM_FULL
        ),
    }
    return snapshot


@callback
def async_register_websocket_commands(hass: HomeAssistant) -> None:
    """Register WebSocket commands (deliberately open to non-admins; policy checked per handler)."""
    websocket_api.async_register_command(hass, ws_list)
    websocket_api.async_register_command(hass, ws_subscribe)
    websocket_api.async_register_command(hass, ws_create)
    websocket_api.async_register_command(hass, ws_update)
    websocket_api.async_register_command(hass, ws_delete)
    websocket_api.async_register_command(hass, ws_toggle)
    websocket_api.async_register_command(hass, ws_preview_sun)
    websocket_api.async_register_command(hass, ws_run_schedule)
    websocket_api.async_register_command(hass, ws_test_actions)
    websocket_api.async_register_command(hass, ws_rename_entities)
    websocket_api.async_register_command(hass, ws_settings_update)


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/list"})
@callback
def ws_list(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    try:
        payload = _build_full_payload(hass, connection)
        connection.send_result(msg["id"], payload)
    except Exception as exc:
        connection.send_error(msg["id"], "unknown_error", str(exc))


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/subscribe"})
@callback
def ws_subscribe(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    try:
        _entry, manager = _get_entry_and_manager(hass)
    except Exception as exc:
        connection.send_error(msg["id"], "not_loaded", str(exc))
        return

    @callback
    def _push_update() -> None:
        try:
            connection.send_message(
                websocket_api.event_message(
                    msg["id"], _build_full_payload(hass, connection)
                )
            )
        except Exception:
            pass

    unsub = manager.subscribe(_push_update)
    connection.subscriptions[msg["id"]] = unsub
    connection.send_result(msg["id"], _build_full_payload(hass, connection))


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/create",
        vol.Required("schedule"): dict,
    }
)
@websocket_api.async_response
async def ws_create(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    perms = _get_permissions_for_connection(hass, connection)
    if not perms["can_edit"]:
        connection.send_error(
            msg["id"], "unauthorized", "Editing schedules requires permission."
        )
        return

    _entry, manager = _get_entry_and_manager(hass)
    try:
        sched = await manager.async_create_schedule(msg["schedule"])
        connection.send_result(
            msg["id"],
            {
                "schedule": sched.to_dict(),
                "snapshot": _build_full_payload(hass, connection),
            },
        )
    except ValueError as exc:
        connection.send_error(msg["id"], "invalid_format", str(exc))


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/update",
        vol.Required("schedule_id"): str,
        vol.Required("schedule"): dict,
    }
)
@websocket_api.async_response
async def ws_update(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    perms = _get_permissions_for_connection(hass, connection)
    if not perms["can_edit"]:
        connection.send_error(
            msg["id"], "unauthorized", "Editing schedules requires permission."
        )
        return

    _entry, manager = _get_entry_and_manager(hass)
    try:
        sched = await manager.async_update_schedule(
            msg["schedule_id"], msg["schedule"]
        )
        connection.send_result(
            msg["id"],
            {
                "schedule": sched.to_dict(),
                "snapshot": _build_full_payload(hass, connection),
            },
        )
    except KeyError as exc:
        connection.send_error(msg["id"], "not_found", str(exc))
    except ValueError as exc:
        connection.send_error(msg["id"], "invalid_format", str(exc))


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/delete",
        vol.Required("schedule_id"): str,
    }
)
@websocket_api.async_response
async def ws_delete(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    perms = _get_permissions_for_connection(hass, connection)
    if not perms["can_edit"]:
        connection.send_error(
            msg["id"], "unauthorized", "Deleting schedules requires permission."
        )
        return

    _entry, manager = _get_entry_and_manager(hass)
    try:
        await manager.async_delete_schedule(msg["schedule_id"])
        connection.send_result(
            msg["id"], {"snapshot": _build_full_payload(hass, connection)}
        )
    except KeyError as exc:
        connection.send_error(msg["id"], "not_found", str(exc))


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/toggle",
        vol.Required("schedule_id"): str,
        vol.Optional("enabled"): bool,
    }
)
@websocket_api.async_response
async def ws_toggle(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    perms = _get_permissions_for_connection(hass, connection)
    if not perms["can_toggle"]:
        connection.send_error(
            msg["id"], "unauthorized", "Toggling schedules requires permission."
        )
        return

    _entry, manager = _get_entry_and_manager(hass)
    try:
        sched = await manager.async_toggle_schedule(
            msg["schedule_id"], msg.get("enabled")
        )
        connection.send_result(
            msg["id"],
            {
                "schedule": sched.to_dict(),
                "snapshot": _build_full_payload(hass, connection),
            },
        )
    except KeyError as exc:
        connection.send_error(msg["id"], "not_found", str(exc))


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/preview_sun",
        vol.Required("time_spec"): dict,
        vol.Optional("weekdays"): [int],
    }
)
@callback
def ws_preview_sun(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    _entry, manager = _get_entry_and_manager(hass)
    try:
        result = manager.preview_time_spec(msg["time_spec"], msg.get("weekdays"))
        connection.send_result(msg["id"], result)
    except ValueError as exc:
        connection.send_error(msg["id"], "invalid_format", str(exc))


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/run_schedule",
        vol.Required("schedule_id"): str,
        vol.Required("phase"): vol.In(("start", "end")),
    }
)
@websocket_api.async_response
async def ws_run_schedule(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    perms = _get_permissions_for_connection(hass, connection)
    if not perms["can_run"]:
        connection.send_error(
            msg["id"],
            "unauthorized",
            "Running schedule actions requires toggle or full permission.",
        )
        return

    _entry, manager = _get_entry_and_manager(hass)
    try:
        result = await manager.async_run_schedule_phase(
            msg["schedule_id"], msg["phase"]
        )
        result["snapshot"] = _build_full_payload(hass, connection)
        connection.send_result(msg["id"], result)
    except KeyError as exc:
        connection.send_error(msg["id"], "not_found", str(exc))
    except ValueError as exc:
        connection.send_error(msg["id"], "invalid_format", str(exc))


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/test_actions",
        vol.Required("actions"): [dict],
        vol.Optional("schedule_id"): str,
    }
)
@websocket_api.async_response
async def ws_test_actions(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    perms = _get_permissions_for_connection(hass, connection)
    if not perms["can_edit"]:
        connection.send_error(
            msg["id"], "unauthorized", "Testing actions requires edit permission."
        )
        return

    _entry, manager = _get_entry_and_manager(hass)
    try:
        schedule_id = msg.get("schedule_id")
        result = await manager.async_test_actions(msg["actions"], schedule_id=schedule_id)
        if schedule_id:
            result["snapshot"] = _build_full_payload(hass, connection)
        connection.send_result(msg["id"], result)
    except ValueError as exc:
        connection.send_error(msg["id"], "invalid_format", str(exc))


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/settings/update",
        vol.Optional(CONF_NON_ADMIN_PERMISSION): vol.In(PERMISSION_MODES),
        vol.Optional(CONF_PANEL_TITLE): str,
        vol.Optional(CONF_PANEL_ICON): str,
    }
)
@websocket_api.async_response
async def ws_settings_update(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    if not (connection.user and connection.user.is_admin):
        connection.send_error(
            msg["id"], "unauthorized", "Only administrators can update settings."
        )
        return

    try:
        entry, manager = _get_entry_and_manager(hass)
        new_options = dict(entry.options)
        for key in (CONF_NON_ADMIN_PERMISSION, CONF_PANEL_TITLE, CONF_PANEL_ICON):
            if key in msg and msg[key] is not None:
                new_options[key] = msg[key]

        hass.config_entries.async_update_entry(entry, options=new_options)
        manager.notify_settings_changed()
        connection.send_result(msg["id"], _build_full_payload(hass, connection))
    except Exception as exc:
        connection.send_error(msg["id"], "unknown_error", str(exc))


def _pick_unique_entity_id(
    ent_reg: Any,
    domain: str,
    base_object_id: str,
    current_entity_id: str,
) -> str:
    """Return a free `<domain>.<object_id>` (appending _2, _3... if taken by another entity)."""
    candidate = f"{domain}.{base_object_id}"
    if candidate == current_entity_id or ent_reg.async_get(candidate) is None:
        return candidate
    suffix = 2
    while True:
        candidate = f"{domain}.{base_object_id}_{suffix}"
        if candidate == current_entity_id or ent_reg.async_get(candidate) is None:
            return candidate
        suffix += 1


def rename_schedule_entities(
    hass: HomeAssistant, schedule_id: str, new_name: str
) -> dict[str, str | None]:
    """Rename a schedule's binary_sensor, switch entity IDs, and device name to match new_name."""
    ent_reg = er.async_get(hass)
    dev_reg = dr.async_get(hass)
    slug = slugify(new_name) or schedule_id

    cur_bs = ent_reg.async_get_entity_id(
        "binary_sensor", DOMAIN, f"{DOMAIN}_{schedule_id}_active"
    )
    new_bs = cur_bs
    if cur_bs:
        target_bs = _pick_unique_entity_id(
            ent_reg, "binary_sensor", f"{slug}_active", cur_bs
        )
        if target_bs != cur_bs:
            ent_reg.async_update_entity(cur_bs, new_entity_id=target_bs)
            new_bs = target_bs

    cur_sw = ent_reg.async_get_entity_id(
        "switch", DOMAIN, f"{DOMAIN}_{schedule_id}_enabled"
    )
    new_sw = cur_sw
    if cur_sw:
        target_sw = _pick_unique_entity_id(
            ent_reg, "switch", f"{slug}_enabled", cur_sw
        )
        if target_sw != cur_sw:
            ent_reg.async_update_entity(cur_sw, new_entity_id=target_sw)
            new_sw = target_sw

    device = dev_reg.async_get_device(identifiers={(DOMAIN, schedule_id)})
    if device:
        dev_reg.async_update_device(device.id, name=new_name)

    return {
        "binary_sensor_entity_id": new_bs,
        "switch_entity_id": new_sw,
    }


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/rename_entities",
        vol.Required("schedule_id"): str,
        vol.Optional("new_name"): str,
    }
)
@websocket_api.async_response
async def ws_rename_entities(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    perms = _get_permissions_for_connection(hass, connection)
    if not perms["can_edit"]:
        connection.send_error(
            msg["id"], "unauthorized", "Renaming schedule entities requires edit permission."
        )
        return

    _entry, manager = _get_entry_and_manager(hass)
    schedule_id = msg["schedule_id"]
    sched = manager.get_schedule(schedule_id)
    if sched is None:
        connection.send_error(
            msg["id"], "not_found", f"Schedule {schedule_id!r} not found"
        )
        return

    target_name = str(msg.get("new_name") or sched.name).strip()
    if not target_name:
        connection.send_error(msg["id"], "invalid_format", "Schedule name cannot be empty")
        return

    if target_name != sched.name:
        await manager.async_update_schedule(schedule_id, {"name": target_name})

    renamed = rename_schedule_entities(hass, schedule_id, target_name)
    connection.send_result(
        msg["id"],
        {
            **renamed,
            "snapshot": _build_full_payload(hass, connection),
        },
    )
