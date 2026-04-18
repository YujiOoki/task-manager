import { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { KanbanBoard } from './components/KanbanBoard';
import { ListView } from './components/ListView';
import { GanttView } from './components/GanttView';
import { TaskModal } from './components/TaskModal';
import { useStore } from './store';
import { Task } from './types';
import './App.css';

function App() {
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const { 
    tasks, 
    tickTimers, 
    viewMode, 
    checkOverdueTasks, 
    pendingDelayPrompts, 
    resolveDelayPrompt,
    autoMovedNotifications,
    clearAutoMovedNotification
  } = useStore();

  useEffect(() => {
    // マウント時の自動遅延処理
    checkOverdueTasks(false);
  }, [checkOverdueTasks]);

  useEffect(() => {
    const interval = setInterval(() => {
      tickTimers();
      // タイマー更新のたびに動的検知
      checkOverdueTasks(true);
    }, 1000);
    return () => clearInterval(interval);
  }, [tickTimers, checkOverdueTasks]);

  const currentTask = selectedTask ? tasks.find(t => t.id === selectedTask.id) : null;
  
  const pendingTask = pendingDelayPrompts.length > 0 
    ? tasks.find(t => t.id === pendingDelayPrompts[0]) 
    : null;

  return (
    <div className="app-container">
      <Header />
      <main className="app-main">
        {viewMode === 'kanban' && <KanbanBoard onTaskClick={setSelectedTask} />}
        {viewMode === 'list' && <ListView onTaskClick={setSelectedTask} />}
        {viewMode === 'gantt' && <GanttView onTaskClick={setSelectedTask} />}
      </main>

      {currentTask && (
        <TaskModal 
          task={currentTask} 
          onClose={() => setSelectedTask(null)} 
        />
      )}

      {/* 遅延検知ポップアップ */}
      {pendingTask && (
        <div className="popup-overlay">
          <div className="popup-dialog glass-panel">
            <h4>タスクの遅延を検知</h4>
            <p>「{pendingTask.title}」の期限が過ぎています。<br/>遅延列に移動しますか？</p>
            <div className="popup-actions">
              <button className="btn-save" onClick={() => resolveDelayPrompt(pendingTask.id, true)}>はい</button>
              <button className="btn-cancel" onClick={() => resolveDelayPrompt(pendingTask.id, false)}>いいえ</button>
            </div>
          </div>
        </div>
      )}

      {/* 遅延自動移動通知トースト */}
      {autoMovedNotifications.length > 0 && (
        <div className="notification-container">
          {autoMovedNotifications.map(id => {
            const task = tasks.find(t => t.id === id);
            if (!task) {
              setTimeout(() => clearAutoMovedNotification(id), 0);
              return null;
            }
            return (
              <div key={id} className="notification-toast glass">
                <p>「{task.title}」が遅延しています。<br/>遅延列に移動しました。</p>
                <button onClick={() => clearAutoMovedNotification(id)}>×</button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default App;
