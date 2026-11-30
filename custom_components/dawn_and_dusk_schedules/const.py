"""Constants for the Dawn & Dusk Schedules integration."""

from __future__ import annotations

from homeassistant.const import Platform

# Centralized placeholder naming — updated automatically by scripts/rename-integration.mjs
DOMAIN = "dawn_and_dusk_schedules"
INTEGRATION_NAME = "Dawn & Dusk Schedules"
VERSION = "0.1.0"

DEFAULT_PANEL_TITLE = "Schedules"
DEFAULT_PANEL_ICON = "mdi:calendar-clock"
PANEL_URL_PATH = "dawn-and-dusk-schedules"
PANEL_COMPONENT_NAME = "dawn-and-dusk-schedules-panel"
STATIC_URL_PATH = f"/{DOMAIN}_static"

STORAGE_KEY = DOMAIN
STORAGE_VERSION = 1

EVENT_TRIGGERED = f"{DOMAIN}_triggered"

PLATFORMS: list[Platform] = [Platform.BINARY_SENSOR, Platform.SWITCH]

# Config & options keys
CONF_PANEL_TITLE = "panel_title"
CONF_PANEL_ICON = "panel_icon"
CONF_NON_ADMIN_PERMISSION = "non_admin_permission"

# Permission modes for non-admin users
PERM_FULL = "full"
PERM_TOGGLE_ONLY = "toggle_only"
PERM_VIEW_ONLY = "view_only"
PERMISSION_MODES: tuple[str, ...] = (PERM_FULL, PERM_TOGGLE_ONLY, PERM_VIEW_ONLY)

# Astronomical sun event keys supported by TimeSpec
SUN_EVENT_ASTRONOMICAL_DAWN = "astronomical_dawn"
SUN_EVENT_NAUTICAL_DAWN = "nautical_dawn"
SUN_EVENT_DAWN = "dawn"
SUN_EVENT_SUNRISE = "sunrise"
SUN_EVENT_SOLAR_NOON = "solar_noon"
SUN_EVENT_SUNSET = "sunset"
SUN_EVENT_DUSK = "dusk"
SUN_EVENT_NAUTICAL_DUSK = "nautical_dusk"
SUN_EVENT_ASTRONOMICAL_DUSK = "astronomical_dusk"
SUN_EVENT_SOLAR_MIDNIGHT = "solar_midnight"

SUN_EVENTS: tuple[str, ...] = (
    SUN_EVENT_ASTRONOMICAL_DAWN,
    SUN_EVENT_NAUTICAL_DAWN,
    SUN_EVENT_DAWN,
    SUN_EVENT_SUNRISE,
    SUN_EVENT_SOLAR_NOON,
    SUN_EVENT_SUNSET,
    SUN_EVENT_DUSK,
    SUN_EVENT_NAUTICAL_DUSK,
    SUN_EVENT_ASTRONOMICAL_DUSK,
    SUN_EVENT_SOLAR_MIDNIGHT,
)

# Run-history status values & retention
RUN_STATUS_SUCCESS = "success"
RUN_STATUS_FAILED = "failed"
RUN_STATUS_SKIPPED_CONDITIONS = "skipped_conditions"
RUN_HISTORY_RETENTION_DAYS = 7

# Dispatcher signals
SIGNAL_SCHEDULES_UPDATED = f"{DOMAIN}_schedules_updated"
SIGNAL_SCHEDULE_REMOVED = f"{DOMAIN}_schedule_removed"
SIGNAL_SCHEDULE_STATE_CHANGED = f"{DOMAIN}_schedule_state_changed"
