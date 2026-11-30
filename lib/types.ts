/* ---------------------------------------------------------------
   Ember — domain types
   --------------------------------------------------------------- */

export type Tone = "sky" | "gold" | "lavender" | "moss" | "rose";

export interface Child {
  id: string;
  name: string;
  age: number;
  /** weekday daily screen-time limit, in minutes */
  dailyLimit: number;
  tone: Tone;
}

export type TaskStatus = "todo" | "pending" | "done" | "denied";

export interface Task {
  id: string;
  childId: string;
  title: string;
  /** minutes of screen time earned when approved */
  reward: number;
  status: TaskStatus;
  /** YYYY-MM-DD of creation */
  createdDay: string;
  /** YYYY-MM-DD of approval (only when status === "done") */
  completedDay: string | null;
  createdAt: number;
}

export interface TimeRule {
  childId: string;
  bedtimeEnabled: boolean;
  /** "21:00" */
  bedtime: string;
  weekendEnabled: boolean;
  /** weekend daily limit in minutes, used when weekendEnabled */
  weekendLimit: number;
}

export interface ParentProfile {
  name: string;
  email: string;
}

export interface AppState {
  parent: ParentProfile;
  children: Child[];
  tasks: Task[];
  rules: TimeRule[];
  /** screen minutes already used today, per child — the demo baseline */
  usage: Record<string, number>;
  /** epoch ms of the last visit, used to roll the day over */
  lastSeen: number;
}

/** weekday convenience — kept for derived helpers */
export type WeekdayIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type Page = "dashboard" | "children" | "tasks" | "settings";
