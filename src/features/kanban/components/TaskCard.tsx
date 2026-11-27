import React from 'react';
import { Draggable } from '@hello-pangea/dnd';
import { Trash2, Tag } from 'lucide-react';
import { Card, CardContent } from '../../../components/ui/Card';
import type { Priority, Task } from '../types';
import { cn } from '../../../lib/utils';

interface TaskCardProps {
  task: Task;
  index: number;
  onDelete: (taskId: string) => void;
}

const priorityBadges: Record<Priority, { bg: string; text: string }> = {
  low: { bg: 'bg-gray-100 text-gray-700', text: 'Low' },
  medium: { bg: 'bg-blue-100 text-blue-700', text: 'Medium' },
  high: { bg: 'bg-orange-100 text-orange-700', text: 'High' },
  urgent: { bg: 'bg-red-100 text-red-700', text: 'Urgent' },
};

export const TaskCard: React.FC<TaskCardProps> = ({ task, index, onDelete }) => {
  return (
    <Draggable draggableId={task.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className="mb-2.5 outline-none"
        >
          <Card
            className={cn(
              'group relative border-slate-200 transition-all hover:border-[#0052cc]/50',
              snapshot.isDragging && 'shadow-lg ring-2 ring-[#0052cc] rotate-1'
            )}
          >
            <CardContent className="p-3">
              <div className="flex items-start justify-between gap-2 mb-1.5">
                <span
                  className={cn(
                    'px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider',
                    priorityBadges[task.priority].bg,
                    priorityBadges[task.priority].text
                  )}
                >
                  {priorityBadges[task.priority].text}
                </span>
                <button
                  type="button"
                  onClick={() => onDelete(task.id)}
                  className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 text-gray-400 hover:text-red-600 rounded cursor-pointer"
                  title="Delete task"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <p className="text-sm font-medium text-[#172b4d] leading-snug mb-1">{task.title}</p>

              {task.description && (
                <p className="text-xs text-[#5e6c84] line-clamp-2 mb-2 font-normal">
                  {task.description}
                </p>
              )}

              {task.tags && task.tags.length > 0 && (
                <div className="flex items-center gap-1.5 flex-wrap pt-1">
                  {task.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 text-[11px] text-[#5e6c84] bg-slate-100 px-1.5 py-0.5 rounded"
                    >
                      <Tag className="w-2.5 h-2.5" />
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </Draggable>
  );
};