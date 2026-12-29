export const settings = [
  ["Opening cash", "2", 0.0, 100000000.0],
  ["Minimum reserve", "2", 0.0, 100000000.0],
];
export const columns = [
  ["Cash in", "2", 0.0, 100000000.0],
  ["Cash out", "2", 0.0, 100000000.0],
];
export const example = [
  [1200, 500],
  [
    [300, 850],
    [100, 600],
    [1500, 400],
  ],
  ["Week 1", "Week 2", "Week 3"],
];
const decimal = (n) =>
  (n / 100).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
const money = decimal;

// Parse fixed precision fields from text to avoid floating point input rounding.
function parse(value, [label, precision, min, max]) {
  if (typeof value !== "string" && typeof value !== "number")
    throw Error(label + " is required.");
  const text = String(value).trim();
  if (precision === "time") {
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(text))
      throw Error("Enter an appointment time.");
    return Number(text.slice(0, 2)) * 60 + Number(text.slice(3));
  }
  const [whole, fraction = ""] = text.split(".");
  if (
    text.length > 30 ||
    !/^\d+(?:\.\d+)?$/.test(text) ||
    fraction.length > Number(precision) ||
    Number(text) < min ||
    Number(text) > max
  )
    throw Error(
      label +
        " must be " +
        min +
        " to " +
        max +
        " with up to " +
        precision +
        " decimal places.",
    );
  return Number(whole + fraction.padEnd(Number(precision), "0"));
}
export function calculate(inputs, entries) {
  if (!Array.isArray(entries) || entries.length < 1 || entries.length > 50)
    throw Error("Include 1 to 50 rows.");
  if (!Array.isArray(inputs) || inputs.length !== settings.length)
    throw Error("Check the plan settings.");
  const [goal, second] = settings.map((field, i) => parse(inputs[i], field));
  const rows = Array.from(entries, (row, i) => {
    if (!Array.isArray(row) || row.length !== columns.length)
      throw Error("Check fields in row " + (i + 1));
    try {
      return columns.map((field, j) => parse(row[j], field));
    } catch (e) {
      throw Error("Row " + (i + 1) + ": " + e.message);
    }
  });
  let balance = goal,
    low = goal,
    timingLow = goal,
    first = goal < second ? "Opening balance" : "",
    firstTiming = first;
  const lines = rows.map(([income, expense], i) => {
    // With only weekly totals, all payments before receipts gives a
    // conservative lower bound, not a prediction of the actual daily balance.
    const beforeReceipts = balance - expense;
    timingLow = Math.min(timingLow, beforeReceipts);
    if (beforeReceipts < second && !firstTiming)
      firstTiming = "Week " + (i + 1);
    const timingGap = Math.max(0, second - beforeReceipts);
    balance += income - expense;
    low = Math.min(low, balance);
    if (balance < second && !first) first = "Week " + (i + 1);
    return [
      balance < second ? "Below reserve at week end" : "Reserve covered at week end",
      "Net change " + money(income - expense) +
        " · Possible pre-receipt low " + money(beforeReceipts) +
        (timingGap ? " · Possible timing gap " + money(timingGap) : " · No timing gap"),
      money(balance),
    ];
  });
  return [
    money(Math.max(0, second - low)),
    "Extra cash needed at opening or week end",
    lines,
    (first ? "First shortfall at " + first : "Reserve covered at opening and every week end") +
      " · Closing cash " +
      money(balance) +
      " · If all weekly payments precede receipts, possible reserve gap " +
      money(Math.max(0, second - timingLow)) +
      (firstTiming ? " (first possible shortfall at " + firstTiming + ")" : " (reserve still covered)"),
  ];
}
