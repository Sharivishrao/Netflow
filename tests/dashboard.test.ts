// @vitest-environment jsdom
import { beforeAll, beforeEach, it, expect } from "vitest";
import html from "../index.html?raw";
const get = (id: string) => document.getElementById(id) as HTMLInputElement;
beforeAll(async () => {
  document.body.innerHTML = new DOMParser().parseFromString(
    html,
    "text/html",
  ).body.innerHTML;
  await import("../src/main");
});
beforeEach(() => get("reset").click());
it("updates the map, totals and table when capacity changes", () => {
  expect(get("metrics").textContent).toContain("2.11");
  get("capacity").value = "800";
  get("capacity").dispatchEvent(new Event("input"));
  expect(get("result").textContent).toContain("75%");
  expect(get("metrics").textContent).toContain("2.8");
  expect(get("stage").querySelector(".node.selected")?.textContent).toContain(
    "75%",
  );
  expect(get("rows").textContent).toContain("800 Mbps");
});
it("selects buildings and preserves edits until the preset changes", () => {
  const buttons = document.querySelectorAll<HTMLButtonElement>(".node");
  buttons[0].click();
  expect(get("building").value).toBe("0");
  get("activities").querySelector("button")!.click();
  buttons[1].click();
  buttons[0].click();
  expect(get("result").textContent).toContain("24%");
  get("scenarios")
    .querySelector<HTMLButtonElement>("button:last-child")!
    .click();
  expect(get("result").textContent).toContain("120%");
});
it("applies and undoes a priced upgrade", () => {
  get("strategy").value = "upgrade";
  get("strategy").dispatchEvent(new Event("change"));
  expect(get("estimate").textContent).toContain("RM 100.00");
  get("price").value = "30";
  get("price").dispatchEvent(new Event("input"));
  expect(get("estimate").textContent).toContain("RM 60.00");
  get("apply").click();
  expect(get("capacity").value).toBe("600");
  expect(get("apply").disabled).toBe(true);
  get("undo").click();
  expect(get("capacity").value).toBe("500");
});
