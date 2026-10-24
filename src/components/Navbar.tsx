import React from 'react';
import {
  CalendarDays,
  CheckSquare,
  BarChart3,
  Bot,
  Plus,
  Timer,
  Terminal,
  ShieldCheck,
} from 'lucide-react';

interface NavbarProps {
  currentTab: 'tasks' | 'timetable' | 'analytics' | 'agent37';
  setCurrentTab: (tab: 'tasks' | 'timetable' | 'analytics' | 'agent37') => void;
  onOpenAddTask: () => void;
  onOpenTimer: () => void;
  onOpenLocalGuide: () => void;
  activeTaskCount: number;
  completedTaskCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  setCurrentTab,
  onOpenAddTask,
  onOpenTimer,
  onOpenLocalGuide,
  activeTaskCount,
  completedTaskCount,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo and Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-sky-400 flex items-center justify-center text-white shadow-md shadow-indigo-100">
              <CheckSquare className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg tracking-tight text-slate-900">
                  TaskPilot
                </span>
                <span className="text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">
                  Study Planner
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>100% Client-Side • Zero API Keys</span>
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-100/80 p-1 rounded-xl border border-slate-200/60">
            <button
              type="button"
              onClick={() => setCurrentTab('tasks')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
                currentTab === 'tasks'
                  ? 'bg-white text-indigo-700 shadow-sm border border-slate-200/50'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
              }`}
            >
              <CheckSquare className="w-4 h-4" />
              <span>Tasks</span>
              <span className="ml-1 text-xs px-1.5 py-0.2 rounded-full bg-indigo-100/70 text-indigo-800 font-semibold">
                {activeTaskCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setCurrentTab('timetable')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
                currentTab === 'timetable'
                  ? 'bg-white text-indigo-700 shadow-sm border border-slate-200/50'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
              }`}
            >
              <CalendarDays className="w-4 h-4" />
              <span>Smart Timetable</span>
            </button>

            <button
              type="button"
              onClick={() => setCurrentTab('analytics')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
                currentTab === 'analytics'
                  ? 'bg-white text-indigo-700 shadow-sm border border-slate-200/50'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              <span>Insights & Progress</span>
              <span className="ml-1 text-xs text-slate-500 font-normal">
                ({completedTaskCount} done)
              </span>
            </button>

            <button
              type="button"
              onClick={() => setCurrentTab('agent37')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
                currentTab === 'agent37'
                  ? 'bg-white text-indigo-700 shadow-sm border border-slate-200/50'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
              }`}
            >
              <Bot className="w-4 h-4" />
              <span>Agent37 (Optional)</span>
            </button>
          </nav>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenLocalGuide}
              title="How to run this project on your laptop"
              className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors border border-slate-200"
            >
              <Terminal className="w-3.5 h-3.5 text-slate-700" />
              <span>Run Locally Guide</span>
            </button>

            <button
              type="button"
              onClick={onOpenTimer}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors border border-indigo-200"
            >
              <Timer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Focus Timer</span>
            </button>

            <button
              type="button"
              onClick={onOpenAddTask}
              className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-lg shadow-sm shadow-indigo-200 transition-all"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Add Task</span>
            </button>
          </div>
        </div>

        {/* Mobile Navigation bar */}
        <div className="flex md:hidden items-center justify-around py-2 border-t border-slate-100 text-xs">
          <button
            type="button"
            onClick={() => setCurrentTab('tasks')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md font-medium ${
              currentTab === 'tasks' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600'
            }`}
          >
            <CheckSquare className="w-3.5 h-3.5" />
            <span>Tasks ({activeTaskCount})</span>
          </button>
          <button
            type="button"
            onClick={() => setCurrentTab('timetable')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md font-medium ${
              currentTab === 'timetable' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600'
            }`}
          >
            <CalendarDays className="w-3.5 h-3.5" />
            <span>Timetable</span>
          </button>
          <button
            type="button"
            onClick={() => setCurrentTab('analytics')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md font-medium ${
              currentTab === 'analytics' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Progress</span>
          </button>
          <button
            type="button"
            onClick={() => setCurrentTab('agent37')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md font-medium ${
              currentTab === 'agent37' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600'
            }`}
          >
            <Bot className="w-3.5 h-3.5" />
            <span>Agent37</span>
          </button>
        </div>
      </div>
    </header>
  );
};
