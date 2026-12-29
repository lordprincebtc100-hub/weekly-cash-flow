import { calculate } from "./engine.js";

export const scenario = "All receipts arrive one week late. Final receipts fall outside the forecast";

// Evaluate on copies so the editable forecast and pinned results stay intact.
export function stress(settings, entries) {
  const options = settings.slice();
  const rows = entries.map(row => row.slice());
  for (let i = rows.length - 1; i >= 0; i--) rows[i][0] = i ? rows[i - 1][0] : 0;
  return calculate(options, rows);
}

const format = "weekly-cash-flow/v1";
export function encode(options, rows, labels) {
  return JSON.stringify({ format, options, rows, labels }, null, 2);
}

export function decode(text) {
  const data = JSON.parse(text);
  if (data?.format !== format) throw Error("Choose a plan saved by this calculator.");
  const { options, rows, labels } = data;
  const valid = value => typeof value === "string" && value.length <= 30 && !/[\r\n]/.test(value);
  if (!Array.isArray(options) || !options.every(valid) ||
      !Array.isArray(rows) || !rows.every(row => Array.isArray(row) && row.every(valid)) ||
      !Array.isArray(labels) || labels.length !== rows.length ||
      !labels.every(s => typeof s === "string" && s.length <= 45 && !/[\x00-\x1f]/.test(s)))
    throw Error("Invalid plan fields.");
  calculate(options, rows);
  // The calculator accepts surrounding spaces in pasted numeric fields.
  // Normalise them when reopening older plans as well.
  return [options.map(s => s.trim()), rows.map(row => row.map(s => s.trim())), labels];
}
