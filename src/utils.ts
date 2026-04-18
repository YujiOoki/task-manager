import { parseISO, isAfter, startOfDay } from 'date-fns';

export function formatTime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  
  if (h > 0) {
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

export function isTaskDelayed(dueDate: string | null, status: string): boolean {
  if (!dueDate) return false;
  if (status === 'done' || status === 'cancelled') return false;
  
  const dateObj = parseISO(dueDate);
  // 当日の23:59:59までは遅延ではない。翌日0:00になって初めて遅延とする。
  return isAfter(startOfDay(new Date()), startOfDay(dateObj));
}

export const COLUMNS = [
  { id: 'todo', title: '未着手' },
  { id: 'doing', title: '進行中' },
  { id: 'delayed', title: '遅延' },
  { id: 'done', title: '完了' },
  { id: 'on_hold', title: '保留' },
  { id: 'cancelled', title: '中止' },
] as const;
