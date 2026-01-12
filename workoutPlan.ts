
import { WorkoutDay, TreadmillPlan } from './types';

export const WORKOUT_DAYS: WorkoutDay[] = [
  {
    id: 1,
    name: 'Monday',
    title: 'PUSH Strength + Core + Zone2',
    exercises: [
      { name: 'Bench Press', sets: '5 × 5' },
      { name: 'Incline Dumbbell Press', sets: '4 × 8–10' },
      { name: 'Overhead Press', sets: '4 × 6–8' },
      { name: 'Lateral Raises', sets: '4 × 12–15' },
      { name: 'Triceps Rope Pushdown', sets: '3 × 12' },
      { name: 'Dips', sets: '3 × max' },
    ]
  },
  {
    id: 2,
    name: 'Tuesday',
    title: 'LEGS Strength + Bone Density + Core + HIIT',
    exercises: [
      { name: 'Back Squat', sets: '5 × 5' },
      { name: 'Romanian Deadlift', sets: '4 × 8' },
      { name: 'Leg Press', sets: '4 × 10' },
      { name: 'Walking Lunges', sets: '3 × 12', note: 'each leg' },
      { name: 'Hamstring Curl', sets: '3 × 12' },
      { name: 'Box Jumps (low height)', sets: '4 × 6', note: 'soft landing' },
    ]
  },
  {
    id: 3,
    name: 'Wednesday',
    title: 'PULL Strength + Carries + Core + Zone2',
    exercises: [
      { name: 'Deadlift', sets: '5 × 3' },
      { name: 'Pull-ups', sets: '4 sets max' },
      { name: 'Barbell Row', sets: '4 × 8' },
      { name: 'Lat Pulldown', sets: '3 × 12' },
      { name: 'Face Pull', sets: '4 × 15' },
      { name: 'Biceps Curl', sets: '3 × 12' },
      { name: 'Farmer Walk (heavy)', sets: '4 rounds × 40 sec', timerSeconds: 40 },
    ]
  },
  {
    id: 4,
    name: 'Thursday',
    title: 'Conditioning Day + Core Priority',
    exercises: [
      { name: 'Kettlebell Swings', sets: '4 × 15' },
      { name: 'Dumbbell Thrusters', sets: '4 × 10' },
      { name: 'Pushups', sets: '4 × max' },
      { name: 'Pullups / Lat Pulldown', sets: '4 × 10' },
      { name: 'Jump Rope', sets: '10 mins', note: '30 sec on / 30 sec off', timerSeconds: 30 },
    ]
  },
  {
    id: 5,
    name: 'Friday',
    title: 'LEGS Power + Core + HIIT',
    exercises: [
      { name: 'Front Squat', sets: '4 × 6' },
      { name: 'Bulgarian Split Squat', sets: '4 × 10', note: 'each leg' },
      { name: 'Hip Thrust', sets: '4 × 10' },
      { name: 'Leg Extension', sets: '3 × 12' },
      { name: 'Calf Raises (Heavy)', sets: '5 × 10–12' },
      { name: 'Tibialis Raises', sets: '2 sets extra' },
    ]
  },
  {
    id: 6,
    name: 'Saturday',
    title: 'Upper MIX + Core + Zone2',
    exercises: [
      { name: 'Incline Bench Press', sets: '4 × 8' },
      { name: 'Shoulder Press', sets: '3 × 10' },
      { name: 'Seated Cable Row', sets: '4 × 10' },
      { name: 'Chest Supported Row', sets: '3 × 12' },
      { name: 'Hammer Curl', sets: '3 × 12', note: 'superset' },
      { name: 'Rope Triceps', sets: '3 × 12', note: 'superset' },
    ]
  },
  {
    id: 7,
    name: 'Sunday',
    title: 'REST / ACTIVE RECOVERY',
    exercises: [
      { name: '20–30 min Walk', sets: '1 round', timerSeconds: 1200 },
      { name: 'Full Stretching', sets: '1 round', timerSeconds: 600 },
    ]
  }
];

export const CORE_BLOCK = [
  { name: 'Plank', sets: '45 sec', timerSeconds: 45 },
  { name: 'Side Plank (L)', sets: '30 sec', timerSeconds: 30 },
  { name: 'Side Plank (R)', sets: '30 sec', timerSeconds: 30 },
  { name: 'Hanging Knee/Leg Raise', sets: '12 reps' },
  { name: 'Cable Woodchopper / Russian Twists', sets: '15 each side' },
];

export const LOWER_LEG_BLOCK = [
  { name: 'Standing Calf Raise', sets: '3 × 15' },
  { name: 'Seated Calf Raise', sets: '3 × 12' },
  { name: 'Tibialis Raises', sets: '3 × 20' },
  { name: 'Ankle Mobility Knee-to-Wall', sets: '2 mins', timerSeconds: 120 },
];

export const TREADMILL_PLANS: TreadmillPlan[] = [
  {
    id: 'A',
    name: 'Fight Rounds',
    description: '5 min warmup + 5 rounds (3m run @ 10-12km/h, 1m walk) + 5m cooldown',
    targetPerWeek: 2
  },
  {
    id: 'B',
    name: 'Zone 2',
    description: '30-35 mins, incline 4-8%, speed 5.5-6.5 walk or 7.5 light jog',
    targetPerWeek: 3
  },
  {
    id: 'C',
    name: 'Sprints',
    description: '5 min warmup + 12 rounds (15s sprint @ 15-18km/h, 45s walk) + 5m cooldown',
    targetPerWeek: 1
  }
];
