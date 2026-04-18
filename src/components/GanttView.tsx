import { useStore } from '../store';
import { Task } from '../types';
import { differenceInDays, parseISO, addDays, format, min, max, isValid } from 'date-fns';
import './GanttView.css';

interface Props {
  onTaskClick: (task: Task) => void;
}

export function GanttView({ onTaskClick }: Props) {
  const { tasks, activeMilestoneId } = useStore();

  const filteredTasks = activeMilestoneId 
    ? tasks.filter(t => t.milestoneId === activeMilestoneId)
    : tasks;

  // 全タスクの中から描画範囲の最小開始日と最大終了日を求める
  let minDate = new Date();
  let maxDate = addDays(new Date(), 14);

  const dates: Date[] = [];
  filteredTasks.forEach(task => {
    if (task.plannedStartDate) dates.push(parseISO(task.plannedStartDate));
    if (task.startDate) dates.push(parseISO(task.startDate));
    if (task.dueDate) dates.push(parseISO(task.dueDate));
  });

  const validDates = dates.filter(d => isValid(d));
  if (validDates.length > 0) {
    minDate = min(validDates);
    maxDate = max(validDates);
    // マージンを持たせる
    minDate = addDays(minDate, -3);
    maxDate = addDays(maxDate, 5);
  }

  const totalDays = differenceInDays(maxDate, minDate) + 1;
  
  // 日付ヘッダーの配列作成
  const dayHeaders = Array.from({ length: totalDays }).map((_, i) => addDays(minDate, i));

  const getLeftPercentage = (dateStr: string | null | undefined) => {
    if (!dateStr) return 0;
    const date = parseISO(dateStr);
    if (!isValid(date)) return 0;
    const diff = differenceInDays(date, minDate);
    return Math.max(0, (diff / totalDays) * 100);
  };

  const getWidthPercentage = (startStr: string | null | undefined, endStr: string | null | undefined) => {
    if (!startStr || !endStr) return 0;
    const start = parseISO(startStr);
    const end = parseISO(endStr);
    if (!isValid(start) || !isValid(end)) return 0;
    const length = differenceInDays(end, start) + 1;
    return Math.max(0, (length / totalDays) * 100);
  };

  const getStatusClass = (colId: string) => {
    switch (colId) {
      case 'delayed': return 'gantt-delayed';
      case 'done': return 'gantt-done';
      case 'on_hold': return 'gantt-on-hold';
      case 'cancelled': return 'gantt-cancelled';
      case 'todo': return 'gantt-todo';
      default: return '';
    }
  };

  return (
    <div className="gantt-view-container glass-panel">
      {filteredTasks.length === 0 ? (
        <div className="p-4 text-center text-muted">ガントチャートに表示するタスクがありません。</div>
      ) : (
        <div className="gantt-scroll-area">
          <div className="gantt-header" style={{ width: `${Math.max(100, totalDays * 2)}%` }}>
            <div className="gantt-task-column">タスク名</div>
            <div className="gantt-timeline-column">
              {dayHeaders.map((d, i) => (
                <div key={i} className={`gantt-day-cell ${format(d, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd') ? 'today' : ''}`}>
                  <span>{format(d, 'M/d')}</span>
                </div>
              ))}
            </div>
          </div>
          
          <div className="gantt-body" style={{ width: `${Math.max(100, totalDays * 2)}%` }}>
            {filteredTasks.map(task => {
              const pLeft = getLeftPercentage(task.plannedStartDate);
              const pWidth = getWidthPercentage(task.plannedStartDate, task.dueDate);
              
              const aLeft = getLeftPercentage(task.startDate);
              const aWidth = getWidthPercentage(task.startDate, task.columnId === 'done' || task.columnId === 'cancelled' ? task.dueDate /* mock end */ : format(new Date(), 'yyyy-MM-dd')); // If doing, goes up to today
              
              return (
                <div key={task.id} className="gantt-row" onClick={() => onTaskClick(task)}>
                  <div className="gantt-task-column" title={task.title}>{task.title}</div>
                  <div className="gantt-timeline-column">
                    <div className="gantt-grid">
                      {dayHeaders.map((_, i) => <div key={i} className="gantt-grid-cell"></div>)}
                    </div>
                    
                    {/* Planned Bar */}
                    {task.plannedStartDate && task.dueDate && (
                      <div 
                        className="gantt-bar planned-bar"
                        style={{ left: `${pLeft}%`, width: `${pWidth}%` }}
                        title={`予定: ${task.plannedStartDate} ~ ${task.dueDate}`}
                      />
                    )}
                    
                    {/* Actual Bar */}
                    {task.startDate && (
                      <div 
                        className={`gantt-bar actual-bar ${getStatusClass(task.columnId)}`}
                        style={{ 
                          left: `${aLeft}%`, 
                          width: `${aWidth}%`,
                          top: '18px' // Shift down slightly
                        }}
                        title={`実績開始: ${task.startDate}`}
                      />
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  );
}
