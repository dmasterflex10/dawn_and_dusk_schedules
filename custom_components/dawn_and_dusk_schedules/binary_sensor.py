"""Binary sensor platform exposing active state for each Custom Schedule."""

from __future__ import annotations

from typing import Any

from homeassistant.components.binary_sensor import BinarySensorEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import device_registry as dr, entity_registry as er
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .const import (
    DOMAIN,
    INTEGRATION_NAME,
    SIGNAL_SCHEDULE_REMOVED,
    SIGNAL_SCHEDULE_STATE_CHANGED,
    SIGNAL_SCHEDULES_UPDATED,
)
from .engine import ScheduleManager, sync_schedule_device_area


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Set up binary_sensor entities for Dawn & Dusk Schedules."""
    manager: ScheduleManager = hass.data[DOMAIN][entry.entry_id]["manager"]
    known_ids: set[str] = set()

    @callback
    def _sync_entities() -> None:
        new_entities: list[ScheduleActiveBinarySensor] = []
        for sched in manager.list_schedules():
            if sched.id not in known_ids:
                known_ids.add(sched.id)
                new_entities.append(ScheduleActiveBinarySensor(manager, sched.id))
        if new_entities:
            async_add_entities(new_entities)

    @callback
    def _on_schedule_removed(schedule_id: str) -> None:
        known_ids.discard(schedule_id)
        ent_reg = er.async_get(hass)
        unique_id = f"{DOMAIN}_{schedule_id}_active"
        entity_id = ent_reg.async_get_entity_id("binary_sensor", DOMAIN, unique_id)
        if entity_id:
            ent_reg.async_remove(entity_id)

        dev_reg = dr.async_get(hass)
        device = dev_reg.async_get_device(identifiers={(DOMAIN, schedule_id)})
        if device:
            dev_reg.async_remove_device(device.id)

    _sync_entities()
    entry.async_on_unload(
        async_dispatcher_connect(hass, SIGNAL_SCHEDULES_UPDATED, _sync_entities)
    )
    entry.async_on_unload(
        async_dispatcher_connect(hass, SIGNAL_SCHEDULE_REMOVED, _on_schedule_removed)
    )


class ScheduleActiveBinarySensor(BinarySensorEntity):
    """Binary sensor representing whether a schedule is currently active."""

    _attr_has_entity_name = True
    _attr_should_poll = False

    def __init__(self, manager: ScheduleManager, schedule_id: str) -> None:
        self._manager = manager
        self._schedule_id = schedule_id
        self._attr_unique_id = f"{DOMAIN}_{schedule_id}_active"
        self._attr_name = "Active"

    @property
    def device_info(self) -> DeviceInfo:
        sched = self._manager.get_schedule(self._schedule_id)
        return DeviceInfo(
            identifiers={(DOMAIN, self._schedule_id)},
            name=sched.name if sched else self._schedule_id,
            manufacturer=INTEGRATION_NAME,
            model="Schedule",
        )

    @property
    def icon(self) -> str:
        sched = self._manager.get_schedule(self._schedule_id)
        return sched.icon if sched else "mdi:calendar-clock"

    @property
    def available(self) -> bool:
        return self._manager.get_schedule(self._schedule_id) is not None

    @property
    def is_on(self) -> bool:
        return self._manager.get_runtime(self._schedule_id).is_active

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        sched = self._manager.get_schedule(self._schedule_id)
        rt = self._manager.get_runtime(self._schedule_id)
        if sched is None:
            return {}
        return {
            "schedule_id": sched.id,
            "enabled": sched.enabled,
            "group": sched.group or None,
            "tags": sched.tags,
            "next_trigger": rt.next_trigger,
            "active_entry_label": rt.active_entry_label,
            "last_triggered": rt.last_triggered,
            "conditions_met": rt.conditions_met,
            "resolved_entries": rt.resolved_entries,
            "last_run_status": rt.last_run_status,
            "last_run_error": rt.last_run_error,
            "issues": rt.issues,
        }

    async def async_added_to_hass(self) -> None:
        @callback
        def _handle_update(target_id: str | None = None) -> None:
            if target_id is None or target_id == self._schedule_id:
                self.async_write_ha_state()

        self.async_on_remove(
            async_dispatcher_connect(
                self.hass, SIGNAL_SCHEDULE_STATE_CHANGED, _handle_update
            )
        )
        self.async_on_remove(
            async_dispatcher_connect(
                self.hass, SIGNAL_SCHEDULES_UPDATED, _handle_update
            )
        )
        sched = self._manager.get_schedule(self._schedule_id)
        if sched is not None:
            sync_schedule_device_area(self.hass, sched.id, sched.area_id)
