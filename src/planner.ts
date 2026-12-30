import { limits, simulate, type Report } from "./model";
export type Strategy = "balance" | "upgrade";
const { min, max, step } = limits.capacity;
const roundUp = (mbps: number) => Math.ceil(mbps / step) * step;

// Allocate one block at a time to the busiest eligible link.
// When loads tie, prefer preserving the existing allocation.
function balance(rows: Report[]) {
  const budget = rows.reduce((sum, row) => sum + row.capacity, 0);
  const capacities = rows.map(() => min);
  for (let used = min * rows.length; used < budget; used += step) {
    let best = -1;
    let highest = -1;
    for (const [i, row] of rows.entries()) {
      if (capacities[i] >= max) continue;
      const load = row.demand / capacities[i];
      if (
        load > highest ||
        (load === highest &&
          capacities[i] < row.capacity &&
          capacities[best] >= rows[best].capacity)
      ) {
        highest = load;
        best = i;
      }
    }
    capacities[best] += step;
  }
  return capacities;
}

export function propose(rows: Report[], strategy: Strategy) {
  const capacities =
    strategy === "balance"
      ? balance(rows)
      : rows.map((row) =>
          Math.min(max, Math.max(row.capacity, roundUp(row.demand))),
        );
  const after = rows.map((row, i) =>
    simulate({ ...row, capacity: capacities[i] }),
  );
  const added = after.reduce(
    (sum, row, i) => sum + row.capacity - rows[i].capacity,
    0,
  );
  const unmet = after.reduce((sum, row) => sum + row.unmet, 0);
  const changed = after.some((row, i) => row.capacity !== rows[i].capacity);
  return { after, added, unmet, changed };
}
