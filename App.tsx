
import React, { useState, useEffect, useCallback } from 'react';
import { 
  AppScreen, 
  UserStats, 
  TreadmillPlanId, 
  Exercise,
  TreadmillPlan
} from './types';
import { 
  WORKOUT_DAYS, 
  TREADMILL_PLANS, 
  CORE_BLOCK, 
  LOWER_LEG_BLOCK 
} from './workoutPlan';
import { 
  getDayOfWeek, 
  getTodayISO, 
  calculateStreak, 
  getStartOfWeek, 
  speak 
} from './utils';

// --- Local Storage Helpers ---
const STORAGE_KEY = 'forge_user_stats';

const loadStats = (): UserStats => {
  const saved = localStorage.getItem(STORAGE_KEY);
  const defaultStats: UserStats = {
    completedDates: [],
    treadmillLog: [],
    voiceEnabled: false,
    lastResetDate: getStartOfWeek(new Date()),
    selectedTreadmill: 'B',
    currentScreen: AppScreen.HOME,
    currentDayId: getDayOfWeek(),
    currentStepIndex: 0,
    currentCoreRound: 1,
  };

  if (!saved) return defaultStats;
  const parsed = JSON.parse(saved);
  
  // Weekly Reset Logic
  const currentStartOfWeek = getStartOfWeek(new Date());
  if (parsed.lastResetDate !== currentStartOfWeek) {
    return {
      ...parsed,
      lastResetDate: currentStartOfWeek,
      // We don't clear treadmillLog history, we just filter it when counting
    };
  }

  // Ensure all fields exist (backward compatibility)
  return {
    ...defaultStats,
    ...parsed,
  };
};

const saveStats = (stats: UserStats) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
};

export default function App() {
  const [stats, setStats] = useState<UserStats>(() => {
    const loaded = loadStats();
    return loaded;
  });
  const [screen, setScreen] = useState<AppScreen>(() => stats.currentScreen);
  const [selectedTreadmill, setSelectedTreadmill] = useState<TreadmillPlanId>(() => stats.selectedTreadmill);
  
  // Workout State
  const [currentDay, setCurrentDay] = useState(() => WORKOUT_DAYS[stats.currentDayId - 1]);
  const [stepIndex, setStepIndex] = useState(() => stats.currentStepIndex);
  const [coreRound, setCoreRound] = useState(() => stats.currentCoreRound);

  // Auto-sync with local storage - save all state changes
  useEffect(() => {
    const updatedStats: UserStats = {
      ...stats,
      selectedTreadmill,
      currentScreen: screen,
      currentDayId: currentDay.id,
      currentStepIndex: stepIndex,
      currentCoreRound: coreRound,
    };
    saveStats(updatedStats);
  }, [stats, screen, selectedTreadmill, currentDay, stepIndex, coreRound]);

  // Handle Voice Cues
  const triggerVoice = useCallback((text: string) => {
    if (stats.voiceEnabled) {
      speak(text);
    }
  }, [stats.voiceEnabled]);

  // Screen Logic Helpers
  const goToScreen = (newScreen: AppScreen) => {
    setScreen(newScreen);
    setStepIndex(0);
    if (newScreen !== AppScreen.CORE) setCoreRound(1);
    
    // Voice announcements for transitions
    if (newScreen === AppScreen.CORE) triggerVoice("Starting Core block");
    if (newScreen === AppScreen.LOWER_LEG) triggerVoice("Starting Lower Leg block");
    if (newScreen === AppScreen.TREADMILL) triggerVoice("Treadmill time");
    if (newScreen === AppScreen.STRETCH) triggerVoice("Final Stretch");
  };

  const handleFinishWorkout = () => {
    const today = getTodayISO();
    const newCompletedDates = [...new Set([...stats.completedDates, today])];
    setStats(prev => ({
      ...prev,
      completedDates: newCompletedDates,
      treadmillLog: [...prev.treadmillLog, { date: today, planId: selectedTreadmill }],
      currentScreen: AppScreen.COMPLETE,
      currentStepIndex: 0,
      currentCoreRound: 1,
    }));
    setScreen(AppScreen.COMPLETE);
    setStepIndex(0);
    setCoreRound(1);
    triggerVoice("Workout completed! Great job!");
  };

  const currentTreadmillCounts = TREADMILL_PLANS.map(p => {
    const count = stats.treadmillLog.filter(log => {
      const logStartOfWeek = getStartOfWeek(new Date(log.date));
      return log.planId === p.id && logStartOfWeek === stats.lastResetDate;
    }).length;
    return { ...p, current: count };
  });

  const streak = calculateStreak(stats.completedDates);
  const todayCompleted = stats.completedDates.includes(getTodayISO());
  const canStartWorkout = !todayCompleted || currentDay.id === 7; // Can always do recovery day

  // Render sub-components
  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col p-4 md:p-8 max-w-md mx-auto">
      {screen === AppScreen.HOME && (
        <HomeScreen 
          stats={stats} 
          streak={streak}
          day={currentDay}
          treadmillCounts={currentTreadmillCounts}
          selectedTreadmill={selectedTreadmill}
          canStartWorkout={canStartWorkout}
          todayCompleted={todayCompleted}
          onSelectTreadmill={(id) => {
            setSelectedTreadmill(id);
            setStats(s => ({ ...s, selectedTreadmill: id }));
          }}
          onStart={() => {
            // Update current day when starting workout
            const today = WORKOUT_DAYS[getDayOfWeek() - 1];
            setCurrentDay(today);
            setStepIndex(0);
            setCoreRound(1);
            goToScreen(AppScreen.WORKOUT);
          }}
          onResumeWorkout={() => {
            // Resume from saved state
            setScreen(stats.currentScreen);
          }}
          hasInProgressWorkout={stats.currentScreen !== AppScreen.HOME}
          onToggleVoice={() => setStats(s => ({ ...s, voiceEnabled: !s.voiceEnabled }))}
        />
      )}

      {screen === AppScreen.WORKOUT && (
        <WorkoutStepView 
          title={currentDay.title}
          exercises={currentDay.exercises}
          index={stepIndex}
          onNext={() => {
            if (stepIndex < currentDay.exercises.length - 1) {
              setStepIndex(s => s + 1);
            } else {
              goToScreen(AppScreen.CORE);
            }
          }}
          onBack={() => {
            if (stepIndex > 0) setStepIndex(s => s - 1);
            else {
              setScreen(AppScreen.HOME);
              setStepIndex(0);
              setCoreRound(1);
            }
          }}
          voiceEnabled={stats.voiceEnabled}
        />
      )}

      {screen === AppScreen.CORE && (
        <WorkoutStepView 
          title={`Core Circuit (Round ${coreRound}/2)`}
          exercises={CORE_BLOCK}
          index={stepIndex}
          onNext={() => {
            if (stepIndex < CORE_BLOCK.length - 1) {
              setStepIndex(s => s + 1);
            } else if (coreRound < 2) {
              setCoreRound(2);
              setStepIndex(0);
            } else {
              goToScreen(AppScreen.LOWER_LEG);
            }
          }}
          onBack={() => {
            if (stepIndex > 0) setStepIndex(s => s - 1);
            else if (coreRound === 2) {
                setCoreRound(1);
                setStepIndex(CORE_BLOCK.length - 1);
            } else {
                setScreen(AppScreen.WORKOUT);
                setStepIndex(currentDay.exercises.length - 1);
            }
          }}
          voiceEnabled={stats.voiceEnabled}
        />
      )}

      {screen === AppScreen.LOWER_LEG && (
        <WorkoutStepView 
          title="Bulletproof Lower Leg"
          exercises={LOWER_LEG_BLOCK}
          index={stepIndex}
          onNext={() => {
            if (stepIndex < LOWER_LEG_BLOCK.length - 1) {
              setStepIndex(s => s + 1);
            } else {
              goToScreen(AppScreen.TREADMILL);
            }
          }}
          onBack={() => {
            if (stepIndex > 0) setStepIndex(s => s - 1);
            else {
                setScreen(AppScreen.CORE);
                setCoreRound(2);
                setStepIndex(CORE_BLOCK.length - 1);
            }
          }}
          voiceEnabled={stats.voiceEnabled}
        />
      )}

      {screen === AppScreen.TREADMILL && (
        <TreadmillScreen 
          selectedPlan={TREADMILL_PLANS.find(p => p.id === selectedTreadmill)!}
          onNext={() => goToScreen(AppScreen.STRETCH)}
          onBack={() => {
            setScreen(AppScreen.LOWER_LEG);
            setStepIndex(LOWER_LEG_BLOCK.length - 1);
          }}
        />
      )}

      {screen === AppScreen.STRETCH && (
        <div className="flex-1 flex flex-col items-center justify-center text-center space-y-8 py-10">
           <h1 className="text-3xl font-extrabold text-orange-500 uppercase tracking-tighter">Full Stretching</h1>
           <div className="bg-neutral-900/50 p-6 rounded-3xl border border-neutral-800 w-full space-y-4">
              <p className="text-xl text-neutral-400">10 mins Focus:</p>
              <ul className="grid grid-cols-2 gap-3 text-lg font-semibold">
                <li className="bg-neutral-800 p-3 rounded-xl">Hips</li>
                <li className="bg-neutral-800 p-3 rounded-xl">Hamstrings</li>
                <li className="bg-neutral-800 p-3 rounded-xl">Calves</li>
                <li className="bg-neutral-800 p-3 rounded-xl">Shoulders</li>
                <li className="bg-neutral-900 border border-neutral-800 p-3 rounded-xl col-span-2">Thoracic Rotation</li>
              </ul>
           </div>
           <button 
             onClick={handleFinishWorkout}
             className="w-full bg-orange-600 hover:bg-orange-500 text-white font-bold py-5 rounded-2xl text-xl transition-all shadow-lg shadow-orange-900/20"
           >
             FINISH WORKOUT
           </button>
        </div>
      )}

      {screen === AppScreen.COMPLETE && (
        <CompletionScreen 
          streak={streak}
          onGoHome={() => {
            setScreen(AppScreen.HOME);
            setStats(prev => ({ ...prev, currentScreen: AppScreen.HOME }));
          }}
        />
      )}
    </div>
  );
}

// --- Internal Components ---

interface HomeScreenProps {
  stats: UserStats;
  streak: number;
  day: any;
  treadmillCounts: any[];
  selectedTreadmill: TreadmillPlanId;
  onSelectTreadmill: (id: TreadmillPlanId) => void;
  onStart: () => void;
  onToggleVoice: () => void;
  onResumeWorkout?: () => void;
  hasInProgressWorkout: boolean;
  canStartWorkout: boolean;
  todayCompleted: boolean;
}

const HomeScreen: React.FC<HomeScreenProps> = ({ 
  stats, streak, day, treadmillCounts, selectedTreadmill, onSelectTreadmill, onStart, onToggleVoice, onResumeWorkout, hasInProgressWorkout, canStartWorkout, todayCompleted
}) => {
  return (
    <div className="flex-1 flex flex-col space-y-8 animate-in fade-in duration-500">
      <header className="flex justify-between items-start">
        <div>
          <h2 className="text-orange-500 font-bold uppercase tracking-widest text-sm">Day {day.id} • {day.name}</h2>
          <h1 className="text-3xl font-black text-white leading-none mt-1">{day.title}</h1>
        </div>
        <div className="flex flex-col items-end">
            <span className="text-3xl">🔥</span>
            <span className="text-xl font-black text-white">{streak}</span>
        </div>
      </header>

      <div className="space-y-4">
        <div className="flex justify-between items-center bg-neutral-900/80 p-4 rounded-2xl border border-neutral-800">
          <span className="font-semibold text-neutral-400">Voice Mode</span>
          <button 
            onClick={onToggleVoice}
            className={`w-14 h-8 rounded-full transition-all relative ${stats.voiceEnabled ? 'bg-orange-600' : 'bg-neutral-800'}`}
          >
            <div className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-all ${stats.voiceEnabled ? 'left-7' : 'left-1'}`} />
          </button>
        </div>
        
        {hasInProgressWorkout && onResumeWorkout && (
          <button 
            onClick={onResumeWorkout}
            className="w-full bg-orange-600 hover:bg-orange-500 text-white font-bold py-5 rounded-2xl text-xl transition-all shadow-lg shadow-orange-900/20"
          >
            RESUME WORKOUT
          </button>
        )}
        
        {todayCompleted && day.id !== 7 && (
          <div className="bg-green-900/30 border border-green-700 p-4 rounded-2xl text-center">
            <p className="text-green-400 font-semibold">✓ Today's workout completed!</p>
            <p className="text-neutral-400 text-sm mt-1">Come back tomorrow for your next session</p>
          </div>
        )}
        
        <button 
          onClick={onStart}
          disabled={!canStartWorkout}
          className={`w-full font-black py-6 rounded-3xl text-2xl hover:scale-[1.02] active:scale-95 transition-all shadow-xl ${canStartWorkout ? 'bg-white text-black' : 'bg-neutral-800 text-neutral-600 cursor-not-allowed'}`}
        >
          {day.id === 7 ? 'START RECOVERY' : todayCompleted ? 'COMPLETED FOR TODAY' : 'START WORKOUT'}
        </button>
      </div>

      <section className="space-y-4">
        <h3 className="text-neutral-500 font-bold text-xs uppercase tracking-widest px-1">Treadmill Weekly Goal</h3>
        <div className="grid gap-3">
          {treadmillCounts.map(plan => (
            <button 
              key={plan.id}
              onClick={() => onSelectTreadmill(plan.id)}
              className={`text-left p-4 rounded-2xl border-2 transition-all flex justify-between items-center ${selectedTreadmill === plan.id ? 'border-orange-600 bg-orange-600/10' : 'border-neutral-800 bg-neutral-900/40 opacity-70'}`}
            >
              <div>
                <p className="font-bold text-lg leading-tight">Plan {plan.id}: {plan.name}</p>
                <p className="text-xs text-neutral-400 mt-1 max-w-[200px]">{plan.description}</p>
              </div>
              <div className="text-right">
                <span className="mono text-2xl font-bold">{plan.current}/{plan.targetPerWeek}</span>
                <p className="text-[10px] uppercase font-bold text-neutral-500">Weekly</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      <footer className="mt-auto pt-6 text-center">
        <p className="text-neutral-600 text-xs font-medium uppercase tracking-widest">
          Last Completed: {stats.completedDates[stats.completedDates.length-1] || 'None'}
        </p>
      </footer>
    </div>
  );
};

interface WorkoutStepViewProps {
  title: string;
  exercises: Exercise[];
  index: number;
  onNext: () => void;
  onBack: () => void;
  voiceEnabled: boolean;
}

const WorkoutStepView: React.FC<WorkoutStepViewProps> = ({ title, exercises, index, onNext, onBack, voiceEnabled }) => {
  const ex = exercises[index];
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  useEffect(() => {
    if (voiceEnabled && ex) {
      speak(`Next: ${ex.name}. ${ex.sets}`);
    }
  }, [index, voiceEnabled, ex]);

  useEffect(() => {
    if (ex.timerSeconds) {
      setTimeLeft(ex.timerSeconds);
      setIsTimerRunning(false);
    } else {
      setTimeLeft(null);
      setIsTimerRunning(false);
    }
  }, [ex]);

  useEffect(() => {
    if (isTimerRunning && timeLeft !== null && timeLeft > 0) {
      const interval = setInterval(() => {
        setTimeLeft(prev => {
          if (prev === null || prev <= 1) {
            setIsTimerRunning(false);
            if (voiceEnabled) speak("Time's up!");
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [isTimerRunning, timeLeft, voiceEnabled]);

  const startTimer = () => {
    if (ex.timerSeconds && !isTimerRunning) {
      setIsTimerRunning(true);
      if (voiceEnabled) speak("Timer started");
    }
  };

  const resetTimer = () => {
    setTimeLeft(ex.timerSeconds || null);
    setIsTimerRunning(false);
  };

  const progress = ((index + 1) / exercises.length) * 100;

  return (
    <div className="flex-1 flex flex-col space-y-6 animate-in slide-in-from-right duration-300">
      <header className="space-y-2">
        <div className="flex justify-between items-center">
           <button onClick={onBack} className="text-neutral-500 font-bold text-sm uppercase">← Back</button>
           <span className="text-neutral-500 text-xs font-black uppercase mono">{index + 1} of {exercises.length}</span>
        </div>
        <div className="w-full h-1.5 bg-neutral-900 rounded-full overflow-hidden">
          <div className="h-full bg-orange-600 transition-all duration-500" style={{ width: `${progress}%` }} />
        </div>
        <h2 className="text-sm font-bold text-orange-500 uppercase tracking-widest text-center py-2">{title}</h2>
      </header>

      <div className="flex-1 flex flex-col items-center justify-center text-center px-4">
        <h1 className="text-4xl md:text-5xl font-black text-white mb-4 tracking-tight leading-tight">
          {ex.name}
        </h1>
        <p className="text-3xl font-black text-orange-600 mono uppercase mb-2">
          {ex.sets}
        </p>
        {ex.note && (
          <p className="text-neutral-400 italic text-lg mb-4">{ex.note}</p>
        )}

        {timeLeft !== null && (
          <div className="mt-6 space-y-4">
            <div className={`text-7xl font-black mono ${timeLeft === 0 ? 'text-green-500' : isTimerRunning ? 'text-orange-500' : 'text-white'}`}>
              {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
            </div>
            <div className="flex gap-3">
              <button 
                onClick={startTimer}
                disabled={isTimerRunning || timeLeft === 0}
                className="flex-1 bg-green-600 hover:bg-green-500 disabled:bg-neutral-800 disabled:text-neutral-600 text-white font-bold py-3 rounded-xl transition-all"
              >
                START
              </button>
              <button 
                onClick={resetTimer}
                className="flex-1 bg-neutral-700 hover:bg-neutral-600 text-white font-bold py-3 rounded-xl transition-all"
              >
                RESET
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="pb-4">
        <button 
          onClick={onNext}
          className="w-full bg-white text-black font-black py-6 rounded-3xl text-2xl active:scale-95 transition-all shadow-xl"
        >
          {index === exercises.length - 1 ? 'CONTINUE →' : 'NEXT EXERCISE'}
        </button>
      </div>
    </div>
  );
};

// --- Treadmill Screen ---
interface TreadmillScreenProps {
  selectedPlan: TreadmillPlan;
  onNext: () => void;
  onBack: () => void;
}

const TreadmillScreen: React.FC<TreadmillScreenProps> = ({ selectedPlan, onNext, onBack }) => {
  return (
    <div className="flex-1 flex flex-col space-y-6 animate-in fade-in duration-300">
      <header className="space-y-2">
        <button onClick={onBack} className="text-neutral-500 font-bold text-sm uppercase">← Back</button>
        <h2 className="text-sm font-bold text-orange-500 uppercase tracking-widest text-center py-2">Treadmill Session</h2>
      </header>

      <div className="flex-1 flex flex-col items-center justify-center text-center px-4 space-y-8">
        <div className="space-y-4">
          <h1 className="text-5xl font-black text-white tracking-tight">
            Plan {selectedPlan.id}
          </h1>
          <p className="text-2xl font-bold text-orange-500">
            {selectedPlan.name}
          </p>
        </div>

        <div className="bg-neutral-900/80 p-6 rounded-3xl border border-neutral-800 w-full max-w-sm">
          <p className="text-lg text-neutral-300 leading-relaxed">
            {selectedPlan.description}
          </p>
        </div>

        <div className="bg-orange-900/20 border border-orange-700 p-4 rounded-2xl w-full max-w-sm">
          <p className="text-orange-400 font-semibold text-sm">
            💡 Complete this session, then proceed to stretching
          </p>
        </div>
      </div>

      <div className="pb-4 space-y-3">
        <button 
          onClick={onNext}
          className="w-full bg-white text-black font-black py-6 rounded-3xl text-2xl active:scale-95 transition-all shadow-xl"
        >
          DONE → STRETCH
        </button>
      </div>
    </div>
  );
};

// --- Completion Screen ---
interface CompletionScreenProps {
  streak: number;
  onGoHome: () => void;
}

const CompletionScreen: React.FC<CompletionScreenProps> = ({ streak, onGoHome }) => {
  const nextDay = (getDayOfWeek() % 7) + 1;
  const nextDayName = WORKOUT_DAYS[nextDay - 1].name;
  const nextDayTitle = WORKOUT_DAYS[nextDay - 1].title;

  return (
    <div className="flex-1 flex flex-col items-center justify-center text-center space-y-8 py-10 animate-in fade-in duration-500">
      <div className="space-y-4">
        <div className="text-8xl">🎉</div>
        <h1 className="text-5xl font-black text-white tracking-tight">
          WELL DONE!
        </h1>
        <p className="text-xl text-orange-500 font-bold">
          Workout Complete
        </p>
      </div>

      <div className="bg-neutral-900/80 p-8 rounded-3xl border border-neutral-800 w-full space-y-6">
        <div className="flex items-center justify-center gap-3">
          <span className="text-5xl">🔥</span>
          <div>
            <p className="text-5xl font-black text-white">{streak}</p>
            <p className="text-neutral-400 text-sm uppercase tracking-wider">Day Streak</p>
          </div>
        </div>

        <div className="border-t border-neutral-800 pt-6">
          <p className="text-neutral-400 text-sm mb-2">NEXT SESSION</p>
          <p className="text-orange-500 font-bold text-lg">{nextDayName}</p>
          <p className="text-neutral-300 text-sm mt-1">{nextDayTitle}</p>
        </div>
      </div>

      <div className="w-full space-y-3">
        <p className="text-neutral-500 text-sm">
          Come back tomorrow to continue your streak!
        </p>
        <button 
          onClick={onGoHome}
          className="w-full bg-orange-600 hover:bg-orange-500 text-white font-black py-6 rounded-3xl text-xl transition-all shadow-lg"
        >
          BACK TO HOME
        </button>
      </div>
    </div>
  );
};
