"""Editable six-slot DeyeCloud Time of Use entities.

Slot values are read from /config/tou and modified via the shared controller's
serialized read/merge/write path. No speculative state is reported before a
complete six-slot schedule is available.
"""
from datetime import time as clock_time

from homeassistant.components.number import NumberEntity, NumberMode
from homeassistant.components.switch import SwitchEntity
from homeassistant.components.time import TimeEntity
from homeassistant.const import EntityCategory, UnitOfPower
from homeassistant.core import callback
from homeassistant.helpers.dispatcher import async_dispatcher_connect

from .const import DOMAIN
from .control import settings_signal


class DeyeTouEntity:
    """Common behavior for TOU slot configuration entities."""

    _attr_has_entity_name = True
    _attr_entity_category = EntityCategory.CONFIG
    _attr_should_poll = False

    def __init__(self, entry_data, device_sn, index, field, suffix, label):
        self._controller = entry_data["controller"]
        self._inverter = entry_data["inverters"][device_sn]
        self._device_sn = device_sn
        self._index = index
        self._field = field
        self._attr_translation_key = f"tou_{suffix}"
        self._attr_translation_placeholders = {"slot": str(index + 1)}
        self._attr_name = None  # Use localized name and slot placeholder.
        self._attr_unique_id = f"{device_sn}_tou_{index + 1}_{suffix}"

    @property
    def device_info(self):
        return {
            "identifiers": {(DOMAIN, self._device_sn)},
            "name": f"Deye Inverter {self._device_sn}",
            "manufacturer": "Deye",
            "model": "Inverter",
        }

    @property
    def available(self):
        return self._slot is not None

    @property
    def _slot(self):
        slots = self._controller.settings.get(self._device_sn, {}).get("time_of_use_slots")
        if not isinstance(slots, list) or len(slots) != 6:
            return None
        return slots[self._index]

    @property
    def _raw(self):
        slot = self._slot
        return slot.get(self._field) if slot else None

    async def _write(self, value):
        patches = [{} for _ in range(6)]
        patches[self._index][self._field] = value
        await self._controller.async_set_tou_slots(self._device_sn, patches)

    async def async_added_to_hass(self):
        await super().async_added_to_hass()
        self.async_on_remove(
            async_dispatcher_connect(
                self.hass, settings_signal(self._device_sn), self._update_tou
            )
        )

    @callback
    def _update_tou(self):
        self.async_write_ha_state()


class DeyeTouNumber(DeyeTouEntity, NumberEntity):
    _attr_mode = NumberMode.BOX
    _attr_native_min_value = 0
    _attr_native_step = 1

    def __init__(self, entry_data, device_sn, index, field, suffix, label, maximum, unit=None):
        super().__init__(entry_data, device_sn, index, field, suffix, label)
        self._attr_native_max_value = maximum
        self._attr_native_unit_of_measurement = unit

    @property
    def native_value(self):
        value = self._raw
        try:
            return None if value is None else float(value)
        except (ValueError, TypeError):
            return None

    async def async_set_native_value(self, value):
        await self._write(int(value))


class DeyeTouTime(DeyeTouEntity, TimeEntity):
    def __init__(self, entry_data, device_sn, index):
        super().__init__(entry_data, device_sn, index, "time", "time", "Time Start")

    @property
    def native_value(self):
        value = str(self._raw or "").replace(":", "").zfill(4)
        if len(value) != 4 or not value.isdigit():
            return None
        hh, mm = int(value[:2]), int(value[2:])
        if hh > 23 or mm > 59:
            return None
        return clock_time(hh, mm)

    async def async_set_value(self, value):
        if value.minute % 5:
            raise ValueError("TOU slot times must be multiples of 5 minutes")
        await self._write(value.strftime("%H:%M"))


class DeyeTouSwitch(DeyeTouEntity, SwitchEntity):
    def __init__(self, entry_data, device_sn, index, field, suffix, label):
        super().__init__(entry_data, device_sn, index, field, suffix, label)

    @property
    def is_on(self):
        value = self._raw
        return None if value is None else bool(value)

    async def async_turn_on(self, **kwargs):
        await self._write(True)

    async def async_turn_off(self, **kwargs):
        await self._write(False)


def tou_numbers(entry_data, sn):
    entities = []
    for i in range(6):
        entities.append(DeyeTouNumber(entry_data, sn, i, "soc", "soc", "SOC", 100, "%"))
        entities.append(DeyeTouNumber(
            entry_data, sn, i, "power", "power", "Power",
            entry_data["inverters"][sn]["max_power"], UnitOfPower.WATT
        ))
        # Voltage is relevant only to voltage-mode batteries; leave disabled
        # until the API reports a voltage field for this inverter.
        if any("voltage" in slot for slot in
               entry_data["controller"].settings.get(sn, {}).get("time_of_use_slots", [])):
            entities.append(DeyeTouNumber(
                entry_data, sn, i, "voltage", "voltage", "Voltage", 1000, "V"
            ))
    return entities


def tou_times(entry_data, sn):
    return [DeyeTouTime(entry_data, sn, i) for i in range(6)]


def tou_switches(entry_data, sn):
    return [
        DeyeTouSwitch(entry_data, sn, i, field, suffix, label)
        for i in range(6)
        for field, suffix, label in (
            ("enableGridCharge", "grid_charge", "Grid Charge"),
            ("enableGeneration", "generation", "Generator Charge"),
        )
    ]
