"""Config flow and options flow for Dawn & Dusk Schedules."""

from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant import config_entries
from homeassistant.core import callback
from homeassistant.data_entry_flow import FlowResult

from .const import (
    CONF_NON_ADMIN_PERMISSION,
    CONF_PANEL_ICON,
    CONF_PANEL_TITLE,
    DEFAULT_PANEL_ICON,
    DEFAULT_PANEL_TITLE,
    DOMAIN,
    INTEGRATION_NAME,
    PERM_FULL,
    PERM_TOGGLE_ONLY,
    PERM_VIEW_ONLY,
)


class CustomSchedulesConfigFlow(config_entries.ConfigFlow, domain=DOMAIN):
    """Handle initial setup of Dawn & Dusk Schedules."""

    VERSION = 1

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> FlowResult:
        if self._async_current_entries():
            return self.async_abort(reason="single_instance_allowed")

        if user_input is not None:
            return self.async_create_entry(
                title=INTEGRATION_NAME,
                data={},
                options={
                    CONF_PANEL_TITLE: user_input.get(
                        CONF_PANEL_TITLE, DEFAULT_PANEL_TITLE
                    ),
                    CONF_PANEL_ICON: user_input.get(
                        CONF_PANEL_ICON, DEFAULT_PANEL_ICON
                    ),
                    CONF_NON_ADMIN_PERMISSION: user_input.get(
                        CONF_NON_ADMIN_PERMISSION, PERM_FULL
                    ),
                },
            )

        schema = vol.Schema(
            {
                vol.Optional(CONF_PANEL_TITLE, default=DEFAULT_PANEL_TITLE): str,
                vol.Optional(CONF_PANEL_ICON, default=DEFAULT_PANEL_ICON): str,
                vol.Optional(CONF_NON_ADMIN_PERMISSION, default=PERM_FULL): vol.In(
                    {
                        PERM_FULL: "Full access (view, toggle, create, edit, delete)",
                        PERM_TOGGLE_ONLY: "Toggle only (view and enable/disable)",
                        PERM_VIEW_ONLY: "View only",
                    }
                ),
            }
        )
        return self.async_show_form(step_id="user", data_schema=schema)

    @staticmethod
    @callback
    def async_get_options_flow(
        config_entry: config_entries.ConfigEntry,
    ) -> CustomSchedulesOptionsFlow:
        return CustomSchedulesOptionsFlow(config_entry)


class CustomSchedulesOptionsFlow(config_entries.OptionsFlow):
    """Allow admins to configure sidebar appearance and non-admin permissions."""

    def __init__(self, config_entry: config_entries.ConfigEntry) -> None:
        self._config_entry = config_entry

    async def async_step_init(
        self, user_input: dict[str, Any] | None = None
    ) -> FlowResult:
        if user_input is not None:
            return self.async_create_entry(title="", data=user_input)

        current = self._config_entry.options
        schema = vol.Schema(
            {
                vol.Optional(
                    CONF_PANEL_TITLE,
                    default=current.get(CONF_PANEL_TITLE, DEFAULT_PANEL_TITLE),
                ): str,
                vol.Optional(
                    CONF_PANEL_ICON,
                    default=current.get(CONF_PANEL_ICON, DEFAULT_PANEL_ICON),
                ): str,
                vol.Optional(
                    CONF_NON_ADMIN_PERMISSION,
                    default=current.get(CONF_NON_ADMIN_PERMISSION, PERM_FULL),
                ): vol.In(
                    {
                        PERM_FULL: "Full access (view, toggle, create, edit, delete)",
                        PERM_TOGGLE_ONLY: "Toggle only (view and enable/disable)",
                        PERM_VIEW_ONLY: "View only",
                    }
                ),
            }
        )
        return self.async_show_form(step_id="init", data_schema=schema)
