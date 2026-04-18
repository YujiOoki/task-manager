import { useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { ColumnId, Task } from '../types';
import { TaskCard } from './TaskCard';
import { Plus } from 'lucide-react';
import { useStore } from '../store';
import './Column.css';

interface Props {
  id: ColumnId;
  title: string;
  tasks: Task[];
  onTaskClick: (task: Task) => void;
}

export function Column({ id, title, tasks, onTaskClick }: Props) {
  const { setNodeRef } = useDroppable({ id });
  const { addTask, activeMilestoneId } = useStore();
  
  const [isAdding, setIsAdding] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');

  const handleAddTask = () => {
    if (newTaskTitle.trim()) {
      addTask({
        title: newTaskTitle.trim(),
        description: '',
        columnId: id,
        dueDate: null,
        milestoneId: activeMilestoneId
      });
      setNewTaskTitle('');
      setIsAdding(false);
    }
  };

  const getStatusColor = (colId: string) => {
    switch (colId) {
      case 'todo': return 'var(--status-todo)';
      case 'doing': return 'var(--status-doing)';
      case 'delayed': return 'var(--status-delayed)';
      case 'done': return 'var(--status-done)';
      case 'on_hold': return 'var(--status-on-hold)';
      case 'cancelled': return 'var(--status-cancelled)';
      default: return 'var(--text-muted)';
    }
  };

  return (
    <div className="column glass">
      <div className="column-header">
        <div className="column-title-wrap">
          <span className="status-dot" style={{ backgroundColor: getStatusColor(id) }}></span>
          <h3 className="column-title">{title}</h3>
          <span className="task-count">{tasks.length}</span>
        </div>
        {(id === 'todo' || id === 'doing') && (
          <button className="btn-icon" onClick={() => setIsAdding(true)}>
            <Plus size={18} />
          </button>
        )}
      </div>

      {isAdding && (
        <div className="add-task-form">
          <input
            type="text"
            autoFocus
            placeholder="タスク名を入力..."
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleAddTask();
              if (e.key === 'Escape') setIsAdding(false);
            }}
          />
          <div className="add-task-actions">
            <button className="btn-save-sm" onClick={handleAddTask}>追加</button>
            <button className="btn-cancel-sm" onClick={() => setIsAdding(false)}>×</button>
          </div>
        </div>
      )}

      <div ref={setNodeRef} className="column-droppable-area">
        <SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.map(task => (
            <TaskCard key={task.id} task={task} onClick={onTaskClick} />
          ))}
        </SortableContext>
      </div>
    </div>
  );
}
