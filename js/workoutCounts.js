// Reine Zähl-Logik der Karte "Workouts" (Statistik-Übersicht) - ohne DOM- und
// Dexie-Zugriff, getestet in tests/workoutCounts.test.js.
//
// `trainedDates`: Tage mit mindestens einem erfassten Satz ('YYYY-MM-DD',
// ohne Duplikate, s. getTrainedDates() in db.js). Ein Tag zählt als ein
// Workout.
import { addDays, mondayOf, addMonths, yearMonthOf } from './dates.js';

// Anzahl der Balken in der 3M-Ansicht (inkl. laufender Woche).
export const HISTORY_WEEKS = 12;

export function computeCounters(trainedDates, today) {
  const currentMonday = mondayOf(today);
  const sunday = addDays(currentMonday, 6);
  const currentYearMonth = yearMonthOf(today);
  const lastYearMonth = addMonths(currentYearMonth, -1);

  return {
    thisWeekCount: trainedDates.filter((d) => d >= currentMonday && d <= sunday).length,
    thisMonthCount: trainedDates.filter((d) => yearMonthOf(d) === currentYearMonth).length,
    lastMonthCount: trainedDates.filter((d) => yearMonthOf(d) === lastYearMonth).length,
  };
}

// Immer genau `weeks` Wochen (laufende + vorherige), auch ohne Training -
// sonst verzerrt sich die X-Achse.
export function computeWeekBuckets(trainedDates, today, weeks = HISTORY_WEEKS) {
  const currentMonday = mondayOf(today);
  return Array.from({ length: weeks }, (_, i) => {
    const weekStart = addDays(currentMonday, -(weeks - 1 - i) * 7);
    const weekEnd = addDays(weekStart, 6);
    return {
      weekStart,
      count: trainedDates.filter((d) => d >= weekStart && d <= weekEnd).length,
      isCurrent: i === weeks - 1,
    };
  });
}

// Immer alle zwölf Monate eines Kalenderjahres; kommende Monate bleiben leer.
export function computeMonthBuckets(trainedDates, year, today) {
  return Array.from({ length: 12 }, (_, i) => {
    const yearMonth = `${year}-${String(i + 1).padStart(2, '0')}`;
    return {
      yearMonth,
      count: trainedDates.filter((d) => yearMonthOf(d) === yearMonth).length,
      isCurrent: yearMonth === yearMonthOf(today),
    };
  });
}

// Wählbare Jahre: vom Jahr des ersten Trainings bis zum laufenden.
export function selectableYears(trainedDates, today) {
  const max = Number(today.slice(0, 4));
  const min = trainedDates.reduce((acc, d) => Math.min(acc, Number(d.slice(0, 4))), max);
  return { min, max };
}

// Y-Achse der Balken: höchstens fünf Schritte in runden Werten, absteigend.
export function countTicks(maxCount) {
  const max = Math.max(maxCount, 1);
  const step = [1, 2, 5, 10].find((s) => max / s <= 5) ?? Math.ceil(max / 50) * 10;
  const ticks = [];
  for (let v = Math.ceil(max / step) * step; v >= 0; v -= step) ticks.push(v);
  return ticks;
}
