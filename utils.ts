
export const getDayOfWeek = () => {
  // Monday = 1, Sunday = 7
  const day = new Date().getDay();
  return day === 0 ? 7 : day;
};

export const getTodayISO = () => {
  return new Date().toISOString().split('T')[0];
};

export const getStartOfWeek = (d: Date) => {
  const date = new Date(d);
  const day = date.getDay();
  const diff = date.getDate() - day + (day === 0 ? -6 : 1); // adjust when day is sunday
  return new Date(date.setDate(diff)).toISOString().split('T')[0];
};

export const calculateStreak = (completedDates: string[]) => {
  if (completedDates.length === 0) return 0;

  const sorted = [...new Set(completedDates)].sort((a, b) => b.localeCompare(a));
  let streak = 0;
  let currentDate = new Date();
  
  // If today isn't completed and it's not Sunday, streak might already be broken
  // unless we check from the last completed date.
  
  // A more standard streak: check backwards from today or yesterday
  let checkDate = new Date();
  checkDate.setHours(0,0,0,0);

  // If today is Sunday, we look at Saturday to see if streak is alive
  if (checkDate.getDay() === 0) {
     checkDate.setDate(checkDate.getDate() - 1);
  }

  while (true) {
    const iso = checkDate.toISOString().split('T')[0];
    const isSunday = checkDate.getDay() === 0;

    if (isSunday) {
      // Sundays don't break streak, but also don't count towards it unless completed?
      // "Streak counts consecutive completed days EXCLUDING Sundays"
      // This usually means if you did Sat and Mon, streak is 2.
      checkDate.setDate(checkDate.getDate() - 1);
      continue;
    }

    if (completedDates.includes(iso)) {
      streak++;
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      // If we haven't completed today yet, don't break streak immediately.
      // Check if it's "today"
      const todayIso = new Date().toISOString().split('T')[0];
      if (iso === todayIso) {
         checkDate.setDate(checkDate.getDate() - 1);
         continue; 
      }
      break;
    }
  }

  return streak;
};

export const speak = (text: string) => {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    window.speechSynthesis.speak(utterance);
  }
};
