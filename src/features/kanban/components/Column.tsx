import React, { useState } from 'react';
import { Droppable, Draggable } from '@hello-pangea/dnd';
import { Plus, Trash2, X } from 'lucide-react';
import type { ColumnType, Priority, Task } from '../types';
import { TaskCard } from './TaskCard';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';

interface ColumnProps {
  column: ColumnType;
  tasks: Task[];
  index: number;
  onAddTask: (columnId: string, title: string, description?: string, priority?: Priority) => void;
  onDeleteTask: (taskId: string, columnId: string) => void;
  onDeleteColumn: (columnId: string) => void;
  onRenameColumn: (columnId: string, title: string) => void;
}

export const Column: React.FC<ColumnProps> = ({
  column,
  tasks,
  index,
  onAddTask,
  onDeleteTask,
  onDeleteColumn,
  onRenameColumn,
}) => {
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleInput, setTitleInput] = useState(column.title);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskPriority, setTaskPriority] = useState<Priority>('medium');

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    onAddTask(column.id, taskTitle.trim(), taskDesc.trim(), taskPriority);
    setTaskTitle('');
    setTaskDesc('');
    setTaskPriority('medium');
    setIsAddingTask(false);
  };

  const handleTitleSubmit = () => {
    if (titleInput.trim() && titleInput !== column.title) {
      onRenameColumn(column.id, titleInput.trim());
    }
    setIsEditingTitle(false);
  };

  return (
    <Draggable draggableId={column.id} index={index}>
      {(provided) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          className="w-72 shrink-0 flex flex-col max-h-full rounded-xl bg-[#f4f5f7] border border-slate-200 shadow-sm"
        >
          {/* Header */}
          <div
            {...provided.dragHandleProps}
            className="p-3 pb-2 flex items-center justify-between cursor-grab active:cursor-grabbing"
          >
            {isEditingTitle ? (
              <Input
                value={titleInput}
                onChange={(e) => setTitleInput(e.target.value)}
                onBlur={handleTitleSubmit}
                onKeyDown={(e) => e.key === 'Enter' && handleTitleSubmit()}
                autoFocus
                className="text-sm font-semibold h-7 py-0"
              />
            ) : (
              <div className="flex items-center gap-2" onClick={() => setIsEditingTitle(true)}>
                <h2 className="text-sm font-bold text-[#172b4d]">{column.title}</h2>
                <span className="text-xs bg-slate-200 text-[#5e6c84] font-bold px-2 py-0.5 rounded-full">
                  {tasks.length}
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={() => onDeleteColumn(column.id)}
              className="p-1 text-gray-400 hover:text-red-600 rounded cursor-pointer transition-colors"
              title="Delete Column"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>

          {/* Task Droppable Area */}
          <Droppable droppableId={column.id} type="TASK">
            {(dropProvided, dropSnapshot) => (
              <div
                ref={dropProvided.innerRef}
                {...dropProvided.droppableProps}
                className={`p-2 flex-1 overflow-y-auto min-h-25 transition-colors ${
                  dropSnapshot.isDraggingOver ? 'bg-blue-50/50' : ''
                }`}
              >                {tasks.map((task, taskIdx) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    index={taskIdx}
                    onDelete={(id) => onDeleteTask(id, column.id)}
                  />
                ))}
                {dropProvided.placeholder}
              </div>
            )}
          </Droppable>

          {/* Quick Task Creation Footer */}
          <div className="p-2 pt-0">
            {isAddingTask ? (
              <form onSubmit={handleCreateTask} className="bg-white p-2.5 rounded-lg border border-slate-200 shadow-xs flex flex-col gap-2">
                <Input
                  aria-label="Task title"
                  placeholder="Task title..."
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  autoFocus
                />
                <Input
                  aria-label="Task description"
                  placeholder="Description (optional)"
                  value={taskDesc}
                  onChange={(e) => setTaskDesc(e.target.value)}
                />
                <select
                  aria-label="Task priority"
                  value={taskPriority}
                  onChange={(e) => setTaskPriority(e.target.value as Priority)}
                  className="text-xs rounded border border-gray-300 p-1.5 text-[#172b4d]"
                >
                  <option value="low">Low Priority</option>
                  <option value="medium">Medium Priority</option>
                  <option value="high">High Priority</option>
                  <option value="urgent">Urgent Priority</option>
                </select>
                <div className="flex items-center gap-1.5 mt-1">
                  <Button type="submit" size="sm" variant="primary">
                    Add Card
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    aria-label="Cancel adding card"
                    onClick={() => setIsAddingTask(false)}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </form>
            ) : (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsAddingTask(true)}
                className="w-full justify-start text-[#5e6c84] hover:bg-slate-200/60 hover:text-[#172b4d]"
                leftIcon={<Plus className="w-4 h-4" />}
              >
                Add a card
              </Button>
            )}
          </div>
        </div>
      )}
    </Draggable>
  );
};