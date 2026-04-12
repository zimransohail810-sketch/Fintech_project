import { useRouter } from 'expo-router';
import { forwardRef, useMemo, useRef, useState } from 'react';
import {
    Alert,
    Pressable,
    StyleSheet,
    TextInput,
    View,
    type TextInputProps,
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { register } from '@/services/api';
import { useTransactions } from './context/transactions';

const FormTextInput = forwardRef<TextInput, TextInputProps>((props, ref) => {
  return (
    <TextInput
      ref={ref}
      style={[styles.input, props.style]}
      placeholderTextColor="rgba(255,255,255,0.6)"
      {...props}
    />
  );
});

FormTextInput.displayName = 'FormTextInput';

export default function RegisterScreen() {
  const router = useRouter();
  const { setUser } = useTransactions();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [loading, setLoading] = useState(false);
  const pinInputRef = useRef<TextInput>(null);
  const confirmPinInputRef = useRef<TextInput>(null);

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

  const confirmPinDots = useMemo(() => {
    const dots = [];
    for (let i = 0; i < 4; i += 1) {
      dots.push(
        <View
          key={i}
          style={[
            styles.pinDot,
            i < confirmPin.length ? styles.pinDotFilled : styles.pinDotEmpty,
          ]}
        />
      );
    }
    return dots;
  }, [confirmPin]);

  const handleRegister = async () => {
    console.log('Register button tapped');
    if (pin !== confirmPin) {
      Alert.alert('Error', 'PINs do not match');
      return;
    }
    setLoading(true);
    console.log('Calling register API with:', { name, phone, pin });
    try {
      const response = await register(name, phone, pin);
      console.log('Register API response:', response);
      if (!response || response.error) {
        throw new Error('Registration failed. Please check your connection.');
      }
      const userData = response.data || response.user;
      setUser(userData);
      console.log('Setting user:', userData?.name);
      router.replace('/(tabs)');
    } catch (error) {
      console.log('Register API error:', error);
      Alert.alert('Registration Failed', 'Registration failed. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title" style={styles.title}>
        Create Account
      </ThemedText>

      <View style={styles.form}>
        <ThemedText style={styles.label}>Full Name</ThemedText>
        <FormTextInput
          value={name}
          onChangeText={setName}
          placeholder="Enter your full name"
        />

        <ThemedText style={[styles.label, { marginTop: 20 }]}>Phone number</ThemedText>
        <FormTextInput
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          placeholder="03XX-XXXXXXX"
          maxLength={12}
        />

        <ThemedText style={[styles.label, { marginTop: 20 }]}>PIN</ThemedText>
        <Pressable onPress={() => pinInputRef.current?.focus()} style={styles.pinRow}>
          {pinDots}
        </Pressable>
        <FormTextInput
          ref={pinInputRef}
          value={pin}
          onChangeText={(text) => setPin(text.replace(/[^0-9]/g, ''))}
          keyboardType="number-pad"
          placeholder="••••"
          maxLength={4}
          secureTextEntry
          style={styles.pinInput}
        />

        <ThemedText style={[styles.label, { marginTop: 20 }]}>Confirm PIN</ThemedText>
        <Pressable onPress={() => confirmPinInputRef.current?.focus()} style={styles.pinRow}>
          {confirmPinDots}
        </Pressable>
        <FormTextInput
          ref={confirmPinInputRef}
          value={confirmPin}
          onChangeText={(text) => setConfirmPin(text.replace(/[^0-9]/g, ''))}
          keyboardType="number-pad"
          placeholder="••••"
          maxLength={4}
          secureTextEntry
          style={styles.pinInput}
        />

        <Pressable
          style={styles.button}
          onPress={handleRegister}
          disabled={loading || name.trim().length === 0 || phone.length < 11 || pin.length < 4 || confirmPin.length < 4}
        >
          <ThemedText type="defaultSemiBold" style={styles.buttonText}>
            {loading ? 'Creating Account...' : 'Create Account'}
          </ThemedText>
        </Pressable>
      </View>

      <Pressable onPress={() => router.push('/login')} style={styles.footerText}>
        <ThemedText style={styles.footerText}>
          Already have an account? <ThemedText style={styles.linkText}>Login</ThemedText>
        </ThemedText>
      </Pressable>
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
    height: 40,
    width: 100,
    top: 0,
    left: 0,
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
  footerText: {
    textAlign: 'center',
    color: 'rgba(255,255,255,0.55)',
    marginBottom: 16,
  },
  linkText: {
    color: '#FFD700',
  },
});