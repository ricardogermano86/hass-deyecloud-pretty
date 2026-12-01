// Adapted from maxbanton/hass-deye-cloud (MIT License), with attribution retained.
const SLOTS = 6;
const TOU_STRINGS = {
  en: {"layoutLabel":"Layout","layoutClassic":"Classic (original)","layoutModern":"Modern (mobile friendly)","period":"Period {n}","from":"From","to":"Until","active":"Active","unavailableControls":"Time Of Use controls are unavailable. Enable Remote Control under DeyeCloud Pretty Configure, then reload the integration.","waitingSchedule":"TOU switch detected, but its six-slot schedule is not available yet. Check the integration logs or run Read Settings.","title":"Time Of Use","grid":"Grid","gen":"Gen","time":"Time","power":"Power","batt":"Batt","gridCharge":"Grid charge","generatorCharge":"Generator charge","slotStart":"Slot {n} start","slotEnd":"Slot {n} end","slotPower":"Slot {n} power","slotSoc":"Slot {n} battery SOC","discard":"Discard","save":"Save","order":"Slot times must go in order.","example":"Enter times like {time}.","step":"Times must use {step}-minute steps.","required":"{name} requires a value.","negative":"{name} cannot be negative.","maxSoc":"Battery cannot exceed 100%.","unavailable":"Unavailable","off":"Off","oneChange":"1 change","manyChanges":"{n} changes","saving":"Saving {current} of {total}","submitted":"Submitted — awaiting Deye Cloud read-back","failed":"Write failed","partial":"({done} of {total} saved)","pending":"Submitted — awaiting Deye Cloud read-back","confirmed":"Confirmed by Deye Cloud","notApplied":"Not applied: Deye Cloud reports a different schedule","unverified":"Unverified: could not read back the schedule","device":"Inverter","editorTitle":"Title","editorHint":"Leave empty to use the first inverter found."},
  pt: {"layoutLabel":"Apresentação","layoutClassic":"Clássico (original)","layoutModern":"Moderno (telemóvel)","period":"Período {n}","from":"Início","to":"Fim","active":"Ativo","unavailableControls":"Os controlos de horário estão indisponíveis. Ative o controlo remoto na configuração do DeyeCloud Pretty e recarregue a integração.","waitingSchedule":"Foi encontrado o interruptor de horário, mas os seis períodos ainda não estão disponíveis. Consulte os registos ou execute Ler definições.","title":"Horário de utilização","grid":"Rede","gen":"Ger.","time":"Hora","power":"Potência","batt":"Bat.","gridCharge":"Carga da rede","generatorCharge":"Carga do gerador","slotStart":"Início do período {n}","slotEnd":"Fim do período {n}","slotPower":"Potência do período {n}","slotSoc":"SOC da bateria no período {n}","discard":"Descartar","save":"Guardar","order":"Os horários dos períodos têm de estar ordenados.","example":"Introduza uma hora como {time}.","step":"As horas têm de ser múltiplos de {step} minutos.","required":"{name}: indique um valor.","negative":"{name}: o valor não pode ser negativo.","maxSoc":"A bateria não pode exceder 100%.","unavailable":"Indisponível","off":"Desligado","oneChange":"1 alteração","manyChanges":"{n} alterações","saving":"A guardar {current} de {total}","submitted":"Enviado — a aguardar confirmação do Deye Cloud","failed":"Falha na gravação","partial":"({done} de {total} guardados)","pending":"Enviado — a aguardar leitura no Deye Cloud","confirmed":"Confirmado pelo Deye Cloud","notApplied":"Não aplicado: o Deye Cloud apresenta um horário diferente","unverified":"Não verificado: não foi possível ler o horário","device":"Inversor","editorTitle":"Título","editorHint":"Deixe em branco para utilizar o primeiro inversor encontrado."},
  es: {"layoutLabel":"Diseño","layoutClassic":"Clásico (original)","layoutModern":"Moderno (móvil)","period":"Periodo {n}","from":"Inicio","to":"Fin","active":"Activo","unavailableControls":"Los controles horarios no están disponibles. Activa el control remoto en DeyeCloud Pretty y recarga la integración.","waitingSchedule":"Se detectó el interruptor TOU, pero los seis periodos aún no están disponibles. Consulta los registros o usa Leer ajustes.","title":"Horario de uso","grid":"Red","gen":"Gen","time":"Hora","power":"Potencia","batt":"Bat.","gridCharge":"Carga de red","generatorCharge":"Carga del generador","slotStart":"Inicio del periodo {n}","slotEnd":"Fin del periodo {n}","slotPower":"Potencia del periodo {n}","slotSoc":"SOC de batería del periodo {n}","discard":"Descartar","save":"Guardar","order":"Los horarios de los periodos deben estar ordenados.","example":"Introduce una hora como {time}.","step":"Las horas deben ser múltiplos de {step} minutos.","required":"{name} necesita un valor.","negative":"{name} no puede ser negativo.","maxSoc":"La batería no puede superar el 100 %.","unavailable":"No disponible","off":"Apagado","oneChange":"1 cambio","manyChanges":"{n} cambios","saving":"Guardando {current} de {total}","submitted":"Enviado — esperando confirmación de Deye Cloud","failed":"Error al guardar","partial":"({done} de {total} guardados)","pending":"Enviado — esperando lectura de Deye Cloud","confirmed":"Confirmado por Deye Cloud","notApplied":"No aplicado: Deye Cloud informa de otro horario","unverified":"Sin verificar: no se pudo leer el horario","device":"Inversor","editorTitle":"Título","editorHint":"Déjalo vacío para usar el primer inversor encontrado."},
  fr: {"layoutLabel":"Présentation","layoutClassic":"Classique (original)","layoutModern":"Moderne (mobile)","period":"Plage {n}","from":"Début","to":"Fin","active":"Actif","unavailableControls":"Les commandes horaires sont indisponibles. Activez le contrôle à distance dans DeyeCloud Pretty puis rechargez l’intégration.","waitingSchedule":"L’interrupteur TOU est détecté, mais les six plages ne sont pas encore disponibles. Consultez les journaux ou lancez Lire les réglages.","title":"Plages horaires","grid":"Réseau","gen":"Gén.","time":"Heure","power":"Puissance","batt":"Bat.","gridCharge":"Charge réseau","generatorCharge":"Charge générateur","slotStart":"Début de la plage {n}","slotEnd":"Fin de la plage {n}","slotPower":"Puissance de la plage {n}","slotSoc":"SOC batterie de la plage {n}","discard":"Annuler","save":"Enregistrer","order":"Les horaires doivent être dans l’ordre.","example":"Saisissez une heure comme {time}.","step":"Les horaires doivent respecter des pas de {step} minutes.","required":"{name} nécessite une valeur.","negative":"{name} ne peut pas être négatif.","maxSoc":"La batterie ne peut pas dépasser 100 %.","unavailable":"Indisponible","off":"Arrêt","oneChange":"1 modification","manyChanges":"{n} modifications","saving":"Enregistrement {current} sur {total}","submitted":"Envoyé — en attente de confirmation Deye Cloud","failed":"Échec de l’écriture","partial":"({done} sur {total} enregistrés)","pending":"Envoyé — en attente de lecture Deye Cloud","confirmed":"Confirmé par Deye Cloud","notApplied":"Non appliqué : Deye Cloud indique un horaire différent","unverified":"Non vérifié : lecture de l’horaire impossible","device":"Onduleur","editorTitle":"Titre","editorHint":"Laissez vide pour utiliser le premier onduleur détecté."},
  de: {"layoutLabel":"Layout","layoutClassic":"Klassisch (Original)","layoutModern":"Modern (Mobilgerät)","period":"Zeitfenster {n}","from":"Beginn","to":"Ende","active":"Aktiv","unavailableControls":"Zeitsteuerung nicht verfügbar. Aktivieren Sie die Fernsteuerung unter DeyeCloud Pretty und laden Sie die Integration neu.","waitingSchedule":"TOU-Schalter gefunden, aber die sechs Zeitfenster sind noch nicht verfügbar. Prüfen Sie die Protokolle oder lesen Sie die Einstellungen aus.","title":"Zeitsteuerung","grid":"Netz","gen":"Gen.","time":"Zeit","power":"Leistung","batt":"Batt.","gridCharge":"Netzladung","generatorCharge":"Generatorladung","slotStart":"Beginn von Zeitfenster {n}","slotEnd":"Ende von Zeitfenster {n}","slotPower":"Leistung von Zeitfenster {n}","slotSoc":"Batterie-SOC von Zeitfenster {n}","discard":"Verwerfen","save":"Speichern","order":"Die Zeitfenster müssen chronologisch sortiert sein.","example":"Geben Sie eine Uhrzeit wie {time} ein.","step":"Uhrzeiten müssen in {step}-Minuten-Schritten liegen.","required":"{name} benötigt einen Wert.","negative":"{name} darf nicht negativ sein.","maxSoc":"Batterie darf 100 % nicht überschreiten.","unavailable":"Nicht verfügbar","off":"Aus","oneChange":"1 Änderung","manyChanges":"{n} Änderungen","saving":"Speichern {current} von {total}","submitted":"Gesendet — warte auf Deye-Cloud-Bestätigung","failed":"Schreiben fehlgeschlagen","partial":"({done} von {total} gespeichert)","pending":"Gesendet — warte auf Rückmeldung von Deye Cloud","confirmed":"Von Deye Cloud bestätigt","notApplied":"Nicht übernommen: Deye Cloud meldet einen anderen Zeitplan","unverified":"Nicht verifiziert: Zeitplan konnte nicht gelesen werden","device":"Wechselrichter","editorTitle":"Titel","editorHint":"Leer lassen, um den ersten gefundenen Wechselrichter zu verwenden."},
  ru: {"layoutLabel":"Вид","layoutClassic":"Классический (исходный)","layoutModern":"Современный (мобильный)","period":"Период {n}","from":"Начало","to":"Конец","active":"Активно","unavailableControls":"Управление расписанием недоступно. Включите удалённое управление в настройках DeyeCloud Pretty и перезагрузите интеграцию.","waitingSchedule":"Переключатель расписания найден, но шесть периодов ещё не загружены. Проверьте журнал или выполните «Прочитать настройки».","title":"Расписание заряда","grid":"Сеть","gen":"Ген.","time":"Время","power":"Мощность","batt":"АКБ","gridCharge":"Заряд от сети","generatorCharge":"Заряд от генератора","slotStart":"Начало периода {n}","slotEnd":"Конец периода {n}","slotPower":"Мощность периода {n}","slotSoc":"Целевой заряд АКБ периода {n}","discard":"Отменить","save":"Сохранить","order":"Периоды должны идти по порядку.","example":"Введите время, например {time}.","step":"Время должно быть кратно {step} минутам.","required":"Для поля «{name}» требуется значение.","negative":"Поле «{name}» не может быть отрицательным.","maxSoc":"Заряд АКБ не может превышать 100 %.","unavailable":"Недоступно","off":"Выключено","oneChange":"1 изменение","manyChanges":"Изменений: {n}","saving":"Сохранение {current} из {total}","submitted":"Отправлено — ожидание ответа Deye Cloud","failed":"Ошибка записи","partial":"(сохранено {done} из {total})","pending":"Отправлено — ожидание чтения Deye Cloud","confirmed":"Подтверждено Deye Cloud","notApplied":"Не применено: Deye Cloud сообщает другое расписание","unverified":"Не проверено: не удалось прочитать расписание","device":"Инвертор","editorTitle":"Заголовок","editorHint":"Оставьте пустым, чтобы использовать первый найденный инвертор."},
  vi: {"layoutLabel":"Bố cục","layoutClassic":"Cổ điển (gốc)","layoutModern":"Hiện đại (di động)","period":"Khung {n}","from":"Bắt đầu","to":"Kết thúc","active":"Đang hoạt động","unavailableControls":"Điều khiển lịch sử dụng điện không khả dụng. Hãy bật điều khiển từ xa trong cấu hình DeyeCloud Pretty rồi tải lại tích hợp.","waitingSchedule":"Đã tìm thấy công tắc lịch nhưng chưa tải được sáu khung giờ. Kiểm tra nhật ký hoặc dùng chức năng Đọc cài đặt.","title":"Lịch sử dụng điện","grid":"Lưới","gen":"Máy phát","time":"Giờ","power":"Công suất","batt":"Pin","gridCharge":"Sạc từ lưới","generatorCharge":"Sạc từ máy phát","slotStart":"Bắt đầu khung {n}","slotEnd":"Kết thúc khung {n}","slotPower":"Công suất khung {n}","slotSoc":"SOC pin khung {n}","discard":"Bỏ thay đổi","save":"Lưu","order":"Các khung giờ phải theo thứ tự tăng dần.","example":"Nhập giờ như {time}.","step":"Giờ phải theo bước {step} phút.","required":"{name} cần có giá trị.","negative":"{name} không được âm.","maxSoc":"SOC pin không được vượt quá 100%.","unavailable":"Không khả dụng","off":"Tắt","oneChange":"1 thay đổi","manyChanges":"{n} thay đổi","saving":"Đang lưu {current}/{total}","submitted":"Đã gửi — chờ Deye Cloud xác nhận","failed":"Ghi thất bại","partial":"(đã lưu {done}/{total})","pending":"Đã gửi — chờ đọc lại từ Deye Cloud","confirmed":"Deye Cloud đã xác nhận","notApplied":"Chưa áp dụng: Deye Cloud trả về lịch khác","unverified":"Chưa xác minh: không đọc lại được lịch","device":"Bộ biến tần","editorTitle":"Tiêu đề","editorHint":"Để trống để dùng bộ biến tần đầu tiên được tìm thấy."},
};
const touT = (hass, key, values = {}) => {
  const configured = Object.values(hass?.states || {}).find(
    (state) => state?.attributes?.deyecloud_card_language &&
      state.attributes.deyecloud_card_language !== "auto"
  )?.attributes?.deyecloud_card_language;
  const language = String(configured || hass?.language || hass?.locale?.language || document.documentElement?.lang || navigator.language || "en")
    .toLowerCase().split(/[-_]/)[0];
  const template = (TOU_STRINGS[language] || TOU_STRINGS.en)[key] || TOU_STRINGS.en[key] || key;
  return template.replace(/\{(\w+)\}/g, (_, name) => String(values[name] ?? ""));
};

const STYLE = `
  :host {
    --tou-cell-bg: var(--secondary-background-color, #f2f3f5);
    --tou-border: var(--divider-color, rgba(0, 0, 0, 0.12));
    --tou-accent: var(--primary-color, #03a9f4);
    display: block;
  }
  ha-card { padding: 16px; container-type: inline-size; }
  .slot-head, .field-caption, .toggle-text { display: none; }
  .field-wrap, .toggle-wrap { display: contents; }
  ha-card.modern { padding: 16px; }
  .modern .body { display: grid; gap: 10px; }
  .modern .thead { display: none; }
  .modern .row:not(.thead) {
    display: grid; margin: 0; padding: 12px;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px; align-items: stretch;
    border: 1px solid var(--tou-border); border-radius: 12px;
    background: color-mix(in srgb, var(--primary-text-color) 2%, var(--card-background-color, transparent));
  }
  .modern .row.active:not(.thead) {
    border-color: var(--tou-accent);
    background: color-mix(in srgb, var(--tou-accent) 8%, var(--card-background-color, transparent));
  }
  .modern .slot-head {
    order: 0;
    display: flex; grid-column: 1 / -1; align-items: center;
    justify-content: space-between; gap: 8px; padding-bottom: 4px;
    font-weight: 650; color: var(--primary-text-color);
  }
  .modern .slot-head .active-marker {
    font-size: 11px; font-weight: 650; color: var(--tou-accent);
  }
  .modern .field-wrap {
    order: 1;
    display: flex; flex-direction: column; min-width: 0; gap: 4px;
  }
  .modern .field-caption {
    display: block; font-size: 11px; color: var(--secondary-text-color);
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  }
  .modern input.cell {
    height: 42px; border-radius: 8px; font-size: 15px; padding: 0 8px;
  }
  .modern .toggle-wrap {
    order: 2;
    display: flex; align-items: center; gap: 10px; min-width: 0;
    padding: 8px; border: 1px solid var(--tou-border); border-radius: 9px;
    cursor: pointer; font-size: 12px; color: var(--secondary-text-color);
  }
  .modern .toggle-wrap input[type="checkbox"] { margin: 0; flex: 0 0 20px; }
  .modern .toggle-text { display: block; min-width: 0; }
  .modern .foot { flex-wrap: wrap; }
  .modern .status { flex-basis: 100%; line-height: 1.4; }
  .modern .foot button { flex: 1 1 0; }
  @container (max-width: 380px) {
    .modern .row:not(.thead) { gap: 8px; padding: 10px; }
    .modern .toggle-wrap { gap: 6px; padding: 6px; }
    .modern input.cell { height: 40px; }
  }
  .head {
    display: flex; align-items: center; gap: 10px;
    margin-bottom: 14px; cursor: pointer; user-select: none;
    font-size: 16px; font-weight: 500; color: var(--primary-text-color);
  }
  .head .name { flex: 1; }
  .head .state { font-size: 13px; font-weight: 400; color: var(--secondary-text-color); }
  .row {
    display: grid;
    grid-template-columns: 26px 26px minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1.1fr) minmax(0, 0.95fr);
    column-gap: 8px; align-items: center;
    padding: 3px 6px; margin: 0 -6px; border-radius: 8px;
  }
  .body.am-pm .row {
    grid-template-columns: 26px 26px minmax(0, 1.3fr) minmax(0, 1.3fr) minmax(0, 1fr) minmax(0, 0.8fr);
  }
  .row + .row { margin-top: 3px; }
  .row.active { background: color-mix(in srgb, var(--tou-accent) 10%, transparent); }
  .th {
    font-size: 12px; line-height: 16px; color: var(--secondary-text-color);
    text-align: center; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  }
  .th.time { grid-column: span 2; }
  .th.check { overflow: visible; text-overflow: clip; }
  .th .unit { opacity: 0.7; }
  .body.off .row:not(.thead) { opacity: 0.5; }
  input.cell {
    box-sizing: border-box; width: 100%; min-width: 0; height: 34px; margin: 0; padding: 0 4px;
    border: 1px solid var(--tou-border); border-radius: 6px;
    background: var(--tou-cell-bg); color: var(--primary-text-color);
    font: inherit; font-size: 14px; font-variant-numeric: tabular-nums; text-align: center;
    -moz-appearance: textfield; appearance: textfield;
  }
  input.cell::-webkit-inner-spin-button, input.cell::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }
  input.cell:focus { outline: 2px solid var(--tou-accent); outline-offset: -1px; }
  input.cell:disabled { opacity: 0.45; }
  input[type="checkbox"] {
    -webkit-appearance: none; appearance: none;
    box-sizing: border-box; width: 20px; height: 20px; margin: 0 auto; display: block;
    border: 2px solid var(--secondary-text-color); border-radius: 4px;
    background: transparent center / 14px 14px no-repeat; cursor: pointer;
  }
  input[type="checkbox"]:checked {
    border-color: var(--tou-accent); background-color: var(--tou-accent);
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M4 12.5l5 5L20 6.5' fill='none' stroke='white' stroke-width='3.2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
  }
  input[type="checkbox"]:focus-visible { outline: 2px solid var(--tou-accent); outline-offset: 2px; }
  .head input[type="checkbox"] { margin: 0; }
  input[type="checkbox"]:disabled { cursor: default; opacity: 0.45; }
  input.cell.dirty {
    border-color: var(--tou-accent) !important;
    background: color-mix(in srgb, var(--tou-accent) 14%, var(--tou-cell-bg)) !important;
  }
  input[type="checkbox"].dirty { outline: 2px solid var(--tou-accent); outline-offset: 2px; border-radius: 3px; }
  .pending { opacity: 0.6; }
  input.cell.invalid {
    border-color: var(--error-color, #db4437) !important;
    background: color-mix(in srgb, var(--error-color, #db4437) 14%, var(--tou-cell-bg)) !important;
  }
  .foot { display: flex; align-items: center; gap: 8px; margin-top: 14px; min-height: 36px; }
  .status { flex: 1; min-width: 0; font-size: 13px; color: var(--secondary-text-color); }
  .status.error { color: var(--error-color, #db4437); }
  button {
    height: 36px; padding: 0 16px; border-radius: 18px; cursor: pointer;
    font: inherit; font-size: 14px; font-weight: 500;
    border: 1px solid var(--tou-border); background: transparent; color: var(--primary-text-color);
  }
  button.save { border-color: var(--tou-accent); background: var(--tou-accent); color: var(--text-primary-color, #fff); }
  button:disabled { cursor: default; opacity: 0.4; }
  .note { font-size: 13px; color: var(--secondary-text-color); }
  @container (max-width: 380px) {
    ha-card { padding: 12px; }
    .row { column-gap: 5px; grid-template-columns: 26px 26px minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1.1fr) minmax(0, 0.95fr); }
    .th { font-size: 11px; }
    .body.am-pm input.cell[data-key^="time"] { font-size: 12px; padding: 0 1px; }
    input.cell { font-size: 13px; height: 32px; padding: 0 2px; }
    button { padding: 0 12px; }
  }
`;

const toMinutes = (text) => {
  const m = String(text ?? "").trim().match(/^(\d{1,2}):?(\d{2})(?::\d{2})?$/);
  if (!m || Number(m[1]) > 23 || Number(m[2]) > 59) return null;
  return Number(m[1]) * 60 + Number(m[2]);
};

const formatTime = (minutes) =>
  `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

const displayTime = (minutes, amPm) => {
  if (!amPm) return formatTime(minutes);
  const hour = Math.floor(minutes / 60);
  return `${hour % 12 || 12}:${String(minutes % 60).padStart(2, "0")} ${hour < 12 ? "AM" : "PM"}`;
};

const parseInput = (text) => {
  const m = String(text ?? "").trim().match(/^(\d{1,2})(?::?(\d{2}))?\s*([ap])\.?\s*m?\.?$/i);
  if (!m) return toMinutes(text);
  const hour = Number(m[1]);
  const minute = Number(m[2] ?? 0);
  if (hour < 1 || hour > 12 || minute > 59) return null;
  return ((hour % 12) + (m[3].toLowerCase() === "p" ? 12 : 0)) * 60 + minute;
};

// Same rule as the Home Assistant frontend, so the card matches the user's
// profile setting rather than the browser's time input locale.
const usesAmPm = (locale) => {
  const format = locale?.time_format;
  if (!format || format === "language" || format === "system") {
    const lang = format === "system" ? undefined : locale?.language;
    try {
      return new Date("January 1, 2023 22:00:00").toLocaleString(lang).includes("10");
    } catch (e) {
      return false;
    }
  }
  return format === "am_pm";
};

const sameValue = (a, b) => (typeof a === "number" && typeof b === "number" ? Math.abs(a - b) < 1e-9 : a === b);

const h = (tag, attrs = {}, ...children) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "class") el.className = v;
    else if (k === "text") el.textContent = v;
    else el.setAttribute(k, v);
  }
  el.append(...children);
  return el;
};

const checkbox = (key, label) => h("input", { type: "checkbox", "data-key": key, "aria-label": label });

const cell = (type, key, label) =>
  h("input", {
    class: "cell", type, "data-key": key, "aria-label": label,
    inputmode: "numeric", autocomplete: "off",
    ...(type === "time" ? { type: "text", maxlength: "8" } : {}),
  });

const FIELDS = ["time", "power", "batt", "grid_charge", "gen"];

/**
 * Builds the card for one integration. ``adapter``:
 *   domain        integration domain; its devices, TOU switch and set_tou_schedule action
 *   type, name, description, documentationURL   card picker entry
 *   readSchedule  turns the switch's ``schedule`` attribute into six slots of
 *                 {time: "HH:MM", power, batt, grid_charge, gen}
 *   pendingMs     how long a saved value is shown before the integration reports it
 *   minuteStep    optional; slot times must fall on this many minutes
 */
export function defineTouCard(adapter) {
  if (customElements.get(adapter.type)) return;

  const scheduleOf = (hass, entityId) => {
    const raw = hass.states[entityId]?.attributes?.schedule;
    return Array.isArray(raw) ? adapter.readSchedule(raw) : null;
  };

  // Discover TOU switches even before Deye Cloud has returned the six-slot table.
  const touSwitches = (hass, device) => {
    const registry = Object.values(hass.entities || {});
    return Object.entries(hass.states || {})
      .filter(([id, state]) => {
        if (!id.startsWith("switch.")) return false;
        if (state.attributes?.control_key !== "time_of_use") return false;
        const entry = registry.find(e => e.entity_id === id);
        return !device || entry?.device_id === device;
      })
      .map(([entity_id]) => ({
        entity_id,
        device_id: registry.find(e => e.entity_id === entity_id)?.device_id,
      }));
  };

  class TouCard extends HTMLElement {
    constructor() {
      super();
      this._draft = new Map();
      this._pending = new Map();
      this._saving = false;
      this._status = "";
      this._error = false;
      this._preview = false;
    }

    static getStubConfig(hass) {
      const [entry] = touSwitches(hass);
      return entry ? { device: entry.device_id } : {};
    }

    static getConfigForm() {
      return {
        schema: [
          { name: "device", selector: { device: { integration: adapter.domain } } },
          { name: "title", selector: { text: {} } },
          { name: "layout", selector: { select: { mode: "dropdown", options: [
            { value: "classic", label: touT(null, "layoutClassic") },
            { value: "modern", label: touT(null, "layoutModern") },
          ] } } },
        ],
        computeLabel: (field) => ({
          device: touT(null, "device"), title: touT(null, "editorTitle"),
          layout: touT(null, "layoutLabel"),
        })[field.name],
        computeHelper: (field) =>
          field.name === "device" ? touT(null, "editorHint") : undefined,
      };
    }

    setConfig(config) {
      if (!config || typeof config !== "object") throw new Error("Invalid configuration");
      for (const key of ["device", "title"]) {
        if (config[key] !== undefined && typeof config[key] !== "string") {
          throw new Error(`"${key}" has to be text`);
        }
      }
      if (config.layout !== undefined && !["classic", "modern"].includes(config.layout)) {
        throw new Error('layout must be "classic" or "modern"');
      }
      this._config = { layout: "classic", ...config };
      this._entityId = undefined;
      this._draft.clear();
      this._pending.clear();
      if (this._hass) this.hass = this._hass;
    }

    // Set by the card editor; the preview there must not write to the inverter.
    set preview(value) {
      this._preview = !!value;
      this._sync();
    }

    getCardSize() {
      return 7;
    }

    getGridOptions() {
      return { columns: 12, min_columns: 6 };
    }

    set hass(hass) {
      const oldLanguage = this._language;
      this._hass = hass;
      const configured = Object.values(hass?.states || {}).find(
        (state) => state?.attributes?.deyecloud_card_language &&
          state.attributes.deyecloud_card_language !== "auto"
      )?.attributes?.deyecloud_card_language;
      this._language = String(configured || hass?.language || hass?.locale?.language || "en")
        .split(/[-_]/)[0].toLowerCase();
      const [entry] = touSwitches(hass, this._config?.device);
      const ready = !!(entry?.entity_id && scheduleOf(hass, entry.entity_id));
      if ((entry?.entity_id ?? null) !== this._entityId || ready !== this._scheduleReady || oldLanguage !== this._language) {
        this._scheduleReady = ready;
        this._entityId = entry?.entity_id ?? null;
        this._deviceId = entry?.device_id ?? null;
        this._build();
      }
      this._sync();
    }

    _t(key, values = {}) { return touT(this._hass, key, values); }

    _current(key) {
      if (key === "tou") {
        const state = this._hass.states[this._entityId]?.state;
        return state === "on" ? true : state === "off" ? false : undefined;
      }
      const slots = scheduleOf(this._hass, this._entityId);
      const [field, index] = key.split(":");
      return slots?.[Number(index)]?.[field] ?? undefined;
    }

    _shown(key) {
      if (this._draft.has(key)) return this._draft.get(key);
      if (this._pending.has(key)) return this._pending.get(key).value;
      return this._current(key);
    }

    _build() {
      const root = this.shadowRoot || this.attachShadow({ mode: "open" });
      const card = h("ha-card", { class: this._config.layout === "modern" ? "modern" : "classic" });
      root.replaceChildren(h("style", { text: STYLE }), card);
      this._els = new Map();
      this._rows = [];
      this._ready = false;
      this._draft.clear();
      this._pending.clear();

      if (!this._entityId) {
        card.append(h("div", { class: "note", text: this._t("unavailableControls") }));
        return;
      }

      if (!scheduleOf(this._hass, this._entityId)) {
        card.append(h("div", { class: "note", text: this._t("waitingSchedule") }));
        return;
      }
      this._stateEl = h("span", { class: "state" });
      card.append(
        h("label", { class: "head" },
          checkbox("tou", this._t("title")),
          h("span", { class: "name", text: this._config.title || this._t("title") }),
          this._stateEl),
      );

      const unit = (text) => h("span", { class: "unit", text });
      this._body = h("div", { class: "body" },
        h("div", { class: "row thead" },
          h("div", { class: "th check", title: this._t("gridCharge"), text: this._t("grid") }),
          h("div", { class: "th check", title: this._t("generatorCharge"), text: this._t("gen") }),
          h("div", { class: "th time", text: this._t("time") }),
          h("div", { class: "th" }, this._t("power") + " ", unit("W")),
          h("div", { class: "th" }, this._t("batt") + " ", unit("%"))));
      for (let i = 0; i < SLOTS; i++) {
        const n = i + 1;
        const fieldWrap = (label, input) => h("label", { class: "field-wrap" },
          h("span", { class: "field-caption", text: label }), input);
        const toggleWrap = (label, input) => h("label", { class: "toggle-wrap" },
          input, h("span", { class: "toggle-text", text: label }));
        const row = h("div", { class: "row" },
          h("div", { class: "slot-head" },
            h("span", { text: this._t("period", {n}) }),
            h("span", { class: "active-marker" })),
          toggleWrap(this._t("gridCharge"),
            checkbox(`grid_charge:${i}`, this._t("slotStart", {n}) + " · " + this._t("gridCharge"))),
          toggleWrap(this._t("generatorCharge"),
            checkbox(`gen:${i}`, this._t("slotStart", {n}) + " · " + this._t("generatorCharge"))),
          fieldWrap(this._t("from"), cell("time", `time:${i}`, this._t("slotStart", {n}))),
          fieldWrap(this._t("to"), cell("time", `time:${n % SLOTS}`, this._t("slotEnd", {n}))),
          fieldWrap(this._t("power") + " (W)", cell("number", `power:${i}`, this._t("slotPower", {n}))),
          fieldWrap(this._t("batt") + " (%)", cell("number", `batt:${i}`, this._t("slotSoc", {n}))));
        this._body.append(row);
        this._rows.push(row);
      }
      card.append(this._body);

      this._statusEl = h("div", { class: "status", role: "status" });
      this._discardBtn = h("button", { class: "discard", type: "button", text: this._t("discard") });
      this._saveBtn = h("button", { class: "save", type: "button", text: this._t("save") });
      this._discardBtn.addEventListener("click", () => this._discard());
      this._saveBtn.addEventListener("click", () => this._save());
      card.append(h("div", { class: "foot" }, this._statusEl, this._discardBtn, this._saveBtn));

      for (const el of card.querySelectorAll("[data-key]")) {
        const key = el.dataset.key;
        if (!this._els.has(key)) this._els.set(key, []);
        this._els.get(key).push(el);
        const bool = el.type === "checkbox";
        el.addEventListener(bool ? "change" : "input", () => this._edit(key, el));
        if (key.startsWith("time")) el.addEventListener("blur", () => setTimeout(() => this._sync()));
      }
      this._ready = true;
    }

    _edit(key, el) {
      let value;
      if (el.type === "checkbox") value = el.checked;
      else if (key.startsWith("time")) {
        const minutes = parseInput(el.value);
        value = minutes === null ? el.value.trim() : formatTime(minutes);
      } else value = el.value === "" ? undefined : Number(el.value);
      const current = this._current(key);
      if (value !== undefined && current !== undefined && sameValue(value, current)) this._draft.delete(key);
      else this._draft.set(key, value);
      if (!this._saving) {
        this._status = "";
        this._error = false;
      }
      this._sync();
    }

    _discard() {
      this._draft.clear();
      this._status = "";
      this._error = false;
      this._sync();
    }

    _invalid() {
      const bad = new Map();
      const order = this._t("order");
      const times = [];
      for (let i = 0; i < SLOTS; i++) times.push(toMinutes(this._shown(`time:${i}`)));
      for (let i = 0; i < SLOTS; i++) {
        if (times[i] === null) {
          if (this._draft.has(`time:${i}`)) {
            bad.set(`time:${i}`, this._t("example", {time: displayTime(330, usesAmPm(this._hass.locale))}));
          }
        } else if (adapter.minuteStep && times[i] % adapter.minuteStep) {
          bad.set(`time:${i}`, this._t("step", {step: adapter.minuteStep}));
        } else if (i > 0 && times[i - 1] !== null && times[i] <= times[i - 1]) {
          bad.set(`time:${i}`, order);
          bad.set(`time:${i - 1}`, order);
        }
      }
      for (const [key, v] of this._draft) {
        const [field] = key.split(":");
        if (field !== "power" && field !== "batt") continue;
        const name = this._t(field === "batt" ? "batt" : "power");
        if (v === undefined || !Number.isFinite(v)) bad.set(key, this._t("required", {name}));
        else if (v < 0) bad.set(key, this._t("negative", {name}));
        else if (field === "batt" && v > 100) bad.set(key, this._t("maxSoc"));
      }
      return bad;
    }

    _activeSlot() {
      const times = [];
      for (let i = 0; i < SLOTS; i++) {
        const t = toMinutes(this._current(`time:${i}`));
        if (t === null) return -1;
        times.push(t);
      }
      let now;
      try {
        now = toMinutes(
          new Intl.DateTimeFormat("en-GB", {
            hour: "2-digit", minute: "2-digit", hourCycle: "h23",
            timeZone: this._hass.config?.time_zone,
          }).format(new Date()),
        );
      } catch (e) {
        const d = new Date();
        now = d.getHours() * 60 + d.getMinutes();
      }
      let active = -1;
      let best = -1;
      times.forEach((t, i) => {
        if (t <= now && t > best) {
          best = t;
          active = i;
        }
      });
      if (active === -1) active = times.indexOf(Math.max(...times));
      return active;
    }

    _sync() {
      if (!this._hass || !this._ready) return;
      const now = Date.now();
      for (const [key, p] of this._pending) {
        const current = this._current(key);
        if (now > p.until || (current !== undefined && sameValue(current, p.value))) this._pending.delete(key);
      }

      const state = this._hass.states[this._entityId];
      const unavailable = !state || state.state === "unavailable";
      const known = !!scheduleOf(this._hass, this._entityId);
      const invalid = this._invalid();
      const focused = this.shadowRoot.activeElement;
      const amPm = usesAmPm(this._hass.locale);
      this._body.classList.toggle("am-pm", amPm);
      const locked = unavailable || this._saving || this._preview;

      for (const [key, els] of this._els) {
        const value = this._shown(key);
        for (const el of els) {
          if (el.type === "checkbox") el.checked = !!value;
          else if (key.startsWith("time")) {
            const minutes = toMinutes(value);
            if (el !== focused) el.value = minutes === null ? value ?? "" : displayTime(minutes, amPm);
            el.inputMode = amPm ? "text" : "numeric";
            el.placeholder = amPm ? "12:00 AM" : "00:00";
          } else if (el !== focused) el.value = value === undefined ? "" : String(value);
          if (key.startsWith("batt")) el.max = 100;
          el.min = 0;
          el.disabled = locked || (key !== "tou" && !known);
          el.classList.toggle("dirty", this._draft.has(key));
          el.classList.toggle("pending", this._pending.has(key));
          el.classList.toggle("invalid", invalid.has(key));
          el.title = invalid.get(key) || (unavailable ? this._t("unavailable") : "");
        }
      }

      const touOn = this._shown("tou");
      this._body.classList.toggle("off", touOn === false);
      this._stateEl.textContent = unavailable ? this._t("unavailable") : touOn === false ? this._t("off") : "";

      const active = touOn === false ? -1 : this._activeSlot();
      this._rows.forEach((row, i) => {
        row.classList.toggle("active", i === active);
        const marker = row.querySelector(".active-marker");
        if (marker) marker.textContent = i === active ? this._t("active") : "";
      });

      const changes = this._draft.size;
      let status = this._status;
      let error = this._error;
      // Display the translated result of Deye Cloud's subsequent read-back,
      // not a misleading generic "Saved" status after an accepted order.
      if (!this._saving && changes === 0) {
        const verification = this._hass.states[this._entityId]?.attributes?.tou_verification;
        const messageKey = {
          pending: "pending",
          confirmed: "confirmed",
          not_applied: "notApplied",
          unverified: "unverified",
        }[verification];
        if (messageKey) {
          status = this._t(messageKey);
          error = verification === "not_applied" || verification === "unverified";
        }
      }
      if (!status && invalid.size) {
        status = invalid.values().next().value;
        error = true;
      } else if (!status && changes) {
        status = changes === 1 ? this._t("oneChange") : this._t("manyChanges", {n: changes});
      }
      this._statusEl.textContent = status;
      this._statusEl.classList.toggle("error", error);
      this._saveBtn.disabled = locked || !changes || invalid.size > 0;
      this._discardBtn.disabled = this._saving || !changes;
    }

    // Only edited fields are sent; the integration keeps the rest as the inverter
    // holds them at write time, so a change made on the inverter since the last
    // update is not undone.
    _slots(keys) {
      const slots = Array.from({ length: SLOTS }, () => ({}));
      for (const key of keys) {
        const [field, index] = key.split(":");
        slots[Number(index)][field] = this._draft.get(key);
      }
      return slots;
    }

    _steps() {
      const slotKeys = [...this._draft.keys()].filter((key) => key !== "tou");
      const steps = [];
      if (slotKeys.length) {
        const data = { slots: this._slots(slotKeys) };
        if (this._deviceId) data.device_id = this._deviceId;
        steps.push({
          keys: slotKeys,
          run: () => this._hass.callService(adapter.domain, "set_tou_schedule", data),
        });
      }
      if (this._draft.has("tou")) {
        const on = this._draft.get("tou");
        steps.push({
          keys: ["tou"],
          run: () =>
            this._hass.callService("switch", on ? "turn_on" : "turn_off", {}, { entity_id: this._entityId }),
        });
      }
      return steps;
    }

    async _save() {
      if (this._saving || this._preview || !this._draft.size || this._invalid().size) return;
      const steps = this._steps();
      this._saving = true;
      this._error = false;
      let done = 0;
      try {
        for (const step of steps) {
          this._status = this._t("saving", {current: done + 1, total: steps.length});
          this._sync();
          const values = step.keys.map((key) => this._draft.get(key));
          await step.run();
          step.keys.forEach((key, i) => {
            this._draft.delete(key);
            this._pending.set(key, { value: values[i], until: Date.now() + adapter.pendingMs });
          });
          done++;
        }
        this._status = this._t("submitted");
      } catch (err) {
        this._status = `${err?.message || this._t("failed")}${done ? " " + this._t("partial", {done, total: steps.length}) : ""}`;
        this._error = true;
      } finally {
        this._saving = false;
        this._sync();
      }
      if (!this._error) {
        setTimeout(() => {
          if (this._status === this._t("submitted")) {
            this._status = "";
            this._sync();
          }
        }, 4000);
      }
    }
  }

  customElements.define(adapter.type, TouCard);
  window.customCards = window.customCards || [];
  window.customCards.push({
    type: adapter.type,
    name: adapter.name,
    description: adapter.description,
    documentationURL: adapter.documentationURL,
    preview: true,
  });
}
