import { Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';

import { ThemedText } from '@/components/themed-text';

const GOLD = '#FFD700';
const BG = '#0D0D0D';

type TabHeaderProps = {
  showNotifications?: boolean;
};

export function TabHeader({ showNotifications = true }: TabHeaderProps) {
  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <View style={styles.headerRow}>
        <View style={styles.logoRow}>
          <Ionicons name="flash" size={20} color={GOLD} />
          <ThemedText style={styles.logoText}>TapPay PK</ThemedText>
        </View>
        {showNotifications ? (
          <Pressable style={styles.bellButton} hitSlop={6}>
            <Ionicons name="notifications-outline" size={22} color={GOLD} />
          </Pressable>
        ) : (
          <View style={styles.bellSpacer} />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: BG,
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoText: {
    color: GOLD,
    fontSize: 16,
    fontWeight: '600',
  },
  bellButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bellSpacer: {
    width: 44,
    height: 44,
  },
});
