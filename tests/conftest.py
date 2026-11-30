"""Test bootstrap & lightweight Home Assistant stubs for standalone unit tests."""

from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime
from pathlib import Path
import sys
import types
from typing import Any

ROOT_DIR = Path(__file__).resolve().parent.parent
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))


def install_ha_stubs() -> None:
    """Install minimal in-memory homeassistant & voluptuous stubs if not installed."""
    if "homeassistant" in sys.modules:
        return

    if "voluptuous" not in sys.modules:
        vol = types.ModuleType("voluptuous")
        vol.Schema = lambda s: s
        vol.Required = lambda k, **kw: k
        vol.Optional = lambda k, **kw: k
        vol.In = lambda vals: vals
        sys.modules["voluptuous"] = vol

    ha = types.ModuleType("homeassistant")
    ha_const = types.ModuleType("homeassistant.const")
    ha_const.Platform = types.SimpleNamespace(
        BINARY_SENSOR="binary_sensor", SWITCH="switch"
    )

    ha_core = types.ModuleType("homeassistant.core")
    ha_core.HomeAssistant = object
    ha_core.callback = lambda fn: fn

    ha_util = types.ModuleType("homeassistant.util")
    ha_util_dt = types.ModuleType("homeassistant.util.dt")
    ha_util_dt.now = lambda: datetime.now().astimezone()
    ha_util.dt = ha_util_dt

    def _stub_slugify(text: str | None) -> str:
        import re

        if not text:
            return ""
        return re.sub(r"[^a-z0-9]+", "_", text.lower()).strip("_")

    ha_util.slugify = _stub_slugify

    ha_helpers = types.ModuleType("homeassistant.helpers")
    ha_disp = types.ModuleType("homeassistant.helpers.dispatcher")
    ha_disp.async_dispatcher_send = lambda *a, **kw: None
    ha_disp.async_dispatcher_connect = lambda *a, **kw: (lambda: None)

    ha_event = types.ModuleType("homeassistant.helpers.event")
    ha_event.async_track_point_in_time = lambda hass, cb, dt: (lambda: None)

    class _MemoryStore:
        _buckets: dict[str, Any] = {}

        def __init__(self, hass: Any, version: int, key: str) -> None:
            self.key = key

        async def async_load(self) -> Any:
            return self._buckets.get(self.key)

        async def async_save(self, data: Any) -> None:
            self._buckets[self.key] = data

    ha_storage = types.ModuleType("homeassistant.helpers.storage")
    ha_storage.Store = _MemoryStore

    ha_er = types.ModuleType("homeassistant.helpers.entity_registry")
    ha_er.async_get = lambda hass: types.SimpleNamespace(
        async_get_entity_id=lambda *a: None,
        async_get=lambda *a: None,
        async_update_entity=lambda *a, **kw: None,
        async_remove=lambda *a: None,
    )

    ha_ar = types.ModuleType("homeassistant.helpers.area_registry")
    ha_ar.async_get = lambda hass: types.SimpleNamespace(
        async_list_areas=lambda: []
    )

    ha_dr = types.ModuleType("homeassistant.helpers.device_registry")
    ha_dr.async_get = lambda hass: types.SimpleNamespace(
        async_get_device=lambda **kw: None,
        async_update_device=lambda *a, **kw: None,
        async_remove_device=lambda *a: None,
    )
    ha_dr.DeviceInfo = dict

    ha_ent_plat = types.ModuleType("homeassistant.helpers.entity_platform")
    ha_ent_plat.AddEntitiesCallback = Any

    ha_comp = types.ModuleType("homeassistant.components")
    ha_ws = types.ModuleType("homeassistant.components.websocket_api")
    ha_ws.ActiveConnection = object
    ha_ws.async_register_command = lambda hass, cmd: None
    ha_ws.websocket_command = lambda schema: (lambda fn: fn)
    ha_ws.async_response = lambda fn: fn
    ha_ws.event_message = lambda msg_id, payload: {"id": msg_id, "event": payload}

    ha_bs = types.ModuleType("homeassistant.components.binary_sensor")
    ha_bs.BinarySensorEntity = object

    ha_sw = types.ModuleType("homeassistant.components.switch")
    ha_sw.SwitchEntity = object

    ha_fe = types.ModuleType("homeassistant.components.frontend")
    ha_fe.async_remove_panel = lambda *a: None

    ha_pc = types.ModuleType("homeassistant.components.panel_custom")
    ha_pc.async_register_panel = lambda *a, **kw: None

    ha_http = types.ModuleType("homeassistant.components.http")
    ha_http.StaticPathConfig = lambda *a, **kw: None

    ha_ce = types.ModuleType("homeassistant.config_entries")
    ha_ce.ConfigEntry = object
    ha_ce.ConfigFlow = type("ConfigFlow", (), {"__init_subclass__": lambda cls, **kw: None})
    ha_ce.OptionsFlow = object

    ha_def = types.ModuleType("homeassistant.data_entry_flow")
    ha_def.FlowResult = dict

    modules = {
        "homeassistant": ha,
        "homeassistant.const": ha_const,
        "homeassistant.core": ha_core,
        "homeassistant.util": ha_util,
        "homeassistant.util.dt": ha_util_dt,
        "homeassistant.helpers": ha_helpers,
        "homeassistant.helpers.dispatcher": ha_disp,
        "homeassistant.helpers.event": ha_event,
        "homeassistant.helpers.storage": ha_storage,
        "homeassistant.helpers.entity_registry": ha_er,
        "homeassistant.helpers.area_registry": ha_ar,
        "homeassistant.helpers.device_registry": ha_dr,
        "homeassistant.helpers.entity_platform": ha_ent_plat,
        "homeassistant.components": ha_comp,
        "homeassistant.components.websocket_api": ha_ws,
        "homeassistant.components.binary_sensor": ha_bs,
        "homeassistant.components.switch": ha_sw,
        "homeassistant.components.frontend": ha_fe,
        "homeassistant.components.panel_custom": ha_pc,
        "homeassistant.components.http": ha_http,
        "homeassistant.config_entries": ha_ce,
        "homeassistant.data_entry_flow": ha_def,
    }
    for name, mod in modules.items():
        sys.modules[name] = mod


install_ha_stubs()


@dataclass
class FakeState:
    entity_id: str
    state: str
    attributes: dict[str, Any] = field(default_factory=dict)


class FakeServices:
    def __init__(self, fail_for: set[str] | None = None) -> None:
        self.calls: list[tuple[str, str, dict[str, Any], dict[str, Any] | None]] = []
        self.fail_for = fail_for or set()

    async def async_call(
        self,
        domain: str,
        service: str,
        service_data: dict[str, Any] | None = None,
        target: dict[str, Any] | None = None,
        blocking: bool = False,
    ) -> None:
        full = f"{domain}.{service}"
        if full in self.fail_for:
            raise RuntimeError(f"Simulated failure for {full}")
        self.calls.append((domain, service, dict(service_data or {}), target))


class FakeBus:
    def __init__(self) -> None:
        self.events: list[tuple[str, dict[str, Any]]] = []

    def async_fire(self, event_type: str, event_data: dict[str, Any] | None = None) -> None:
        self.events.append((event_type, dict(event_data or {})))


class FakeStates:
    def __init__(self, initial: dict[str, FakeState] | None = None) -> None:
        self._data: dict[str, FakeState] = dict(initial or {})

    def get(self, entity_id: str) -> FakeState | None:
        return self._data.get(entity_id)

    def set(self, entity_id: str, state: str, attributes: dict[str, Any] | None = None) -> None:
        self._data[entity_id] = FakeState(entity_id, state, dict(attributes or {}))


class FakeHass:
    def __init__(
        self,
        *,
        latitude: float = 51.5074,
        longitude: float = -0.1278,
        time_zone: str = "Europe/London",
        fail_services: set[str] | None = None,
    ) -> None:
        self.config = types.SimpleNamespace(
            latitude=latitude,
            longitude=longitude,
            elevation=10.0,
            time_zone=time_zone,
        )
        self.states = FakeStates()
        self.services = FakeServices(fail_for=fail_services)
        self.bus = FakeBus()
        self.data: dict[str, Any] = {}

    def async_create_task(self, coro: Any) -> Any:
        import asyncio
        return asyncio.get_event_loop().create_task(coro)
