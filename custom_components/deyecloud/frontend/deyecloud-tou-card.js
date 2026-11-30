// Time-of-Use card, adapted from maxbanton/hass-deye-cloud (MIT).
const { defineTouCard } = await import(`./tou-card-core.js${new URL(import.meta.url).search}`);
const time = (value) => {
  const digits = String(value ?? "").replace(":", "").padStart(4, "0");
  return `${digits.slice(0, 2)}:${digits.slice(2, 4)}`;
};
defineTouCard({
  domain: "deyecloud",
  type: "deyecloud-tou-card",
  name: "DeyeCloud Pretty Time Of Use",
  description: "Edit all six Time Of Use slots and save the changed fields.",
  documentationURL: "https://github.com/ricardogermano86/hass-deyecloud-pretty",
  readSchedule: (slots) => slots.map((slot) => ({
    time: time(slot.time),
    power: slot.power,
    batt: slot.soc,
    grid_charge: !!slot.enableGridCharge,
    gen: !!slot.enableGeneration,
  })),
  pendingMs: 300000,
  minuteStep: 5,
});
