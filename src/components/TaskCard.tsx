import React from 'react';
import {
  Check,
  Clock,
  Calendar,
  AlertTriangle,
  Edit2,
  Trash2,
  Play,
  FileText,
} from 'lucide-react';
import { Task, SubjectCategory, Priority } from '../types';
import { getDeadlineDisplay } from '../utils/scheduler';

interface TaskCardProps {
  task: Task;
  onToggleComplete: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onLaunchTimer?: (task: Task) => void;
}

const SUBJECT_COLORS: Record<SubjectCategory, { bg: string; text: string; border: string }> = {
  'Mathematics': { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
  'Computer Science': { bg: 'bg-indigo-50', text: 'text-indigo-700', border: 'border-indigo-200' },
  'Sciences': { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
  'Literature & History': { bg: 'bg-amber-50', text: 'text-amber-800', border: 'border-amber-200' },
  'Languages': { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200' },
  'Economics & Business': { bg: 'bg-teal-50', text: 'text-teal-700', border: 'border-teal-200' },
  'General Study': { bg: 'bg-slate-100', text: 'text-slate-700', border: 'border-slate-200' },
};

const PRIORITY_BADGES: Record<Priority, { label: string; bg: string; text: string; dot: string }> = {
  high: { label: 'High Priority', bg: 'bg-rose-50', text: 'text-rose-700', dot: 'bg-rose-500' },
  medium: { label: 'Medium Priority', bg: 'bg-amber-50', text: 'text-amber-700', dot: 'bg-amber-500' },
  low: { label: 'Low Priority', bg: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-500' },
};

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onToggleComplete,
  onEdit,
  onDelete,
  onLaunchTimer,
}) => {
  const deadlineInfo = getDeadlineDisplay(task.deadline);
  const subjectStyle = SUBJECT_COLORS[task.subject] || SUBJECT_COLORS['General Study'];
  const priorityStyle = PRIORITY_BADGES[task.priority] || PRIORITY_BADGES['medium'];

  const getUrgencyBadge = () => {
    switch (deadlineInfo.urgency) {
      case 'overdue':
        return (
          <span className="flex items-center gap-1 text-[11px] font-semibold text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-full animate-pulse">
            <AlertTriangle className="w-3 h-3" />
            {deadlineInfo.label}
          </span>
        );
      case 'today':
        return (
          <span className="flex items-center gap-1 text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
            <Clock className="w-3 h-3" />
            {deadlineInfo.label}
          </span>
        );
      case 'tomorrow':
        return (
          <span className="flex items-center gap-1 text-[11px] font-medium text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded-full">
            <Calendar className="w-3 h-3" />
            {deadlineInfo.label}
          </span>
        );
      default:
        return (
          <span className="flex items-center gap-1 text-[11px] font-medium text-slate-600 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-full">
            <Calendar className="w-3 h-3 text-slate-400" />
            {deadlineInfo.label}
          </span>
        );
    }
  };

  return (
    <div
      className={`group relative bg-white rounded-2xl border transition-all duration-200 hover:shadow-md ${
        task.completed
          ? 'border-slate-200 bg-slate-50/50 opacity-75'
          : deadlineInfo.urgency === 'overdue'
          ? 'border-rose-300 ring-1 ring-rose-200 bg-gradient-to-r from-rose-50/30 to-white'
          : deadlineInfo.urgency === 'today'
          ? 'border-amber-300 ring-1 ring-amber-100 bg-gradient-to-r from-amber-50/20 to-white'
          : 'border-slate-200/90 hover:border-indigo-200'
      }`}
    >
      <div className="p-4 sm:p-5">
        <div className="flex items-start gap-3.5">
          {/* Completion Checkbox */}
          <button
            type="button"
            onClick={() => onToggleComplete(task.id)}
            className={`mt-0.5 w-6 h-6 rounded-lg flex items-center justify-center shrink-0 transition-all ${
              task.completed
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'border-2 border-slate-300 hover:border-indigo-500 bg-white hover:bg-indigo-50/40 text-transparent'
            }`}
            title={task.completed ? 'Mark task as incomplete' : 'Mark task as completed'}
          >
            <Check className={`w-3.5 h-3.5 stroke-[3] ${task.completed ? 'opacity-100' : 'opacity-0'}`} />
          </button>

          {/* Main Content Area */}
          <div className="flex-1 min-w-0">
            {/* Top row badges */}
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span
                className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${subjectStyle.bg} ${subjectStyle.text} ${subjectStyle.border}`}
              >
                {task.subject}
              </span>

              <span
                className={`flex items-center gap-1.5 text-[11px] font-medium px-2 py-0.5 rounded-full ${priorityStyle.bg} ${priorityStyle.text}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${priorityStyle.dot}`} />
                {priorityStyle.label}
              </span>

              {getUrgencyBadge()}

              <span className="flex items-center gap-1 text-[11px] font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                <Clock className="w-3 h-3 text-slate-400" />
                {task.estimatedMinutes} min
              </span>
            </div>

            {/* Task Title */}
            <h3
              className={`text-sm sm:text-base font-semibold leading-snug transition-colors ${
                task.completed
                  ? 'text-slate-400 line-through'
                  : 'text-slate-900 group-hover:text-indigo-900'
              }`}
            >
              {task.title}
            </h3>

            {/* Notes if any */}
            {task.notes && (
              <div className="mt-2 text-xs text-slate-600 bg-slate-50 rounded-xl p-2.5 border border-slate-100 flex items-start gap-1.5">
                <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                <span className="line-clamp-2 leading-relaxed">{task.notes}</span>
              </div>
            )}

            {/* Completed timestamp notice */}
            {task.completed && task.completedAt && (
              <p className="mt-2 text-[11px] text-emerald-700 font-medium">
                Completed on {new Date(task.completedAt).toLocaleDateString()} at{' '}
                {new Date(task.completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            )}
          </div>
        </div>

        {/* Action Toolbar */}
        <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-2">
            {!task.completed && onLaunchTimer && (
              <button
                type="button"
                onClick={() => onLaunchTimer(task)}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-indigo-700 bg-indigo-50 hover:bg-indigo-100 font-semibold transition-colors"
                title="Start a timed focus session for this task"
              >
                <Play className="w-3 h-3 fill-indigo-600 stroke-none" />
                <span>Start Session</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onEdit(task)}
              className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
              title="Edit task details"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(task.id)}
              className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
              title="Delete task"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
