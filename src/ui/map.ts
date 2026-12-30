import { campus, router } from "./art";
import { $ } from "./common";
import { percent, statusLabels, type Status, type Report } from "../model";
export const colors: Record<Status, string> = {
  Normal: "#087e62",
  "High load": "#a86100",
  Congested: "#cf3046",
};
const points = [
  [185, 103],
  [615, 103],
  [185, 314],
  [615, 314],
];
function link(x: number, y: number) {
  const direction = x < 400 ? -1 : 1;
  const vertical = y < 210 ? -1 : 1;
  const elbow = 400 + 98 * direction;
  return `M400 210 h${74 * direction} Q${elbow} 210 ${elbow} ${210 + 24 * vertical} V${y - 24 * vertical} Q${elbow} ${y} ${elbow + 24 * direction} ${y} H${x}`;
}

// Keep SVG nodes mounted so that slider events do not restart animations.
export function mountMap(select: (index: number) => void) {
  $("legend").innerHTML = statusLabels
    .map(
      (status) =>
        `<span><i class="dot" style="--c:${colors[status]}"></i>${status}</span>`,
    )
    .join("");
  const stage = $("stage");
  stage.innerHTML = `<svg aria-hidden="true" viewBox="0 0 800 420" width="100%">
 ${points.map(([x, y], i) => `<g class="site"><g fill="none" stroke="var(--c)"><path d="${link(x, y)}" stroke-opacity=".18" stroke-width="6"/><path d="${link(x, y)}" stroke-linecap="round" stroke-width="3" class="flow"/></g>${campus(i, x, y)}</g>`).join("")}
 ${router}</svg>`;
  const sites = stage.querySelectorAll<SVGGElement>(".site");
  const buttons = points.map(([x, y], i) => {
    const button = document.createElement("button");
    button.className = "node";
    button.style.left = x / 8 + "%";
    button.style.top = (y + 56) / 4.2 + "%";
    button.onclick = () => select(i);
    sites[i]
      .querySelector("[data-building]")
      ?.addEventListener("click", () => select(i));
    stage.append(button);
    return button;
  });
  return (rows: Report[], selected: number) =>
    rows.forEach((row, i) => {
      const button = buttons[i];
      for (const node of [button, sites[i]]) {
        node.style.setProperty("--c", colors[row.status]);
        node.classList.toggle("selected", selected === i);
      }
      sites[i].classList.toggle("idle", row.demand === 0);
      button.setAttribute("aria-pressed", String(selected === i));
      button.setAttribute(
        "aria-label",
        row.name + " " + percent(row.load) + " " + row.status,
      );
      button.innerHTML = `${row.name}<span><i class="dot"></i>${percent(row.load)}</span>`;
    });
}
