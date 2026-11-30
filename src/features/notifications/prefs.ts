/**
 * The user's chosen reminder time, kept in app_state on this phone.
 */
import type { SqlDriver } from '@/db/driver';
import { appState } from '@/db/repositories';
import type { CheckInWindow } from '@/features/daily-loop';
import type { ReminderTime } from './index';

const KEY = 'reminder_time_v1';

/** 8:00 AM until the user picks something else. */
export const DEFAULT_REMINDER_TIME: ReminderTime = { hour: 8, minute: 0 };

function valid(t: Partial<ReminderTime>): t is ReminderTime {
  return (
    Number.isInteger(t.hour) &&
    Number.isInteger(t.minute) &&
    (t.hour as number) >= 0 &&
    (t.hour as number) <= 23 &&
    (t.minute as number) >= 0 &&
    (t.minute as number) <= 59
  );
}

export function loadReminderTime(db: SqlDriver): ReminderTime {
  const raw = appState.get(db, KEY);
  if (!raw) {
    return DEFAULT_REMINDER_TIME;
  }
  try {
    const parsed = JSON.parse(raw) as Partial<ReminderTime>;
    return valid(parsed) ? { hour: parsed.hour, minute: parsed.minute } : DEFAULT_REMINDER_TIME;
  } catch {
    return DEFAULT_REMINDER_TIME;
  }
}

export function saveReminderTime(db: SqlDriver, time: ReminderTime): void {
  if (valid(time)) {
    appState.set(db, KEY, JSON.stringify(time));
  }
}

/**
 * Widen the check-in window so the chosen reminder time always sits inside it:
 * a run started after a late reminder must not be flagged "off window".
 */
export function windowFor(base: CheckInWindow, time: ReminderTime): CheckInWindow {
  return {
    startHour: Math.min(base.startHour, time.hour),
    endHour: Math.min(24, Math.max(base.endHour, time.hour + 3)),
  };
}

/** "8:00 AM" */
export function formatReminderTime(time: ReminderTime): string {
  const h12 = time.hour % 12 === 0 ? 12 : time.hour % 12;
  return `${h12}:${String(time.minute).padStart(2, '0')} ${time.hour < 12 ? 'AM' : 'PM'}`;
}
