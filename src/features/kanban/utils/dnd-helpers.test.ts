import { describe, expect, it } from 'vitest';
import { initialBoardData, isValidBoardData, moveTaskBetweenColumns, reorderList } from './dnd-helpers';

describe('reorderList', () => {
  it('moves an item forward within the list', () => {
    expect(reorderList(['a', 'b', 'c', 'd'], 0, 2)).toEqual(['b', 'c', 'a', 'd']);
  });

  it('moves an item backward within the list', () => {
    expect(reorderList(['a', 'b', 'c', 'd'], 3, 1)).toEqual(['a', 'd', 'b', 'c']);
  });

  it('keeps the list unchanged when start and end indexes match', () => {
    expect(reorderList(['a', 'b', 'c'], 1, 1)).toEqual(['a', 'b', 'c']);
  });

  it('does not mutate the input list', () => {
    const input = ['a', 'b', 'c'];
    reorderList(input, 0, 2);
    expect(input).toEqual(['a', 'b', 'c']);
  });
});

describe('moveTaskBetweenColumns', () => {
  const sourceColumn = { id: 'col-1', title: 'Backlog', taskIds: ['t1', 't2', 't3'] };
  const destinationColumn = { id: 'col-2', title: 'Done', taskIds: ['t4', 't5'] };

  it('removes the moved task id from the source column', () => {
    const result = moveTaskBetweenColumns(sourceColumn, destinationColumn, 1, 0);
    expect(result.sourceColumn.taskIds).toEqual(['t1', 't3']);
  });

  it('inserts the moved task id at the destination index', () => {
    const result = moveTaskBetweenColumns(sourceColumn, destinationColumn, 0, 1);
    expect(result.destinationColumn.taskIds).toEqual(['t4', 't1', 't5']);
  });

  it('appends the moved task id when destination index is the end', () => {
    const result = moveTaskBetweenColumns(sourceColumn, destinationColumn, 2, 2);
    expect(result.destinationColumn.taskIds).toEqual(['t4', 't5', 't3']);
    expect(result.sourceColumn.taskIds).toEqual(['t1', 't2']);
  });

  it('preserves column metadata', () => {
    const result = moveTaskBetweenColumns(sourceColumn, destinationColumn, 0, 0);
    expect(result.sourceColumn.id).toBe('col-1');
    expect(result.sourceColumn.title).toBe('Backlog');
    expect(result.destinationColumn.id).toBe('col-2');
    expect(result.destinationColumn.title).toBe('Done');
  });

  it('does not mutate the original columns', () => {
    moveTaskBetweenColumns(sourceColumn, destinationColumn, 0, 0);
    expect(sourceColumn.taskIds).toEqual(['t1', 't2', 't3']);
    expect(destinationColumn.taskIds).toEqual(['t4', 't5']);
  });
});

describe('initialBoardData', () => {
  it('lists every column exactly once in columnOrder', () => {
    expect([...initialBoardData.columnOrder].sort()).toEqual(Object.keys(initialBoardData.columns).sort());
  });

  it('references existing tasks from every column with matching columnId', () => {
    for (const column of Object.values(initialBoardData.columns)) {
      for (const taskId of column.taskIds) {
        const task = initialBoardData.tasks[taskId];
        expect(task).toBeDefined();
        expect(task.columnId).toBe(column.id);
      }
    }
  });

  it('places every task in exactly one column', () => {
    const referenced = Object.values(initialBoardData.columns).flatMap((column) => column.taskIds);
    expect([...referenced].sort()).toEqual(Object.keys(initialBoardData.tasks).sort());
  });
});

describe('isValidBoardData', () => {
  it('accepts the initial board data', () => {
    expect(isValidBoardData(initialBoardData)).toBe(true);
  });

  it('accepts a JSON round trip of the board', () => {
    expect(isValidBoardData(JSON.parse(JSON.stringify(initialBoardData)))).toBe(true);
  });

  it('rejects non-object payloads', () => {
    expect(isValidBoardData(null)).toBe(false);
    expect(isValidBoardData('board')).toBe(false);
    expect(isValidBoardData([])).toBe(false);
  });

  it('rejects a board missing any required top-level key', () => {
    expect(isValidBoardData({ columns: {}, columnOrder: [] })).toBe(false);
    expect(isValidBoardData({ tasks: {}, columnOrder: [] })).toBe(false);
    expect(isValidBoardData({ tasks: {}, columns: {} })).toBe(false);
  });

  it('rejects a columnOrder that is not an array of strings', () => {
    expect(isValidBoardData({ ...initialBoardData, columnOrder: 'col-1' })).toBe(false);
    expect(isValidBoardData({ ...initialBoardData, columnOrder: [1, 2] })).toBe(false);
  });

  it('rejects a columnOrder entry with no matching column', () => {
    expect(isValidBoardData({ ...initialBoardData, columnOrder: ['col-1', 'col-2', 'col-9'] })).toBe(false);
  });

  it('rejects a column that is not listed in columnOrder', () => {
    expect(isValidBoardData({ ...initialBoardData, columnOrder: ['col-1', 'col-2'] })).toBe(false);
  });

  it('rejects a column whose taskIds reference a missing task', () => {
    const columns = { ...initialBoardData.columns, 'col-1': { ...initialBoardData.columns['col-1'], taskIds: ['task-1', 'ghost'] } };
    expect(isValidBoardData({ ...initialBoardData, columns })).toBe(false);
  });

  it('rejects a task with an unknown priority', () => {
    const tasks = { ...initialBoardData.tasks, 'task-1': { ...initialBoardData.tasks['task-1'], priority: 'asap' } };
    expect(isValidBoardData({ ...initialBoardData, tasks })).toBe(false);
  });

  it('rejects a task whose id disagrees with its map key', () => {
    const tasks = { ...initialBoardData.tasks, 'task-1': { ...initialBoardData.tasks['task-1'], id: 'task-x' } };
    expect(isValidBoardData({ ...initialBoardData, tasks })).toBe(false);
  });

  it('rejects a column whose taskIds contain duplicates', () => {
    const columns = { ...initialBoardData.columns, 'col-1': { ...initialBoardData.columns['col-1'], taskIds: ['task-1', 'task-1'] } };
    expect(isValidBoardData({ ...initialBoardData, columns })).toBe(false);
  });
});
