import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
    Alert,
    Animated,
    Pressable,
    StyleSheet,
    View,
} from 'react-native';
import QRCode from 'react-native-qrcode-svg';

import { TabHeader } from '@/components/tab-header';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useTransactions } from '../context/transactions';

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
  const router = useRouter();
  const { tab } = useLocalSearchParams<{ tab?: 'nfc' | 'qr' | 'scan' }>();
  const { balance, user } = useTransactions();
  const [activeTab, setActiveTab] = useState<'nfc' | 'myqr' | 'scan'>(tab === 'qr' || tab === 'scan' ? (tab === 'scan' ? 'scan' : 'myqr') : 'nfc');
  const [qrValue, setQrValue] = useState(() =>
    `TAPPAYPK|${user?.phone ?? 'UNKNOWN'}|${user?.name ?? 'Unknown'}`
  );
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [isScanning, setIsScanning] = useState(false);

  const formattedBalance = useMemo(() => {
    return balance.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }, [balance]);

  const onActivate = () => {
    Alert.alert('NFC Activated', 'Hold near terminal');
  };

  useEffect(() => {
    setQrValue(`TAPPAYPK|${user?.phone ?? 'UNKNOWN'}|${user?.name ?? 'Unknown'}`);
  }, [user]);

  const refreshQr = () => {
    setQrValue(`TAPPAYPK|${user?.phone ?? 'UNKNOWN'}|${user?.name ?? 'Unknown'}`);
  };

  const handleScanQR = async (data: string) => {
    if (!data.startsWith('TAPPAYPK|')) {
      Alert.alert('Invalid QR', 'This QR code is not a TapPay payment code');
      return;
    }

    setIsScanning(false);
    const parts = data.split('|');
    if (parts.length < 3) {
      Alert.alert('Invalid QR', 'QR code format is invalid');
      return;
    }

    const recipientPhone = parts[1];
    const recipientName = parts[2];

    router.push({
      pathname: '/send-money',
      params: { recipientPhone, recipientName },
    });
  };

  const requestScanPermission = async () => {
    if (cameraPermission?.status !== 'granted') {
      const result = await requestCameraPermission();
      if (!result.granted) {
        Alert.alert('Permission Denied', 'Camera permission required to scan QR codes');
        return;
      }
    }
    setIsScanning(true);
  };

  return (
    <ThemedView style={styles.container}>
      <TabHeader />
      <View style={styles.content}>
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
              activeTab === 'myqr' && styles.tabButtonActive,
            ]}
            onPress={() => setActiveTab('myqr')}
          >
            <ThemedText
              style={[
                styles.tabText,
                activeTab === 'myqr' && styles.tabTextActive,
              ]}
            >
              My QR
            </ThemedText>
          </Pressable>
          <Pressable
            style={[
              styles.tabButton,
              activeTab === 'scan' && styles.tabButtonActive,
            ]}
            onPress={() => setActiveTab('scan')}
          >
            <ThemedText
              style={[
                styles.tabText,
                activeTab === 'scan' && styles.tabTextActive,
              ]}
            >
              Scan QR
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
              <ThemedText style={styles.balanceValue}>PKR {formattedBalance}</ThemedText>

              <Pressable style={styles.primaryButton} onPress={onActivate}>
                <ThemedText style={styles.primaryButtonText}>Activate NFC</ThemedText>
              </Pressable>
            </View>
          </View>
        ) : activeTab === 'myqr' ? (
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

            <ThemedText style={styles.qrCaption}>{user?.name ?? 'TapPay User'} • TapPay PK</ThemedText>

            <Pressable style={styles.primaryButton} onPress={refreshQr}>
              <ThemedText style={styles.primaryButtonText}>Refresh QR</ThemedText>
            </Pressable>
          </View>
        ) : (
          <View style={styles.tabContent}>
            {!isScanning ? (
              <>
                <ThemedText type="title" style={styles.tabTitle}>
                  Scan Payment QR
                </ThemedText>

                <View style={styles.scanPromptContainer}>
                  <MaterialCommunityIcons
                    name="qrcode-scan"
                    size={80}
                    color={GOLD}
                  />
                  <ThemedText style={styles.scanPromptText}>
                    Point your camera at a TapPay QR code
                  </ThemedText>
                </View>

                <Pressable style={styles.primaryButton} onPress={requestScanPermission}>
                  <ThemedText style={styles.primaryButtonText}>Open Camera</ThemedText>
                </Pressable>
              </>
            ) : (
              <View style={styles.cameraContainer}>
                <CameraView
                  style={styles.camera}
                  facing="back"
                  barcodeScannerSettings={{
                    barcodeTypes: ['qr']
                  }}
                  onBarcodeScanned={({ data }) => handleScanQR(data)}
                />
                <Pressable
                  style={styles.closeScanButton}
                  onPress={() => setIsScanning(false)}
                >
                  <MaterialCommunityIcons name="close" size={24} color={GOLD} />
                </Pressable>
              </View>
            )}
          </View>
        )}
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BG,
  },
  content: {
    flex: 1,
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
  scanPromptContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
  },
  scanPromptText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 16,
    textAlign: 'center',
  },
  cameraContainer: {
    flex: 1,
    borderRadius: 20,
    overflow: 'hidden',
    position: 'relative',
  },
  camera: {
    flex: 1,
  },
  closeScanButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
