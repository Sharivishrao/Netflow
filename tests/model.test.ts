import { expect, it } from "vitest";
import { simulate, preset, scenarios } from "../src/model";
import { propose } from "../src/planner";
import { csv } from "../src/ui/report";

const typical = preset("Typical day").map(simulate);
it.each([
  [0, "Normal"],
  [395, "Normal"],
  [400, "High load"],
  [500, "High load"],
  [505, "Congested"],
] as const)("classifies %i Mbps accurately", (capacityDemand, status) => {
  const row = simulate({
    ...typical[0],
    users: capacityDemand / 5,
    activity: "HD video",
  });
  expect(row.status).toBe(status);
  expect(row.unmet).toBe(Math.max(0, capacityDemand - 500));
});
it("calculates presets independently", () => {
  expect(
    scenarios.map(
      (s) =>
        preset(s)
          .map(simulate)
          .filter((r) => r.unmet).length,
    ),
  ).toEqual([0, 1, 3]);
  expect(typical[1]).toMatchObject({ demand: 600, load: 120, unmet: 100 });
});
it("redistributes capacity without buying extra or changing current values", () => {
  const plan = propose(typical, "balance");
  expect(plan.added).toBe(0);
  expect(plan.unmet).toBe(0);
  expect(typical[1].capacity).toBe(500);
  expect(propose(plan.after, "balance").changed).toBe(false);
});
it("keeps idle allocations stable", () => {
  const idle = typical.map((row) => simulate({ ...row, users: 0 }));
  expect(propose(idle, "balance").changed).toBe(false);
});
it("rounds up upgrades and reports shortages beyond the limit", () => {
  const rows = [
    simulate({ ...typical[0], users: 175 }),
    simulate({ ...typical[3], users: 500 }),
  ];
  const plan = propose(rows, "upgrade");
  expect(plan.after.map((r) => r.capacity)).toEqual([550, 2000]);
  expect(plan.unmet).toBe(500);
  expect(plan.added).toBe(1550);
});
it("keeps all allocations valid at extreme combinations", () => {
  for (let i = 0; i < 256; i++) {
    const rows = typical.map((b, j) =>
      simulate({
        ...b,
        users: i & (1 << j) ? 500 : 0,
        capacity: i & (16 << j) ? 2000 : 100,
      }),
    );
    const plan = propose(rows, "balance");
    expect(plan.added).toBe(0);
    expect(
      plan.after.every(
        (r) => r.capacity >= 100 && r.capacity <= 2000 && r.capacity % 50 === 0,
      ),
    ).toBe(true);
  }
});
it("exports current measurements with units", () => {
  expect(csv(typical).split("\r\n")).toHaveLength(5);
  expect(csv(typical)).toContain(
    "Lecture Hall,200,Video,600,500,120.0,Congested,100",
  );
});
