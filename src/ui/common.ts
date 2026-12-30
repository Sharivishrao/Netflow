export function $<T extends HTMLElement = HTMLElement>(id: string) {
  const element = document.getElementById(id);
  if (!element) throw new Error("Missing element " + id);
  return element as T;
}
export const icon = (d: string) =>
  `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
export function decorate() {
  $("reset").insertAdjacentHTML(
    "afterbegin",
    icon("M3 4v6h6M3 10a9 9 0 1 1 2 8"),
  );
  $("mapTitle").insertAdjacentHTML(
    "afterbegin",
    icon("M9 3h6v5H9zM12 8v5M5 17v-4h14v4M2 17h6v5H2zM16 17h6v5h-6z"),
  );
  $("panelTitle").insertAdjacentHTML(
    "afterbegin",
    icon("M3 7h3m4 0h11M3 17h11m4 0h3M6 4h4v6H6zM14 14h4v6h-4z"),
  );
  $("hint").insertAdjacentHTML(
    "afterbegin",
    icon("M4 3l6 17 3-7 7-3zM13 13l7 7"),
  );
}
