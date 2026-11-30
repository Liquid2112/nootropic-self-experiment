import { forwardRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Brian, Icon, Logo } from '@/brand';
import { LINK_DOMAIN } from '@/config/domain';
import { SQUARE, type DailyShare } from '@/features/share';
import { brand, fonts } from '@/ui';
import type { ViewRef } from './ShareCard';

const CELL: Record<string, string> = {
  [SQUARE.on]: brand.tang,
  [SQUARE.off]: brand.white,
  [SQUARE.missed]: 'rgba(255,255,255,0.14)',
  [SQUARE.neutral]: brand.lilac,
};

/**
 * 9:16 card for the daily share: the ON/OFF grid, the streak and the run day.
 * No scores, so it is safe to post mid-run. A plain View so view-shot can
 * capture it.
 */
export const DailyShareCard = forwardRef<ViewRef, { share: DailyShare }>(function DailyShareCard({ share }, ref) {
  return (
    <View ref={ref} collapsable={false} style={styles.card}>
      <Logo size={22} color={brand.white} />

      <View style={styles.middle}>
        <Text style={styles.kicker}>MY EXPERIMENT</Text>
        <Text style={styles.day}>{`Day ${share.dayNumber}`}</Text>
        <Text style={styles.of}>{`of ${share.totalDays}`}</Text>

        <View style={styles.grid}>
          {share.grid.map((row, r) => (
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

        {share.streak > 0 ? (
          <View style={styles.streak}>
            <Icon name="flame" size={20} color={brand.tang} strokeWidth={2.4} />
            <Text style={styles.streakText}>{`${share.streak}-day streak`}</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.bottom}>
        <View style={styles.flex}>
          <Text style={styles.cta}>Does yours actually work?</Text>
          <Text style={styles.url}>{LINK_DOMAIN}</Text>
        </View>
        <Brian size={76} mood="happy" tilt={-8} />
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
  card: { width: 320, height: 568, backgroundColor: brand.ink, borderRadius: 28, padding: 24, justifyContent: 'space-between' },
  middle: { flex: 1, justifyContent: 'center', gap: 4 },
  kicker: { fontSize: 11, fontFamily: fonts.semibold, letterSpacing: 1.4, color: 'rgba(255,255,255,0.5)' },
  day: { fontSize: 56, lineHeight: 60, fontFamily: fonts.display, letterSpacing: -1.5, color: brand.white },
  of: { fontSize: 18, fontFamily: fonts.medium, color: 'rgba(255,255,255,0.6)', marginBottom: 16 },
  grid: { gap: 6 },
  row: { flexDirection: 'row', gap: 6 },
  cell: { width: 32, height: 32, borderRadius: 8 },
  legend: { flexDirection: 'row', gap: 14, marginTop: 14 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 10, height: 10, borderRadius: 3 },
  legendText: { fontSize: 12, fontFamily: fonts.medium, color: 'rgba(255,255,255,0.6)' },
  streak: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 18 },
  streakText: { fontSize: 20, fontFamily: fonts.displayBold, color: brand.tang },
  bottom: { flexDirection: 'row', alignItems: 'flex-end', gap: 12 },
  flex: { flex: 1, gap: 2 },
  cta: { fontSize: 16, lineHeight: 21, fontFamily: fonts.displayBold, color: brand.white },
  url: { fontSize: 14, fontFamily: fonts.semibold, color: brand.tang },
});
