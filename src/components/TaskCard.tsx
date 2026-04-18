import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Task } from '../types';
import { isTaskDelayed, formatTime } from '../utils';
import { Clock, CheckSquare } from 'lucide-react';
import './TaskCard.css';

interface Props {
  task: Task;
  onClick: (task: Task) => void;
}

export function TaskCard({ task, onClick }: Props) {
  const { setNodeRef, attributes, listeners, transform, transition, isDragging } = useSortable({
    id: task.id,
    data: { type: 'Task', task }
  });

  const style = {
    transition,
    transform: CSS.Transform.toString(transform),
  };

  const isDelayed = isTaskDelayed(task.dueDate, task.columnId);

  // 計算: 進行中のタイマーがあるか、完了したサブタスクの数、合計時間
  const totalSubTasks = task.subTasks.length;
  const completedSubTasks = task.subTasks.filter(st => st.completed).length;
  const totalElapsed = task.subTasks.reduce((acc, st) => acc + st.elapsedSeconds, 0);
  const isAnyRunning = task.subTasks.some(st => st.isRunning);

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={() => onClick(task)}
      className={`task-card glass-panel ${isDragging ? 'is-dragging' : ''} ${isDelayed ? 'is-delayed' : ''} ${task.columnId === 'delayed' ? 'is-delayed-status' : ''}`}
    >
      <div className="task-card-header">
        <div style={{ display: 'flex', gap: '4px', alignItems: 'center', flexWrap: 'wrap' }}>
          {task.assignee && task.assignee.split(/[,、]/).map((assigneeName, idx) => {
            const trimmed = assigneeName.trim();
            if (!trimmed) return null;
            return (
              <div key={idx} className="task-assignee" title={trimmed}>
                {trimmed.substring(0, 2).toUpperCase()}
              </div>
            );
          })}
          <h4>{task.title}</h4>
        </div>
        {isDelayed && <span className="delayed-badge">遅延</span>}
      </div>
      
      {task.description && (
        <p className="task-card-desc">
          {task.description.length > 50 ? task.description.substring(0, 50) + '...' : task.description}
        </p>
      )}

      {(totalSubTasks > 0 || task.dueDate) && (
        <div className="task-card-footer">
          {totalSubTasks > 0 && (
             <div className="task-card-stats">
               <span className={`stat-item ${completedSubTasks === totalSubTasks ? 'all-done' : ''}`}>
                 <CheckSquare size={14} /> {completedSubTasks}/{totalSubTasks}
               </span>
               <span className={`stat-item ${isAnyRunning ? 'is-running-text' : ''}`}>
                 <Clock size={14} /> {formatTime(totalElapsed)}
               </span>
             </div>
          )}
          {task.dueDate && (
             <div className={`task-due-date ${isDelayed ? 'text-danger' : 'text-muted'}`}>
               期限: {task.dueDate}
             </div>
          )}
        </div>
      )}
    </div>
  );
}
