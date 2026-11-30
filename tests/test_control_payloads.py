"""Tests for DeyeCloud remote-control payload validation (#13)."""

from importlib.util import module_from_spec, spec_from_file_location
from pathlib import Path
import unittest


MODULE_PATH = (
    Path(__file__).parents[1]
    / "custom_components"
    / "deyecloud"
    / "control_payloads.py"
)
SPEC = spec_from_file_location("deyecloud_control_payloads", MODULE_PATH)
CP = module_from_spec(SPEC)
assert SPEC.loader is not None
SPEC.loader.exec_module(CP)


def _slots(**overrides):
    times = ["00:00", "06:00", "10:00", "14:00", "17:00", "22:00"]
    return [dict({"time": t, "power": 3000, "soc": 30}, **overrides) for t in times]


class TimeOfUseTests(unittest.TestCase):

    def test_builds_api_items(self):
        slots = _slots()
        slots[0].update(grid_charge=True, soc=90)
        items = CP.build_tou_items(slots, max_power=5000)
        self.assertEqual(6, len(items))
        self.assertEqual(
            {"time": "00:00", "power": 3000, "soc": 90, "enableGridCharge": True, "enableGeneration": True},
            items[0],
        )
        self.assertFalse(items[1]["enableGridCharge"])

    def test_requires_six_slots(self):
        with self.assertRaises(CP.ControlPayloadError):
            CP.build_tou_items(_slots()[:5], max_power=5000)

    def test_rejects_out_of_range_values(self):
        with self.assertRaises(CP.ControlPayloadError):
            CP.build_tou_items(_slots(soc=101), max_power=5000)
        with self.assertRaises(CP.ControlPayloadError):
            CP.build_tou_items(_slots(power=6000), max_power=5000)

    def test_rejects_bad_or_repeated_times(self):
        slots = _slots()
        slots[1]["time"] = "25:00"
        with self.assertRaises(CP.ControlPayloadError):
            CP.build_tou_items(slots, max_power=5000)
        slots[1]["time"] = "00:00"
        with self.assertRaises(CP.ControlPayloadError):
            CP.build_tou_items(slots, max_power=5000)

    def test_normalizes_time_formats(self):
        self.assertEqual("06:30", CP.normalize_time("6:30"))
        self.assertEqual("06:30", CP.normalize_time("06:30:00"))

    def test_tou_readback_matches_cloud_time_and_numeric_strings(self):
        desired = [
            {"time": time, "soc": 20, "power": 6000,
             "enableGridCharge": i == 1, "enableGeneration": False}
            for i, time in enumerate(("01:00", "03:00", "07:00", "13:00", "17:00", "21:00"))
        ]
        actual = [
            {**slot, "time": slot["time"].replace(":", ""),
             "power": "6000", "soc": "20"}
            for slot in desired
        ]
        self.assertTrue(CP.tou_slots_match(actual, desired))

    def test_tou_readback_detects_unpersisted_soc_or_charge_flag(self):
        desired = [
            {"time": time, "soc": 20, "power": 6000,
             "enableGridCharge": False, "enableGeneration": False}
            for time in ("01:00", "03:00", "07:00", "13:00", "17:00", "21:00")
        ]
        current = [dict(x) for x in desired]
        current[1]["soc"] = 60
        self.assertFalse(CP.tou_slots_match(current, desired))
        current[1]["soc"] = 20
        current[1]["enableGridCharge"] = True
        self.assertFalse(CP.tou_slots_match(current, desired))
        self.assertFalse(CP.tou_slots_match(current[:5], desired))

    def test_update_normalizes_every_slot_from_cloud_hhmm(self):
        # /config/tou returns HHMM. Saving only an SOC edit must still
        # convert every slot time to HH:mm on /order/sys/tou/update.
        raw = [
            {"time": time, "soc": 20, "power": 6000,
             "enableGridCharge": i == 1, "enableGeneration": False,
             "voltage": 52, "customField": "unchanged"}
            for i, time in enumerate(("0100", "0300", "0700", "1300", "1700", "2100"))
        ]
        raw[1]["soc"] = 40
        result = CP.format_tou_update_items(raw)
        self.assertEqual(["01:00", "03:00", "07:00", "13:00", "17:00", "21:00"],
                         [slot["time"] for slot in result])
        self.assertEqual(40, result[1]["soc"])
        self.assertTrue(result[1]["enableGridCharge"])
        self.assertEqual(52, result[1]["voltage"])
        self.assertEqual("unchanged", result[1]["customField"])
        self.assertEqual("0300", raw[1]["time"])  # Never mutate cached schedule.
        self.assertTrue(all(result[i]["soc"] == raw[i]["soc"] for i in range(6)))
        self.assertTrue(all(result[i]["power"] == raw[i]["power"] for i in range(6)))

    def test_update_preserves_already_formatted_times(self):
        slots = _slots()
        result = CP.format_tou_update_items(slots)
        self.assertEqual([x["time"] for x in slots], [x["time"] for x in result])
        self.assertEqual(slots, result)
        self.assertIsNot(slots[0], result[0])

    def test_update_rejects_bad_times_without_an_api_request(self):
        base = _slots()
        for bad in ("2500", "03:60", "03:07", "", "abc"):
            slots = [dict(x) for x in base]
            slots[1]["time"] = bad
            with self.subTest(bad=bad), self.assertRaises(CP.ControlPayloadError):
                CP.format_tou_update_items(slots)
        repeated = [dict(x) for x in base]
        repeated[1]["time"] = "0000"
        with self.assertRaises(CP.ControlPayloadError):
            CP.format_tou_update_items(repeated)
        with self.assertRaises(CP.ControlPayloadError):
            CP.format_tou_update_items(base[:-1])

    def test_days_default_to_whole_week_in_api_order(self):
        self.assertEqual(list(CP.WEEK_DAYS), CP.normalize_days(None))
        self.assertEqual(["SUNDAY", "FRIDAY"], CP.normalize_days(["friday", "SUNDAY"]))
        with self.assertRaises(CP.ControlPayloadError):
            CP.normalize_days(["FUNDAY"])


class StrategyTests(unittest.TestCase):

    def test_force_charge_enables_grid_charge(self):
        payload = CP.build_strategy_payload("123", "force_charge", target_soc=90, power=4000, max_power=5000)
        self.assertEqual("123", payload["deviceSn"])
        self.assertEqual("on", payload["gridChargeAction"])
        self.assertEqual("on", payload["touAction"])
        self.assertEqual(6, len(payload["timeUseSettingItems"]))
        self.assertTrue(all(i["enableGridCharge"] and i["soc"] == 90 for i in payload["timeUseSettingItems"]))

    def test_self_consumption_does_not_charge_from_grid(self):
        payload = CP.build_strategy_payload("123", "self_consumption", target_soc=20, power=4000, max_power=5000)
        self.assertNotIn("gridChargeAction", payload)
        self.assertFalse(any(i["enableGridCharge"] for i in payload["timeUseSettingItems"]))
        self.assertEqual("ZERO_EXPORT_TO_CT", payload["workMode"])

    def test_feed_in_raises_export_limits(self):
        payload = CP.build_strategy_payload("123", "feed_in", target_soc=15, power=5000, max_power=5000)
        self.assertEqual("SELLING_FIRST", payload["workMode"])
        self.assertEqual(5000, payload["maxSellPower"])

    def test_rejects_unknown_strategy_and_work_mode(self):
        with self.assertRaises(CP.ControlPayloadError):
            CP.build_strategy_payload("123", "boost", target_soc=50, power=1000, max_power=5000)
        with self.assertRaises(CP.ControlPayloadError):
            CP.build_strategy_payload("123", "hold_soc", target_soc=50, power=1000, max_power=5000, work_mode="TURBO")


# Registers read from a SUN-5K single-phase hybrid (inverter 2306066781).
SINGLE_PHASE_REGISTERS = {
    "00F4": "2", "00F5": "0", "00F7": "0", "00F8": "255", "00E6": "40", "00E8": "0",
    "00D2": "60", "00D3": "40", "0035": "4800", "00CE": "20",
    "00FA": "600", "00FB": "700", "00FC": "1300", "00FD": "1700", "00FE": "2200", "00FF": "0",
    "0100": "1000", "0101": "1500", "0102": "1500", "0103": "2000", "0104": "2000", "0105": "1000",
    "010C": "100", "010D": "95", "010E": "90", "010F": "40", "0110": "30", "0111": "20",
}


class DecodeSettingsTests(unittest.TestCase):

    def test_decodes_single_phase_registers(self):
        settings = CP.decode_settings(SINGLE_PHASE_REGISTERS)
        self.assertEqual("ZERO_EXPORT_TO_CT", settings["work_mode"])
        self.assertFalse(settings["solar_sell"])
        self.assertFalse(settings["grid_charge"])
        self.assertTrue(settings["time_of_use"])
        self.assertEqual(60, settings["max_charge_current"])
        self.assertEqual(40, settings["max_discharge_current"])
        self.assertEqual(40, settings["grid_charge_current"])
        self.assertEqual(0, settings["max_sell_power"])
        self.assertEqual({"time": "06:00", "power": 1000, "soc": 100}, settings["time_of_use_slots"][0])
        self.assertEqual("00:00", settings["time_of_use_slots"][5]["time"])

    def test_tou_disabled_when_enable_bit_clear(self):
        registers = dict(SINGLE_PHASE_REGISTERS, **{"00F8": "254"})
        self.assertFalse(CP.decode_settings(registers)["time_of_use"])

    def test_unknown_model_decodes_nothing(self):
        self.assertEqual({}, CP.decode_settings({"008E": "2", "0092": "255"}))
        self.assertEqual({}, CP.decode_settings(None))


class ModbusTests(unittest.TestCase):

    def test_builds_read_frame_with_crc(self):
        # Frame sent to inverter 2306066781 for registers 0x00F3..0x00F5.
        self.assertEqual("01 03 00 F3 00 03 F5 F8", CP.build_modbus_read(0x00F3, 3))

    def test_parses_real_response(self):
        self.assertEqual([1, 2, 0], CP.parse_modbus_read("010306000100020000BD75"))

    def test_rejects_bad_crc_or_garbage(self):
        self.assertIsNone(CP.parse_modbus_read("010306000100020000BD76"))
        self.assertIsNone(CP.parse_modbus_read("zz"))
        self.assertIsNone(CP.parse_modbus_read(None))

    def test_decodes_energy_pattern(self):
        self.assertEqual("LOAD_FIRST", CP.decode_energy_pattern([1]))
        self.assertEqual("BATTERY_FIRST", CP.decode_energy_pattern([0]))
        self.assertIsNone(CP.decode_energy_pattern([7]))
        self.assertIsNone(CP.decode_energy_pattern(None))


class OrderStatusTests(unittest.TestCase):

    def test_order_states(self):
        self.assertFalse(CP.order_finished({"status": 0}))
        self.assertFalse(CP.order_finished({"status": 100}))
        self.assertTrue(CP.order_finished({"status": 666}))
        self.assertTrue(CP.order_succeeded({"status": 666}))
        self.assertTrue(CP.order_finished({"status": 500, "error": "540"}))
        self.assertFalse(CP.order_succeeded({"status": 500}))


if __name__ == "__main__":
    unittest.main()
