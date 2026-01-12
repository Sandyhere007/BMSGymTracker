
export type TreadmillPlanId = 'A' | 'B' | 'C';

export interface Exercise {
  name: string;
  sets: string;
  reps?: string;
  note?: string;
  timerSeconds?: number; // Optional timer duration
}

export interface WorkoutDay {
  id: number;
  name: string;
  title: string;
  exercises: Exercise[];
}

export interface TreadmillPlan {
  id: TreadmillPlanId;
  name: string;
  description: string;
  targetPerWeek: number;
}

export interface UserStats {
  completedDates: string[]; // ISO format YYYY-MM-DD
  treadmillLog: { date: string; planId: TreadmillPlanId }[];
  voiceEnabled: boolean;
  lastResetDate: string; // ISO format
  // Workout progress persistence
  selectedTreadmill: TreadmillPlanId;
  currentScreen: AppScreen;
  currentDayId: number;
  currentStepIndex: number;
  currentCoreRound: number;
}

export enum AppScreen {
  HOME = 'HOME',
  WORKOUT = 'WORKOUT',
  CORE = 'CORE',
  LOWER_LEG = 'LOWER_LEG',
  TREADMILL = 'TREADMILL',
  STRETCH = 'STRETCH',
  COMPLETE = 'COMPLETE',
  FINISH = 'FINISH'
}
