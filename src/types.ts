export type ColumnId = 'todo' | 'doing' | 'delayed' | 'done' | 'on_hold' | 'cancelled';
export type ViewMode = 'kanban' | 'list' | 'gantt';

export interface Milestone {
  id: string;
  title: string;
  dueDate: string | null;
}

export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
  startTime: number | null;
  endTime: number | null;
  elapsedSeconds: number;
  isRunning: boolean;
  estimatedManDays?: number;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  columnId: ColumnId;
  dueDate: string | null;
  plannedStartDate?: string | null;
  startDate?: string | null;
  assignee?: string | null;
  isDelayedNotified?: boolean;
  milestoneId: string | null;
  subTasks: SubTask[];
}
