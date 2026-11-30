"""Switch platform allowing schedules to be enabled or disabled as HA entities."""

from __future__ import annotations

from typing import Any

from homeassistant.components.switch import SwitchEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import entity_registry as er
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
from .engine import ScheduleManager


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Set up switch entities for Dawn & Dusk Schedules."""
    manager: ScheduleManager = hass.data[DOMAIN][entry.entry_id]["manager"]
    known_ids: set[str] = set()

    @callback
    def _sync_entities() -> None:
        new_entities: list[ScheduleEnabledSwitch] = []
        for sched in manager.list_schedules():
            if sched.id not in known_ids:
                known_ids.add(sched.id)
                new_entities.append(ScheduleEnabledSwitch(manager, sched.id))
        if new_entities:
            async_add_entities(new_entities)

    @callback
    def _on_schedule_removed(schedule_id: str) -> None:
        known_ids.discard(schedule_id)
        ent_reg = er.async_get(hass)
        unique_id = f"{DOMAIN}_{schedule_id}_enabled"
        entity_id = ent_reg.async_get_entity_id("switch", DOMAIN, unique_id)
        if entity_id:
            ent_reg.async_remove(entity_id)

    _sync_entities()
    entry.async_on_unload(
        async_dispatcher_connect(hass, SIGNAL_SCHEDULES_UPDATED, _sync_entities)
    )
    entry.async_on_unload(
        async_dispatcher_connect(hass, SIGNAL_SCHEDULE_REMOVED, _on_schedule_removed)
    )


class ScheduleEnabledSwitch(SwitchEntity):
    """Switch entity controlling whether a schedule is enabled."""

    _attr_has_entity_name = True
    _attr_should_poll = False

    def __init__(self, manager: ScheduleManager, schedule_id: str) -> None:
        self._manager = manager
        self._schedule_id = schedule_id
        self._attr_unique_id = f"{DOMAIN}_{schedule_id}_enabled"
        self._attr_name = "Enabled"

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
        return "mdi:calendar-check" if self.is_on else "mdi:calendar-remove"

    @property
    def available(self) -> bool:
        return self._manager.get_schedule(self._schedule_id) is not None

    @property
    def is_on(self) -> bool:
        sched = self._manager.get_schedule(self._schedule_id)
        return bool(sched.enabled) if sched else False

    async def async_turn_on(self, **kwargs: Any) -> None:
        await self._manager.async_toggle_schedule(self._schedule_id, True)

    async def async_turn_off(self, **kwargs: Any) -> None:
        await self._manager.async_toggle_schedule(self._schedule_id, False)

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
