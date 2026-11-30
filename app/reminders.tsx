import { useEffect, useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { getDatabase } from '@/db';
import { loadNotificationsAdapter, type ReminderTime } from '@/features/notifications';
import { formatReminderTime, loadReminderTime, saveReminderTime } from '@/features/notifications/prefs';
import { Brian, Icon } from '@/brand';
import { Card, Scaffold, brand, fonts } from '@/ui';

const STEP_MINUTES = 30;

function shift(time: ReminderTime, deltaMinutes: number): ReminderTime {
  const total = (time.hour * 60 + time.minute + deltaMinutes + 24 * 60) % (24 * 60);
  return { hour: Math.floor(total / 60), minute: total % 60 };
}

/**
 * Reminders: pick when the daily nudge arrives. The home screen reschedules
 * the notifications from the saved time as soon as you go back.
 */
export default function RemindersScreen() {
  const [time, setTime] = useState<ReminderTime>(() => {
    try {
      return loadReminderTime(getDatabase());
    } catch {
      return { hour: 8, minute: 0 };
    }
  });
  const [allowed, setAllowed] = useState<boolean | null>(null);

  useEffect(() => {
    let live = true;
    void (async () => {
      const adapter = await loadNotificationsAdapter();
      const ok = await adapter.requestPermissions().catch(() => false);
      if (live) setAllowed(ok);
    })();
    return () => {
      live = false;
    };
  }, []);

  function change(deltaMinutes: number) {
    const next = shift(time, deltaMinutes);
    setTime(next);
    try {
      saveReminderTime(getDatabase(), next);
    } catch {
      // Keeps working this session; the default applies next launch.
    }
  }

  return (
    <Scaffold testID="reminders">
      <View style={styles.hero}>
        <Brian size={92} mood="happy" />
        <Text style={styles.title}>When should Brian nudge you?</Text>
        <Text style={styles.sub}>Pick the time you usually start your day. Same time every day makes the streak easy.</Text>
      </View>

      <Card style={styles.card}>
        <View style={styles.timeRow}>
          <Stepper label="Earlier" glyph="−" onPress={() => change(-STEP_MINUTES)} />
          <Text style={styles.time} accessibilityLabel={`Reminder time ${formatReminderTime(time)}`}>
            {formatReminderTime(time)}
          </Text>
          <Stepper label="Later" glyph="+" onPress={() => change(STEP_MINUTES)} />
        </View>
      </Card>

      <Card style={styles.card}>
        <View style={styles.line}>
          <Icon name="flame" size={18} color={brand.tang} strokeWidth={2.4} />
          <Text style={styles.lineText}>
            If you have a streak and haven’t checked in by the evening, you get one nudge before it ends at midnight.
          </Text>
        </View>
      </Card>

      {allowed === false ? (
        <Pressable accessibilityRole="button" onPress={() => void Linking.openSettings()} style={styles.denied}>
          <Text style={styles.deniedText}>Notifications are off for Placebo. Tap to turn them on in Settings.</Text>
        </Pressable>
      ) : null}
    </Scaffold>
  );
}

function Stepper({ label, glyph, onPress }: { label: string; glyph: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.stepper, pressed && styles.pressed]}
    >
      <Text style={styles.stepperGlyph}>{glyph}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: 8, marginBottom: 8 },
  title: { fontSize: 26, lineHeight: 32, fontFamily: fonts.display, letterSpacing: -0.6, color: brand.ink, textAlign: 'center' },
  sub: { fontSize: 15, lineHeight: 21, fontFamily: fonts.regular, color: brand.muted, textAlign: 'center' },
  card: { marginTop: 12 },
  timeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  time: { fontSize: 38, fontFamily: fonts.display, letterSpacing: -1, color: brand.ink },
  stepper: { width: 52, height: 52, borderRadius: 26, backgroundColor: brand.ink, alignItems: 'center', justifyContent: 'center' },
  stepperGlyph: { fontSize: 28, lineHeight: 32, fontFamily: fonts.bold, color: brand.white },
  pressed: { opacity: 0.7 },
  line: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  lineText: { flex: 1, fontSize: 14, lineHeight: 20, fontFamily: fonts.regular, color: brand.muted },
  denied: { marginTop: 16, padding: 14, borderRadius: 16, backgroundColor: brand.tangSoft },
  deniedText: { fontSize: 14, lineHeight: 20, fontFamily: fonts.medium, color: brand.tangInk },
});
