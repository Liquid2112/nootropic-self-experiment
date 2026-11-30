import { buildDailyReminders, buildStreakNudge, syncStreakNudge, type NotificationsAdapter } from '..';

const at = (h: number) => new Date(2026, 10, 30, h, 0, 0);

describe('buildStreakNudge', () => {
  it('has nothing to protect without a streak', () => {
    expect(buildStreakNudge({ streak: 0, now: at(9) })).toBeNull();
  });

  it('is 8 PM today before 8 PM', () => {
    const n = buildStreakNudge({ streak: 4, now: at(9) });
    expect(n?.date.getDate()).toBe(30);
    expect(n?.date.getHours()).toBe(20);
    expect(n?.title).toContain('4-day');
  });

  it('rolls to tomorrow after 8 PM', () => {
    expect(buildStreakNudge({ streak: 4, now: at(21) })?.date.getDate()).toBe(1);
  });

  it('follows a late reminder time, capped at 10 PM', () => {
    expect(buildStreakNudge({ streak: 2, now: at(9), reminder: { hour: 20, minute: 0 } })?.date.getHours()).toBe(22);
    expect(buildStreakNudge({ streak: 2, now: at(9), reminder: { hour: 23, minute: 0 } })?.date.getHours()).toBe(22);
  });
});

describe('syncStreakNudge', () => {
  function fake(): NotificationsAdapter & { scheduled: { id: string; date: Date }[]; cancelled: string[] } {
    const scheduled: { id: string; date: Date }[] = [];
    const cancelled: string[] = [];
    return {
      scheduled,
      cancelled,
      requestPermissions: async () => true,
      cancelAll: async () => undefined,
      schedule: async () => undefined,
      cancel: async (id) => void cancelled.push(id),
      scheduleAt: async (r) => void scheduled.push({ id: r.id, date: r.date }),
    };
  }

  it('skips today once the check-in is done', async () => {
    const a = fake();
    await syncStreakNudge({ streak: 3, checkedInToday: true, now: at(9) }, a);
    expect(a.cancelled).toEqual(['streak-at-risk']);
    expect(a.scheduled[0]?.date.getDate()).toBe(1);
  });

  it('schedules today when the check-in is still due', async () => {
    const a = fake();
    await syncStreakNudge({ streak: 3, checkedInToday: false, now: at(9) }, a);
    expect(a.scheduled[0]?.date.getDate()).toBe(30);
  });
});

describe('chosen reminder time', () => {
  it('moves the morning reminder and keeps the check-in nudge after it', () => {
    const plans = buildDailyReminders({
      window: { startHour: 6, endHour: 11 },
      morningInstruction: 'x',
      time: { hour: 14, minute: 30 },
    });
    expect(plans[0]).toMatchObject({ hour: 14, minute: 30 });
    expect(plans[1]!.hour).toBeGreaterThan(14);
  });
});
