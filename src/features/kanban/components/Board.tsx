import React, { useState, useRef } from 'react';
import { DragDropContext, Droppable } from '@hello-pangea/dnd';
import { Plus, Download, Upload, RotateCcw } from 'lucide-react';
import { useKanban } from '../hooks/useKanban';
import { Column } from './Column';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import type { BoardData } from '../types';

interface BoardProps {
  searchQuery?: string;
}

export const Board: React.FC<BoardProps> = ({ searchQuery = '' }) => {
  const {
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
  } = useKanban();

  const [isAddingColumn, setIsAddingColumn] = useState(false);
  const [newColumnTitle, setNewColumnTitle] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleCreateColumn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newColumnTitle.trim()) return;
    addColumn(newColumnTitle.trim());
    setNewColumnTitle('');
    setIsAddingColumn(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string) as BoardData;
        const success = importBoardData(parsed);
        if (!success) {
          alert('Invalid JSON structure for Kanban checkpoint file.');
        }
      } catch {
        alert('Failed to parse the uploaded JSON file.');
      }
    };
    reader.readAsText(file);
    if (e.target) e.target.value = '';
  };

  const queryLower = searchQuery.toLowerCase().trim();

  return (
    <div className="flex flex-col h-full">
      {/* Local Checkpoint Controls Toolbar */}
      <div className="px-6 py-2 bg-black/15 flex items-center justify-between border-b border-white/10 text-white text-xs shrink-0">
        <div className="flex items-center gap-2">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept=".json"
            aria-label="Import checkpoint file"
            className="hidden"
          />
          <Button
            variant="ghost"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
            className="text-white hover:bg-white/20 h-7 text-xs"
            leftIcon={<Upload className="w-3.5 h-3.5" />}
          >
            Import Checkpoint
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={exportBoardData}
            className="text-white hover:bg-white/20 h-7 text-xs"
            leftIcon={<Download className="w-3.5 h-3.5" />}
          >
            Export Backup (.json)
          </Button>
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            if (confirm('Reset board to initial template state? Current local changes will be replaced.')) {
              resetBoard();
            }
          }}
          className="text-amber-200 hover:bg-white/20 h-7 text-xs"
          leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
        >
          Restore Demo Template
        </Button>
      </div>

      <DragDropContext onDragEnd={handleDragEnd}>
        <Droppable droppableId="all-columns" direction="horizontal" type="COLUMN">
          {(provided) => (
            <div
              ref={provided.innerRef}
              {...provided.droppableProps}
              className="flex items-start gap-4 p-6 overflow-x-auto flex-1"
            >
              {board.columnOrder.length === 0 && (
                <div className="bg-white/90 backdrop-blur-md rounded-xl p-6 text-center max-w-md mx-auto my-auto shadow-xl border border-white/40">
                  <h3 className="font-bold text-lg text-[#172b4d] mb-2">Board is Empty</h3>
                  <p className="text-xs text-[#5e6c84] mb-4">
                    All lists have been removed. You can create a new list or restore the original demo state.
                  </p>
                  <Button variant="primary" onClick={resetBoard} leftIcon={<RotateCcw className="w-4 h-4" />}>
                    Restore Demo Board
                  </Button>
                </div>
              )}

              {board.columnOrder.map((colId, index) => {
                const column = board.columns[colId];
                if (!column) return null;
                const tasks = column.taskIds
                  .map((taskId) => board.tasks[taskId])
                  .filter((task) => {
                    if (!task) return false;
                    if (!queryLower) return true;
                    return (
                      task.title.toLowerCase().includes(queryLower) ||
                      (task.description && task.description.toLowerCase().includes(queryLower)) ||
                      task.tags.some((tag) => tag.toLowerCase().includes(queryLower))
                    );
                  });

                return (
                  <Column
                    key={column.id}
                    column={column}
                    tasks={tasks}
                    index={index}
                    onAddTask={addTask}
                    onDeleteTask={deleteTask}
                    onDeleteColumn={deleteColumn}
                    onRenameColumn={renameColumn}
                  />
                );
              })}
              {provided.placeholder}

              {/* Add Column Button / Form */}
              <div className="w-72 shrink-0">
                {isAddingColumn ? (
                  <form
                    onSubmit={handleCreateColumn}
                    className="bg-[#f4f5f7] p-3 rounded-xl border border-slate-200 flex flex-col gap-2"
                  >
                    <Input
                      aria-label="Column title"
                      placeholder="Enter column title..."
                      value={newColumnTitle}
                      onChange={(e) => setNewColumnTitle(e.target.value)}
                      autoFocus
                    />
                    <div className="flex items-center gap-2">
                      <Button type="submit" size="sm" variant="primary">
                        Add List
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => setIsAddingColumn(false)}
                      >
                        Cancel
                      </Button>
                    </div>
                  </form>
                ) : (
                  <Button
                    variant="subtle"
                    onClick={() => setIsAddingColumn(true)}
                    className="w-full justify-start bg-white/20 hover:bg-white/30 text-white border border-white/20 backdrop-blur-xs h-11"
                    leftIcon={<Plus className="w-4 h-4" />}
                  >
                    Add another list
                  </Button>
                )}
              </div>
            </div>
          )}
        </Droppable>
      </DragDropContext>
    </div>
  );
};