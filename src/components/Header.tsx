import { useState } from 'react';
import { useStore } from '../store';
import { Target, Plus, LayoutDashboard, List, BarChartHorizontal } from 'lucide-react';
import './Header.css';

export function Header() {
  const { milestones, activeMilestoneId, setActiveMilestoneId, addMilestone, viewMode, setViewMode } = useStore();
  const [isAddingMode, setIsAddingMode] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDueDate, setNewDueDate] = useState('');

  const handleAdd = () => {
    if (newTitle.trim()) {
      addMilestone(newTitle, newDueDate || null);
      setNewTitle('');
      setNewDueDate('');
      setIsAddingMode(false);
    }
  };

  return (
    <header className="app-header glass">
      <div className="header-left">
        <Target className="app-logo-icon" />
        <h1>Tasker</h1>
      </div>
      
      <div className="header-right">
        <div className="view-mode-toggle">
          <button className={`btn-view ${viewMode === 'kanban' ? 'active' : ''}`} onClick={() => setViewMode('kanban')} title="カンバンボード">
            <LayoutDashboard size={18} />
          </button>
          <button className={`btn-view ${viewMode === 'list' ? 'active' : ''}`} onClick={() => setViewMode('list')} title="リスト表示">
            <List size={18} />
          </button>
          <button className={`btn-view ${viewMode === 'gantt' ? 'active' : ''}`} onClick={() => setViewMode('gantt')} title="ガントチャート">
            <BarChartHorizontal size={18} />
          </button>
        </div>

        <div className="milestone-selector">
          <label>マイルストーン:</label>
          <select 
            value={activeMilestoneId || ''} 
            onChange={(e) => setActiveMilestoneId(e.target.value || null)}
          >
            <option value="">すべて表示</option>
            {milestones.map(m => (
              <option key={m.id} value={m.id}>{m.title}</option>
            ))}
          </select>
        </div>
        
        {!isAddingMode ? (
          <button className="btn-add-milestone" onClick={() => setIsAddingMode(true)}>
            <Plus size={16} /> 追加
          </button>
        ) : (
          <div className="add-milestone-form">
            <input 
              type="text" 
              placeholder="タイトル" 
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              autoFocus
            />
            <input 
              type="date" 
              value={newDueDate}
              onChange={(e) => setNewDueDate(e.target.value)}
            />
            <button className="btn-save" onClick={handleAdd}>保存</button>
            <button className="btn-cancel" onClick={() => setIsAddingMode(false)}>×</button>
          </div>
        )}
      </div>
    </header>
  );
}
