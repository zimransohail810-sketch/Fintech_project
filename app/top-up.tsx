import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useRouter } from 'expo-router';
import { ComponentProps, useEffect, useState } from 'react';
import {
    Alert,
    Animated,
    Pressable,
    StyleSheet,
    TextInput,
    View,
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useTransactions } from './context/transactions';

const GOLD = '#FFD700';
const BG = '#0D0D0D';
const GREEN = '#4CD964';

type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

type TopUpMethod = {
  id: string;
  name: string;
  description: string;
  icon: IconName;
};

const topUpMethods: TopUpMethod[] = [
  {
    id: 'bank',
    name: 'Bank Transfer',
    description: 'From your linked bank account',
    icon: 'bank',
  },
  {
    id: 'card',
    name: 'Debit/Credit Card',
    description: 'Visa, Mastercard accepted',
    icon: 'credit-card',
  },
  {
    id: 'jazzcash',
    name: 'Jazz Cash',
    description: 'From your JazzCash account',
    icon: 'cellphone',
  },
  {
    id: 'easypaisa',
    name: 'Easypaisa',
    description: 'From your Easypaisa account',
    icon: 'cash',
  },
];

const quickAmounts = [500, 1000, 2000, 5000];

function SuccessAnimation() {
  const scale = new Animated.Value(0);

  Animated.spring(scale, {
    toValue: 1,
    useNativeDriver: true,
  }).start();

  return (
    <Animated.View style={[styles.successIcon, { transform: [{ scale }] }]}>
      <MaterialCommunityIcons name="check-circle" size={80} color={GREEN} />
    </Animated.View>
  );
}

export default function TopUpScreen() {
  const router = useRouter();
  const { topUp, balance, refreshBalance } = useTransactions();
  const [step, setStep] = useState<'method' | 'amount' | 'confirm' | 'success'>('method');
  const [selectedMethod, setSelectedMethod] = useState<TopUpMethod | null>(null);
  const [amount, setAmount] = useState('');
  const [transactionId, setTransactionId] = useState('');

  useEffect(() => {
    if (step === 'success') {
      // Refresh balance when success screen is shown to ensure it's updated
      refreshBalance();
    }
  }, [step, refreshBalance]);

  const handleSelectMethod = (method: typeof topUpMethods[0]) => {
    setSelectedMethod(method);
    setStep('amount');
  };

  const handleQuickAmount = (amt: number) => {
    setAmount(amt.toString());
  };

  const handleProceed = () => {
    const amt = parseFloat(amount);
    if (!amt || amt <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid amount.');
      return;
    }
    if (amt > 50000) {
      Alert.alert('Amount Too High', 'Maximum top up amount is PKR 50,000.');
      return;
    }
    setStep('confirm');
  };

  const handleConfirm = async () => {
    const amt = parseFloat(amount);

    if (!selectedMethod) {
      Alert.alert('Missing Method', 'Please choose a top up method.');
      return;
    }

    try {
      await topUp(amt, selectedMethod.name);
      const txnId = `TAPPAY-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
      setTransactionId(txnId);
      Alert.alert('Success', 'Top Up Successful!');
      setStep('success');
    } catch (error) {
      // Error already handled in topUp function
      console.log('TopUp failed in UI:', error);
    }
  };

  if (step === 'success') {
    return (
      <ThemedView style={styles.container}>
        <View style={styles.successContainer}>
          <SuccessAnimation />
          <ThemedText style={styles.successTitle}>Top Up Successful!</ThemedText>
          <ThemedText style={styles.successAmount}>PKR {parseFloat(amount).toFixed(2)}</ThemedText>
          <ThemedText style={styles.newBalance}>
            Current Balance: {balance !== null ? `PKR ${balance.toFixed(2)}` : 'Loading...'}
          </ThemedText>
          <ThemedText style={styles.transactionId}>Transaction ID: {transactionId}</ThemedText>
          <Pressable style={styles.homeButton} onPress={() => router.replace('/(tabs)')}>
            <ThemedText style={styles.homeButtonText}>Back to Home</ThemedText>
          </Pressable>
        </View>
      </ThemedView>
    );
  }

  if (step === 'confirm') {
    return (
      <ThemedView style={styles.container}>
        <Pressable style={styles.backButton} onPress={() => setStep('amount')}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={GOLD} />
        </Pressable>
        <View style={styles.confirmContainer}>
          <ThemedText style={styles.confirmTitle}>Confirm Top Up</ThemedText>
          <View style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <ThemedText style={styles.summaryLabel}>Method</ThemedText>
              <ThemedText style={styles.summaryValue}>{selectedMethod?.name}</ThemedText>
            </View>
            <View style={styles.summaryRow}>
              <ThemedText style={styles.summaryLabel}>Amount</ThemedText>
              <ThemedText style={styles.summaryValue}>PKR {parseFloat(amount).toFixed(2)}</ThemedText>
            </View>
            <View style={styles.summaryRow}>
              <ThemedText style={styles.summaryLabel}>Processing Fee</ThemedText>
              <ThemedText style={styles.summaryValue}>PKR 0.00 (Free!)</ThemedText>
            </View>
            <View style={[styles.summaryRow, styles.totalRow]}>
              <ThemedText style={styles.totalLabel}>Current Balance</ThemedText>
              <ThemedText style={styles.totalValue}>
                {balance !== null ? `PKR ${balance.toFixed(2)}` : 'Loading...'}
              </ThemedText>
            </View>
          </View>
          <Pressable style={styles.confirmButton} onPress={handleConfirm}>
            <ThemedText style={styles.confirmButtonText}>Confirm Top Up</ThemedText>
          </Pressable>
        </View>
      </ThemedView>
    );
  }

  if (step === 'amount') {
    return (
      <ThemedView style={styles.container}>
        <Pressable style={styles.backButton} onPress={() => setStep('method')}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={GOLD} />
        </Pressable>
        <View style={styles.methodHeader}>
          <MaterialCommunityIcons name={selectedMethod?.icon} size={32} color={GOLD} />
          <ThemedText style={styles.methodName}>{selectedMethod?.name}</ThemedText>
          <ThemedText style={styles.methodDesc}>{selectedMethod?.description}</ThemedText>
        </View>
        <View style={styles.amountContainer}>
          <ThemedText style={styles.amountLabel}>Enter Amount</ThemedText>
          <View style={styles.quickAmounts}>
            {quickAmounts.map(amt => (
              <Pressable
                key={amt}
                style={[styles.quickButton, amount === amt.toString() && styles.quickButtonActive]}
                onPress={() => handleQuickAmount(amt)}
              >
                <ThemedText style={[styles.quickText, amount === amt.toString() && styles.quickTextActive]}>
                  PKR {amt}
                </ThemedText>
              </Pressable>
            ))}
          </View>
          <View style={styles.customAmount}>
            <ThemedText style={styles.orText}>Or enter custom amount</ThemedText>
            <TextInput
              style={styles.amountInput}
              placeholder="PKR 0.00"
              placeholderTextColor="rgba(255,255,255,0.4)"
              keyboardType="numeric"
              value={amount}
              onChangeText={setAmount}
            />
          </View>
        </View>
        <Pressable style={styles.proceedButton} onPress={handleProceed} disabled={!amount}>
          <ThemedText style={styles.proceedButtonText}>Proceed to Top Up</ThemedText>
        </Pressable>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <View style={styles.header}>
        <ThemedText style={styles.headerTitle}>Top Up Wallet</ThemedText>
      </View>
      <View style={styles.balanceCard}>
        <ThemedText style={styles.balanceLabel}>Current Balance</ThemedText>
        <ThemedText style={styles.balanceAmount}>PKR {balance.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</ThemedText>
      </View>
      <View style={styles.methodsContainer}>
        {topUpMethods.map(method => (
          <Pressable key={method.id} style={styles.methodCard} onPress={() => handleSelectMethod(method)}>
            <View style={styles.methodIcon}>
              <MaterialCommunityIcons name={method.icon} size={24} color={GOLD} />
            </View>
            <View style={styles.methodInfo}>
              <ThemedText style={styles.methodName}>{method.name}</ThemedText>
              <ThemedText style={styles.methodDesc}>{method.description}</ThemedText>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={20} color="rgba(255,255,255,0.6)" />
          </Pressable>
        ))}
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BG,
    padding: 24,
  },
  header: {
    marginBottom: 24,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  balanceCard: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    marginBottom: 32,
  },
  balanceLabel: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 16,
    marginBottom: 8,
  },
  balanceAmount: {
    color: GOLD,
    fontSize: 32,
    fontWeight: 'bold',
  },
  methodsContainer: {
    gap: 16,
  },
  methodCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 12,
    padding: 16,
  },
  methodIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  methodInfo: {
    flex: 1,
  },
  methodName: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  methodDesc: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 14,
  },
  backButton: {
    marginBottom: 24,
  },
  methodHeader: {
    alignItems: 'center',
    marginBottom: 32,
  },
  amountContainer: {
    flex: 1,
  },
  amountLabel: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 24,
  },
  quickAmounts: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  quickButton: {
    width: '48%',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 12,
  },
  quickButtonActive: {
    backgroundColor: GOLD,
  },
  quickText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  quickTextActive: {
    color: BG,
  },
  customAmount: {
    alignItems: 'center',
  },
  orText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 14,
    marginBottom: 12,
  },
  amountInput: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: '#FFFFFF',
    fontSize: 18,
    textAlign: 'center',
    width: '100%',
  },
  proceedButton: {
    backgroundColor: GOLD,
    borderRadius: 24,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 'auto',
  },
  proceedButtonText: {
    color: BG,
    fontSize: 18,
    fontWeight: '600',
  },
  confirmContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  confirmTitle: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 32,
  },
  summaryCard: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 16,
    padding: 20,
    marginBottom: 32,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  summaryLabel: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 16,
  },
  summaryValue: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '500',
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.2)',
    paddingTop: 16,
    marginTop: 8,
  },
  totalLabel: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  totalValue: {
    color: GOLD,
    fontSize: 18,
    fontWeight: 'bold',
  },
  confirmButton: {
    backgroundColor: GOLD,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  confirmButtonText: {
    color: BG,
    fontSize: 16,
    fontWeight: '600',
  },
  successContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  successIcon: {
    marginBottom: 24,
  },
  successTitle: {
    color: GREEN,
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 16,
  },
  successAmount: {
    color: GOLD,
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  newBalance: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
  },
  transactionId: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 32,
  },
  homeButton: {
    backgroundColor: GOLD,
    borderRadius: 24,
    paddingVertical: 16,
    paddingHorizontal: 32,
  },
  homeButtonText: {
    color: BG,
    fontSize: 18,
    fontWeight: '600',
  },
});