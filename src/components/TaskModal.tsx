import { useState, useEffect } from 'react';
import { useStore } from '../store';
import { Task } from '../types';
import { X, Play, Square, Plus, Trash2, CheckCircle2, Circle } from 'lucide-react';
import { formatTime } from '../utils';
import './TaskModal.css';

interface Props {
  task: Task;
  onClose: () => void;
}

export function TaskModal({ task, onClose }: Props) {
  const { updateTask, addSubTask, updateSubTask, deleteSubTask, toggleSubTaskTimer, deleteTask } = useStore();
  const [newSubTask, setNewSubTask] = useState('');

  // 閉じる時のエスケープキーハンドリング
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  const handleAddSubTask = () => {
    if (newSubTask.trim()) {
      addSubTask(task.id, newSubTask.trim());
      setNewSubTask('');
    }
  };

  const handleDeleteTask = () => {
    if (confirm('このタスクを削除してもよろしいですか？')) {
      deleteTask(task.id);
      onClose();
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content glass-panel" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <input
            className="task-title-input"
            value={task.title}
            onChange={(e) => updateTask(task.id, { title: e.target.value })}
            placeholder="タスク名"
          />
          <button className="btn-close-modal" onClick={onClose}><X /></button>
        </div>

        <div className="modal-body">
          <div className="form-group-row">
            <div className="form-group">
              <label>担当者</label>
              <input 
                type="text"
                value={task.assignee || ''}
                onChange={(e) => updateTask(task.id, { assignee: e.target.value || null })}
                placeholder="担当者名を入力"
              />
            </div>
          </div>
          
          <div className="form-group-row">
            <div className="form-group">
              <label>予定開始日</label>
              <input 
                type="date"
                value={task.plannedStartDate || ''}
                onChange={(e) => updateTask(task.id, { plannedStartDate: e.target.value || null })}
              />
            </div>
            <div className="form-group">
              <label>開始日 (実績)</label>
              <input 
                type="date"
                value={task.startDate || ''}
                onChange={(e) => updateTask(task.id, { startDate: e.target.value || null })}
              />
            </div>
            <div className="form-group">
              <label>期限</label>
              <input 
                type="date"
                value={task.dueDate || ''}
                onChange={(e) => updateTask(task.id, { dueDate: e.target.value || null })}
              />
            </div>
          </div>

          <div className="form-group">
            <label>詳細</label>
            <textarea
              value={task.description}
              onChange={(e) => updateTask(task.id, { description: e.target.value })}
              placeholder="タスクの詳細を記入..."
              rows={4}
            />
          </div>

          <div className="subtasks-section">
            <h4>サブタスク ({task.subTasks.filter(st => st.completed).length}/{task.subTasks.length})</h4>
            
            <div className="add-subtask">
              <input
                type="text"
                value={newSubTask}
                onChange={(e) => setNewSubTask(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddSubTask()}
                placeholder="新しいサブタスク..."
              />
              <button className="btn-save-sm" onClick={handleAddSubTask}>
                <Plus size={16} /> 追加
              </button>
            </div>

            <ul className="subtask-list">
              {task.subTasks.map(st => {
                const estimatedSeconds = (st.estimatedManDays || 0) * 8 * 3600;
                const isOvertime = estimatedSeconds > 0 && st.elapsedSeconds > estimatedSeconds;
                
                return (
                  <li key={st.id} className={`subtask-item ${st.completed ? 'completed' : ''}`}>
                    <button 
                      className="subtask-check" 
                      onClick={() => updateSubTask(task.id, st.id, { completed: !st.completed })}
                    >
                      {st.completed ? <CheckCircle2 className="text-success" /> : <Circle className="text-muted" />}
                    </button>
                    
                    <div className="subtask-info">
                      <input 
                         className="subtask-title-input"
                         value={st.title} 
                         onChange={(e) => updateSubTask(task.id, st.id, { title: e.target.value })}
                         placeholder="サブタスク名"
                      />
                      <div className="subtask-estimated">
                        <label>予定工数:</label>
                        <input 
                          type="number"
                          step="0.1"
                          min="0"
                          title="予定工数 (人日)"
                          placeholder="0.0"
                          value={st.estimatedManDays || ''}
                          onChange={(e) => updateSubTask(task.id, st.id, { estimatedManDays: parseFloat(e.target.value) || 0 })}
                        /> 人日
                      </div>
                    </div>
                    
                    <div className="subtask-timer">
                      <span className={`time-display ${isOvertime ? 'text-danger' : ''}`}>
                        {formatTime(st.elapsedSeconds)}
                        {estimatedSeconds > 0 && <span className="time-estimated"> / {formatTime(estimatedSeconds)}</span>}
                      </span>
                      <button 
                        className={`btn-timer ${st.isRunning ? 'is-running' : ''}`}
                        onClick={() => toggleSubTaskTimer(task.id, st.id)}
                      >
                        {st.isRunning ? <Square size={14} /> : <Play size={14} />}
                      </button>
                      <button className="btn-delete-subtask" onClick={() => deleteSubTask(task.id, st.id)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn-delete-task" onClick={handleDeleteTask}>タスクを削除</button>
        </div>
      </div>
    </div>
  );
}
