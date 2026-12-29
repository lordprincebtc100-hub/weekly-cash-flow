import { settings, columns, example, calculate } from "./engine.js";
const find = (s) => document.querySelector(s);
const entries = find("#entries"),
  result = find("#result"),
  error = find("[role=alert]"),
  print = find("#print");
function element(tag, text = "") {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}
function field([label, precision], value = "") {
  const container = element("label", label),
    input = element("input");
  if (precision === "time") input.type = "time";
  else if (precision === "label") {
    input.maxLength = 45;
    input.placeholder = "Optional";
    input.spellcheck = false;
  } else {
    input.inputMode = precision === "0" ? "numeric" : "decimal";
    input.placeholder = precision === "0" ? "0" : "0.00";
  }
  if (precision !== "label") {
    input.required = true;
    input.maxLength = 30;
  }
  input.value = value;
  container.append(input);
  return container;
}
function dirty() {
  Array.from(entries.children).forEach((row, i) => {
    row.querySelector("legend").textContent = "Row " + (i + 1);
    row
      .querySelector("button")
      .setAttribute("aria-label", "Remove row " + (i + 1));
  });
  result.textContent =
    "Enter your details and select Calculate, or try the example.";
  error.textContent = "";
  print.hidden = true;
  find("#pin").hidden = true;
  find("#add").disabled = entries.childElementCount >= 50;
}
function add(values = [], title = "") {
  if (entries.childElementCount >= 50) return;
  const row = element("fieldset"),
    remove = element("button", "Remove");
  remove.type = "button";
  remove.onclick = () => {
    const next = row.nextElementSibling || row.previousElementSibling;
    row.remove();
    if (!entries.childElementCount) add();
    (next || entries.firstElementChild).querySelector("input").focus();
    dirty();
  };
  row.append(
    element("legend"),
    field(["Label", "label"], title),
    ...columns.map((col, i) => field(col, values[i])),
    remove,
  );
  entries.append(row);
  dirty();
}
function reset(data = [[], [[]], []]) {
  const [options, values, names] = data;
  find("#settings").replaceChildren(
    ...settings.map((v, i) => field(v, options[i])),
  );
  entries.replaceChildren();
  values.forEach((v, i) => add(v, names[i]));
}
function read(node) {
  return Array.from(node.querySelectorAll("input"), (i) => i.value);
}
function show() {
  dirty();
  try {
    const rows = Array.from(entries.children, read);
    const [value, label, items, summary] = calculate(
      read(find("#settings")),
      rows.map((r) => r.slice(1)),
    );
    result.replaceChildren(element("small", label), element("strong", value));
    if (summary) result.append(element("p", summary));
    items.forEach(([status, note, amount], i) => {
      const line = element("section");
      line.append(
        element("b", rows[i][0].trim() || "Row " + (i + 1)),
        element("div", status + " · " + amount),
        element("small", note),
      );
      result.append(line);
    });
    const current = describeInputs();
    current.id = "currentInputs";
    result.prepend(current);
    print.hidden = false;
    find("#pin").hidden = false;
  } catch (e) {
    error.textContent = e.message;
    error.focus();
    result.textContent = "Check the highlighted message before continuing.";
  }
}
find("form").onsubmit = (e) => {
  e.preventDefault();
  show();
};
find("form").oninput = dirty;
find("#add").onclick = () => {
  add();
  entries.lastElementChild.querySelector("input").focus();
};
function replace(data) {
  if (
    (!find("#comparison").hidden ||
      [...document.querySelectorAll("input")].some((i) => i.value)) &&
    !confirm("Replace all entries and remove any pinned plan?")
  )
    return false;
  clearPinned();
  reset(data);
  return true;
}
find("#sample").onclick = () => {
  if (replace(example)) show();
};
find("#clear").onclick = () => replace();
print.onclick = () => window.print();
reset();

function clearPinned() {
  find("#comparison").hidden = true;
  find("#snapshot").replaceChildren();
  find("#pin").textContent = "Pin for comparison";
}
function describeInputs() {
  const settingsText = read(find("#settings"))
    .map((v, i) => settings[i][0] + " = " + v)
    .join(" · ");
  const inputs = Array.from(entries.children, (row, i) => {
    const [name, ...values] = read(row);
    return element(
      "li",
      (name || "Row " + (i + 1)) +
        " — " +
        values.map((v, j) => columns[j][0] + " = " + v).join(", "),
    );
  });
  const list = element("ol");
  list.append(...inputs);
  const inputsBlock = element("div");
  inputsBlock.append(element("p", settingsText), list);
  return inputsBlock;
}
find("#pin").onclick = () => {
  find("#snapshot").replaceChildren(
    ...Array.from(result.children, (node) => {
      const copy = node.cloneNode(true);
      copy.removeAttribute("id");
      return copy;
    }),
  );
  find("#comparison").hidden = false;
  find("#pin").textContent = "Replace pinned plan";
};
find("#unpin").onclick = clearPinned;

find("#boot").remove();
