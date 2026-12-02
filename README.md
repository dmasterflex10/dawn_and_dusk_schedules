# Dawn & Dusk Schedules for Home Assistant

A scheduling integration and sidebar panel for Home Assistant that non-admin users can access.

## Features

- **Non-admin access**: Available in the sidebar for all users by default. Admins can restrict non-admins to toggle-only or view-only in the settings.
- **Time windows & point-in-time events**: Create "Start → End" blocks with entry/exit actions, or trigger actions at a specific point in time.
- **Sun-based times**: Anchor schedules to sun events (sunrise, sunset, dawn, dusk, solar noon/midnight) with minute offsets and optional min/max time bounds.
- **Restart recovery**: Restores active window states after a restart and runs any missed start actions without re-running ones that already ran.
- **Device actions & conditions**: Control lights, switches, covers, climate, fans, media players, scenes, scripts, or any Home Assistant service.
- **Groups, tags & timeline**: Organize schedules with tags and collapsible groups, and view upcoming times on a daily timeline.
- **Automation entities**: Each schedule creates a "binary_sensor.<name>_active" and "switch.<name>_enabled" entity.

## Installation

### Marketplace (HACS)
1. Open Marketplace in Home Assistant.
2. Add this repository as a custom repository.
3. Download **Dawn & Dusk Schedules** and restart Home Assistant.
