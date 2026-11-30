import type { SqlDriver } from '@/db/driver';
import { scheduleDays, testSessions } from '@/db/repositories';
import type { Experiment } from '@/db/types';
import { loadGameState, localDay } from '@/features/gamification';
import { buildGrid, type DailyShare, type ShareDay } from './index';

/** Run days with their arm and whether a check-in exists. Reads no scores. */
export function loadShareDays(db: SqlDriver, experimentId: string): ShareDay[] {
  const checked = new Set(testSessions.listForExperiment(db, experimentId).map((t) => t.dayIndex));
  return scheduleDays.listForExperiment(db, experimentId).map((d) => ({
    dayIndex: d.dayIndex,
    arm: d.arm === 'ON' || d.arm === 'OFF' ? d.arm : null,
    checkedIn: checked.has(d.dayIndex),
  }));
}

/** Everything the post-check-in share needs, or null outside the run. */
export function loadDailyShare(db: SqlDriver, experiment: Experiment, now: Date = new Date()): DailyShare | null {
  const today = localDay(now);
  const days = scheduleDays.listForExperiment(db, experiment.id);
  const todayDay = days.find((d) => d.date === today);
  if (!todayDay) {
    return null;
  }
  return {
    dayNumber: todayDay.dayIndex + 1,
    totalDays: experiment.lengthDays,
    streak: loadGameState(db, now).streak.current,
    grid: buildGrid(loadShareDays(db, experiment.id), todayDay.dayIndex),
  };
}
