"""Remote control of Deye inverters through the DeyeCloud OpenAPI (#13)."""

import asyncio
from datetime import datetime, timezone
import json
import logging
import time

import aiohttp

from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.dispatcher import async_dispatcher_send

from .const import DOMAIN
from .control_payloads import (
    ENERGY_PATTERN_REGISTER,
    build_modbus_read,
    decode_energy_pattern,
    decode_settings,
    format_tou_update_items,
    ControlPayloadError,
    order_finished,
    order_succeeded,
    parse_modbus_read,
)

_LOGGER = logging.getLogger(__name__)

# Commands are delivered through the logger, which usually answers within a
# few seconds but can take a minute when the link is busy.
ORDER_POLL_INTERVAL = 3
ORDER_TIMEOUT = 90
# Do not replay ambiguous commands: a timeout is not proof that the inverter
# rejected the first write. Retrying could overwrite a later physical change.
ORDER_ATTEMPTS = 1


def settings_signal(device_sn: str) -> str:
    """Dispatcher signal sent when an inverter's settings were read."""
    return f"{DOMAIN}_settings_{device_sn}"


class DeyeCloudControlError(HomeAssistantError):
    """Raised when DeyeCloud rejects or the inverter does not confirm a command."""


class DeyeCloudController:
    """Send commands for the devices of one config entry and confirm them."""

    def __init__(self, coordinator) -> None:
        self._coordinator = coordinator
        # One command at a time per inverter: DeyeCloud queues orders per
        # device and overlapping writes make the result ambiguous.
        self._locks: dict[str, asyncio.Lock] = {}
        # Last decoded settings per inverter, see decode_settings().
        self.settings: dict[str, dict] = {}
        self.settings_read_at: dict[str, str] = {}
        self._tou_locks: dict[str, asyncio.Lock] = {}
        self._pending_tou: dict[str, tuple[list[dict], float]] = {}
        self.tou_verification: dict[str, str] = {}
        self._tou_revision: dict[str, int] = {}

    async def _request(self, method: str, path: str, payload: dict | None = None) -> dict:
        coordinator = self._coordinator
        for attempt in range(2):
            token = await coordinator.async_ensure_token()
            try:
                async with coordinator.session.request(
                    method,
                    f"{coordinator.base_url}{path}",
                    headers={"Authorization": f"Bearer {token}"},
                    json=payload,
                    timeout=aiohttp.ClientTimeout(total=15),
                ) as resp:
                    if resp.status == 401 and attempt == 0:
                        coordinator.invalidate_token()
                        continue
                    resp.raise_for_status()
                    return await resp.json(content_type=None)
            except (aiohttp.ClientError, asyncio.TimeoutError) as exc:
                raise DeyeCloudControlError(f"DeyeCloud request {path} failed: {exc}") from exc
        raise DeyeCloudControlError(f"DeyeCloud request {path} was not authorized")

    async def _async_wait_for_order(self, order_id) -> dict:
        loop = asyncio.get_running_loop()
        deadline = loop.time() + ORDER_TIMEOUT
        while True:
            await asyncio.sleep(ORDER_POLL_INTERVAL)
            order = await self._request("GET", f"/order/{order_id}")
            if order_finished(order):
                return order
            if loop.time() >= deadline:
                return order

    async def async_command(self, path: str, payload: dict) -> dict:
        """Send a command and wait until the inverter confirms it."""
        device_sn = str(payload.get("deviceSn"))
        lock = self._locks.setdefault(device_sn, asyncio.Lock())
        async with lock:
            last_error = "no response"
            # Every remote order is submitted once. Any uncertain result must
            # be reconciled by reading the inverter before a human retries.
            for attempt in range(1, ORDER_ATTEMPTS + 1):
                response = await self._request("POST", path, payload)
                if not response.get("success"):
                    raise DeyeCloudControlError(
                        f"DeyeCloud rejected {path}: {response.get('msg') or response.get('code')}"
                    )
                order_id = response.get("orderId")
                if not order_id:
                    # Some endpoints apply synchronously and return no order.
                    return response

                order = await self._async_wait_for_order(order_id)
                if order_succeeded(order):
                    _LOGGER.info("DeyeCloud command %s confirmed for %s (order %s)", path, device_sn, order_id)
                    return order

                last_error = (
                    f"status {order.get('status')}, error {order.get('error')}"
                    if order_finished(order)
                    else "timed out waiting for the inverter"
                )
                _LOGGER.warning(
                    "DeyeCloud command %s for %s not confirmed (attempt %d/%d): %s",
                    path,
                    device_sn,
                    attempt,
                    ORDER_ATTEMPTS,
                    last_error,
                )
            raise DeyeCloudControlError(
                f"Inverter {device_sn} did not confirm {path}: {last_error}"
            )

    async def async_read_settings(self, device_sn: str) -> dict:
        """Read the inverter settings that dynamic control can change.

        Returns the raw register map (hex address -> value) reported by the
        inverter, plus the decoded /config/system values where supported.
        """
        # TOU is independently readable via /config/tou. A temporary
        # dynamic-control read error must not hide an otherwise valid schedule.
        registers = {}
        try:
            order = await self.async_command(
                "/strategy/dynamicControl/read", {"deviceSn": str(device_sn)}
            )
            registers = order.get("analysisResult") or {}
            if isinstance(registers, str):
                try:
                    registers = json.loads(registers)
                except ValueError:
                    registers = {}
        except DeyeCloudControlError as exc:
            _LOGGER.debug("Dynamic settings read failed for %s: %s", device_sn, exc)

        result = {
            "device_sn": str(device_sn),
            "registers": registers,
            "decoded": decode_settings(registers),
        }
        try:
            result["tou"] = await self.async_read_tou(device_sn)
        except DeyeCloudControlError as exc:
            _LOGGER.warning("Could not read TOU schedule for %s: %s", device_sn, exc)
        try:
            system = await self.async_read_system(device_sn)
        except DeyeCloudControlError as exc:
            _LOGGER.debug("Could not read system settings for %s: %s", device_sn, exc)
            system = None
        if system:
            result["system"] = system
        return result

    async def async_refresh_settings(self, device_sn: str) -> dict:
        """Read settings from the inverter and push them to the entities."""
        result = await self.async_read_settings(device_sn)
        settings = dict(result["decoded"])
        system = result.get("system") or {}
        # Decoded /config/system values are authoritative where available.
        for key, system_key in (
            ("work_mode", "systemWorkMode"),
            ("energy_pattern", "energyPattern"),
            ("max_sell_power", "maxSellPower"),
            ("max_solar_power", "maxSolarPower"),
        ):
            if system.get(system_key) is not None:
                settings[key] = system[system_key]
        if settings and "energy_pattern" not in settings:
            # Decoded single-phase map: read the pattern register directly.
            try:
                pattern = await self.async_read_energy_pattern(device_sn)
            except DeyeCloudControlError as exc:
                _LOGGER.debug("Could not read energy pattern of %s: %s", device_sn, exc)
                pattern = None
            if pattern:
                settings["energy_pattern"] = pattern
        tou = result.get("tou") or {}
        slots = tou.get("timeUseSettingItems")
        if isinstance(slots, list) and len(slots) == 6:
            settings["time_of_use_slots"] = slots
        if tou.get("touAction") in ("on", "off"):
            settings["time_of_use"] = tou["touAction"] == "on"
        sn = str(device_sn)
        pending = self._pending_tou.get(sn)
        if pending:
            wanted, written_at = pending
            reported = settings.get("time_of_use_slots")
            if reported is not None and _tou_matches(reported, wanted):
                self._pending_tou.pop(sn, None)
                self.tou_verification[sn] = "confirmed"
            elif time.monotonic() - written_at < 300 and self.tou_verification.get(sn) == "pending":
                settings["time_of_use_slots"] = wanted
            else:
                self._pending_tou.pop(sn, None)
                self.tou_verification[sn] = "not_applied" if reported is not None else "unverified"
        self.settings[sn] = settings
        self.settings_read_at[str(device_sn)] = datetime.now(timezone.utc).isoformat()
        async_dispatcher_send(self._coordinator.hass, settings_signal(str(device_sn)))
        return settings

    async def async_read_tou(self, device_sn: str) -> dict:
        """Read the six-slot schedule from /config/tou."""
        response = await self._request("POST", "/config/tou", {"deviceSn": str(device_sn)})
        if not response.get("success"):
            raise DeyeCloudControlError(
                f"TOU read rejected: {response.get('msg') or response.get('code')}"
            )
        return response

    async def async_set_tou_slots(self, device_sn: str, changes: list[dict]) -> None:
        """Merge six partial edits and write the full table without losing fields."""
        sn = str(device_sn)
        async with self._tou_locks.setdefault(sn, asyncio.Lock()):
            pending = self._pending_tou.get(sn)
            previous = pending[0] if pending and time.monotonic() - pending[1] < 300 else None
            if previous is None:
                response = await self.async_read_tou(sn)
                previous = response.get("timeUseSettingItems")
            if not isinstance(previous, list) or len(previous) != 6:
                raise DeyeCloudControlError("TOU schedule unavailable; refusing to overwrite unknown slots")
            slots = [{**old, **patch} for old, patch in zip(previous, changes)]
            # Match maxbanton/hass-deye-cloud: every time in the full-table
            # update must be HH:mm, even when only an SOC value was edited.
            try:
                api_slots = format_tou_update_items(slots)
            except ControlPayloadError as exc:
                raise DeyeCloudControlError(str(exc)) from exc
            await self.async_command(
                "/order/sys/tou/update",
                {"deviceSn": sn, "timeUseSettingItems": api_slots},
            )
            self._pending_tou[sn] = (slots, time.monotonic())
            self.tou_verification[sn] = "pending"
            self._tou_revision[sn] = self._tou_revision.get(sn, 0) + 1
            revision = self._tou_revision[sn]
            self.settings.setdefault(sn, {})["time_of_use_slots"] = slots
            self.settings_read_at[sn] = datetime.now(timezone.utc).isoformat()
            async_dispatcher_send(self._coordinator.hass, settings_signal(sn))
            self._coordinator.hass.async_create_task(
                self._verify_tou_readback(sn, revision),
                f"{DOMAIN} verify TOU {sn}",
            )

    async def _verify_tou_readback(self, sn: str, revision: int) -> None:
        """Verify six TOU slots after propagation; never resend an ambiguous order."""
        latest = None
        readable = False
        for delay in (10, 15, 20, 30):
            await asyncio.sleep(delay)
            if revision != self._tou_revision.get(sn) or self.tou_verification.get(sn) == "confirmed":
                return
            try:
                response = await self.async_read_tou(sn)
                slots = response.get("timeUseSettingItems")
                if isinstance(slots, list) and len(slots) == 6:
                    latest = slots
                    readable = True
                    wanted = self._pending_tou.get(sn)
                    if wanted and _tou_matches(slots, wanted[0]):
                        self._pending_tou.pop(sn, None)
                        self.tou_verification[sn] = "confirmed"
                        self.settings.setdefault(sn, {})["time_of_use_slots"] = slots
                        self.settings_read_at[sn] = datetime.now(timezone.utc).isoformat()
                        async_dispatcher_send(self._coordinator.hass, settings_signal(sn))
                        return
            except DeyeCloudControlError as exc:
                _LOGGER.debug("TOU read-back delayed for %s: %s", sn, exc)
        if revision != self._tou_revision.get(sn):
            return
        self._pending_tou.pop(sn, None)
        self.tou_verification[sn] = "not_applied" if readable else "unverified"
        if readable:
            self.settings.setdefault(sn, {})["time_of_use_slots"] = latest
        self.settings_read_at[sn] = datetime.now(timezone.utc).isoformat()
        async_dispatcher_send(self._coordinator.hass, settings_signal(sn))
        _LOGGER.warning("TOU write for inverter %s is %s after read-back; no retry sent", sn, self.tou_verification[sn])

    async def async_read_energy_pattern(self, device_sn: str) -> str | None:
        """Read the energy pattern with a Modbus read through customControl."""
        order = await self.async_command(
            "/order/customControl",
            {
                "deviceSn": str(device_sn),
                "content": build_modbus_read(ENERGY_PATTERN_REGISTER),
                "timeoutSeconds": 60,
            },
        )
        return decode_energy_pattern(parse_modbus_read(order.get("analysisResult")))

    async def async_read_system(self, device_sn: str) -> dict | None:
        """Return decoded /config/system values, or None if unsupported.

        Some inverters answer "config point not supported" (2106001).
        """
        response = await self._request("POST", "/config/system", {"deviceSn": str(device_sn)})
        if not response.get("success"):
            return None
        return {
            key: response[key]
            for key in (
                "systemWorkMode",
                "energyPattern",
                "maxSellPower",
                "maxSolarPower",
                "zeroExportPower",
            )
            if key in response
        }

def _tou_matches(actual: list[dict], desired: list[dict]) -> bool:
    """Compare TOU fields while tolerating HH:MM/HHMM normalization."""
    if len(actual) != 6 or len(desired) != 6:
        return False
    for current, expected in zip(actual, desired):
        for key in ("time", "power", "soc", "voltage", "enableGridCharge", "enableGeneration"):
            if key not in expected:
                continue
            if key == "time":
                if str(current.get(key)).replace(":", "") != str(expected[key]).replace(":", ""):
                    return False
            elif current.get(key) != expected[key]:
                return False
    return True
