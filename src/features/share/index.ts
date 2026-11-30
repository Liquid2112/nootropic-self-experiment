/**
 * Wordle-style sharing: a compact, spoiler-free text of the run so far.
 *
 * What it shows: which days were ON or OFF and which you showed up for, your
 * streak and where you are in the run. What it never shows: any score. Scores
 * stay sealed until the verdict, so nothing a user posts mid-run can hint at
 * a result. The final verdict text adds the headline and effect, and never
 * contains an affiliate link.
 */
import { LINK_DOMAIN } from '@/config/domain';

export type ShareDay = {
  dayIndex: number;
  /** Null for legacy A/B runs, so the grid never reveals a sealed arm. */
  arm: 'ON' | 'OFF' | null;
  /** True when a check-in exists for this day. */
  checkedIn: boolean;
};

export const SQUARE = {
  /** ON day, checked in. */
  on: '\u{1F7E7}',
  /** OFF day, checked in. */
  off: '⬜',
  /** Past day with no check-in. */
  missed: '⬛',
  /** Checked in on a day whose arm is not shown (legacy runs). */
  neutral: '\u{1F7E6}',
} as const;

const PER_ROW = 7;

/** One emoji per run day up to and including today, in rows of seven. */
export function buildGrid(days: ShareDay[], todayIndex: number): string[] {
  const squares = days
    .filter((d) => d.dayIndex <= todayIndex)
    .sort((a, b) => a.dayIndex - b.dayIndex)
    .map((d) => (!d.checkedIn ? SQUARE.missed : d.arm === 'ON' ? SQUARE.on : d.arm === 'OFF' ? SQUARE.off : SQUARE.neutral));
  const rows: string[] = [];
  for (let i = 0; i < squares.length; i += PER_ROW) {
    rows.push(squares.slice(i, i + PER_ROW).join(''));
  }
  return rows;
}

export type DailyShare = {
  /** 1-based run day. */
  dayNumber: number;
  totalDays: number;
  streak: number;
  grid: string[];
};

/** The text a user copies or posts after a check-in. */
export function dailyShareText(s: DailyShare): string {
  const head = `Placebo day ${s.dayNumber}/${s.totalDays}${s.streak > 0 ? ` \u{1F525}${s.streak}` : ''}`;
  return [head, ...s.grid, `Does my supplement work? ${LINK_DOMAIN}`].join('\n');
}

/**
 * The text for the final result, written to paste cleanly into Reddit and
 * other markdown: rows end in two spaces so the grid keeps its line breaks.
 * `headline` is the verdict sentence and `effect` the plain-unit effect with
 * its range, both already written for sharing. No scores before the verdict,
 * no buy links.
 */
export function verdictShareText(input: {
  supplementName: string;
  verdictLabel: string;
  headline: string;
  effect: string | null;
  grid: string[];
  checkedIn: number;
  totalDays: number;
  code?: string | null;
}): string {
  const br = (line: string) => `${line}  `;
  const lines = [
    br(`Placebo: ${input.supplementName}, ${input.totalDays}-day self-experiment`),
    br(`Verdict: ${input.verdictLabel}`),
  ];
  if (input.effect) {
    lines.push(br(input.effect));
  }
  lines.push(br(input.headline));
  lines.push('');
  lines.push(...input.grid.map(br));
  lines.push(br(`${SQUARE.on} ON day  ${SQUARE.off} OFF day  ${SQUARE.missed} missed`));
  lines.push('');
  lines.push(br(`${input.checkedIn}/${input.totalDays} days tested. Random ON/OFF days, open-label, n=1.`));
  lines.push(input.code ? `Test yours: ${LINK_DOMAIN} (code ${input.code})` : `Test yours: ${LINK_DOMAIN}`);
  return lines.join('\n');
}
