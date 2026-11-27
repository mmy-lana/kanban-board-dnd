import { useState, useEffect } from 'react';
import type { DropResult } from '@hello-pangea/dnd';
import type { BoardData, Priority, Task } from '../types';
import { initialBoardData, isValidBoardData, moveTaskBetweenColumns, reorderList } from '../utils/dnd-helpers';

const LOCAL_STORAGE_KEY = 'kanban_board_state_v1';

export function useKanban() {
  const [board, setBoard] = useState<BoardData>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      try {
        const parsed: unknown = JSON.parse(saved);
        return isValidBoardData(parsed) ? parsed : initialBoardData;
      } catch {
        return initialBoardData;
      }
    }
    return initialBoardData;
  });

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(board));
  }, [board]);

  const handleDragEnd = (result: DropResult) => {
    const { destination, source, draggableId, type } = result;

    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    // Handling Column Reordering
    if (type === 'COLUMN') {
      const newColumnOrder = reorderList(board.columnOrder, source.index, destination.index);
      setBoard((prev) => ({ ...prev, columnOrder: newColumnOrder }));
      return;
    }

    // Handling Task Reordering within same column
    const sourceCol = board.columns[source.droppableId];
    const destCol = board.columns[destination.droppableId];

    if (sourceCol === destCol) {
      const newTaskIds = reorderList(sourceCol.taskIds, source.index, destination.index);
      const updatedColumn = { ...sourceCol, taskIds: newTaskIds };
      setBoard((prev) => ({
        ...prev,
        columns: { ...prev.columns, [updatedColumn.id]: updatedColumn },
      }));
      return;
    }

    // Handling Task Movement between different columns
    const { sourceColumn, destinationColumn } = moveTaskBetweenColumns(
      sourceCol,
      destCol,
      source.index,
      destination.index
    );

    const movedTask = { ...board.tasks[draggableId], columnId: destinationColumn.id };

    setBoard((prev) => ({
      ...prev,
      tasks: { ...prev.tasks, [draggableId]: movedTask },
      columns: {
        ...prev.columns,
        [sourceColumn.id]: sourceColumn,
        [destinationColumn.id]: destinationColumn,
      },
    }));
  };

  const addTask = (columnId: string, title: string, description?: string, priority: Priority = 'medium') => {
    const newTaskId = `task-${Date.now()}`;
    const newTask: Task = {
      id: newTaskId,
      title,
      description,
      priority,
      tags: ['General'],
      columnId,
      createdAt: new Date().toISOString(),
    };

    setBoard((prev) => ({
      ...prev,
      tasks: { ...prev.tasks, [newTaskId]: newTask },
      columns: {
        ...prev.columns,
        [columnId]: {
          ...prev.columns[columnId],
          taskIds: [...prev.columns[columnId].taskIds, newTaskId],
        },
      },
    }));
  };

  const deleteTask = (taskId: string, columnId: string) => {
    setBoard((prev) => {
      const newTasks = { ...prev.tasks };
      delete newTasks[taskId];

      const updatedColumn = {
        ...prev.columns[columnId],
        taskIds: prev.columns[columnId].taskIds.filter((id) => id !== taskId),
      };

      return {
        ...prev,
        tasks: newTasks,
        columns: { ...prev.columns, [columnId]: updatedColumn },
      };
    });
  };

  const addColumn = (title: string) => {
    const newColId = `col-${Date.now()}`;
    const newColumn = { id: newColId, title, taskIds: [] };

    setBoard((prev) => ({
      ...prev,
      columns: { ...prev.columns, [newColId]: newColumn },
      columnOrder: [...prev.columnOrder, newColId],
    }));
  };

  const deleteColumn = (columnId: string) => {
    setBoard((prev) => {
      const targetCol = prev.columns[columnId];
      const newTasks = { ...prev.tasks };
      targetCol.taskIds.forEach((id) => delete newTasks[id]);

      const newColumns = { ...prev.columns };
      delete newColumns[columnId];

      return {
        ...prev,
        tasks: newTasks,
        columns: newColumns,
        columnOrder: prev.columnOrder.filter((id) => id !== columnId),
      };
    });
  };

  const renameColumn = (columnId: string, title: string) => {
    setBoard((prev) => ({
      ...prev,
      columns: {
        ...prev.columns,
        [columnId]: { ...prev.columns[columnId], title },
      },
    }));
  };

  const resetBoard = () => {
    setBoard(initialBoardData);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(initialBoardData));
  };

  const exportBoardData = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(board, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `kanban_checkpoint_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const importBoardData = (importedData: unknown) => {
    if (!isValidBoardData(importedData)) return false;
    setBoard(importedData);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(importedData));
    return true;
  };

  return {
    board,
    handleDragEnd,
    addTask,
    deleteTask,
    addColumn,
    deleteColumn,
    renameColumn,
    resetBoard,
    exportBoardData,
    importBoardData,
  };
}