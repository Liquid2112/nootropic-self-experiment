import { type ComponentRef, forwardRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Brian, Logo } from '@/brand';
import { LINK_DOMAIN } from '@/config/domain';
import { SQUARE, buildGrid, type ShareDay } from '@/features/share';
import { brand, fonts } from '@/ui';
import type { MetricVerdict } from '@/results';
import { COMPLIANCE_DISCLAIMER } from '@/results';

/** The element type a ref to a View resolves to under the new RN architecture. */
export type ViewRef = ComponentRef<typeof View>;

/** Export size for the verdict card: 4:5, shown uncropped on Reddit and feeds. */
export const VERDICT_CARD_EXPORT = { width: 1080, height: 1350 } as const;

const CELL: Record<string, string> = {
  [SQUARE.on]: brand.tang,
  [SQUARE.off]: brand.white,
  [SQUARE.missed]: 'rgba(255,255,255,0.14)',
  [SQUARE.neutral]: brand.lilac,
};

const VERDICT_LABEL: Record<MetricVerdict['dbVerdict'], string> = {
  works: 'Clear effect',
  no_effect: 'No clear effect',
  inconclusive: 'Not sure yet',
  harmful: 'Worse on ON days',
};

export type ShareCardProps = {
  supplementName: string;
  primary: MetricVerdict;
  /** "$X/month" line, or null when unknown. */
  monthlyCost: string | null;
  /** Every run day with its arm and whether it was tested. */
  days: ShareDay[];
  totalDays: number;
  /** The sharer's referral code, printed small by the link. */
  referralCode?: string | null;
};

/**
 * The verdict card, built to be posted: 4:5, data first. The supplement and
 * run length, the effect in plain units with its range, the verdict, then the
 * day-by-day ON/OFF grid and how many days were tested. It says outright that
 * the run was randomized and open-label. A plain View so react-native-view-shot
 * can capture it; the ref goes to the capture root.
 */
export const ShareCard = forwardRef<ViewRef, ShareCardProps>(function ShareCard(
  { supplementName, primary, monthlyCost, days, totalDays, referralCode = null },
  ref,
) {
  const rows = buildGrid(days, Number.MAX_SAFE_INTEGER);
  const tested = days.filter((d) => d.checkedIn).length;
  const hero = primary.effectSentence ?? primary.verdictSentence;
  return (
    <View ref={ref} collapsable={false} style={styles.card}>
      <View style={styles.top}>
        <Logo size={20} color={brand.white} />
        <Text style={styles.tag}>{`${totalDays}-DAY SELF-EXPERIMENT`}</Text>
      </View>

      <View style={styles.head}>
        <Text style={styles.supplement}>{supplementName}</Text>
        <Text style={styles.metric}>{primary.label}</Text>
      </View>

      <View style={styles.result}>
        <Text style={styles.verdict}>{VERDICT_LABEL[primary.dbVerdict]}</Text>
        <Text style={styles.hero}>{hero}</Text>
        {monthlyCost ? <Text style={styles.cost}>{monthlyCost}</Text> : null}
      </View>

      <View style={styles.gridWrap}>
        <View style={styles.grid}>
          {rows.map((row, r) => (
            <View key={r} style={styles.row}>
              {[...row].map((ch, c) => (
                <View key={c} style={[styles.cell, { backgroundColor: CELL[ch] ?? brand.lilac }]} />
              ))}
            </View>
          ))}
        </View>
        <View style={styles.legend}>
          <Legend color={brand.tang} label="ON" />
          <Legend color={brand.white} label="OFF" />
          <Legend color="rgba(255,255,255,0.14)" label="Missed" />
        </View>
        <Text style={styles.method}>{`${tested}/${totalDays} days tested. Random ON/OFF days, open-label, n=1.`}</Text>
      </View>

      <View style={styles.bottom}>
        <View style={styles.flex}>
          <Text style={styles.url}>{referralCode ? `${LINK_DOMAIN}  ·  code ${referralCode}` : LINK_DOMAIN}</Text>
          <Text style={styles.disclaimer}>{COMPLIANCE_DISCLAIMER}</Text>
        </View>
        <Brian size={56} mood="proud" tilt={-8} />
      </View>
    </View>
  );
});

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.legendDot, { backgroundColor: color }]} />
      <Text style={styles.legendText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 360,
    height: 450, // 4:5, exported at 1080x1350
    backgroundColor: brand.ink,
    borderRadius: 24,
    padding: 22,
    justifyContent: 'space-between',
  },
  flex: { flex: 1, gap: 4 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  tag: { fontSize: 10, fontFamily: fonts.semibold, letterSpacing: 1.3, color: 'rgba(255,255,255,0.55)' },
  head: { gap: 2 },
  supplement: { fontSize: 24, lineHeight: 28, fontFamily: fonts.displayBold, color: brand.white },
  metric: { fontSize: 13, fontFamily: fonts.medium, color: 'rgba(255,255,255,0.6)' },
  result: { gap: 6 },
  verdict: { fontSize: 12, fontFamily: fonts.semibold, letterSpacing: 1.2, color: brand.tang, textTransform: 'uppercase' },
  hero: { fontSize: 26, lineHeight: 31, fontFamily: fonts.display, letterSpacing: -0.6, color: brand.white },
  cost: { fontSize: 12, fontFamily: fonts.regular, color: 'rgba(255,255,255,0.55)' },
  gridWrap: { gap: 8 },
  grid: { gap: 4 },
  row: { flexDirection: 'row', gap: 4 },
  cell: { width: 22, height: 22, borderRadius: 5 },
  legend: { flexDirection: 'row', gap: 12 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendDot: { width: 8, height: 8, borderRadius: 2 },
  legendText: { fontSize: 10, fontFamily: fonts.medium, color: 'rgba(255,255,255,0.6)' },
  method: { fontSize: 11, fontFamily: fonts.medium, color: 'rgba(255,255,255,0.7)' },
  bottom: { flexDirection: 'row', alignItems: 'flex-end', gap: 10 },
  url: { fontSize: 13, fontFamily: fonts.semibold, color: brand.tang },
  disclaimer: { fontSize: 8, lineHeight: 11, fontFamily: fonts.regular, color: 'rgba(255,255,255,0.4)' },
});
