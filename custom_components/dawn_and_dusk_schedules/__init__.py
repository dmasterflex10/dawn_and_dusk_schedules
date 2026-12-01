"""Dawn & Dusk Schedules integration setup for Home Assistant."""

from __future__ import annotations

from pathlib import Path

from homeassistant.components import frontend, panel_custom
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant

from .const import (
    CONF_PANEL_ICON,
    CONF_PANEL_TITLE,
    DEFAULT_PANEL_ICON,
    DEFAULT_PANEL_TITLE,
    DOMAIN,
    PANEL_COMPONENT_NAME,
    PANEL_URL_PATH,
    PLATFORMS,
    STATIC_URL_PATH,
    VERSION,
)
from .engine import ScheduleManager
from .websocket_api import async_register_websocket_commands


async def _async_register_panel(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """Register the static JS bundle and non-admin sidebar panel."""
    www_dir = Path(__file__).parent / "www"
    await hass.http.async_register_static_paths(
        [StaticPathConfig(STATIC_URL_PATH, str(www_dir), cache_headers=False)]
    )

    panel_title = entry.options.get(CONF_PANEL_TITLE, DEFAULT_PANEL_TITLE)
    panel_icon = entry.options.get(CONF_PANEL_ICON, DEFAULT_PANEL_ICON)

    await panel_custom.async_register_panel(
        hass,
        webcomponent_name=PANEL_COMPONENT_NAME,
        frontend_url_path=PANEL_URL_PATH,
        sidebar_title=panel_title,
        sidebar_icon=panel_icon,
        module_url=f"{STATIC_URL_PATH}/panel.js?v={VERSION}",
        config={
            "domain": DOMAIN,
            "version": VERSION,
            "panel_title": panel_title,
            "panel_icon": panel_icon,
        },
        require_admin=False,
    )


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Set up Dawn & Dusk Schedules from a config entry."""
    hass.data.setdefault(DOMAIN, {})

    manager = ScheduleManager(hass)
    await manager.async_load()

    hass.data[DOMAIN][entry.entry_id] = {
        "entry": entry,
        "manager": manager,
        "panel_title": entry.options.get(CONF_PANEL_TITLE, DEFAULT_PANEL_TITLE),
        "panel_icon": entry.options.get(CONF_PANEL_ICON, DEFAULT_PANEL_ICON),
    }

    async_register_websocket_commands(hass)
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    await manager.async_start()
    await _async_register_panel(hass, entry)

    entry.async_on_unload(entry.add_update_listener(_async_options_updated))
    return True


async def _async_options_updated(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """Reload integration only when panel title/icon changed; otherwise notify listeners."""
    entry_data = hass.data.get(DOMAIN, {}).get(entry.entry_id)
    new_title = entry.options.get(CONF_PANEL_TITLE, DEFAULT_PANEL_TITLE)
    new_icon = entry.options.get(CONF_PANEL_ICON, DEFAULT_PANEL_ICON)
    if (
        isinstance(entry_data, dict)
        and entry_data.get("panel_title") == new_title
        and entry_data.get("panel_icon") == new_icon
    ):
        manager = entry_data.get("manager")
        if manager is not None:
            manager.notify_settings_changed()
        return

    await hass.config_entries.async_reload(entry.entry_id)


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Unload Dawn & Dusk Schedules config entry cleanly."""
    domain_data = hass.data.get(DOMAIN, {})
    entry_data = domain_data.get(entry.entry_id)
    if entry_data and "manager" in entry_data:
        await entry_data["manager"].async_stop()

    unload_ok = await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
    if unload_ok:
        domain_data.pop(entry.entry_id, None)
        frontend.async_remove_panel(hass, PANEL_URL_PATH)

    return unload_ok
