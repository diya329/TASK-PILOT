import { Task } from '../types';

// Helper to generate dates relative to current date
export const getRelativeDate = (daysOffset: number, hoursOffset: number = 18): string => {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  d.setHours(hoursOffset, 0, 0, 0);
  return d.toISOString().slice(0, 16); // YYYY-MM-DDTHH:mm format for datetime-local input
};

export const INITIAL_SAMPLE_TASKS: Task[] = [
  {
    id: 'sample-1',
    title: 'Calculus II: Complete Problem Set 4 (Integration by Parts)',
    subject: 'Mathematics',
    deadline: getRelativeDate(0, 21), // Today at 9 PM
    priority: 'high',
    estimatedMinutes: 90,
    completed: false,
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    notes: 'Focus on problems #12 to #28. Review trigonometric substitution formulas beforehand.',
  },
  {
    id: 'sample-2',
    title: 'Data Structures: Implement Dijkstra Algorithm & Benchmark',
    subject: 'Computer Science',
    deadline: getRelativeDate(1, 17), // Tomorrow at 5 PM
    priority: 'high',
    estimatedMinutes: 120,
    completed: false,
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    notes: 'Write unit tests for adjacency list representation and verify edge cases with negative cycles check.',
  },
  {
    id: 'sample-3',
    title: 'Organic Chemistry: Chapter 8 Reaction Mechanisms Notes',
    subject: 'Sciences',
    deadline: getRelativeDate(2, 14), // In 2 days
    priority: 'medium',
    estimatedMinutes: 60,
    completed: false,
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    notes: 'Draw electron pushing arrows for SN1 vs SN2 nucleophilic substitutions.',
  },
  {
    id: 'sample-4',
    title: 'World History: Draft Outline for Cold War Research Essay',
    subject: 'Literature & History',
    deadline: getRelativeDate(4, 23), // In 4 days
    priority: 'medium',
    estimatedMinutes: 75,
    completed: false,
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    notes: 'Include 3 primary source documents from 1962 and reference the diplomatic cable archives.',
  },
  {
    id: 'sample-5',
    title: 'Spanish: Review Unit 5 Subjunctive Mood Flashcards',
    subject: 'Languages',
    deadline: getRelativeDate(3, 12), // In 3 days
    priority: 'low',
    estimatedMinutes: 30,
    completed: false,
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    notes: 'Spend 20 min on irregular verbs (sea, haya, sepa) and 10 min sentence construction.',
  },
  {
    id: 'sample-6',
    title: 'Microeconomics: Chapter 5 Quiz Review (Elasticity)',
    subject: 'Economics & Business',
    deadline: getRelativeDate(-1, 10), // Yesterday (already completed)
    priority: 'medium',
    estimatedMinutes: 45,
    completed: true,
    completedAt: new Date(Date.now() - 86400000).toISOString(),
    createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
    notes: 'Scored 92% on practice quiz. Remember cross-price elasticity sign rules.',
  },
  {
    id: 'sample-7',
    title: 'Physics Mechanics: Review Newton Laws Formula Sheet',
    subject: 'Sciences',
    deadline: getRelativeDate(-2, 15), // Completed earlier
    priority: 'low',
    estimatedMinutes: 40,
    completed: true,
    completedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    notes: 'Memorized rotational kinetic energy and angular momentum conservation equations.',
  },
];
