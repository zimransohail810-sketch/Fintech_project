import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import QRCode from 'react-native-qrcode-svg';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

const GOLD = '#FFD700';
const BG = '#0D0D0D';

function AnimatedRing({ delay }: { delay: number }) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(anim, {
          toValue: 1,
          duration: 1400,
          useNativeDriver: true,
        }),
        Animated.timing(anim, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
      ])
    );

    animation.start();
    return () => animation.stop();
  }, [anim, delay]);

  const animatedStyle = {
    transform: [
      {
        scale: anim.interpolate({
          inputRange: [0, 1],
          outputRange: [0.6, 2.2],
        }),
      },
    ],
    opacity: anim.interpolate({
      inputRange: [0, 1],
      outputRange: [0.55, 0],
    }),
  } as const;

  return <Animated.View style={[styles.ripple, animatedStyle]} />;
}

export default function PayScreen() {
  const [activeTab, setActiveTab] = useState<'nfc' | 'qr'>('nfc');
  const [amount, setAmount] = useState('47250.00');
  const [qrValue, setQrValue] = useState(() =>
    `TAPPAYPK|AHMED-KHAN|PK36HABB000000123456|${Date.now()}`
  );

  const formattedAmount = useMemo(() => {
    const parsed = parseFloat(amount.replace(/,/g, ''));
    if (Number.isNaN(parsed)) return '0.00';
    return parsed.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }, [amount]);

  const onActivate = () => {
    Alert.alert('NFC Activated', 'Hold near terminal');
  };

  const refreshQr = () => {
    setQrValue(`TAPPAYPK|AHMED-KHAN|PK36HABB000000123456|${Date.now()}`);
  };

  return (
    <ThemedView style={styles.container}>
      <View style={styles.tabsRow}>
        <Pressable
          style={[
            styles.tabButton,
            activeTab === 'nfc' && styles.tabButtonActive,
          ]}
          onPress={() => setActiveTab('nfc')}
        >
          <ThemedText
            style={[
              styles.tabText,
              activeTab === 'nfc' && styles.tabTextActive,
            ]}
          >
            NFC Pay
          </ThemedText>
        </Pressable>
        <Pressable
          style={[
            styles.tabButton,
            activeTab === 'qr' && styles.tabButtonActive,
          ]}
          onPress={() => setActiveTab('qr')}
        >
          <ThemedText
            style={[
              styles.tabText,
              activeTab === 'qr' && styles.tabTextActive,
            ]}
          >
            QR Pay
          </ThemedText>
        </Pressable>
      </View>

      {activeTab === 'nfc' ? (
        <View style={styles.tabContent}>
          <ThemedText type="title" style={styles.tabTitle}>
            Ready to Pay
          </ThemedText>

          <View style={styles.nfcContainer}>
            <View style={styles.nfcRippleContainer}>
              <AnimatedRing delay={0} />
              <AnimatedRing delay={300} />
              <AnimatedRing delay={600} />
              <View style={styles.nfcPhoneIcon}>
                <MaterialCommunityIcons
                  name="cellphone"
                  size={52}
                  color={BG}
                />
              </View>
            </View>

            <ThemedText style={styles.nfcHint}>
              Hold your phone near the payment terminal
            </ThemedText>

            <ThemedText style={styles.balanceLabel}>Current balance</ThemedText>
            <ThemedText style={styles.balanceValue}>PKR {formattedAmount}</ThemedText>

            <Pressable style={styles.primaryButton} onPress={onActivate}>
              <ThemedText style={styles.primaryButtonText}>Activate NFC</ThemedText>
            </Pressable>
          </View>
        </View>
      ) : (
        <View style={styles.tabContent}>
          <ThemedText type="title" style={styles.tabTitle}>
            Your Payment QR
          </ThemedText>

          <View style={styles.qrContainer}>
            <QRCode
              value={qrValue}
              size={200}
              backgroundColor={BG}
              color={GOLD}
            />
          </View>

          <ThemedText style={styles.qrCaption}>Ahmed Khan • TapPay PK</ThemedText>

          <View style={styles.amountRow}>
            <ThemedText style={styles.amountLabel}>Amount</ThemedText>
            <TextInput
              style={styles.amountInput}
              value={amount}
              keyboardType="numeric"
              onChangeText={(text) =>
                setAmount(text.replace(/[^0-9\.]/g, ''))
              }
              placeholder="0.00"
              placeholderTextColor="rgba(255,255,255,0.4)"
            />
          </View>

          <Pressable style={styles.primaryButton} onPress={refreshQr}>
            <ThemedText style={styles.primaryButtonText}>Refresh QR</ThemedText>
          </Pressable>
        </View>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BG,
    padding: 24,
  },
  tabsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 18,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    backgroundColor: 'rgba(255,255,255,0.04)',
    alignItems: 'center',
  },
  tabButtonActive: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderColor: GOLD,
  },
  tabText: {
    color: 'rgba(255,255,255,0.75)',
    fontWeight: '600',
  },
  tabTextActive: {
    color: GOLD,
  },
  tabContent: {
    flex: 1,
  },
  tabTitle: {
    color: '#FFFFFF',
    marginBottom: 18,
  },
  nfcContainer: {
    alignItems: 'center',
  },
  nfcRippleContainer: {
    width: 200,
    height: 200,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  ripple: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 2,
    borderColor: GOLD,
  },
  nfcPhoneIcon: {
    width: 110,
    height: 110,
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  nfcHint: {
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
    marginBottom: 20,
  },
  balanceLabel: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 14,
  },
  balanceValue: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: '700',
    marginBottom: 20,
  },
  primaryButton: {
    marginTop: 8,
    paddingVertical: 16,
    borderRadius: 26,
    backgroundColor: GOLD,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: BG,
    fontWeight: '700',
  },
  qrContainer: {
    alignItems: 'center',
    marginBottom: 18,
  },
  qrCaption: {
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
    marginBottom: 18,
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  amountLabel: {
    color: 'rgba(255,255,255,0.7)',
    fontWeight: '600',
  },
  amountInput: {
    width: 130,
    height: 44,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    color: '#FFFFFF',
    textAlign: 'right',
  },
});
