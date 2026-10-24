import React from 'react';
import {
  X,
  FileJson,
  Upload,
  RefreshCw,
  PlusCircle,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { Task } from '../types';

interface ImportTasksModalProps {
  isOpen: boolean;
  onClose: () => void;
  fileName: string;
  parsedTasks: Task[];
  currentTaskCount: number;
  onConfirmImport: (tasks: Task[], mode: 'replace' | 'merge') => void;
}

export const ImportTasksModal: React.FC<ImportTasksModalProps> = ({
  isOpen,
  onClose,
  fileName,
  parsedTasks,
  currentTaskCount,
  onConfirmImport,
}) => {
  if (!isOpen) return null;

  const completedCount = parsedTasks.filter((t) => t.completed).length;
  const activeCount = parsedTasks.length - completedCount;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/70">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-indigo-100 text-indigo-700 rounded-lg">
              <FileJson className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Import Tasks from JSON
              </h2>
              <p className="text-xs text-slate-500 truncate max-w-[220px]">
                {fileName || 'backup.json'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-4">
          <div className="p-3.5 bg-indigo-50/70 border border-indigo-100 rounded-xl text-xs space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-indigo-950">
                Found {parsedTasks.length} study tasks in backup file
              </span>
              <span className="text-[11px] font-bold text-indigo-700 bg-white px-2 py-0.5 rounded-full border border-indigo-200">
                Valid JSON
              </span>
            </div>
            <div className="flex items-center gap-3 text-slate-600 text-[11px] pt-1">
              <span>• {activeCount} active tasks</span>
              <span>• {completedCount} completed tasks</span>
            </div>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            You currently have <strong className="text-slate-800">{currentTaskCount} tasks</strong> in your browser storage. How would you like to apply the imported tasks?
          </p>

          <div className="space-y-2 pt-1">
            {/* Merge Option */}
            <button
              type="button"
              onClick={() => onConfirmImport(parsedTasks, 'merge')}
              className="w-full p-3.5 rounded-xl border border-slate-200 hover:border-indigo-500 hover:bg-indigo-50/40 text-left transition-all group flex items-start gap-3"
            >
              <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                <PlusCircle className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-xs font-bold text-slate-900 group-hover:text-indigo-900">
                  Merge with Current Tasks (Recommended)
                </h4>
                <p className="text-[11px] text-slate-500 mt-0.5 leading-normal">
                  Keeps your current tasks and adds the backup tasks without deleting anything.
                </p>
              </div>
            </button>

            {/* Replace Option */}
            <button
              type="button"
              onClick={() => onConfirmImport(parsedTasks, 'replace')}
              className="w-full p-3.5 rounded-xl border border-slate-200 hover:border-amber-500 hover:bg-amber-50/30 text-left transition-all group flex items-start gap-3"
            >
              <div className="p-2 rounded-lg bg-amber-50 text-amber-600 group-hover:bg-amber-600 group-hover:text-white transition-colors">
                <RefreshCw className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-xs font-bold text-slate-900 group-hover:text-amber-900">
                  Replace All Existing Tasks
                </h4>
                <p className="text-[11px] text-slate-500 mt-0.5 leading-normal">
                  Overwrites your existing tasks with the exact tasks from this backup file.
                </p>
              </div>
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-slate-50 border-t border-slate-100 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-800 hover:bg-slate-200/60 rounded-xl transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
