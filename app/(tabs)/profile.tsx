import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useRouter } from 'expo-router';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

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

  const settings = useMemo<SettingItem[]>(
    () => [
      {
        key: 'notifications',
        label: 'Notifications',
        icon: 'bell-ring',
      },
      {
        key: 'privacy',
        label: 'Privacy & Security',
        icon: 'shield-lock',
      },
      {
        key: 'biometric',
        label: 'Biometric Settings',
        icon: 'fingerprint',
      },
      {
        key: 'cards',
        label: 'Manage Cards',
        icon: 'credit-card-settings',
      },
      {
        key: 'help',
        label: 'Help & Support',
        icon: 'headset',
      },
      {
        key: 'rate',
        label: 'Rate TapPay PK',
        icon: 'star-circle',
      },
      {
        key: 'logout',
        label: 'Logout',
        icon: 'logout',
        color: '#FF375F',
        onPress: () => router.replace('/login'),
      },
    ],
    [router]
  );

  return (
    <ThemedView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.profileHeader}>
          <View style={styles.avatar}>
            <ThemedText style={styles.avatarText}>AK</ThemedText>
          </View>
          <View style={styles.userInfo}>
            <ThemedText style={styles.userName}>Ahmed Khan</ThemedText>
            <ThemedText style={styles.userMeta}>0312-4567890</ThemedText>
            <ThemedText style={styles.userMeta}>@ahmedkhan</ThemedText>
            <View style={styles.tierBadge}>
              <MaterialCommunityIcons name="medal" size={14} color={BG} />
              <ThemedText style={styles.tierText}>Gold Member 🥇</ThemedText>
            </View>
          </View>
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
});
