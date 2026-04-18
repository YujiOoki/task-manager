import { useState } from 'react';
import {
  DndContext,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
  DragStartEvent,
  DragEndEvent,
  defaultDropAnimationSideEffects
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { Column } from './Column';
import { TaskCard } from './TaskCard';
import { useStore } from '../store';
import { COLUMNS } from '../utils';
import { Task, ColumnId } from '../types';
import './KanbanBoard.css';

interface Props {
  onTaskClick: (task: Task) => void;
}

export function KanbanBoard({ onTaskClick }: Props) {
  const { tasks, moveTask, activeMilestoneId } = useStore();
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  // Filter tasks based on active milestone
  const filteredTasks = activeMilestoneId 
    ? tasks.filter(t => t.milestoneId === activeMilestoneId)
    : tasks;

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const task = filteredTasks.find(t => t.id === active.id);
    if (task) setActiveTask(task);
  };

  const handleDragOver = () => {
    // Basic logic is handled on DragEnd for moving between columns.
    // If we wanted to reorder within a column, we'd handle it here.
    // Since we mainly focus on column changes, DragEnd is enough.
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);

    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    // Check if dropping on a column
    const overColumn = COLUMNS.find(c => c.id === overId);
    
    // Check if dropping on another task
    const overTask = tasks.find(t => t.id === overId);

    const targetColumnId = overColumn ? (overColumn.id as ColumnId) : (overTask ? overTask.columnId : null);

    if (targetColumnId && activeTask?.columnId !== targetColumnId) {
      moveTask(activeId, targetColumnId);
    }
  };

  const dropAnimation = {
    sideEffects: defaultDropAnimationSideEffects({ styles: { active: { opacity: '0.5' } } }),
  };

  return (
    <div className="kanban-board-container">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="kanban-board">
          {COLUMNS.map(col => (
            <Column 
              key={col.id} 
              id={col.id as ColumnId} 
              title={col.title} 
              tasks={filteredTasks.filter(t => t.columnId === col.id)}
              onTaskClick={onTaskClick}
            />
          ))}
        </div>

        <DragOverlay dropAnimation={dropAnimation}>
          {activeTask ? <TaskCard task={activeTask} onClick={() => {}} /> : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
