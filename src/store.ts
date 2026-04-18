import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Task, Milestone, ColumnId, SubTask, ViewMode } from './types';
import { v4 as uuidv4 } from 'uuid';
import { isAfter, parseISO, startOfDay } from 'date-fns';

interface KanbanState {
  tasks: Task[];
  milestones: Milestone[];
  activeMilestoneId: string | null;
  viewMode: ViewMode;
  pendingDelayPrompts: string[];
  autoMovedNotifications: string[];
  
  // Actions
  setViewMode: (mode: ViewMode) => void;
  addTask: (task: Omit<Task, 'id' | 'subTasks'>) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  moveTask: (taskId: string, newColumnId: ColumnId) => void;
  
  addSubTask: (taskId: string, title: string) => void;
  updateSubTask: (taskId: string, subTaskId: string, updates: Partial<SubTask>) => void;
  deleteSubTask: (taskId: string, subTaskId: string) => void;
  toggleSubTaskTimer: (taskId: string, subTaskId: string) => void;
  
  addMilestone: (title: string, dueDate: string | null) => void;
  updateMilestone: (id: string, updates: Partial<Milestone>) => void;
  deleteMilestone: (id: string) => void;
  setActiveMilestoneId: (id: string | null) => void;

  checkOverdueTasks: (isAppOpen: boolean) => void;
  resolveDelayPrompt: (taskId: string, move: boolean) => void;
  clearAutoMovedNotification: (taskId: string) => void;

  tickTimers: () => void;
}

export const useStore = create<KanbanState>()(
  persist(
    (set) => ({
      tasks: [],
      milestones: [],
      activeMilestoneId: null,
      viewMode: 'kanban',
      pendingDelayPrompts: [],
      autoMovedNotifications: [],

      setViewMode: (mode) => set({ viewMode: mode }),

      addTask: (task) => set((state) => ({
        tasks: [...state.tasks, { 
          ...task, 
          id: uuidv4(), 
          subTasks: [],
          assignee: null,
          plannedStartDate: null,
          startDate: null,
          isDelayedNotified: false
        }]
      })),
      
      updateTask: (id, updates) => set((state) => ({
        tasks: state.tasks.map(t => t.id === id ? { ...t, ...updates } : t)
      })),
      
      deleteTask: (id) => set((state) => ({
        tasks: state.tasks.filter(t => t.id !== id)
      })),

      moveTask: (taskId, newColumnId) => set((state) => ({
        tasks: state.tasks.map(t => t.id === taskId ? { ...t, columnId: newColumnId } : t)
      })),
      
      addSubTask: (taskId, title) => set((state) => ({
        tasks: state.tasks.map(t => {
          if (t.id !== taskId) return t;
          return {
            ...t,
            subTasks: [...t.subTasks, {
              id: uuidv4(),
              title,
              completed: false,
              startTime: null,
              endTime: null,
              elapsedSeconds: 0,
              isRunning: false,
              estimatedManDays: 0
            }]
          };
        })
      })),

      updateSubTask: (taskId, subTaskId, updates) => set((state) => ({
        tasks: state.tasks.map(t => {
          if (t.id !== taskId) return t;
          return {
            ...t,
            subTasks: t.subTasks.map(st => st.id === subTaskId ? { ...st, ...updates } : st)
          };
        })
      })),

      deleteSubTask: (taskId, subTaskId) => set((state) => ({
        tasks: state.tasks.map(t => {
          if (t.id !== taskId) return t;
          return {
            ...t,
            subTasks: t.subTasks.filter(st => st.id !== subTaskId)
          };
        })
      })),

      toggleSubTaskTimer: (taskId, subTaskId) => set((state) => ({
        tasks: state.tasks.map(t => {
          if (t.id !== taskId) return t;
          return {
            ...t,
            subTasks: t.subTasks.map(st => {
              if (st.id !== subTaskId) return st;
              const now = Date.now();
              if (st.isRunning) {
                // Stop timer
                return {
                  ...st,
                  isRunning: false,
                  endTime: now,
                };
              } else {
                // Start timer
                return {
                  ...st,
                  isRunning: true,
                  startTime: st.startTime ? st.startTime : now,
                  endTime: null,
                };
              }
            })
          };
        })
      })),

      addMilestone: (title, dueDate) => set((state) => ({
        milestones: [...state.milestones, { id: uuidv4(), title, dueDate }]
      })),

      updateMilestone: (id, updates) => set((state) => ({
        milestones: state.milestones.map(m => m.id === id ? { ...m, ...updates } : m)
      })),

      deleteMilestone: (id) => set((state) => ({
        milestones: state.milestones.filter(m => m.id !== id),
        activeMilestoneId: state.activeMilestoneId === id ? null : state.activeMilestoneId
      })),

      setActiveMilestoneId: (id) => set({ activeMilestoneId: id }),

      checkOverdueTasks: (isAppOpen) => set((state) => {
        let hasChanges = false;
        const newPrompts = [...state.pendingDelayPrompts];
        const newNotifs = [...state.autoMovedNotifications];

        const newTasks = state.tasks.map(t => {
          if ((t.columnId === 'todo' || t.columnId === 'doing' || t.columnId === 'on_hold') && t.dueDate) {
            try {
              // 翌日0:00以降になったら遅延とする
              const isPastDue = isAfter(startOfDay(new Date()), startOfDay(parseISO(t.dueDate)));
              if (isPastDue && !t.isDelayedNotified) {
                hasChanges = true;
                if (isAppOpen) {
                  // プロンプトを追加（無ければ）
                  if (!newPrompts.includes(t.id)) newPrompts.push(t.id);
                  return t; // 状態はまだ変えない
                } else {
                  // 自動で移動し、通知を追加
                  if (!newNotifs.includes(t.id)) newNotifs.push(t.id);
                  return { ...t, columnId: 'delayed' as ColumnId, isDelayedNotified: true };
                }
              }
            } catch (e) { /* ignore parse error */ }
          }
          return t;
        });

        if (hasChanges) return { tasks: newTasks, pendingDelayPrompts: newPrompts, autoMovedNotifications: newNotifs };
        return state;
      }),

      resolveDelayPrompt: (taskId, move) => set((state) => ({
        tasks: state.tasks.map(t => 
          t.id === taskId 
            ? { ...t, isDelayedNotified: true, columnId: move ? ('delayed' as ColumnId) : t.columnId } 
            : t
        ),
        pendingDelayPrompts: state.pendingDelayPrompts.filter(id => id !== taskId)
      })),

      clearAutoMovedNotification: (taskId) => set((state) => ({
        autoMovedNotifications: state.autoMovedNotifications.filter(id => id !== taskId)
      })),

      tickTimers: () => set((state) => {
        let hasChanges = false;
        const newTasks = state.tasks.map(t => {
          let taskChanged = false;
          const newSubTasks = t.subTasks.map(st => {
            if (st.isRunning) {
              taskChanged = true;
              hasChanges = true;
              return { ...st, elapsedSeconds: st.elapsedSeconds + 1 };
            }
            return st;
          });
          if (taskChanged) return { ...t, subTasks: newSubTasks };
          return t;
        });
        
        if (!hasChanges) return state; // Don't state change if no active timers
        return { tasks: newTasks };
      })
    }),
    {
      name: 'kanban-storage',
    }
  )
);
