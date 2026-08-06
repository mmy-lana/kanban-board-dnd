import type { BoardData, ColumnType } from '../types';

/**
 * Reorders items within the same array index range.
 */
export function reorderList<T>(list: T[], startIndex: number, endIndex: number): T[] {
  const result = Array.from(list);
  const [removed] = result.splice(startIndex, 1);
  result.splice(endIndex, 0, removed);
  return result;
}

/**
 * Moves a task ID from one column array to another at specified index.
 */
export function moveTaskBetweenColumns(
  sourceColumn: ColumnType,
  destinationColumn: ColumnType,
  sourceIndex: number,
  destinationIndex: number
): { sourceColumn: ColumnType; destinationColumn: ColumnType } {
  const newSourceTaskIds = Array.from(sourceColumn.taskIds);
  const [movedTaskId] = newSourceTaskIds.splice(sourceIndex, 1);

  const newDestinationTaskIds = Array.from(destinationColumn.taskIds);
  newDestinationTaskIds.splice(destinationIndex, 0, movedTaskId);

  return {
    sourceColumn: {
      ...sourceColumn,
      taskIds: newSourceTaskIds,
    },
    destinationColumn: {
      ...destinationColumn,
      taskIds: newDestinationTaskIds,
    },
  };
}

/**
 * Provides initial mock state for corporate kanban workflow.
 */
export const initialBoardData: BoardData = {
  tasks: {
    'task-1': {
      id: 'task-1',
      title: 'Setup Vite + React & Tailwind Environment',
      description: 'Configure initial project scaffolding with custom corporate design tokens.',
      priority: 'high',
      tags: ['Infrastructure', 'DevOps'],
      columnId: 'col-1',
      createdAt: new Date().toISOString(),
    },
    'task-2': {
      id: 'task-2',
      title: 'Implement Core Drag and Drop State Hook',
      description: 'Encapsulate Board state logic into reusable useKanban custom hook.',
      priority: 'urgent',
      tags: ['Feature', 'State'],
      columnId: 'col-1',
      createdAt: new Date().toISOString(),
    },
    'task-3': {
      id: 'task-3',
      title: 'Design Atomic UI Elements',
      description: 'Build cohesive Button, Card, and Input components using corporate palette.',
      priority: 'medium',
      tags: ['UI/UX', 'Atoms'],
      columnId: 'col-2',
      createdAt: new Date().toISOString(),
    },
    'task-4': {
      id: 'task-4',
      title: 'Vercel Pipeline Automated Deployment',
      description: 'Verify preview deployments for GitHub pull requests.',
      priority: 'low',
      tags: ['CI/CD'],
      columnId: 'col-3',
      createdAt: new Date().toISOString(),
    },
  },
  columns: {
    'col-1': {
      id: 'col-1',
      title: 'Backlog',
      taskIds: ['task-1', 'task-2'],
    },
    'col-2': {
      id: 'col-2',
      title: 'In Progress',
      taskIds: ['task-3'],
    },
    'col-3': {
      id: 'col-3',
      title: 'Done',
      taskIds: ['task-4'],
    },
  },
  columnOrder: ['col-1', 'col-2', 'col-3'],
};