export function campus(i: number, x: number, y: number) {
  const poly = (p: string, c: string) => `<polygon points="${p}" fill="${c}"/>`;
  function block(
    a: number,
    b: number,
    w: number,
    d: number,
    h: number,
    c: string,
  ) {
    let walls =
      poly(`0,0 ${w},${-w / 2} ${w},${-w / 2 - h} 0,${-h}`, "#fafcff") +
      poly(`0,0 ${-d},${-d / 2} ${-d},${-d / 2 - h} 0,${-h}`, "#b3c9e3");
    function facade(width: number, side: number) {
      let windows = "";
      for (let r = 0; r < Math.floor(h / 15); r++)
        for (let j = 5; j < width - 7; j += 11)
          windows += `<rect x="${j}" y="${-h + 6 + r * 15}" width="7" height="9" rx="1" fill="${side === 1 ? "#5991cc" : "#386499"}"/>`;
      return `<g transform="matrix(${side} -.5 0 1 0 0)">${windows}<path d="M0 -2H${width}" stroke="#7795b9" stroke-width="4"/></g>`;
    }
    return `<g transform="translate(${a} ${b})">${walls}${facade(w, 1)}${facade(d, -1)}<g transform="translate(0 ${-h})">${poly(`0,0 ${w},${-w / 2} ${w - d},${-(w + d) / 2} ${-d},${-d / 2}`, c)}<path d="M0 0L${w} ${-w / 2}M0 0L${-d} ${-d / 2}" stroke="#ecf6ff" stroke-width="3"/></g></g>`;
  }
  const tree = (a: number, b: number) =>
    `<g transform="translate(${a} ${b})"><ellipse rx="10" ry="4" fill="#a6c9c5"/><path d="M0 0v-18" stroke="#607d8e" stroke-width="3"/><ellipse cy="-19" rx="9" ry="15" fill="#42af91"/><ellipse cx="-3" cy="-22" rx="6" ry="11" fill="#7cd4a8"/></g>`;
  const art = [
    block(0, 20, 58, 58, 48, "#779ff0") + block(0, 17, 27, 27, 22, "#4676d5"),
    block(12, 17, 48, 74, 37, "#6c8fd3") + block(15, 15, 32, 35, 21, "#3766b6"),
    block(-13, 9, 33, 45, 62, "#7297d8") + block(30, 15, 32, 46, 75, "#5381da"),
    block(-17, 14, 34, 48, 43, "#5483df") +
      block(21, 18, 43, 42, 31, "#8bb4ee") +
      block(19, -12, 14, 17, 9, "#6d8db6"),
  ][i];
  return `<g transform="translate(${x} ${y})" style="cursor:pointer" data-building="${i}"><path d="M-96 6L0 -39L96 6L0 54Z" fill="#c7d8ee"/><path d="M-96 0L0 -45L96 0L0 48Z" class="lawn" stroke="#c9dbee" stroke-width="2" fill="#e1f1ea"/>${tree(-72, 3)}${tree(70, 3)}<g transform="translate(0 28)">${art}</g>${tree(-47, 20)}${tree(45, 21)}</g>`;
}
export const router = `<circle cx="400" cy="210" r="52" fill="#e4edff"/><circle cx="400" cy="210" r="42" fill="#fff" stroke="#ccdbff"/><rect x="366" y="176" width="68" height="68" rx="21" fill="#285ced"/>
 <g fill="white"><rect x="382" y="195" width="36" height="12" rx="3"/><rect x="382" y="212" width="36" height="12" rx="3"/></g><path d="M388 201h1m5 0h1m-7 17h1m5 0h1" stroke="#285ced" stroke-linecap="round" stroke-width="3"/>
 <text x="400" y="282" text-anchor="middle" font-size="16" font-weight="600" fill="#45597b">Core router</text>`;
