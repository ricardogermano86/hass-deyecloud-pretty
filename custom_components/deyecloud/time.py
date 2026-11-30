"""Home Assistant Time entities for DeyeCloud inverter TOU periods."""
from homeassistant.core import HomeAssistant
from homeassistant.config_entries import ConfigEntry
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .const import DOMAIN
from .tou_entities import tou_times


async def async_setup_entry(
    hass: HomeAssistant, entry: ConfigEntry, async_add_entities: AddEntitiesCallback
) -> None:
    data = hass.data[DOMAIN][entry.entry_id]
    entities = []
    for sn in data["inverters"]:
        entities.extend(tou_times(data, sn))
    async_add_entities(entities)
