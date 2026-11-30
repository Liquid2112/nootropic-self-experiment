import { SQUARE, buildGrid, dailyShareText, verdictShareText, type ShareDay } from '..';

const days: ShareDay[] = [
  { dayIndex: 0, arm: 'ON', checkedIn: true },
  { dayIndex: 1, arm: 'OFF', checkedIn: true },
  { dayIndex: 2, arm: 'ON', checkedIn: false },
  { dayIndex: 3, arm: 'OFF', checkedIn: true },
  { dayIndex: 4, arm: 'ON', checkedIn: true },
];

describe('share grid', () => {
  it('shows only days up to today, never a future arm', () => {
    expect(buildGrid(days, 2).join('')).toBe(SQUARE.on + SQUARE.off + SQUARE.missed);
  });

  it('wraps into rows of seven', () => {
    const many = Array.from({ length: 10 }, (_, i) => ({ dayIndex: i, arm: 'ON' as const, checkedIn: true }));
    const rows = buildGrid(many, 9);
    expect(rows).toHaveLength(2);
    expect([...rows[0]!]).toHaveLength(7);
  });

  it('keeps legacy blinded arms neutral', () => {
    expect(buildGrid([{ dayIndex: 0, arm: null, checkedIn: true }], 0)[0]).toBe(SQUARE.neutral);
  });
});

describe('share text', () => {
  it('has the day, streak and link, and no scores', () => {
    const text = dailyShareText({ dayNumber: 5, totalDays: 21, streak: 4, grid: buildGrid(days, 4) });
    expect(text).toContain('Placebo day 5/21');
    expect(text).toContain('4');
    expect(text).toContain('placeboapp.com');
    expect(text).not.toMatch(/\bms\b|%|http/i);
  });

  it('omits the flame at a zero streak', () => {
    expect(dailyShareText({ dayNumber: 1, totalDays: 7, streak: 0, grid: [] })).not.toContain('\u{1F525}');
  });

  it('puts the verdict, effect and code in the final text, with no buy link', () => {
    const text = verdictShareText({
      supplementName: 'Caffeine',
      verdictLabel: 'Clear effect',
      headline: 'Reaction time is faster on ON days.',
      checkedIn: 19,
      totalDays: 21,
      effect: '12 ms faster on ON days',
      grid: ['x'],
      code: 'ABC123',
    });
    expect(text).toContain('Verdict: Clear effect');
    expect(text).toContain('19/21 days tested');
    expect(text).toContain('12 ms faster');
    expect(text).toContain('ABC123');
    expect(text).not.toMatch(/https?:|affiliate|impact\.com/i);
  });
});
