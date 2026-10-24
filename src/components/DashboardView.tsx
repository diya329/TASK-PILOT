import React, { useState, useMemo, useRef } from 'react';
import {
  Search,
  Filter,
  ArrowUpDown,
  CheckCircle2,
  Clock,
  AlertTriangle,
  RotateCcw,
  Trash2,
  Plus,
  BookOpen,
  Sparkles,
  CalendarCheck,
  Check,
  Download,
  Upload,
  FileJson,
} from 'lucide-react';
import { Task, SortOption, SubjectCategory, Priority } from '../types';
import { TaskCard } from './TaskCard';
import { sortTasks } from '../utils/scheduler';
import { exportTasksToJson, parseTasksFromJson } from '../utils/storage';
import { ImportTasksModal } from './ImportTasksModal';

interface DashboardViewProps {
  tasks: Task[];
  onToggleComplete: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onOpenAddTask: () => void;
  onResetSamples: () => void;
  onClearAll: () => void;
  onImportTasks: (importedTasks: Task[], mode: 'replace' | 'merge') => void;
  onLaunchTimer: (task: Task) => void;
  onNavigateToTimetable: () => void;
}

const ALL_SUBJECTS: SubjectCategory[] = [
  'Mathematics',
  'Computer Science',
  'Sciences',
  'Literature & History',
  'Languages',
  'Economics & Business',
  'General Study',
];

export const DashboardView: React.FC<DashboardViewProps> = ({
  tasks,
  onToggleComplete,
  onEdit,
  onDelete,
  onOpenAddTask,
  onResetSamples,
  onClearAll,
  onImportTasks,
  onLaunchTimer,
  onNavigateToTimetable,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortOption>('smart');
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  // Backup & Import state
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importModal, setImportModal] = useState<{
    isOpen: boolean;
    fileName: string;
    tasks: Task[];
  }>({
    isOpen: false,
    fileName: '',
    tasks: [],
  });
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const handleExportJson = () => {
    if (tasks.length === 0) {
      showToast('No study tasks to export. Add some tasks first.', 'error');
      return;
    }
    exportTasksToJson(tasks);
    showToast(`Successfully downloaded backup with ${tasks.length} tasks!`, 'success');
  };

  const handleTriggerFileInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const result = parseTasksFromJson(content);
      if (!result.success || !result.tasks) {
        showToast(result.error || 'Failed to parse JSON file.', 'error');
        return;
      }
      setImportModal({
        isOpen: true,
        fileName: file.name,
        tasks: result.tasks,
      });
    };
    reader.onerror = () => {
      showToast('Could not read the selected backup file.', 'error');
    };
    reader.readAsText(file);
  };

  const handleConfirmImport = (importedTasks: Task[], mode: 'replace' | 'merge') => {
    onImportTasks(importedTasks, mode);
    setImportModal({ isOpen: false, fileName: '', tasks: [] });
    showToast(
      mode === 'replace'
        ? `Replaced study board with ${importedTasks.length} tasks from backup!`
        : `Successfully merged ${importedTasks.length} tasks into your study plan!`,
      'success'
    );
  };

  // Statistics calculation
  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.completed).length;
    const active = total - completed;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

    const remainingMinutes = tasks
      .filter((t) => !t.completed)
      .reduce((acc, t) => acc + t.estimatedMinutes, 0);

    const completedMinutes = tasks
      .filter((t) => t.completed)
      .reduce((acc, t) => acc + t.estimatedMinutes, 0);

    const now = new Date();
    const urgentCount = tasks.filter((t) => {
      if (t.completed) return false;
      const d = new Date(t.deadline).getTime();
      const diffHours = (d - now.getTime()) / (1000 * 60 * 60);
      return diffHours <= 24; // overdue or due within 24h
    }).length;

    return {
      total,
      completed,
      active,
      completionRate,
      remainingMinutes,
      completedMinutes,
      urgentCount,
    };
  }, [tasks]);

  // Filtered and sorted tasks
  const filteredTasks = useMemo(() => {
    let result = tasks.filter((task) => {
      // Status
      if (statusFilter === 'active' && task.completed) return false;
      if (statusFilter === 'completed' && !task.completed) return false;

      // Subject
      if (subjectFilter !== 'all' && task.subject !== subjectFilter) return false;

      // Priority
      if (priorityFilter !== 'all' && task.priority !== priorityFilter) return false;

      // Search
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesTitle = task.title.toLowerCase().includes(query);
        const matchesSubject = task.subject.toLowerCase().includes(query);
        const matchesNotes = task.notes?.toLowerCase().includes(query) || false;
        if (!matchesTitle && !matchesSubject && !matchesNotes) return false;
      }

      return true;
    });

    return sortTasks(result, sortBy);
  }, [tasks, statusFilter, subjectFilter, priorityFilter, searchQuery, sortBy]);

  return (
    <div className="space-y-6">
      {/* Metric Cards Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Active Tasks Card */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Active Tasks
            </span>
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 tracking-tight">
              {stats.active}
            </span>
            <span className="text-xs text-slate-500 font-medium">pending</span>
          </div>
          {stats.urgentCount > 0 ? (
            <div className="mt-2.5 flex items-center gap-1.5 text-xs font-semibold text-amber-700 bg-amber-50 px-2 py-1 rounded-lg">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-amber-600" />
              <span>{stats.urgentCount} due today or overdue</span>
            </div>
          ) : (
            <div className="mt-2.5 flex items-center gap-1.5 text-xs text-emerald-700 bg-emerald-50 px-2 py-1 rounded-lg">
              <Check className="w-3.5 h-3.5 shrink-0" />
              <span>All immediate deadlines under control</span>
            </div>
          )}
        </div>

        {/* Study Time Remaining */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Study Workload Left
            </span>
            <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 tracking-tight">
              {Math.round((stats.remainingMinutes / 60) * 10) / 10}
            </span>
            <span className="text-xs text-slate-500 font-medium">hours estimated</span>
          </div>
          <p className="mt-2.5 text-xs text-slate-500">
            {stats.remainingMinutes} min remaining across {stats.active} task{stats.active === 1 ? '' : 's'}
          </p>
        </div>

        {/* Completed Progress */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Completed Tasks
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-emerald-600 tracking-tight">
              {stats.completed}
            </span>
            <span className="text-xs text-slate-500 font-medium">
              / {stats.total} total ({stats.completionRate}%)
            </span>
          </div>
          {/* Progress bar */}
          <div className="mt-3 w-full bg-slate-100 rounded-full h-2 overflow-hidden">
            <div
              className="bg-emerald-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${stats.completionRate}%` }}
            />
          </div>
        </div>

        {/* Timetable Fast Action */}
        <div className="bg-gradient-to-br from-indigo-900 to-indigo-800 text-white rounded-2xl p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-indigo-200">
                AI / Logic Scheduler
              </span>
              <Sparkles className="w-4 h-4 text-amber-300" />
            </div>
            <h3 className="mt-2 text-base font-bold text-white">
              Daily Study Timetable
            </h3>
            <p className="mt-1 text-xs text-indigo-200 leading-relaxed">
              Generate an optimized daily schedule with Pomodoro breaks.
            </p>
          </div>
          <button
            type="button"
            onClick={onNavigateToTimetable}
            className="mt-3.5 w-full py-2 px-3 text-xs font-semibold bg-white text-indigo-900 hover:bg-indigo-50 rounded-xl transition-all shadow-sm flex items-center justify-center gap-1.5"
          >
            <CalendarCheck className="w-3.5 h-3.5" />
            <span>Generate Study Timetable</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tasks, subjects, or notes..."
              className="w-full pl-9.5 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all placeholder:text-slate-400"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600"
              >
                Clear
              </button>
            )}
          </div>

          {/* Sort Selector */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 shrink-0 font-medium">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
              <span>Sort:</span>
            </div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="px-3 py-2 text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 text-slate-800"
            >
              <option value="smart">⚡ Smart Urgency (Recommended)</option>
              <option value="deadline">📅 Deadline (Earliest first)</option>
              <option value="priority">🔥 Priority (High to Low)</option>
              <option value="duration_asc">⏱️ Duration (Shortest first - Quick Wins)</option>
              <option value="duration_desc">📚 Duration (Longest first - Deep Work)</option>
              <option value="title">🔤 Title (A - Z)</option>
            </select>
          </div>
        </div>

        {/* Filter Chips Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-1.5">
            {/* Status pills */}
            <div className="flex items-center bg-slate-100 p-0.5 rounded-lg text-xs font-medium">
              <button
                type="button"
                onClick={() => setStatusFilter('all')}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  statusFilter === 'all'
                    ? 'bg-white text-indigo-700 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All ({tasks.length})
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter('active')}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  statusFilter === 'active'
                    ? 'bg-white text-indigo-700 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Active ({stats.active})
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter('completed')}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  statusFilter === 'completed'
                    ? 'bg-white text-indigo-700 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Completed ({stats.completed})
              </button>
            </div>

            {/* Subject Dropdown */}
            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="text-xs px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 font-medium"
            >
              <option value="all">All Subjects</option>
              {ALL_SUBJECTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            {/* Priority Dropdown */}
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="text-xs px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 font-medium"
            >
              <option value="all">All Priorities</option>
              <option value="high">High Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="low">Low Priority</option>
            </select>
          </div>

          {/* Action buttons: Backup (Export/Import), Sample tasks & Clear utilities */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Hidden file input for JSON import */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".json,application/json"
              className="hidden"
            />

            {/* Export JSON Button */}
            <button
              type="button"
              onClick={handleExportJson}
              title="Download tasks as a JSON backup file"
              className="flex items-center gap-1.5 text-xs text-indigo-700 hover:text-indigo-900 font-semibold px-2.5 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 transition-colors shadow-2xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export JSON</span>
            </button>

            {/* Import JSON Button */}
            <button
              type="button"
              onClick={handleTriggerFileInput}
              title="Upload and restore tasks from a JSON backup"
              className="flex items-center gap-1.5 text-xs text-slate-700 hover:text-slate-900 font-semibold px-2.5 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 transition-colors"
            >
              <Upload className="w-3.5 h-3.5 text-slate-500" />
              <span>Import JSON</span>
            </button>

            <span className="text-slate-300 hidden sm:inline">|</span>

            <button
              type="button"
              onClick={onResetSamples}
              title="Restore realistic academic sample tasks"
              className="flex items-center gap-1 text-xs text-slate-600 hover:text-indigo-700 font-medium px-2 py-1.5 rounded-lg hover:bg-indigo-50/50 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Samples</span>
            </button>

            {confirmClearOpen ? (
              <div className="flex items-center gap-1.5 bg-rose-50 px-2 py-1 rounded-lg border border-rose-200 text-xs">
                <span className="text-rose-700 font-semibold">Delete all?</span>
                <button
                  type="button"
                  onClick={() => {
                    onClearAll();
                    setConfirmClearOpen(false);
                    showToast('All tasks cleared.', 'success');
                  }}
                  className="text-rose-600 hover:text-rose-800 font-bold underline"
                >
                  Yes
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearOpen(false)}
                  className="text-slate-500 hover:text-slate-700"
                >
                  No
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClearOpen(true)}
                title="Remove all tasks from localStorage"
                className="flex items-center gap-1 text-xs text-slate-500 hover:text-rose-600 font-medium px-2 py-1.5 rounded-lg hover:bg-rose-50 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear All</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Toast Notification Alert */}
      {toast && (
        <div
          className={`p-3 rounded-xl border flex items-center justify-between text-xs font-semibold animate-in fade-in slide-in-from-top-2 duration-150 shadow-xs ${
            toast.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {toast.type === 'success' ? (
              <Check className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-slate-400 hover:text-slate-600"
          >
            ×
          </button>
        </div>
      )}

      {/* Task List / Grid */}
      {filteredTasks.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-3">
            <BookOpen className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-800">No study tasks found</h3>
          <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto">
            {searchQuery || subjectFilter !== 'all' || priorityFilter !== 'all' || statusFilter !== 'all'
              ? 'Try adjusting your search filters or clear them to see all study items.'
              : 'Add your first assignment, exam revision, or reading task to get started.'}
          </p>
          <div className="mt-4 flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={onOpenAddTask}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-all shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Add Study Task</span>
            </button>
            {tasks.length === 0 && (
              <button
                type="button"
                onClick={onResetSamples}
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-xl transition-all"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Load Sample Tasks</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-500 px-1">
            <span>
              Showing {filteredTasks.length} {filteredTasks.length === 1 ? 'task' : 'tasks'}
            </span>
            <span className="text-slate-400">
              Sorted by: <span className="font-semibold text-slate-700">{sortBy.replace('_', ' ')}</span>
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {filteredTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onToggleComplete={onToggleComplete}
                onEdit={onEdit}
                onDelete={onDelete}
                onLaunchTimer={onLaunchTimer}
              />
            ))}
          </div>
        </div>
      )}

      {/* Import Tasks Confirmation Modal */}
      <ImportTasksModal
        isOpen={importModal.isOpen}
        onClose={() => setImportModal({ isOpen: false, fileName: '', tasks: [] })}
        fileName={importModal.fileName}
        parsedTasks={importModal.tasks}
        currentTaskCount={tasks.length}
        onConfirmImport={handleConfirmImport}
      />
    </div>
  );
};
