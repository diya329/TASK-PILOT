export type Priority = 'low' | 'medium' | 'high';

export type SubjectCategory =
  | 'Mathematics'
  | 'Computer Science'
  | 'Sciences'
  | 'Literature & History'
  | 'Languages'
  | 'Economics & Business'
  | 'General Study';

export interface Task {
  id: string;
  title: string;
  subject: SubjectCategory;
  deadline: string; // ISO date string YYYY-MM-DD or YYYY-MM-DDTHH:mm
  priority: Priority;
  estimatedMinutes: number;
  completed: boolean;
  completedAt?: string;
  createdAt: string;
  notes?: string;
}

export type SortOption =
  | 'smart'
  | 'deadline'
  | 'priority'
  | 'duration_asc'
  | 'duration_desc'
  | 'title';

export interface ScheduleSettings {
  dayStartTime: string; // e.g. "09:00"
  targetDailyMinutes: number; // e.g. 240 (4 hours)
  sessionDuration: number; // e.g. 45 min
  breakDuration: number; // e.g. 10 min
  longBreakDuration: number; // e.g. 25 min after 3 sessions
  energyProfile: 'morning' | 'afternoon' | 'balanced';
  includeCompleted: boolean;
}

export interface TimetableSlot {
  id: string;
  taskId?: string;
  taskTitle?: string;
  subject?: SubjectCategory;
  priority?: Priority;
  startTime: string; // "09:00 AM"
  endTime: string; // "09:45 AM"
  durationMinutes: number;
  type: 'study' | 'short_break' | 'long_break' | 'free_buffer';
  description?: string;
  isCompleted?: boolean;
}

export interface Agent37Config {
  enabled: boolean;
  endpointUrl: string;
  apiKeyOrSecret: string;
  syncOnScheduleChange: boolean;
  lastSyncTimestamp?: string;
}
