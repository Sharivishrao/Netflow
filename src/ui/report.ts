import { percent, type Report } from "../model";
import { $ } from "./common";
import { colors } from "./map";
import { propose, type Strategy } from "../planner";

function bar(row: Report) {
  return `<div class="track"><div style="width:${Math.min(row.load, 100)}%;--c:${colors[row.status]}"></div></div>`;
}

export function renderReport(rows: Report[], selected: number) {
  const b = rows[selected];
  const free = b.capacity - b.demand;
  const message =
    free < 0
      ? `Short by ${-free} Mbps.`
      : free === 0
        ? "All bandwidth is in use."
        : `${free} Mbps available.`;
  $("result").innerHTML =
    `<div class="row"><strong>Network load</strong><b style="--c:${colors[b.status]}">${percent(b.load)}</b></div>
 ${bar(b)}<p><strong style="color:${colors[b.status]}">${b.status}.</strong> ${message}</p>`;
  $("rows").innerHTML = rows
    .map(
      (row, i) => `<tr>
 <td><button data-index="${i}">${row.name}</button></td>
 <td>${row.users}</td><td>${row.demand} Mbps</td><td>${row.capacity} Mbps</td>
 <td>${bar(row)}${percent(row.load)}</td>
 <td><i class="dot" style="--c:${colors[row.status]}"></i>${row.status}</td></tr>`,
    )
    .join("");
}

export function renderPlan(
  rows: Report[],
  strategy: Strategy,
  canUndo: boolean,
) {
  const upgrade = strategy === "upgrade";
  const price = $<HTMLInputElement>("price");
  $("priceLabel").hidden = !upgrade;
  $("undo").hidden = !canUndo;
  $("explanation").textContent = upgrade
    ? "Add capacity in 50 Mbps blocks to meet demand, up to 2 Gbps per building. Pricing is illustrative."
    : "Share the current total in 50 Mbps blocks, prioritizing the highest load. Each building keeps at least 100 Mbps.";
  const plan = propose(rows, strategy);
  $("proposals").innerHTML = plan.after
    .map(
      (row, i) => `<tr>
 <td>${row.name}</td><td>${rows[i].capacity} Mbps</td><td>${row.capacity} Mbps</td>
 <td>${percent(rows[i].load)}</td><td style="color:${colors[row.status]}">${percent(row.load)}</td>
 <td>${row.unmet} Mbps</td></tr>`,
    )
    .join("");
  const invalid =
    upgrade && (!price.validity.valid || !Number.isFinite(price.valueAsNumber));
  const cost = upgrade ? (plan.added / 50) * price.valueAsNumber : 0;
  $("estimate").textContent = invalid
    ? "Enter a price from RM 0 to RM 100,000 with up to two decimal places."
    : `${plan.changed ? plan.added + " Mbps added" : "No changes"} · ${plan.unmet} Mbps unmet · RM ${cost.toFixed(2)} extra per month`;
  $<HTMLButtonElement>("apply").disabled = !plan.changed || invalid;
}

export function csv(rows: Report[]) {
  return [
    "Building,Users,Activity,Demand (Mbps),Bandwidth (Mbps),Load (%),Status,Unmet (Mbps)",
    ...rows.map((r) =>
      [
        r.name,
        r.users,
        r.activity,
        r.demand,
        r.capacity,
        r.load.toFixed(1),
        r.status,
        r.unmet,
      ].join(","),
    ),
  ].join("\r\n");
}

export function download(rows: Report[]) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([csv(rows)], { type: "text/csv;charset=utf-8" }),
  );
  link.download = "netflow-campus.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
