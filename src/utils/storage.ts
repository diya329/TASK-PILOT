import { Task, ScheduleSettings, Agent37Config } from '../types';
import { INITIAL_SAMPLE_TASKS } from '../data/sampleTasks';

const TASKS_STORAGE_KEY = 'taskpilot_student_tasks_v1';
const SETTINGS_STORAGE_KEY = 'taskpilot_study_settings_v1';
const AGENT37_STORAGE_KEY = 'taskpilot_agent37_config_v1';

export const DEFAULT_SCHEDULE_SETTINGS: ScheduleSettings = {
  dayStartTime: '09:00',
  targetDailyMinutes: 240, // 4 hours
  sessionDuration: 45, // 45 min focus
  breakDuration: 10, // 10 min break
  longBreakDuration: 25, // 25 min recharge
  energyProfile: 'morning',
  includeCompleted: false,
};

export const DEFAULT_AGENT37_CONFIG: Agent37Config = {
  enabled: false,
  endpointUrl: '',
  apiKeyOrSecret: '',
  syncOnScheduleChange: false,
};

export const loadTasksFromStorage = (): Task[] => {
  try {
    const raw = localStorage.getItem(TASKS_STORAGE_KEY);
    if (!raw) {
      saveTasksToStorage(INITIAL_SAMPLE_TASKS);
      return INITIAL_SAMPLE_TASKS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return INITIAL_SAMPLE_TASKS;
  } catch (err) {
    console.error('Failed to load tasks from localStorage', err);
    return INITIAL_SAMPLE_TASKS;
  }
};

export const saveTasksToStorage = (tasks: Task[]): void => {
  try {
    localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
  } catch (err) {
    console.error('Failed to save tasks to localStorage', err);
  }
};

export const loadSettingsFromStorage = (): ScheduleSettings => {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SCHEDULE_SETTINGS;
    return { ...DEFAULT_SCHEDULE_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SCHEDULE_SETTINGS;
  }
};

export const saveSettingsToStorage = (settings: ScheduleSettings): void => {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch (err) {
    console.error('Failed to save settings to localStorage', err);
  }
};

export const loadAgent37ConfigFromStorage = (): Agent37Config => {
  try {
    const raw = localStorage.getItem(AGENT37_STORAGE_KEY);
    if (!raw) return DEFAULT_AGENT37_CONFIG;
    return { ...DEFAULT_AGENT37_CONFIG, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_AGENT37_CONFIG;
  }
};

export const saveAgent37ConfigToStorage = (config: Agent37Config): void => {
  try {
    localStorage.setItem(AGENT37_STORAGE_KEY, JSON.stringify(config));
  } catch (err) {
    console.error('Failed to save Agent37 config to localStorage', err);
  }
};

export const resetToSampleData = (): Task[] => {
  saveTasksToStorage(INITIAL_SAMPLE_TASKS);
  return INITIAL_SAMPLE_TASKS;
};

export const clearAllTasksData = (): Task[] => {
  saveTasksToStorage([]);
  return [];
};

/**
 * Exports current tasks to a downloaded JSON backup file
 */
export const exportTasksToJson = (tasks: Task[]): void => {
  const exportData = {
    app: 'TaskPilot',
    version: '1.0',
    exportedAt: new Date().toISOString(),
    taskCount: tasks.length,
    tasks,
  };

  const jsonString = JSON.stringify(exportData, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const dateStr = new Date().toISOString().slice(0, 10);
  const link = document.createElement('a');
  link.href = url;
  link.download = `taskpilot-tasks-backup-${dateStr}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export interface ParseResult {
  success: boolean;
  tasks?: Task[];
  error?: string;
  count?: number;
}

/**
 * Validates and parses tasks from an uploaded JSON string
 */
export const parseTasksFromJson = (jsonString: string): ParseResult => {
  try {
    const parsed = JSON.parse(jsonString);
    let rawTasks: unknown[] = [];

    if (Array.isArray(parsed)) {
      rawTasks = parsed;
    } else if (parsed && typeof parsed === 'object' && Array.isArray((parsed as Record<string, unknown>).tasks)) {
      rawTasks = (parsed as Record<string, unknown>).tasks as unknown[];
    } else {
      return {
        success: false,
        error: 'Invalid file format: Expected a JSON array of tasks or an object with a "tasks" list.',
      };
    }

    if (rawTasks.length === 0) {
      return {
        success: false,
        error: 'The uploaded JSON file does not contain any study tasks.',
      };
    }

    // Validate and sanitize each task
    const validatedTasks: Task[] = [];
    for (let i = 0; i < rawTasks.length; i++) {
      const item = rawTasks[i] as Record<string, unknown>;
      if (!item || typeof item !== 'object') continue;

      const title = typeof item.title === 'string' && item.title.trim() ? item.title.trim() : `Imported Task #${i + 1}`;
      const id = typeof item.id === 'string' && item.id.trim() ? item.id.trim() : `imported-${Date.now()}-${i}`;
      const subject = typeof item.subject === 'string' ? (item.subject as Task['subject']) : 'General Study';
      const priority = item.priority === 'high' || item.priority === 'medium' || item.priority === 'low' ? item.priority : 'medium';
      const estimatedMinutes = typeof item.estimatedMinutes === 'number' && item.estimatedMinutes > 0 ? item.estimatedMinutes : 45;
      const completed = Boolean(item.completed);
      const deadline = typeof item.deadline === 'string' && item.deadline ? item.deadline : new Date().toISOString().slice(0, 16);
      const createdAt = typeof item.createdAt === 'string' ? item.createdAt : new Date().toISOString();
      const completedAt = typeof item.completedAt === 'string' ? item.completedAt : undefined;
      const notes = typeof item.notes === 'string' ? item.notes : undefined;

      validatedTasks.push({
        id,
        title,
        subject,
        priority,
        estimatedMinutes,
        completed,
        deadline,
        createdAt,
        completedAt,
        notes,
      });
    }

    if (validatedTasks.length === 0) {
      return {
        success: false,
        error: 'No valid task records could be extracted from this JSON file.',
      };
    }

    return {
      success: true,
      tasks: validatedTasks,
      count: validatedTasks.length,
    };
  } catch (err) {
    return {
      success: false,
      error: `Failed to parse JSON file: ${err instanceof Error ? err.message : 'Invalid JSON format.'}`,
    };
  }
};

