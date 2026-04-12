import { TabHeader } from '@/components/tab-header';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useFocusEffect } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import React, { useMemo } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, {
  Extrapolate,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTransactions } from '../context/transactions';

const GOLD = '#FFD700';
const BG = '#0D0D0D';

const quickActions = [
  { key: 'tap', label: 'Tap & Pay', icon: 'tap-and-play' },
  { key: 'scan', label: 'Scan QR', icon: 'qrcode-scan' },
  { key: 'send', label: 'Send Money', icon: 'send' },
  { key: 'topup', label: 'Top Up', icon: 'wallet-plus' },
];


function formatAmount(amount: number) {
  const abs = Math.abs(amount);
  const formatted = abs.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${amount < 0 ? '-' : ''}PKR ${formatted}`;
}

function maskCardNumber(cardNumber: string) {
  const onlyDigits = cardNumber.replace(/\D/g, '');
  const masked = onlyDigits.replace(/\d(?=\d{4})/g, '•');
  return masked.match(/.{1,4}/g)?.join(' ') ?? masked;
}

function formatCardNumber(cardNumber: string) {
  return cardNumber.replace(/\D/g, '').match(/.{1,4}/g)?.join(' ') ?? cardNumber;
}

function CardFlip({ balance, card, user }: { balance: number | null; card?: { bankName: string; cardNumber: string; cardHolder: string; expiry: string; type: string; color: string }; user: { name: string } | null }) {
  const rotate = useSharedValue(0);

  const frontStyle = useAnimatedStyle(() => {
    const rotation = interpolate(rotate.value, [0, 180], [0, 180], Extrapolate.CLAMP);
    return {
      transform: [
        { perspective: 1000 },
        { rotateY: `${rotation}deg` },
      ],
      opacity: interpolate(rotate.value, [0, 90], [1, 0], Extrapolate.CLAMP),
    };
  });

  const backStyle = useAnimatedStyle(() => {
    const rotation = interpolate(rotate.value, [0, 180], [180, 360], Extrapolate.CLAMP);
    return {
      transform: [
        { perspective: 1000 },
        { rotateY: `${rotation}deg` },
      ],
      opacity: interpolate(rotate.value, [90, 180], [0, 1], Extrapolate.CLAMP),
    };
  });

  const flip = () => {
    rotate.value = withTiming(rotate.value >= 90 ? 0 : 180, { duration: 500 });
  };

  const cardNumber = card?.cardNumber ?? '5214790132454291';
  const maskedCardNumber = maskCardNumber(cardNumber);
  const formattedCardNumber = formatCardNumber(cardNumber);
  const cardHolder = card?.cardHolder ?? user?.name ?? 'Card Holder';
  const expiry = card?.expiry ?? '12/29';

  return (
    <Pressable onPress={flip} style={styles.cardContainer}>
      <Animated.View style={[styles.card, styles.cardFront, frontStyle]}>
        <View style={styles.cardHeader}>
          <ThemedText style={styles.cardLogo}>TapPay PK</ThemedText>
          <MaterialCommunityIcons name="flash" size={20} color={GOLD} />
        </View>
        <ThemedText style={styles.cardBalance}>
          {balance !== null ? `PKR ${balance.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` : 'Loading...'}
        </ThemedText>
        <ThemedText style={styles.cardNumber}>{maskedCardNumber}</ThemedText>
        <ThemedText style={styles.cardHolder}>{cardHolder}</ThemedText>
      </Animated.View>

      <Animated.View style={[styles.card, styles.cardBack, backStyle]}>
        <ThemedText style={[styles.cardLabel, { marginTop: 16 }]}>Card Number</ThemedText>
        <ThemedText style={styles.cardNumber}>{formattedCardNumber}</ThemedText>
        <View style={styles.cardRow}>
          <View>
            <ThemedText style={styles.cardLabel}>Expiry</ThemedText>
            <ThemedText style={styles.cardSmall}>{expiry}</ThemedText>
          </View>
          <View>
            <ThemedText style={styles.cardLabel}>CVV</ThemedText>
            <ThemedText style={styles.cardSmall}>458</ThemedText>
          </View>
        </View>
      </Animated.View>
    </Pressable>
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const { transactions, balance, cards, user, refreshBalance, refreshTransactions } = useTransactions();
  const transactionData = useMemo(() => transactions.slice(0, 4), [transactions]);
  const currentCard = cards[0];
  const insets = useSafeAreaInsets();

  useFocusEffect(
    React.useCallback(() => {
      refreshBalance();
      refreshTransactions();
    }, [refreshBalance, refreshTransactions])
  );

  const handleQuickAction = (key: string) => {
    switch (key) {
      case 'tap':
        router.push('/pay?tab=nfc');
        break;
      case 'scan':
        router.push('/pay?tab=qr');
        break;
      case 'send':
        router.push('/send-money');
        break;
      case 'topup':
        router.push('/top-up');
        break;
    }
  };

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 120 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <TabHeader />
        <View style={styles.greetingRow}>
          <ThemedText style={styles.greeting}>
          Good morning, {user?.name?.split(' ')[0] ?? 'User'} 👋
        </ThemedText>
          <ThemedText style={styles.subGreeting}>Here&apos;s your wallet overview</ThemedText>
        </View>
        <View style={styles.content}>
          <CardFlip balance={balance} card={currentCard} user={user} />

          <View style={styles.actionsRow}>
            {quickActions.map((action) => (
              <Pressable key={action.key} style={styles.actionItem} onPress={() => handleQuickAction(action.key)}>
                <View style={styles.actionIconBg}>
                  <MaterialCommunityIcons name={action.icon as any} size={22} color={BG} />
                </View>
                <ThemedText style={styles.actionLabel}>{action.label}</ThemedText>
              </Pressable>
            ))}
          </View>

          <ThemedText style={styles.sectionTitle}>Recent transactions</ThemedText>
          <FlatList
            data={transactionData}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            renderItem={({ item }) => {
              const isCredit = item.amount > 0;
              return (
                <View style={styles.txRow}>
                  <View style={styles.txLeft}>
                    <View style={styles.txIconBg}>
                      <MaterialCommunityIcons name={item.icon as any} size={18} color={BG} />
                    </View>
                    <View>
                      <ThemedText style={styles.txName}>{item.merchant}</ThemedText>
                      <ThemedText style={styles.txDate}>{item.date}</ThemedText>
                    </View>
                  </View>
                  <ThemedText style={[styles.txAmount, { color: isCredit ? '#4CD964' : '#FF375F' }]}>
                    {formatAmount(item.amount)}
                  </ThemedText>
                </View>
              );
            }}
          />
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
  scrollContent: {
    paddingHorizontal: 24,
  },
  content: {
    paddingBottom: 24,
  },
  greetingRow: {
    marginTop: 8,
    marginBottom: 24,
  },
  greeting: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '700',
  },
  subGreeting: {
    color: 'rgba(255,255,255,0.7)',
    marginTop: 4,
  },
  cardContainer: {
    alignSelf: 'stretch',
    height: 210,
    marginBottom: 24,
  },
  card: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: 22,
    padding: 20,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    shadowColor: '#000',
    shadowOpacity: 0.46,
    shadowRadius: 10,
    elevation: 14,
  },
  cardFront: {
    backfaceVisibility: 'hidden',
  },
  cardBack: {
    backfaceVisibility: 'hidden',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardLogo: {
    color: GOLD,
    fontSize: 18,
    fontWeight: '700',
  },
  cardBalance: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '700',
    marginTop: 24,
  },
  cardNumber: {
    color: 'rgba(255,255,255,0.8)',
    marginTop: 16,
    fontSize: 18,
    letterSpacing: 2,
  },
  cardHolder: {
    color: 'rgba(255,255,255,0.7)',
    marginTop: 20,
    fontSize: 14,
  },
  cardLabel: {
    color: 'rgba(255,255,255,0.65)',
    fontSize: 12,
  },
  cardSmall: {
    color: '#FFFFFF',
    fontSize: 16,
    marginTop: 6,
  },
  cardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 24,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  actionItem: {
    alignItems: 'center',
    width: 64,
  },
  actionIconBg: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  actionLabel: {
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
    fontSize: 12,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  txRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.08)',
  },
  txLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  txIconBg: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  txName: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  txDate: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 12,
    marginTop: 2,
  },
  txAmount: {
    fontWeight: '700',
  },
});
