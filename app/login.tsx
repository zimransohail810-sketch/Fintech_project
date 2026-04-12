import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

function FormTextInput({ style, ...props }: TextInputProps) {
  return (
    <TextInput
      style={[styles.input, style]}
      placeholderTextColor="rgba(255,255,255,0.6)"
      {...props}
    />
  );
}

export default function LoginScreen() {
  const router = useRouter();
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');

  const pinDots = useMemo(() => {
    const dots = [];
    for (let i = 0; i < 4; i += 1) {
      dots.push(
        <View
          key={i}
          style={[
            styles.pinDot,
            i < pin.length ? styles.pinDotFilled : styles.pinDotEmpty,
          ]}
        />
      );
    }
    return dots;
  }, [pin]);

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title" style={styles.title}>
        TapPay PK
      </ThemedText>

      <View style={styles.form}>
        <ThemedText style={styles.label}>Phone number</ThemedText>
        <FormTextInput
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          placeholder="03XX-XXXXXXX"
          maxLength={12}
        />

        <ThemedText style={[styles.label, { marginTop: 20 }]}>PIN</ThemedText>
        <View style={styles.pinRow}>
          {pinDots}
        </View>
        <FormTextInput
          value={pin}
          onChangeText={(text) => setPin(text.replace(/[^0-9]/g, ''))}
          keyboardType="number-pad"
          placeholder="••••"
          maxLength={4}
          secureTextEntry
          style={styles.pinInput}
        />

        <Pressable
          style={styles.button}
          onPress={() => router.replace('/(tabs)')}
          disabled={phone.length < 11 || pin.length < 4}
        >
          <ThemedText type="defaultSemiBold" style={styles.buttonText}>
            Login
          </ThemedText>
        </Pressable>

        <View style={styles.biometricRow}>
          <MaterialCommunityIcons name="fingerprint" size={24} color="#FFD700" />
          <ThemedText style={styles.biometricText}>Use Biometrics</ThemedText>
        </View>
      </View>

      <ThemedText style={styles.footerText}>
        New user? <ThemedText style={styles.linkText}>Create Account</ThemedText>
      </ThemedText>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D0D0D',
    padding: 32,
    justifyContent: 'space-between',
  },
  title: {
    color: '#FFD700',
    textAlign: 'center',
    fontWeight: 'bold',
    fontSize: 34,
  },
  form: {
    marginTop: 24,
  },
  label: {
    color: 'rgba(255,255,255,0.75)',
    marginBottom: 8,
    fontSize: 14,
  },
  input: {
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: 16,
    color: '#FFFFFF',
    fontSize: 16,
  },
  pinRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
    marginTop: 8,
  },
  pinDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  pinDotEmpty: {
    backgroundColor: 'transparent',
  },
  pinDotFilled: {
    backgroundColor: '#FFD700',
    borderColor: '#FFD700',
  },
  pinInput: {
    position: 'absolute',
    opacity: 0,
    height: 0,
    width: 0,
  },
  button: {
    marginTop: 28,
    borderRadius: 24,
    backgroundColor: '#FFD700',
    paddingVertical: 16,
    alignItems: 'center',
  },
  buttonText: {
    color: '#0D0D0D',
  },
  biometricRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    gap: 8,
  },
  biometricText: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 16,
  },
  footerText: {
    textAlign: 'center',
    color: 'rgba(255,255,255,0.55)',
    marginBottom: 16,
  },
  linkText: {
    color: '#FFD700',
  },
});
