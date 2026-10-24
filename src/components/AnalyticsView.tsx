import React, { useMemo } from 'react';
import {
  BarChart3,
  CheckCircle2,
  Clock,
  BookOpen,
  TrendingUp,
  AlertCircle,
  Lightbulb,
  Check,
  RotateCcw,
} from 'lucide-react';
import { Task, SubjectCategory } from '../types';

interface AnalyticsViewProps {
  tasks: Task[];
  onToggleComplete: (id: string) => void;
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  tasks,
  onToggleComplete,
}) => {
  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.completed);
    const active = tasks.filter((t) => !t.completed);

    const completedCount = completed.length;
    const activeCount = active.length;
    const completionRate = total > 0 ? Math.round((completedCount / total) * 100) : 0;

    const remainingMinutes = active.reduce((acc, t) => acc + t.estimatedMinutes, 0);
    const completedMinutes = completed.reduce((acc, t) => acc + t.estimatedMinutes, 0);
    const totalMinutes = remainingMinutes + completedMinutes;

    // Subject breakdown
    const subjectMap: Record<string, { totalMin: number; completedMin: number; count: number }> = {};
    tasks.forEach((t) => {
      if (!subjectMap[t.subject]) {
        subjectMap[t.subject] = { totalMin: 0, completedMin: 0, count: 0 };
      }
      subjectMap[t.subject].totalMin += t.estimatedMinutes;
      subjectMap[t.subject].count += 1;
      if (t.completed) {
        subjectMap[t.subject].completedMin += t.estimatedMinutes;
      }
    });

    // Priority breakdown
    const highCount = active.filter((t) => t.priority === 'high').length;
    const mediumCount = active.filter((t) => t.priority === 'medium').length;
    const lowCount = active.filter((t) => t.priority === 'low').length;

    return {
      total,
      completedCount,
      activeCount,
      completionRate,
      remainingMinutes,
      completedMinutes,
      totalMinutes,
      subjectMap,
      highCount,
      mediumCount,
      lowCount,
      completedList: completed,
    };
  }, [tasks]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-indigo-50 text-indigo-700 rounded-xl">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Study Progress & Workload Analytics
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Real-time audit of completed assignments versus remaining academic tasks.
            </p>
          </div>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Completion Rate */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Overall Completion Rate
          </span>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-4xl font-extrabold text-indigo-600">
              {stats.completionRate}%
            </span>
            <span className="text-xs text-slate-500 font-medium">
              ({stats.completedCount} of {stats.total} tasks)
            </span>
          </div>

          <div className="mt-3 w-full bg-slate-100 rounded-full h-3 overflow-hidden">
            <div
              className="bg-indigo-600 h-full rounded-full transition-all duration-500"
              style={{ width: `${stats.completionRate}%` }}
            />
          </div>

          <p className="mt-3 text-xs text-slate-500">
            {stats.activeCount === 0
              ? '🎉 All coursework completed! Outstanding effort.'
              : `${stats.activeCount} active task${stats.activeCount === 1 ? '' : 's'} remaining.`}
          </p>
        </div>

        {/* Time Split */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Study Hours Progress
          </span>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-4xl font-extrabold text-slate-900">
              {Math.round((stats.completedMinutes / 60) * 10) / 10}
            </span>
            <span className="text-xs text-slate-500 font-medium">
              / {Math.round((stats.totalMinutes / 60) * 10) / 10} hrs logged
            </span>
          </div>

          <div className="mt-3 w-full bg-slate-100 rounded-full h-3 overflow-hidden flex">
            <div
              className="bg-emerald-500 h-full transition-all duration-500"
              style={{
                width: `${
                  stats.totalMinutes > 0
                    ? (stats.completedMinutes / stats.totalMinutes) * 100
                    : 0
                }%`,
              }}
            />
          </div>

          <div className="mt-3 flex items-center justify-between text-xs">
            <span className="text-emerald-700 font-medium">
              Done: {Math.round((stats.completedMinutes / 60) * 10) / 10}h
            </span>
            <span className="text-slate-600 font-medium">
              Remaining: {Math.round((stats.remainingMinutes / 60) * 10) / 10}h
            </span>
          </div>
        </div>

        {/* Priority Health */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Active Priority Distribution
          </span>
          <div className="mt-3 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 font-medium text-rose-700">
                <span className="w-2 h-2 rounded-full bg-rose-500" />
                High Priority
              </span>
              <span className="font-bold text-slate-800">{stats.highCount} tasks</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 font-medium text-amber-700">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                Medium Priority
              </span>
              <span className="font-bold text-slate-800">{stats.mediumCount} tasks</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 font-medium text-emerald-700">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                Low Priority
              </span>
              <span className="font-bold text-slate-800">{stats.lowCount} tasks</span>
            </div>
          </div>
        </div>
      </div>

      {/* Subject Workload Breakdown */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
        <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-indigo-600" />
          <span>Workload Breakdown by Subject</span>
        </h3>

        <div className="space-y-3">
          {Object.entries(stats.subjectMap).map(([subject, data]) => {
            const pct =
              stats.totalMinutes > 0
                ? Math.round((data.totalMin / stats.totalMinutes) * 100)
                : 0;
            return (
              <div key={subject} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800">{subject}</span>
                  <span className="text-slate-500">
                    {Math.round((data.totalMin / 60) * 10) / 10}h ({data.count} items) • {pct}%
                  </span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden flex">
                  <div
                    className="bg-indigo-600 h-full rounded-full transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Completed Tasks Archive */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Completed Tasks History ({stats.completedList.length})</span>
          </h3>
          <span className="text-xs text-slate-400">Click to uncheck if needed</span>
        </div>

        {stats.completedList.length === 0 ? (
          <p className="text-xs text-slate-500 py-4 text-center">
            No completed tasks yet. Finish a task on the dashboard to see your victory log here!
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {stats.completedList.map((task) => (
              <div
                key={task.id}
                className="py-3 flex items-center justify-between text-xs hover:bg-slate-50 px-2 rounded-lg transition-colors"
              >
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onToggleComplete(task.id)}
                    className="w-5 h-5 rounded-md bg-emerald-600 text-white flex items-center justify-center shrink-0 hover:bg-slate-400 transition-colors"
                    title="Mark as uncompleted"
                  >
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </button>
                  <div>
                    <span className="line-through text-slate-400 font-medium">
                      {task.title}
                    </span>
                    <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5">
                      <span>{task.subject}</span>
                      <span>•</span>
                      <span>{task.estimatedMinutes} min studied</span>
                    </div>
                  </div>
                </div>

                <div className="text-right text-[11px] text-slate-400">
                  {task.completedAt
                    ? new Date(task.completedAt).toLocaleDateString()
                    : 'Completed'}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Academic Study Strategies Card */}
      <div className="bg-gradient-to-r from-indigo-50 to-sky-50 rounded-2xl p-5 border border-indigo-100">
        <div className="flex items-start gap-3">
          <div className="p-2 bg-indigo-600 text-white rounded-xl shrink-0">
            <Lightbulb className="w-5 h-5" />
          </div>
          <div className="text-xs space-y-1.5">
            <h4 className="font-bold text-slate-900 text-sm">
              Science-Backed Study Strategies
            </h4>
            <p className="text-slate-600 leading-relaxed">
              <strong>Interleaving subjects:</strong> Mixing different subjects in a single day (e.g. Calculus then History then Chemistry) improves long-term retention compared to blocking 6 hours on a single topic.
            </p>
            <p className="text-slate-600 leading-relaxed">
              <strong>Spaced Pomodoro:</strong> Use 45-minute focus blocks with 10-minute micro-breaks. Step away from computer screens during breaks to rest your ocular muscles and consolidate memories.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
