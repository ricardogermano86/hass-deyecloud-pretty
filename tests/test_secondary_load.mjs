import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

// Exercise the functions used by the actual card, rather than a duplicate.
const source = fs.readFileSync("custom_components/deyecloud/frontend/deyecloud-energy-flow-card.js", "utf8");
const number = source.match(/function stateNumber\(stateObj\) \{[\s\S]*?\n\}/);
const compare = source.match(/function secondaryPowerWatts\(stateObj\) \{[\s\S]*?\n\}/);
assert.ok(number, "stateNumber helper exists");
assert.ok(compare, "comparison helper exists");
const secondaryPowerWatts = vm.runInNewContext(
  number[0] + "\n" + compare[0] + "\nsecondaryPowerWatts;"
);

assert.equal(secondaryPowerWatts({state:"2481.8",attributes:{unit_of_measurement:"W"}}), 2481.8);
assert.equal(secondaryPowerWatts({state:"2.4",attributes:{unit_of_measurement:"kW"}}), 2400);
assert.equal(secondaryPowerWatts({state:"-60",attributes:{unit_of_measurement:"W"}}), -60);
assert.equal(secondaryPowerWatts({state:"unknown",attributes:{unit_of_measurement:"W"}}), null);
assert.equal(secondaryPowerWatts({state:"unavailable",attributes:{unit_of_measurement:"W"}}), null);
assert.equal(secondaryPowerWatts({state:"4.4",attributes:{unit_of_measurement:"kWh"}}), null);
assert.equal(secondaryPowerWatts({state:"0.5",attributes:{unit_of_measurement:"A"}}), null);
assert.equal(secondaryPowerWatts(undefined), null);
console.log("Optional Home Load comparison sensor tests passed");
