import { Task, TimetableSlot, ScheduleSettings, Priority } from '../types';

/**
 * Calculates a dynamic priority and urgency score for ranking tasks intelligently.
 * Normal JavaScript heuristic without any external AI API.
 */
export const calculateSmartScore = (task: Task, now: Date = new Date()): number => {
  if (task.completed) return -999999;

  let score = 0;

  // 1. Priority baseline
  const priorityWeights: Record<Priority, number> = {
    high: 300,
    medium: 180,
    low: 80,
  };
  score += priorityWeights[task.priority] || 100;

  // 2. Deadline urgency
  const deadlineTime = new Date(task.deadline).getTime();
  const diffMs = deadlineTime - now.getTime();
  const diffHours = diffMs / (1000 * 60 * 60);

  if (diffHours < 0) {
    // Overdue: top critical priority
    score += 600 + Math.min(Math.abs(diffHours) * 2, 200);
  } else if (diffHours <= 12) {
    // Due within 12 hours (today)
    score += 450;
  } else if (diffHours <= 24) {
    // Due within 24 hours
    score += 350;
  } else if (diffHours <= 48) {
    // Due tomorrow
    score += 250;
  } else if (diffHours <= 96) {
    // Due within 4 days
    score += 150;
  } else if (diffHours <= 168) {
    // Due within a week
    score += 80;
  } else {
    // Further out
    score += 20;
  }

  // 3. Duration impact: reasonable tasks (30-90m) get slight boost for feasibility
  if (task.estimatedMinutes <= 60) {
    score += 15; // Quick win potential
  }

  return score;
};

/**
 * Sorts tasks based on user choice, with 'smart' as the intelligent default.
 */
export const sortTasks = (tasks: Task[], sortOption: string): Task[] => {
  const sorted = [...tasks];
  const now = new Date();

  switch (sortOption) {
    case 'smart':
      return sorted.sort((a, b) => {
        // Active tasks always before completed
        if (a.completed !== b.completed) {
          return a.completed ? 1 : -1;
        }
        return calculateSmartScore(b, now) - calculateSmartScore(a, now);
      });

    case 'deadline':
      return sorted.sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
      });

    case 'priority': {
      const priorityOrder: Record<Priority, number> = { high: 3, medium: 2, low: 1 };
      return sorted.sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return priorityOrder[b.priority] - priorityOrder[a.priority];
      });
    }

    case 'duration_asc':
      return sorted.sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return a.estimatedMinutes - b.estimatedMinutes;
      });

    case 'duration_desc':
      return sorted.sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return b.estimatedMinutes - a.estimatedMinutes;
      });

    case 'title':
      return sorted.sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return a.title.localeCompare(b.title);
      });

    default:
      return sorted;
  }
};

/**
 * Formats a Date object to "hh:mm A" string (e.g., "09:15 AM")
 */
export const formatTimeString = (date: Date): string => {
  let hours = date.getHours();
  const minutes = date.getMinutes();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12; // 0 hour should be 12
  const minutesStr = minutes < 10 ? `0${minutes}` : `${minutes}`;
  const hoursStr = hours < 10 ? `0${hours}` : `${hours}`;
  return `${hoursStr}:${minutesStr} ${ampm}`;
};

/**
 * Parses "HH:mm" string into a Date object for today
 */
export const parseStartTimeToday = (timeStr: string): Date => {
  const [hStr, mStr] = timeStr.split(':');
  const d = new Date();
  d.setHours(parseInt(hStr, 10) || 9, parseInt(mStr, 10) || 0, 0, 0);
  return d;
};

/**
 * Formats human-friendly deadline string (e.g., "Overdue (2h ago)", "Today, 5:00 PM", "Tomorrow, 2:00 PM")
 */
export const getDeadlineDisplay = (deadlineIso: string): { label: string; urgency: 'overdue' | 'today' | 'tomorrow' | 'upcoming' | 'distant' } => {
  const d = new Date(deadlineIso);
  const now = new Date();
  const diffMs = d.getTime() - now.getTime();
  const diffHours = Math.round(diffMs / (1000 * 60 * 60));

  const isToday =
    d.getDate() === now.getDate() &&
    d.getMonth() === now.getMonth() &&
    d.getFullYear() === now.getFullYear();

  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const isTomorrow =
    d.getDate() === tomorrow.getDate() &&
    d.getMonth() === tomorrow.getMonth() &&
    d.getFullYear() === tomorrow.getFullYear();

  const timeFormatted = formatTimeString(d);

  if (diffMs < 0) {
    const absHours = Math.abs(diffHours);
    if (absHours < 24) {
      return { label: `Overdue by ${absHours}h`, urgency: 'overdue' };
    }
    const days = Math.floor(absHours / 24);
    return { label: `Overdue by ${days}d`, urgency: 'overdue' };
  }

  if (isToday) {
    return { label: `Today at ${timeFormatted}`, urgency: 'today' };
  }

  if (isTomorrow) {
    return { label: `Tomorrow at ${timeFormatted}`, urgency: 'tomorrow' };
  }

  if (diffHours < 24 * 7) {
    const dayName = d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
    return { label: `${dayName} at ${timeFormatted}`, urgency: 'upcoming' };
  }

  return {
    label: d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }),
    urgency: 'distant',
  };
};

/**
 * Generates an optimized daily study timetable using pure algorithmic scheduling.
 * - Respects daily target minutes
 * - Breaks heavy tasks into digestible intervals with micro-breaks
 * - Inserts a longer break after every 3 study sessions
 * - Applies energy profile ordering
 */
export const generateDailyTimetable = (
  tasks: Task[],
  settings: ScheduleSettings
): {
  slots: TimetableSlot[];
  totalStudyMinutes: number;
  totalBreakMinutes: number;
  tasksScheduledCount: number;
  unassignedTasks: Task[];
} => {
  // Filter active tasks
  const eligibleTasks = tasks.filter(t => !t.completed || settings.includeCompleted);
  const rankedTasks = sortTasks(eligibleTasks, 'smart');

  // Energy Profile ordering adjustment:
  let studyQueue = [...rankedTasks];
  if (settings.energyProfile === 'morning') {
    // Keep highest priority/deep work first
    studyQueue.sort((a, b) => {
      const pMap = { high: 3, medium: 2, low: 1 };
      return pMap[b.priority] - pMap[a.priority];
    });
  } else if (settings.energyProfile === 'afternoon') {
    // Warm up with shorter/medium tasks first, then heavy high priority
    studyQueue.sort((a, b) => {
      if (a.priority === 'low' && b.priority !== 'low') return -1;
      if (b.priority === 'low' && a.priority !== 'low') return 1;
      return a.estimatedMinutes - b.estimatedMinutes;
    });
  }

  const slots: TimetableSlot[] = [];
  let currentTime = parseStartTimeToday(settings.dayStartTime);
  let totalStudyMinutes = 0;
  let totalBreakMinutes = 0;
  let consecutiveSessions = 0;
  const scheduledTaskIds = new Set<string>();

  const maxBudgetMinutes = settings.targetDailyMinutes || 240;

  for (const task of studyQueue) {
    if (totalStudyMinutes >= maxBudgetMinutes) {
      break;
    }

    let remainingTaskMinutes = task.estimatedMinutes;
    scheduledTaskIds.add(task.id);

    // Break task into chunks if it exceeds the preferred session duration
    while (remainingTaskMinutes > 0 && totalStudyMinutes < maxBudgetMinutes) {
      const budgetLeft = maxBudgetMinutes - totalStudyMinutes;
      const chunkDuration = Math.min(
        settings.sessionDuration,
        remainingTaskMinutes,
        budgetLeft
      );

      if (chunkDuration <= 0) break;

      const slotStart = new Date(currentTime);
      const slotEnd = new Date(currentTime.getTime() + chunkDuration * 60000);

      slots.push({
        id: `slot-${slots.length + 1}-${task.id}`,
        taskId: task.id,
        taskTitle: task.title,
        subject: task.subject,
        priority: task.priority,
        startTime: formatTimeString(slotStart),
        endTime: formatTimeString(slotEnd),
        durationMinutes: chunkDuration,
        type: 'study',
        description:
          task.estimatedMinutes > chunkDuration
            ? `Part of ${task.estimatedMinutes}m total (${remainingTaskMinutes}m remaining)`
            : task.notes || 'Focused deep work block',
      });

      totalStudyMinutes += chunkDuration;
      remainingTaskMinutes -= chunkDuration;
      currentTime = slotEnd;
      consecutiveSessions++;

      // Schedule break if there is still study budget or remaining task
      if (totalStudyMinutes < maxBudgetMinutes) {
        if (consecutiveSessions % 3 === 0) {
          // Long restorative break
          const breakStart = new Date(currentTime);
          const breakEnd = new Date(currentTime.getTime() + settings.longBreakDuration * 60000);
          slots.push({
            id: `break-long-${slots.length + 1}`,
            startTime: formatTimeString(breakStart),
            endTime: formatTimeString(breakEnd),
            durationMinutes: settings.longBreakDuration,
            type: 'long_break',
            description: 'Long recharge break: Hydrate, stretch, step outside, or grab a healthy snack.',
          });
          totalBreakMinutes += settings.longBreakDuration;
          currentTime = breakEnd;
        } else {
          // Short focus interval break
          const breakStart = new Date(currentTime);
          const breakEnd = new Date(currentTime.getTime() + settings.breakDuration * 60000);
          slots.push({
            id: `break-short-${slots.length + 1}`,
            startTime: formatTimeString(breakStart),
            endTime: formatTimeString(breakEnd),
            durationMinutes: settings.breakDuration,
            type: 'short_break',
            description: 'Quick rest: 20-20-20 eye rest rule, deep breathing, posture check.',
          });
          totalBreakMinutes += settings.breakDuration;
          currentTime = breakEnd;
        }
      }
    }
  }

  const unassignedTasks = rankedTasks.filter(t => !scheduledTaskIds.has(t.id));

  return {
    slots,
    totalStudyMinutes,
    totalBreakMinutes,
    tasksScheduledCount: scheduledTaskIds.size,
    unassignedTasks,
  };
};
