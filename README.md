# Dawn & Dusk Schedules for Home Assistant

A simple, native-feeling scheduling integration and sidebar panel for Home Assistant that **every user** (not just admins) can access.

## Features

- **Non-Admin Sidebar Access**: Registered with `require_admin=False`. By default everyone can view, toggle, create, edit, and delete schedules. Admins can switch non-admin access to *Toggle Only* or *View Only* anytime in Integration Options or the panel's Settings dialog.
- **Time Windows & Single-Point Events**:
  - **Time Windows (`Start → End`)**: Keep a `binary_sensor` **ON** throughout the active block, run start actions on entry, and optional end actions on exit.
  - **Single-Point Events (`At Time`)**: Fire actions at a specific moment, pulse the `binary_sensor` **ON** briefly, and emit a `dawn_and_dusk_schedules_triggered` bus event.
- **Astronomical Sun Events + Offsets**: Anchor any start, end, or point time to `sunrise`, `sunset`, `dawn`, `dusk`, `nautical_dawn`, `nautical_dusk`, `astronomical_dawn`, `astronomical_dusk`, `solar_noon`, or `solar_midnight` with signed minute offsets and optional min/max time clamps. Both the card list and visual timeline display the symbolic rule alongside and positioned at its **exact next calculated local time** (e.g. `Sunset - 15m · 17:42`).
- **Reboot / Catch-Up Protection**: Tracks successful window runs in persistent storage. If Home Assistant restarts (or a schedule is re-enabled) mid-window, the `binary_sensor` immediately reflects the active state; missed start actions run automatically if they hadn't succeeded yet, while already-completed runs are never duplicated.
- **Smart Multi-Device Actions**: Add unlimited actions per event with domain-aware controls for lights (brightness, color temp, RGB, transition), switches, covers, climate, fans, media players, scenes, scripts, plus any Home Assistant service as a fallback.
- **Conditions, Groups & Tags**: Gate actions with `AND`/`OR` conditions (entity state, numeric state, zone/person, sun) and organize schedules into collapsible groups and tags.
- **Automation Entities**: Each schedule automatically creates a `binary_sensor.<name>_active` and `switch.<name>_enabled` entity grouped under a device.

## Installation

### Home Assistant Marketplace (HACS)
1. Open the Home Assistant Marketplace (HACS) in Home Assistant.
2. Add this repository as a custom repository (Category: **Integration**).
3. Download **Dawn & Dusk Schedules** and restart Home Assistant.
4. Go to **Settings → Devices & Services → Add Integration** and search for **Dawn & Dusk Schedules**.

### Manual Installation
1. Copy `custom_components/dawn_and_dusk_schedules` into your Home Assistant `config/custom_components/` directory.
2. Restart Home Assistant.
3. Add **Dawn & Dusk Schedules** under **Settings → Devices & Services → Add Integration**.

## Renaming the Integration

The placeholder domain `dawn_and_dusk_schedules` is centralized so you can rename it in one command once you choose a final name:

```bash
node scripts/rename-integration.mjs --domain my_schedules --name "My Schedules" --sidebar-title "Schedules"
```

Pass `--dry-run` first to preview every file and folder change before applying. After renaming, rebuild the frontend bundle:

```bash
npm --prefix frontend run build
```

## Example Automation Using `binary_sensor` and `switch`

```yaml
alias: Hallway Boost When Evening Schedule Active
trigger:
  - platform: state
    entity_id: binary_sensor.evening_lights_active
    to: "on"
condition:
  - condition: state
    entity_id: person.alex
    state: home
action:
  - service: light.turn_on
    target:
      entity_id: light.hallway
    data:
      brightness_pct: 60
```

## Development

### Frontend (Lit + TypeScript + Vite)
```bash
npm --prefix frontend install
npm --prefix frontend run dev       # Local interactive preview with mock HA + Light/Dark + Role switcher
npm --prefix frontend run typecheck
npm --prefix frontend run test
npm --prefix frontend run build     # Outputs custom_components/dawn_and_dusk_schedules/www/panel.js
```

### Backend Tests
```bash
python -m unittest discover -s tests
```
