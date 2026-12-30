# NetFlow

Interactive campus bandwidth simulator for four example buildings. Everything runs in the browser. No server, database, credentials or API keys are required for the built app.

## Run

Open **dist/index.html** directly after building, or use the Vite development server. The root index.html is the development entry point.

Use Node.js 22.12+ and npm. From the project directory run

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. Other commands are

| Command         | Purpose                                                  |
| --------------- | -------------------------------------------------------- |
| npm test        | Run the model, planner, export and DOM interaction tests |
| npm run build   | Type-check and generate a standalone dist/index.html     |
| npm run preview | Serve the last build locally                             |
| npm run format  | Format source, tests and configuration                   |

## GitHub Pages

1. In the GitHub repository, open **Settings → Pages** and choose **GitHub Actions** as the publishing source.
2. Push this project to the repository root on `main`. Include `.github/workflows/deploy.yml` and `package-lock.json`. If your branch has a different name, update the workflow's branch filter.
3. Open **Actions → Deploy NetFlow to GitHub Pages** to see the deployment URL or run the workflow manually.

Each push to `main` runs the tests and production build before publishing only `dist/`. The generated HTML embeds the scripts and styles, so it works under a repository subpath. You can leave `dist/` out of Git.

## Demo

1. Start with **Typical day**. The Lecture Hall has 200 users, each requesting 3 Mbps. The 500 Mbps link has a 100 Mbps shortfall.
2. Set its bandwidth to 800 Mbps. Load falls from 120% to 75%. Select other buildings on the map or from the table to change their inputs.
3. Reset and compare the two planner strategies. Redistribution can meet all demand using the existing 2,500 Mbps. Upgrading the lecture hall by 100 Mbps costs RM 100 per month at the example rate of RM 50 per 50 Mbps.
4. Select **Peak hour** to see what happens when total demand exceeds capacity. Apply a plan, inspect the new values, then undo it or export the current building breakdown as CSV.

Selecting any preset reloads its defaults for all buildings. Manual edits clear the one-step undo history. Refreshing starts a new simulation. CSV export captures the current allocation, so apply a proposal first to export it.

## Model and assumptions

Demand in Mbps equals active users multiplied by a fixed activity rate. Browsing uses 1 Mbps, video uses 3 Mbps and HD video uses 5 Mbps. All active users in a building use the same activity. Load is 100 times demand divided by allocated bandwidth. High load begins at 80% and congestion occurs above 100%. The displayed percentage is rounded to one decimal place.

- **Redistribution** reserves 100 Mbps per building, then assigns each remaining 50 Mbps block to the eligible building with the highest current demand-to-capacity ratio. The total stays fixed. The greedy rule aims to balance load and can leave unmet demand.
- **Upgrade** increases overloaded links to meet demand, rounded up to the next 50 Mbps increment. Each link is limited to 2,000 Mbps. Costs cover added blocks only. The editable rate is illustrative.
- The campus, traffic and pricing are examples. The model assumes independent links and a core with sufficient capacity. It omits latency, interference, protocol overhead, shared upstream bottlenecks and time-varying traffic. Animated links illustrate connectivity. NetFlow neither measures nor modifies real networks.

## Project structure

| Path              | Responsibility                                               |
| ----------------- | ------------------------------------------------------------ |
| index.html        | Semantic page structure and controls                         |
| src/model.ts      | Activity rates, presets, limits and pure load calculations   |
| src/planner.ts    | Capacity allocation and proposal results                     |
| src/main.ts       | Dashboard state and event handling                           |
| src/ui/art.ts     | Isometric SVG illustrations                                  |
| src/ui/map.ts     | Interactive map and status colors                            |
| src/ui/metrics.ts | Campus totals                                                |
| src/ui/report.ts  | Current and proposed tables, cost estimates and CSV download |
| src/ui/common.ts  | Shared DOM and icon helpers                                  |
| src/styles.css    | Layout, responsive styles and motion preferences             |
| tests/            | Vitest model tests and jsdom integration tests               |
| vite.config.ts    | Single-file production bundling                              |

When changing the campus layout, keep preset order, map positions and illustrations aligned. Edit the source and rebuild. Generated files in dist are replaced by the next build.
