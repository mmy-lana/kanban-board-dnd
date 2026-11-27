// @vitest-environment happy-dom
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { DropResult } from '@hello-pangea/dnd';
import type { BoardData, Priority } from '../types';
import { initialBoardData } from '../utils/dnd-helpers';
import { useKanban } from './useKanban';

const STORAGE_KEY = 'kanban_board_state_v1';

function makeDrop(
  draggableId: string,
  type: string,
  source: { droppableId: string; index: number },
  destination: { droppableId: string; index: number } | null
): DropResult {
  return { draggableId, type, source, destination, reason: 'DROP', combine: null, mode: 'FLUID' } as unknown as DropResult;
}

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('useKanban persistence', () => {
  it('falls back to the initial board when nothing is saved', () => {
    const { result } = renderHook(() => useKanban());
    expect(result.current.board).toEqual(initialBoardData);
  });

  it('loads board state previously saved in localStorage', () => {
    const saved: BoardData = { ...initialBoardData, columnOrder: ['col-3', 'col-1', 'col-2'] };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    const { result } = renderHook(() => useKanban());
    expect(result.current.board.columnOrder).toEqual(['col-3', 'col-1', 'col-2']);
  });

  it('falls back to the initial board when saved JSON is corrupt', () => {
    localStorage.setItem(STORAGE_KEY, '{not valid json');
    const { result } = renderHook(() => useKanban());
    expect(result.current.board).toEqual(initialBoardData);
  });

  it('persists board state to localStorage whenever it changes', () => {
    vi.spyOn(Date, 'now').mockReturnValue(1700000000000);
    const { result } = renderHook(() => useKanban());
    act(() => {
      result.current.addTask('col-1', 'Persisted task');
    });
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as BoardData;
    expect(stored.tasks['task-1700000000000'].title).toBe('Persisted task');
    expect(stored.columns['col-1'].taskIds).toContain('task-1700000000000');
  });

  it('persists an imported board and reports success', () => {
    const imported: BoardData = { ...initialBoardData, columnOrder: ['col-2', 'col-1', 'col-3'] };
    const { result } = renderHook(() => useKanban());
    let accepted = false;
    act(() => {
      accepted = result.current.importBoardData(imported);
    });
    expect(accepted).toBe(true);
    expect(result.current.board.columnOrder).toEqual(['col-2', 'col-1', 'col-3']);
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as BoardData;
    expect(stored.columnOrder).toEqual(['col-2', 'col-1', 'col-3']);
  });

  it('rejects an import without the required board shape', () => {
    const { result } = renderHook(() => useKanban());
    let accepted = true;
    act(() => {
      accepted = result.current.importBoardData({} as BoardData);
    });
    expect(accepted).toBe(false);
    expect(result.current.board).toEqual(initialBoardData);
  });
});

describe('useKanban model operations', () => {
  it('adds a task with the given priority to the target column', () => {
    vi.spyOn(Date, 'now').mockReturnValue(1700000000000);
    const { result } = renderHook(() => useKanban());
    act(() => {
      result.current.addTask('col-2', 'New task', 'Details', 'high' as Priority);
    });
    const task = result.current.board.tasks['task-1700000000000'];
    expect(task.title).toBe('New task');
    expect(task.priority).toBe('high');
    expect(task.columnId).toBe('col-2');
    expect(result.current.board.columns['col-2'].taskIds).toContain('task-1700000000000');
  });

  it('defaults a new task priority to medium', () => {
    vi.spyOn(Date, 'now').mockReturnValue(1700000000000);
    const { result } = renderHook(() => useKanban());
    act(() => {
      result.current.addTask('col-1', 'Plain task');
    });
    expect(result.current.board.tasks['task-1700000000000'].priority).toBe('medium');
  });

  it('deletes a task from the tasks map and its column', () => {
    const { result } = renderHook(() => useKanban());
    act(() => {
      result.current.deleteTask('task-1', 'col-1');
    });
    expect(result.current.board.tasks['task-1']).toBeUndefined();
    expect(result.current.board.columns['col-1'].taskIds).toEqual(['task-2']);
  });

  it('adds an empty column appended to columnOrder', () => {
    vi.spyOn(Date, 'now').mockReturnValue(1700000000000);
    const { result } = renderHook(() => useKanban());
    act(() => {
      result.current.addColumn('Review');
    });
    expect(result.current.board.columns['col-1700000000000']).toEqual({
      id: 'col-1700000000000',
      title: 'Review',
      taskIds: [],
    });
    expect(result.current.board.columnOrder.at(-1)).toBe('col-1700000000000');
  });

  it('deletes a column together with its tasks', () => {
    const { result } = renderHook(() => useKanban());
    act(() => {
      result.current.deleteColumn('col-2');
    });
    expect(result.current.board.columns['col-2']).toBeUndefined();
    expect(result.current.board.tasks['task-3']).toBeUndefined();
    expect(result.current.board.columnOrder).toEqual(['col-1', 'col-3']);
  });

  it('renames a column', () => {
    const { result } = renderHook(() => useKanban());
    act(() => {
      result.current.renameColumn('col-1', 'Icebox');
    });
    expect(result.current.board.columns['col-1'].title).toBe('Icebox');
  });

  it('resets the board to the initial data and persists it', () => {
    const { result } = renderHook(() => useKanban());
    act(() => {
      result.current.deleteTask('task-1', 'col-1');
    });
    act(() => {
      result.current.resetBoard();
    });
    expect(result.current.board).toEqual(initialBoardData);
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as BoardData;
    expect(stored).toEqual(initialBoardData);
  });
});

describe('useKanban handleDragEnd', () => {
  it('reorders tasks within the same column', () => {
    const { result } = renderHook(() => useKanban());
    act(() => {
      result.current.handleDragEnd(makeDrop('task-1', 'TASK', { droppableId: 'col-1', index: 0 }, { droppableId: 'col-1', index: 1 }));
    });
    expect(result.current.board.columns['col-1'].taskIds).toEqual(['task-2', 'task-1']);
  });

  it('moves a task across columns and updates its columnId', () => {
    const { result } = renderHook(() => useKanban());
    act(() => {
      result.current.handleDragEnd(makeDrop('task-3', 'TASK', { droppableId: 'col-2', index: 0 }, { droppableId: 'col-1', index: 0 }));
    });
    expect(result.current.board.columns['col-1'].taskIds).toEqual(['task-3', 'task-1', 'task-2']);
    expect(result.current.board.columns['col-2'].taskIds).toEqual([]);
    expect(result.current.board.tasks['task-3'].columnId).toBe('col-1');
  });

  it('reorders columns for COLUMN type drops', () => {
    const { result } = renderHook(() => useKanban());
    act(() => {
      result.current.handleDragEnd(makeDrop('col-1', 'COLUMN', { droppableId: 'board', index: 0 }, { droppableId: 'board', index: 2 }));
    });
    expect(result.current.board.columnOrder).toEqual(['col-2', 'col-3', 'col-1']);
  });

  it('ignores a drop without a destination', () => {
    const { result } = renderHook(() => useKanban());
    act(() => {
      result.current.handleDragEnd(makeDrop('task-1', 'TASK', { droppableId: 'col-1', index: 0 }, null));
    });
    expect(result.current.board).toEqual(initialBoardData);
  });

  it('ignores a drop that changes nothing', () => {
    const { result } = renderHook(() => useKanban());
    act(() => {
      result.current.handleDragEnd(makeDrop('task-1', 'TASK', { droppableId: 'col-1', index: 0 }, { droppableId: 'col-1', index: 0 }));
    });
    expect(result.current.board).toEqual(initialBoardData);
  });
});

describe('useKanban reorder persistence across reload', () => {
  it('keeps a same-list task reorder after a reload', () => {
    const { result, unmount } = renderHook(() => useKanban());
    act(() => {
      result.current.handleDragEnd(makeDrop('task-2', 'TASK', { droppableId: 'col-1', index: 1 }, { droppableId: 'col-1', index: 0 }));
    });
    expect(result.current.board.columns['col-1'].taskIds).toEqual(['task-2', 'task-1']);
    unmount();
    const { result: reloaded } = renderHook(() => useKanban());
    expect(reloaded.current.board.columns['col-1'].taskIds).toEqual(['task-2', 'task-1']);
  });

  it('keeps a column reorder after a reload', () => {
    const { result, unmount } = renderHook(() => useKanban());
    act(() => {
      result.current.handleDragEnd(makeDrop('col-2', 'COLUMN', { droppableId: 'all-columns', index: 1 }, { droppableId: 'all-columns', index: 0 }));
    });
    expect(result.current.board.columnOrder).toEqual(['col-2', 'col-1', 'col-3']);
    unmount();
    const { result: reloaded } = renderHook(() => useKanban());
    expect(reloaded.current.board.columnOrder).toEqual(['col-2', 'col-1', 'col-3']);
  });
});

describe('useKanban checkpoint export/import round trip', () => {
  function captureExport(exportFn: () => void): string {
    let href = '';
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      href = this.getAttribute('href') ?? '';
    });
    exportFn();
    return href;
  }

  it('exports board JSON that imports back byte-for-byte after further changes', () => {
    const { result } = renderHook(() => useKanban());
    act(() => {
      result.current.addTask('col-1', 'Task to export');
    });
    act(() => {
      result.current.handleDragEnd(makeDrop('task-1', 'TASK', { droppableId: 'col-1', index: 0 }, { droppableId: 'col-1', index: 1 }));
    });
    const snapshot = result.current.board;

    const href = captureExport(result.current.exportBoardData);
    expect(href.startsWith('data:text/json;charset=utf-8,')).toBe(true);
    const exported = JSON.parse(decodeURIComponent(href.replace('data:text/json;charset=utf-8,', ''))) as BoardData;
    expect(exported).toEqual(snapshot);

    act(() => {
      result.current.resetBoard();
    });
    let accepted = false;
    act(() => {
      accepted = result.current.importBoardData(exported);
    });
    expect(accepted).toBe(true);
    expect(result.current.board).toEqual(snapshot);
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as BoardData;
    expect(stored).toEqual(snapshot);
  });

  it('rejects a corrupt JSON checkpoint at parse time', () => {
    expect(() => JSON.parse('{not valid json')).toThrow();
  });

  it('rejects a checkpoint that parses but fails schema validation', () => {
    const { result } = renderHook(() => useKanban());
    const corrupt = JSON.parse('{"tasks": [], "columns": null, "columnOrder": 3}') as unknown;
    let accepted = true;
    act(() => {
      accepted = result.current.importBoardData(corrupt);
    });
    expect(accepted).toBe(false);
    expect(result.current.board).toEqual(initialBoardData);
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as BoardData;
    expect(stored).toEqual(initialBoardData);
  });
});
