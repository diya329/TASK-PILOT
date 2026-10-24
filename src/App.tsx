/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  loadTasksFromStorage,
  saveTasksToStorage,
  loadSettingsFromStorage,
  saveSettingsToStorage,
  loadAgent37ConfigFromStorage,
  saveAgent37ConfigToStorage,
  resetToSampleData,
  clearAllTasksData,
} from './utils/storage';
import { Task, ScheduleSettings, Agent37Config } from './types';
import { Navbar } from './components/Navbar';
import { DashboardView } from './components/DashboardView';
import { TimetableGeneratorView } from './components/TimetableGeneratorView';
import { AnalyticsView } from './components/AnalyticsView';
import { Agent37HubView } from './components/Agent37HubView';
import { TaskFormModal } from './components/TaskFormModal';
import { FocusTimerModal } from './components/FocusTimerModal';
import { LocalRunGuideModal } from './components/LocalRunGuideModal';
import { ShieldCheck, Heart, Terminal } from 'lucide-react';

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(() => loadTasksFromStorage());
  const [settings, setSettings] = useState<ScheduleSettings>(() => loadSettingsFromStorage());
  const [agent37Config, setAgent37Config] = useState<Agent37Config>(() =>
    loadAgent37ConfigFromStorage()
  );

  const [currentTab, setCurrentTab] = useState<'tasks' | 'timetable' | 'analytics' | 'agent37'>('tasks');

  // Modals
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const [isTimerModalOpen, setIsTimerModalOpen] = useState(false);
  const [timerTask, setTimerTask] = useState<Task | null>(null);
  const [timerMinutes, setTimerMinutes] = useState(25);

  const [isLocalGuideOpen, setIsLocalGuideOpen] = useState(false);

  // Sync tasks to localStorage whenever tasks change
  useEffect(() => {
    saveTasksToStorage(tasks);
  }, [tasks]);

  // Sync settings
  const handleUpdateSettings = (newSettings: ScheduleSettings) => {
    setSettings(newSettings);
    saveSettingsToStorage(newSettings);
  };

  // Sync agent37 config
  const handleUpdateAgent37 = (newConfig: Agent37Config) => {
    setAgent37Config(newConfig);
    saveAgent37ConfigToStorage(newConfig);
  };

  // Task Operations
  const handleSaveTask = (
    taskData: Omit<Task, 'id' | 'createdAt'>,
    existingId?: string
  ) => {
    if (existingId) {
      setTasks((prev) =>
        prev.map((t) => (t.id === existingId ? { ...t, ...taskData } : t))
      );
    } else {
      const newTask: Task = {
        ...taskData,
        id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        createdAt: new Date().toISOString(),
      };
      setTasks((prev) => [newTask, ...prev]);
    }
  };

  const handleToggleComplete = (id: string) => {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id === id) {
          const nextCompleted = !task.completed;
          return {
            ...task,
            completed: nextCompleted,
            completedAt: nextCompleted ? new Date().toISOString() : undefined,
          };
        }
        return task;
      })
    );
  };

  const handleDeleteTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const handleOpenEdit = (task: Task) => {
    setEditingTask(task);
    setIsTaskModalOpen(true);
  };

  const handleOpenAddTask = () => {
    setEditingTask(null);
    setIsTaskModalOpen(true);
  };

  const handleResetSamples = () => {
    const refreshed = resetToSampleData();
    setTasks(refreshed);
  };

  const handleClearAll = () => {
    const cleared = clearAllTasksData();
    setTasks(cleared);
  };

  const handleImportTasks = (importedTasks: Task[], mode: 'replace' | 'merge') => {
    if (mode === 'replace') {
      setTasks(importedTasks);
    } else {
      setTasks((prev) => {
        const existingIds = new Set(prev.map((t) => t.id));
        const newUnique = importedTasks.filter((t) => !existingIds.has(t.id));
        return [...newUnique, ...prev];
      });
    }
  };

  const handleLaunchTimer = (task: Task, durationMinutes?: number) => {
    setTimerTask(task);
    setTimerMinutes(durationMinutes || Math.min(task.estimatedMinutes, 60));
    setIsTimerModalOpen(true);
  };

  const handleOpenGeneralTimer = () => {
    setTimerTask(null);
    setTimerMinutes(settings.sessionDuration || 25);
    setIsTimerModalOpen(true);
  };

  const activeTaskCount = tasks.filter((t) => !t.completed).length;
  const completedTaskCount = tasks.filter((t) => t.completed).length;

  return (
    <div className="min-h-screen bg-slate-100/60 text-slate-800 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
      {/* Top Navbar */}
      <Navbar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        onOpenAddTask={handleOpenAddTask}
        onOpenTimer={handleOpenGeneralTimer}
        onOpenLocalGuide={() => setIsLocalGuideOpen(true)}
        activeTaskCount={activeTaskCount}
        completedTaskCount={completedTaskCount}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {currentTab === 'tasks' && (
          <DashboardView
            tasks={tasks}
            onToggleComplete={handleToggleComplete}
            onEdit={handleOpenEdit}
            onDelete={handleDeleteTask}
            onOpenAddTask={handleOpenAddTask}
            onResetSamples={handleResetSamples}
            onClearAll={handleClearAll}
            onImportTasks={handleImportTasks}
            onLaunchTimer={handleLaunchTimer}
            onNavigateToTimetable={() => setCurrentTab('timetable')}
          />
        )}

        {currentTab === 'timetable' && (
          <TimetableGeneratorView
            tasks={tasks}
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onLaunchTimer={handleLaunchTimer}
            onToggleComplete={handleToggleComplete}
          />
        )}

        {currentTab === 'analytics' && (
          <AnalyticsView
            tasks={tasks}
            onToggleComplete={handleToggleComplete}
          />
        )}

        {currentTab === 'agent37' && (
          <Agent37HubView
            config={agent37Config}
            onUpdateConfig={handleUpdateAgent37}
            tasks={tasks}
            settings={settings}
          />
        )}
      </main>

      {/* Application Footer */}
      <footer className="mt-auto border-t border-slate-200 bg-white py-6 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-700">TaskPilot</span>
            <span>•</span>
            <span className="flex items-center gap-1 text-emerald-700 font-medium">
              <ShieldCheck className="w-3.5 h-3.5" />
              100% Client-Side Privacy
            </span>
            <span>•</span>
            <span>All tasks stored in browser localStorage</span>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <button
              type="button"
              onClick={() => setIsLocalGuideOpen(true)}
              className="text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-1"
            >
              <Terminal className="w-3 h-3" />
              <span>Run Locally Guide</span>
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={handleResetSamples}
              className="hover:text-slate-700 transition-colors"
            >
              Reset Samples
            </button>
          </div>
        </div>
      </footer>

      {/* Task Creation & Editing Modal */}
      <TaskFormModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        onSave={handleSaveTask}
        editingTask={editingTask}
      />

      {/* Pomodoro Focus Timer Modal */}
      <FocusTimerModal
        isOpen={isTimerModalOpen}
        onClose={() => setIsTimerModalOpen(false)}
        task={timerTask}
        initialMinutes={timerMinutes}
        onCompleteTask={handleToggleComplete}
      />

      {/* Local Run Guide Modal */}
      <LocalRunGuideModal
        isOpen={isLocalGuideOpen}
        onClose={() => setIsLocalGuideOpen(false)}
      />
    </div>
  );
}
