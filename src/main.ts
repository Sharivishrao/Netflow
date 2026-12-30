import "./styles.css";
import {
  activities,
  limits,
  preset,
  scenarios,
  simulate,
  type Scenario,
  type Building,
} from "./model";
import { propose, type Strategy } from "./planner";
import { $, decorate } from "./ui/common";
import { mountMap } from "./ui/map";
import { renderMetrics } from "./ui/metrics";
import { renderPlan, renderReport, download } from "./ui/report";

let scenario: Scenario = "Typical day";
let buildings = preset(scenario);
let selected = 1;
let previous: Building[] | undefined;
const building = $<HTMLSelectElement>("building");
const strategy = $<HTMLSelectElement>("strategy");
const price = $<HTMLInputElement>("price");
const currentStrategy = () => strategy.value as Strategy;
const sliders = {
  users: $<HTMLInputElement>("users"),
  capacity: $<HTMLInputElement>("capacity"),
};

function loadPreset(next: Scenario) {
  scenario = next;
  buildings = preset(next);
  previous = undefined;
  render();
}

function select(index: number) {
  selected = index;
  render();
}

function update(change: Partial<Building>) {
  buildings[selected] = { ...buildings[selected], ...change };
  previous = undefined;
  render();
}

function buttonGroup<T extends string>(
  id: string,
  values: readonly T[],
  onClick: (value: T) => void,
  caption?: (value: T) => string,
) {
  const buttons = values.map((value) => {
    const button = document.createElement("button");
    button.textContent = value;
    if (caption) {
      const small = document.createElement("small");
      small.textContent = caption(value);
      button.append(small);
    }
    button.onclick = () => onClick(value);
    $(id).append(button);
    return button;
  });
  return (active: T) =>
    buttons.forEach((button, i) => {
      button.classList.toggle("active", values[i] === active);
      button.setAttribute("aria-pressed", String(values[i] === active));
    });
}

decorate();
const renderMap = mountMap(select);
const showScenario = buttonGroup("scenarios", scenarios, loadPreset);
const showActivity = buttonGroup(
  "activities",
  Object.keys(activities) as (keyof typeof activities)[],
  (activity) => update({ activity }),
  (a) => activities[a] + " Mbps",
);

buildings.forEach((b, i) => building.add(new Option(b.name, String(i))));
building.onchange = () => select(building.selectedIndex);
for (const key of ["users", "capacity"] as const) {
  const input = sliders[key];
  Object.assign(input, limits[key]);
  input.oninput = () => update({ [key]: input.valueAsNumber });
}
$("rows").onclick = (event) => {
  const index = (event.target as HTMLElement).closest("button")?.dataset.index;
  if (index !== undefined) {
    select(Number(index));
    building.focus();
  }
};
$("reset").onclick = () => {
  selected = 1;
  strategy.value = "balance";
  price.value = price.defaultValue;
  loadPreset("Typical day");
};
$("export").onclick = () => download(buildings.map(simulate));
strategy.onchange = price.oninput = () =>
  renderPlan(buildings.map(simulate), currentStrategy(), !!previous);
$("apply").onclick = () => {
  const plan = propose(buildings.map(simulate), currentStrategy());
  previous = buildings;
  buildings = buildings.map((b, i) => ({
    ...b,
    capacity: plan.after[i].capacity,
  }));
  render();
  $("undo").focus();
};
$("undo").onclick = () => {
  if (!previous) return;
  buildings = previous;
  previous = undefined;
  render();
  strategy.focus();
};

function render() {
  const rows = buildings.map(simulate);
  const row = rows[selected];
  building.selectedIndex = selected;
  sliders.users.value = String(row.users);
  sliders.capacity.value = String(row.capacity);
  $("userOut").textContent = String(row.users);
  $("capOut").textContent = row.capacity + " Mbps";
  showScenario(scenario);
  showActivity(row.activity);
  renderMetrics(rows);
  renderMap(rows, selected);
  renderReport(rows, selected);
  renderPlan(rows, currentStrategy(), !!previous);
}
render();
