import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

export default function SplashScreen() {
  const router = useRouter();

  useEffect(() => {
    const timeout = setTimeout(() => {
      router.replace('/onboarding');
    }, 2000);
    return () => clearTimeout(timeout);
  }, [router]);

  return (
    <ThemedView style={styles.container}>
      <View style={styles.iconContainer}>
        <MaterialCommunityIcons name="lightning-bolt" size={84} color="#FFD700" />
      </View>
      <ThemedText type="title" style={styles.title}>
        TapPay PK
      </ThemedText>
      <ThemedText type="subtitle" style={styles.subtitle}>
        Pakistan’s Smartest Wallet
      </ThemedText>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D0D0D',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 16,
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 64,
    borderWidth: 2,
    borderColor: '#FFD700',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    textAlign: 'center',
    color: '#FFD700',
    fontWeight: 'bold',
    fontSize: 34,
  },
  subtitle: {
    textAlign: 'center',
    color: '#FFD700',
    fontSize: 16,
  },
});
