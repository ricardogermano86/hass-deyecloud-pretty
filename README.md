# DeyeCloud Pretty — Home Assistant

An independent community fork of [hass-deyecloud](https://github.com/heavenknows1978/hass-deyecloud), originally developed by Trần Công Tuấn Anh (@heavenknows1978).

This fork focuses on dashboard customization, compact energy-flow layouts and usability improvements while preserving compatibility with the original Deye Cloud integration. It is not affiliated with Deye or the original maintainer. The original project and its contributors retain their attribution under the MIT license.

> Dashboard customization features are available on the development branch and pending release.


## 👤 Fork maintainer

- **Name**: Ricardo Germano
- **GitHub**: [@ricardogermano86](https://github.com/ricardogermano86)
- **Repo**: [hass-deyecloud-pretty](https://github.com/ricardogermano86/hass-deyecloud-pretty)

## 👤 Original project and attribution

- **Name**: Trần Công Tuấn Anh  
- **GitHub**: [@heavenknows1978](https://github.com/heavenknows1978)  
- **Repo**: [hass-deyecloud](https://github.com/heavenknows1978/hass-deyecloud)  
- **License**: MIT

# 🌞 Deye Cloud Home Assistant Integration

A custom integration to connect your Home Assistant with your Deye solar inverter via the official Deye Cloud API.

---

## 📥 Features

- 🟢 Fetch monthly data: generation, consumption, battery, grid import/export, fetching recent days information, fetching current device status
- 📈 Sensors for current & last month, today, yesterday...
- 🔃 Auto refresh every minute (no YAML needed)
- ✅ Clean and simple setup via UI
- ⚡ Bundled **DeyeCloud Energy Flow** Lovelace card (no separate frontend install)
- 🖼️ Animated realtime PV → inverter → load / battery / grid diagram
- 🔎 Automatic entity discovery by `station_id`, with multi-station selector
- 🔆 Per-panel optimizer production (today and this month) and average power for stations with Deye optimizers
- 🌗 Responsive light/dark design with English, Vietnamese, Russian and Spanish labels

---

## 🛠 Installation

### Option 1: Manual

1. Download or clone this repository
2. Copy `custom_components/deyecloud/` into your `/config/custom_components/` directory in Home Assistant
3. Restart Home Assistant
4. Go to **Settings → Devices & Services → Add Integration → DeyeCloud**
5. Fill in your credentials and API details

### Option 2: Via HACS

1. Go to HACS → Integrations → 3-dot menu → Custom repositories
2. Add: `https://github.com/ricardogermano86/hass-deyecloud-pretty` (as Integration)
3. Search for "DeyeCloud" in HACS Integrations and install
4. Restart Home Assistant and add via UI

---


## Dashboard customization

The existing standard layout remains the default. Optional settings:

```yaml
layout: compact # standard, compact, minimal
show_battery_autonomy: true
battery_capacity_kwh: 16
minimum_soc: 20
grid_limit_kw: 6.9
stale_minutes: 3
daily_tiles: [sun, home, import, export, charge, discharge]
font_scale: 1.0
solar_color: '#ffb31a'
battery_color: '#20b486'
grid_color: '#4d82f3'
load_color: '#f06665'
```

Battery estimates assume constant measured power and nominal capacity; grid limit is informational only. Daily tiles can be reordered or omitted. Existing automatic W/kW formatting is retained.


The visual card editor supports independent title, station ID, live status, last-update timestamp and compact layout options. The timestamp uses Home Assistant entity update times, not necessarily the inverter measurement time. The elapsed age (for example, `12s ago` or `1m 05s ago`) refreshes every second locally without additional cloud API requests. Frontend version changes invalidate the browser resource cache after Home Assistant restarts.

```yaml
type: custom:deyecloud-energy-flow-card
show_title: false
show_station_id: false
show_live_status: false
show_last_updated: true
compact_mode: true
```

All header visibility options default to true; compact mode defaults to false. Hiding the station ID also hides the station selector; use the editor to select a station.

## ⚡ Bundled Energy Flow Card

Version 2.2.0 includes a dashboard card inside the integration itself. The integration serves and loads the card module automatically, so you do **not** need to install Sunsynk Power Flow Card or add a Lovelace resource manually.

After updating the integration and restarting Home Assistant:

1. Open a dashboard and choose **Edit dashboard → Add card**.
2. Search for **DeyeCloud Energy Flow**.
3. Select the station and options in the visual editor.

Minimal YAML:

```yaml
type: custom:deyecloud-energy-flow-card
```

Full example:

```yaml
type: custom:deyecloud-energy-flow-card
station_id: "12345678"   # optional; auto-selected when only one station exists
title: FJC Solar Plant    # optional
show_daily: true
show_efficiency: true
animation: true
show_controls: true      # inverter controls, when remote control is enabled
```

The card automatically uses the integration's station sensors for:

- Live solar generation and home consumption
- Grid import/export direction and power
- Battery charging/discharging direction, power and SOC
- Today's production, consumption, import, export, charge and discharge
- Instant self-sufficiency, on-site PV use and power-balance diagnostics

When **Enable remote control** is on, the card adds an **Inverter control** section: work mode and energy priority pickers, grid charge / solar sell / time-of-use switches, a 24-hour time-of-use timeline with the current slot highlighted, and editable current and power limits. Every change asks for confirmation before it is sent, shows progress while the inverter is confirming, and reports success or failure. Hide it with `show_controls: false`.

Each diagram node can be tapped to open the corresponding Home Assistant entity. The animation updates whenever Home Assistant receives a new state; the DeyeCloud integration currently polls the cloud every minute.

If the browser still has the old frontend after an update, restart Home Assistant and perform one hard refresh (`Ctrl+F5`).

---

## 🔐 Get your API Credentials

### Step 1 – Register developer account

👉 Go to: https://developer.deyecloud.com/home  
→ Register or login with your Deye Cloud credentials

### Step 2 – Create a new App

👉 Go to: https://developer.deyecloud.com/app  
→ Click **“Create App”**  
→ You'll get:

- `App ID`
- `App Secret`

Use these during integration setup.

### Step 3 – Choose correct Base URL

Depending on your region:

| Region | Base URL |
|--------|----------|
| 🇪🇺 Europe | `https://eu1-developer.deyecloud.com/v1.0` |
| 🇺🇸 US     | `https://us1-developer.deyecloud.com/v1.0` |

---

## ⚙️ Configuration Fields

| Field       | Description |
|-------------|-------------|
| Username    | Your Deye Cloud Username / Email |
| Password    | Your Deye password |
| App ID      | From developer portal |
| App Secret  | From developer portal |
| Base URL    | Based on your region |
| Start Month | First month to fetch history from (e.g. `2024-01`) |
| Company ID  | Optional. Required for some installer/business accounts |
| Update interval | Polling interval in minutes (1–60, default 1). Raise it if DeyeCloud API quotas are reached. Can be changed later under **Configure** without re-entering credentials. |
| Enable remote control | Off by default. Adds inverter control entities and services (see below). |

---

## 🎛️ Remote Control (experimental)

Enable **Enable remote control** under **Settings → Devices & services → DeyeCloud → Configure**. These entities and services change real inverter and battery settings through the DeyeCloud OpenAPI, so test each one carefully on your system first.

Entities added to each inverter device:

| Entity | Type | DeyeCloud endpoint |
|--------|------|--------------------|
| Work mode (`SELLING_FIRST` / `ZERO_EXPORT_TO_LOAD` / `ZERO_EXPORT_TO_CT`) | select | `/order/sys/workMode/update` |
| Energy pattern (`BATTERY_FIRST` / `LOAD_FIRST`) | select | `/order/sys/energyPattern/update` |
| Grid charge | switch | `/order/battery/modeControl` |
| Solar sell | switch | `/order/sys/solarSell/control` |
| Time of use | switch | `/strategy/dynamicControl` |
| Max charge / discharge current (A) | number | `/order/battery/parameter/update` |
| Grid charge current (A) | number | `/strategy/dynamicControl` |
| Max sell / solar power (W) | number | `/order/sys/power/update` |

Services:

- `deyecloud.set_time_of_use`: replace the six time-of-use slots (time, power, SOC, grid charge) and the active days.
- `deyecloud.set_battery_strategy`: apply `force_charge`, `self_consumption` (backup reserve), `hold_soc` or `feed_in` with a target SOC. This overwrites all six time-of-use slots.
- `deyecloud.read_settings`: return the raw register map read from the inverter (plus decoded `/config/system` values where supported).

Every command waits for the inverter to confirm it through `/order/{orderId}`. An unanswered command is retried once and then reported as an error. Most inverters cannot report these settings back in decoded form, so the entities show the last value the inverter confirmed.

Example automation action, force charging from the grid during a cheap tariff:

```yaml
action: deyecloud.set_battery_strategy
data:
  strategy: force_charge
  target_soc: 90
  power: 3000
```

---

## 📸 Dashboard

The bundled card provides a complete visual power-flow dashboard. A ready-to-paste example is included in [`deyecloud-card.yaml`](deyecloud-card.yaml).

---

## 🧾 Troubleshooting

- Check **Settings → System → Logs** for errors
- Ensure you restarted HA after copying files
- Ensure `custom_components/deyecloud/` has correct permissions

---

## 📄 License

[MIT License](LICENSE)


### Single-line energy summary card

Add a separate compact card using YAML:

```yaml
type: custom:deyecloud-summary-card
# station_id: '123456' # optional
```

Shows solar power, battery SOC, utility grid power (same magnitude as the main card), and home power. Uses existing Home Assistant entities without extra API calls.


### Dashboard badges

Add a custom badge in the dashboard header using YAML:

```yaml
type: custom:deyecloud-summary-badge
metric: all
```

For individual badges set `metric` to `solar`, `battery`, `grid`, or `home`. Optional `station_id` selects a station. Grid power matches the Utility grid node in the main card. No extra API calls are made. Existing cards remain available.


### Battery direction fallback (2.7.3)

When dedicated charge/discharge readings are inactive, the card uses signed station battery power: negative means charging, positive means discharging, and readings within ±5 W are idle. This convention was confirmed on the maintainer's Deye installation. No additional API calls or inverter commands are used.


In v2.7.5, summary cards and badges use the same grid display rules as the main Utility grid node, including the general grid net power fallback.

Summary cards and badges show a small live age indicator (e.g. `15s`, `2m`) based on the latest station entity update. Set `show_last_updated: false` to hide it. No extra API polling.

## Full Time of Use editing (v2.8.0 preview)

Remote control must first be enabled under **Settings → Devices & services → DeyeCloud Pretty → Configure**.
The bundled **DeyeCloud Pretty Time Of Use** card edits all six slots while keeping the main energy-flow card unchanged.

```yaml
type: custom:deyecloud-tou-card
```

Fields include time, power, battery SOC, grid charging and generator charging. The card sends only changed values to the `deyecloud.set_tou_schedule` action. The backend reads the authoritative six-slot table and preserves other values before making a write. If the cloud does not return all six slots, the write is rejected rather than overwriting unknown settings.

Additional actions: `deyecloud.set_tou_days` (weekday selection) and `deyecloud.set_grid_peak_shaving`. Existing `deyecloud.set_time_of_use`, strategies, cards and entities remain available. **Do not remove the other Deye integration until real inverter read/write tests confirm parity.**

The TOU card core is adapted from [maxbanton/hass-deye-cloud](https://github.com/maxbanton/hass-deye-cloud), copyright Maksym Leonov, licensed under MIT; see [third-party license](THIRD_PARTY_NOTICES.md).


## v2.8.1 — configurable polling and TOU entities

The existing **Configure** screen now exposes independent polling intervals (minutes) for station inventory, device readings, daily data, full/current-month history, device inventory, optimizer readings and inverter settings. The existing live station polling interval is unchanged.

With **Enable Remote Control** active, the inverter now exposes six sets of HA **number**, **time** and **switch** entities for Time of Use (SOC, power, start time, grid and generator charging; voltage where supported). Each write uses a full read/merge/write to preserve the rest of the schedule. The TOU card now distinguishes an undiscovered switch from an unread schedule. If controls are disabled, enable them in Configure and reload; if schedules remain empty, inspect logs for /config/tou errors.

Today's energy counters can fall back to the Deye `/device/latest` counters when station history is missing, including month-end. Only stations with a missing or placeholder daily total use this fallback. Verify against the official Deye Cloud app before relying on long-term HA Energy statistics.


## Branding and refresh configuration

The bundled `brand/icon.svg` and `brand/logo.svg` carry the **DeyeCloud Pretty** solar/inverter identity. The SVG artwork is designed to work at different sizes; older PNG assets remain in the repository for compatibility until equivalent raster assets are reviewed.

The Configure screen labels the live coordinator refresh separately from slower data-tier refreshes. The live interval is the scheduling tick: for instance, a five-minute device interval with a three-minute coordinator runs at the next tick, typically every six minutes. Increasing refresh times helps reduce API usage. Remote control does not become active unless explicitly enabled.

## v2.8.6 — Time of Use read-back and energy-flow status

A successful Deye command order is **not** proof that a TOU change persisted.
After submitting a full six-slot update, the integration performs four read-only
`/config/tou` checks over roughly 75 seconds, stopping as soon as the cloud
reports all six requested slots. The TOU switch exposes a `tou_verification`
attribute (`pending`, `confirmed`, `not_applied`, or `unverified`).
The TOU dashboard card displays this status instead of always saying `Saved`.
An unverified or mismatched schedule is **not retried automatically**. Cloud
read-back may lag physical hardware; verify on the inverter when charging matters.

The energy-flow card previously displayed net grid power from `wirePower`
while labeling it `Balanced` if `purchasePower`/`gridPower` were missing.
It now infers import or export only if the independent PV, home and battery
measurements corroborate the net power magnitude (within tolerance). This can
clarify scenarios where the inverter imports enough energy to power the home
and charge the battery with little solar production. The integration does not
change any inverter charging controls.

## v2.8.7 — Full UI localization and refreshed Home Assistant branding

DeyeCloud Pretty now supports **English, Portuguese (Portugal), Spanish, French,
German, Russian and Vietnamese**. Select the integration's **Card language**
in **Settings → Devices & services → DeyeCloud Pretty → Configure**, or choose
**Home Assistant** to use your interface language. The energy flow card and
six-slot Time of Use card support PT/ES/FR/DE and existing languages. The
configuration/options fields, supported control entity labels and Home Assistant
action labels are translated without changing existing entity unique IDs.

Both **SVG and PNG** brand assets are bundled in
`custom_components/deyecloud/brand/` (including high-resolution @2x PNGs).
They depict the DeyeCloud Pretty solar/cloud/inverter logo. Home Assistant
2026.3+ can serve local integration brands, but **HACS Marketplace may cache or
source icons from a separate catalog/CDN**; updating local assets does not
guarantee an immediate HACS listing refresh. After installing, restart Home
Assistant and refresh the browser cache to reload local branding.

## v2.8.8 — Choose Classic or Modern Time of Use design

Edit the **DeyeCloud Pretty Time Of Use** dashboard card and set its
**Layout** field to one of:

- **Classic (original):** Preserves the existing six-row spreadsheet-style
  layout, including the familiar Grid / Gen / Time / Power / Batt columns.
  This remains the **default** for all existing dashboards.
- **Modern (mobile friendly):** Uses six readable period panels with labelled
  Start / End, Power and Battery SOC fields, larger touch targets, and visible
  Grid charging / Generator charging checkboxes. The current time period is
  highlighted. The Save and Discard actions wrap comfortably on narrow screens.

If editing the YAML card configuration directly, use:

```yaml
type: custom:deyecloud-tou-card
layout: modern # or classic (default)
```

The layout is presentation-only: the card continues to submit only changed
fields, and the same TOU read-back verification and inverter protections apply.
Changing layout **does not** write any settings to your inverter.

## v2.8.9 — Optional Home Load comparison sensor

The **DeyeCloud Energy Flow** card can show one additional Home Assistant
power sensor beside the existing **Home Load** value. In the card
editor, choose **Additional home power sensor**, for example a Shelly EM
`sensor` with a power unit of W or kW. Its live HA state is displayed with
the entity friendly name and can be tapped to open entity details.

Example YAML:

```yaml
type: custom:deyecloud-energy-flow-card
secondary_load_entity: sensor.shelly_em_channel_1_current_power
```

This setting is **optional**, defaults to no second value, and does **not**
change the Deye main Home Load value, the flow lines, power-balance
calculations, daily totals or inverter controls. The additional entity is
updated whenever Home Assistant receives a new sensor state, independent of
Deye Cloud's polling interval. Sensors without a valid W/kW state show a dash.

**Important:** A Shelly EM installed on the mains/grid input can measure **net
grid flow**, not necessarily total home demand. Use its value for comparison,
not as an automatic replacement for the inverter's Home Load measurement.

### Battery runtime in the flow diagram

Enable **Show battery autonomy** in the card editor and set the battery capacity (kWh) and minimum SOC (%; default 20). A compact extension below the Battery node displays an approximate duration and target SOC while charging or discharging, based on the latest battery power and SOC. The estimate is hidden while idle or when required data is invalid. It assumes constant battery power and does not change inverter settings.

```yaml
show_battery_autonomy: true
battery_capacity_kwh: 16
minimum_soc: 20
```


## v2.8.14 — Inline current power and low-discharge estimate guard

The optional secondary home-power measurement (for example Shelly EM) now appears
as a **single-line pill directly below Home Load**, consistent with the battery
runtime pill. This keeps the core flow nodes aligned, including on mobile.

When **battery discharge is below 100 W**, the estimated time-to-reserve is
hidden because tiny standby loads produce misleadingly long estimates. The
battery's actual measured power and SOC remain visible. Charging estimates are
unaffected. This presentation-only change does not alter battery limits or
inverter settings.


## v2.8.15 — Right-aligned current power and low-power runtime guard

The optional Shelly/HA current-power pill is positioned **to the right of Home Load** in the third diagram column, in a compact one-line format. It no longer extends below the flow diagram and therefore avoids being clipped by the daily-energy section.

Battery runtime estimates are now hidden when **charging or discharging below 100 W**. This prevents implausible multi-day predictions based on tiny trickle power. Battery measurements and SOC remain visible; only the estimate badge is suppressed. No inverter controls or readings are changed.
