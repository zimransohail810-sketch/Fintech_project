import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useRouter } from 'expo-router';
import { useCallback, useMemo } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { TabHeader } from '@/components/tab-header';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useTransactions } from '../context/transactions';

const GOLD = '#FFD700';
const BG = '#0D0D0D';

type SettingItem = {
  key: string;
  label: string;
  icon: keyof typeof MaterialCommunityIcons['glyphMap'];
  color?: string;
  onPress?: () => void;
};

export default function ProfileScreen() {
  const router = useRouter();
  const { cards, user, logout: logoutContext } = useTransactions();
  const initials = user
    ? user.name
        .split(' ')
        .map((part) => part[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'AK';

  const handleLogout = useCallback(async () => {
    try {
      await logoutContext();
      router.replace('/login');
    } catch (error) {
      console.warn('Logout error:', error);
      router.replace('/login');
    }
  }, [logoutContext, router]);

  const handleComingSoon = useCallback(() => {
    Alert.alert('Coming Soon', 'This feature will be available in the next update.');
  }, []);

  const settings = useMemo<SettingItem[]>(
    () => [
      {
        key: 'notifications',
        label: 'Notifications',
        icon: 'bell-ring',
        onPress: handleComingSoon,
      },
      {
        key: 'privacy',
        label: 'Privacy & Security',
        icon: 'shield-lock',
        onPress: handleComingSoon,
      },
      {
        key: 'biometric',
        label: 'Biometric Settings',
        icon: 'fingerprint',
        onPress: handleComingSoon,
      },
      {
        key: 'cards',
        label: 'Manage Cards',
        icon: 'credit-card-settings',
        onPress: handleComingSoon,
      },
      {
        key: 'help',
        label: 'Help & Support',
        icon: 'headset',
        onPress: handleComingSoon,
      },
      {
        key: 'rate',
        label: 'Rate TapPay PK',
        icon: 'star-circle',
        onPress: handleComingSoon,
      },
      {
        key: 'logout',
        label: 'Logout',
        icon: 'logout',
        color: '#FF375F',
        onPress: handleLogout,
      },
    ],
    [handleComingSoon, handleLogout]
  );


  return (
    <ThemedView style={styles.container}>
      <TabHeader showNotifications={false} />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.profileHeader}>
          <View style={styles.avatar}>
            <ThemedText style={styles.avatarText}>{initials}</ThemedText>
          </View>
          <View style={styles.userInfo}>
            <ThemedText style={styles.userName}>{user?.name ?? 'User'}</ThemedText>
            <ThemedText style={styles.userMeta}>{user?.phone ?? '0312-4567890'}</ThemedText>
            <ThemedText style={styles.userMeta}>@{user?.name?.toLowerCase().replace(/\s+/g, '') ?? 'user'}</ThemedText>
            <View style={styles.tierBadge}>
              <MaterialCommunityIcons name="medal" size={14} color={BG} />
              <ThemedText style={styles.tierText}>Gold Member ðŸ¥‡</ThemedText>
            </View>
          </View>
        </View>

        <View style={styles.cardsSection}>
          <View style={styles.sectionHeader}>
            <ThemedText style={styles.sectionTitle}>Linked Cards</ThemedText>
            <Pressable onPress={() => router.push('/(tabs)/cards')}>
              <ThemedText style={styles.seeAllText}>See All</ThemedText>
            </Pressable>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.cardsScroll}>
            {cards.slice(0, 3).map((card) => (
              <View key={card._id} style={[styles.cardItem, { backgroundColor: card.color }]}>
                <View style={styles.cardHeader}>
                  <ThemedText style={styles.cardBank}>{card.bankName}</ThemedText>
                  <ThemedText style={styles.cardType}>{card.type}</ThemedText>
                </View>
                <ThemedText style={styles.cardNumber}>{card.cardNumber}</ThemedText>
                <View style={styles.cardFooter}>
                  <ThemedText style={styles.cardHolder}>{card.cardHolder}</ThemedText>
                  <ThemedText style={styles.cardExpiry}>{card.expiry}</ThemedText>
                </View>
              </View>
            ))}
          </ScrollView>
        </View>

        <View style={styles.settingsList}>
          {settings.map((item, index) => (
            <View key={item.key}>
              <Pressable
                style={styles.settingRow}
                onPress={item.onPress}
                android_ripple={{ color: 'rgba(255,255,255,0.08)' }}
              >
                <View style={[styles.settingIcon, { backgroundColor: 'rgba(255,255,255,0.06)' }]}>
                  <MaterialCommunityIcons
                    name={item.icon}
                    size={20}
                    color={item.color ?? GOLD}
                  />
                </View>
                <ThemedText
                  style={[
                    styles.settingLabel,
                    item.color ? { color: item.color } : undefined,
                  ]}
                >
                  {item.label}
                </ThemedText>
                <MaterialCommunityIcons
                  name="chevron-right"
                  size={20}
                  color="rgba(255,255,255,0.4)"
                />
              </Pressable>
              {index < settings.length - 1 && <View style={styles.separator} />}
            </View>
          ))}
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BG,
  },
  content: {
    padding: 24,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 26,
  },
  avatar: {
    width: 84,
    height: 84,
    borderRadius: 44,
    borderWidth: 2,
    borderColor: GOLD,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 18,
  },
  avatarText: {
    color: GOLD,
    fontSize: 28,
    fontWeight: '900',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 4,
  },
  userMeta: {
    color: 'rgba(255,255,255,0.65)',
    marginBottom: 2,
  },
  tierBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 10,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 18,
  },
  tierText: {
    color: GOLD,
    fontWeight: '700',
    fontSize: 12,
  },
  settingsList: {
    marginTop: 6,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  settingIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  settingLabel: {
    flex: 1,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  separator: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.06)',
    marginLeft: 72,
  },
  cardsSection: {
    marginTop: 26,
    marginBottom: 6,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  seeAllText: {
    color: GOLD,
    fontWeight: '600',
  },
  cardsScroll: {
    marginHorizontal: -24,
    paddingHorizontal: 24,
  },
  cardItem: {
    width: 200,
    height: 120,
    borderRadius: 16,
    padding: 16,
    marginRight: 12,
    justifyContent: 'space-between',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardBank: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  cardType: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
  },
  cardNumber: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '500',
    letterSpacing: 1,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardHolder: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 12,
  },
  cardExpiry: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 12,
  },
});
