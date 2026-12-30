export const activities = { Browsing: 1, Video: 3, "HD video": 5 } as const;
export const scenarios = ["Off-peak", "Typical day", "Peak hour"] as const;
export type Scenario = (typeof scenarios)[number];
export interface Building {
  name: string;
  users: number;
  capacity: number;
  activity: keyof typeof activities;
}
export const limits = {
  users: { min: 0, max: 500, step: 5 },
  capacity: { min: 100, max: 2000, step: 50 },
};
export const statusLabels = ["Normal", "High load", "Congested"] as const;
export type Status = (typeof statusLabels)[number];
export interface Report extends Building {
  demand: number;
  load: number;
  status: Status;
  unmet: number;
}

export function preset(scenario: Scenario): Building[] {
  const users = {
    "Off-peak": [45, 60, 90, 30],
    "Typical day": [120, 200, 300, 50],
    "Peak hour": [200, 300, 440, 100],
  }[scenario];
  return [
    { name: "Library", users: users[0], capacity: 500, activity: "Video" },
    { name: "Lecture Hall", users: users[1], capacity: 500, activity: "Video" },
    { name: "Hostel", users: users[2], capacity: 1000, activity: "Video" },
    {
      name: "Computer Lab",
      users: users[3],
      capacity: 500,
      activity: "HD video",
    },
  ];
}

export function simulate(b: Building): Report {
  const demand = b.users * activities[b.activity];
  const load = (100 * demand) / b.capacity;
  return {
    ...b,
    demand,
    load,
    status: load > 100 ? "Congested" : load >= 80 ? "High load" : "Normal",
    unmet: Math.max(0, demand - b.capacity),
  };
}

export const percent = (load: number) => Number(load.toFixed(1)) + "%";
