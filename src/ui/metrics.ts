import { $, icon } from "./common";
import type { Report } from "../model";
export function renderMetrics(buildings: Report[]) {
  const sum = (key: "users" | "capacity" | "demand") =>
    buildings.reduce((s, b) => s + b[key], 0);
  const metrics: [string, number, string, string, string, string][] = [
    [
      "Active users",
      sum("users"),
      "",
      "#285ced",
      "#eaf0ff",
      "M15 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M12 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M16 4q6 3 0 7M17 14q5 1 5 7",
    ],
    [
      "Total demand",
      sum("demand") / 1000,
      "Gbps",
      "#7952dc",
      "#f2edff",
      "M2 12h5l3-9 4 18 3-9h5",
    ],
    [
      "Total bandwidth",
      sum("capacity") / 1000,
      "Gbps",
      "#059c91",
      "#e1f8f5",
      "M3 19a10 10 0 1 1 18 0H3M12 15l5-6M6 13h1M12 7v1",
    ],
    [
      "Congested",
      buildings.filter((b) => b.status === "Congested").length,
      "/ " + buildings.length + " buildings",
      "#df4353",
      "#ffedef",
      "M10 4Q12 1 14 4L22 18Q23 21 20 21H4Q1 21 2 18ZM12 9v5m0 3v.3",
    ],
  ];
  $("metrics").innerHTML = metrics
    .map(
      ([n, v, u, c, b, d]) =>
        `<div class="metric"><div class="icon" style="--c:${c};--bg:${b}">${icon(d)}</div><div><small>${n}</small><strong>${v} <small>${u}</small></strong></div></div>`,
    )
    .join("");
}
