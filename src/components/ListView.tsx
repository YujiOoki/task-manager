import { useStore } from '../store';
import { Task } from '../types';
import { COLUMNS, isTaskDelayed } from '../utils';
import { CheckSquare } from 'lucide-react';
import './ListView.css';

interface Props {
  onTaskClick: (task: Task) => void;
}

export function ListView({ onTaskClick }: Props) {
  const { tasks, activeMilestoneId } = useStore();

  const filteredTasks = activeMilestoneId 
    ? tasks.filter(t => t.milestoneId === activeMilestoneId)
    : tasks;

  const getColumnName = (id: string) => COLUMNS.find(c => c.id === id)?.title || '';

  return (
    <div className="list-view-container">
      <table className="task-list-table">
        <thead>
          <tr>
            <th style={{ width: '40px' }}>遅延</th>
            <th>タスク名</th>
            <th style={{ width: '10%' }}>ステータス</th>
            <th style={{ width: '15%' }}>担当者</th>
            <th style={{ width: '10%' }}>開始日</th>
            <th style={{ width: '10%' }}>期限</th>
            <th style={{ width: '10%' }}>進捗</th>
          </tr>
        </thead>
        <tbody>
          {filteredTasks.length === 0 && (
            <tr>
              <td colSpan={7} className="text-center py-4 text-muted">タスクがありません</td>
            </tr>
          )}
          {filteredTasks.map(task => {
            const isDelayed = isTaskDelayed(task.dueDate, task.columnId);
            const totalSubTasks = task.subTasks.length;
            const completedSubTasks = task.subTasks.filter(st => st.completed).length;

            return (
              <tr key={task.id} onClick={() => onTaskClick(task)} className="task-list-row">
                <td className="text-center">
                  {isDelayed ? <span className="delayed-badge-list">遅延</span> : <span className="text-muted">-</span>}
                </td>
                <td className="font-medium text-color">{task.title}</td>
                <td>
                  <span className={`status-badge status-${task.columnId}`}>
                    {getColumnName(task.columnId)}
                  </span>
                </td>
                <td>
                  {task.assignee ? (
                    <div className="list-assignee-group">
                      {task.assignee.split(/[,、]/).map((a, i) => {
                        const trimmed = a.trim();
                        if (!trimmed) return null;
                        return (
                          <div key={i} className="list-assignee-avatar" title={trimmed}>
                            {trimmed.substring(0, 2).toUpperCase()}
                          </div>
                        );
                      })}
                    </div>
                  ) : <span className="text-muted">-</span>}
                </td>
                <td>{task.startDate || '-'}</td>
                <td className={isDelayed ? 'text-danger' : ''}>{task.dueDate || '-'}</td>
                <td>
                  {totalSubTasks > 0 ? (
                    <span className="text-muted text-sm flex items-center gap-1">
                      <CheckSquare size={14} /> {completedSubTasks}/{totalSubTasks}
                    </span>
                  ) : '-'}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
