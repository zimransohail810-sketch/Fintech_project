import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import {
    Alert,
    Animated,
    FlatList,
    Pressable,
    ScrollView,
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

const recentRecipients = [
  { id: '1', name: 'Ali Hassan', initials: 'AH', phone: '03001234567' },
  { id: '2', name: 'Sara Ahmed', initials: 'SA', phone: '03007654321' },
  { id: '3', name: 'Usman Khan', initials: 'UK', phone: '03009876543' },
  { id: '4', name: 'Fatima Malik', initials: 'FM', phone: '03005556677' },
];

const allContacts = [
  { id: '1', name: 'Ali Hassan', bank: 'HBL', account: '****1234', initials: 'AH', phone: '03001234567' },
  { id: '2', name: 'Sara Ahmed', bank: 'Meezan', account: '****5678', initials: 'SA', phone: '03007654321' },
  { id: '3', name: 'Usman Khan', bank: 'UBL', account: '****9012', initials: 'UK', phone: '03009876543' },
  { id: '4', name: 'Fatima Malik', bank: 'Sadapay', account: '****3456', initials: 'FM', phone: '03005556677' },
  { id: '5', name: 'Ahmed Khan', bank: 'HBL', account: '****7890', initials: 'AK', phone: '03004443322' },
  { id: '6', name: 'Maria Khan', bank: 'Meezan', account: '****1122', initials: 'MK', phone: '03003332211' },
  { id: '7', name: 'Bilal Ahmed', bank: 'UBL', account: '****3344', initials: 'BA', phone: '03002221100' },
  { id: '8', name: 'Ayesha Malik', bank: 'Sadapay', account: '****5566', initials: 'AM', phone: '03001110099' },
];

const quickAmounts = [500, 1000, 2000, 5000];

function Avatar({ initials, size = 50 }: { initials: string; size?: number }) {
  return (
    <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2 }]}>
      <ThemedText style={styles.avatarText}>{initials}</ThemedText>
    </View>
  );
}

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

export default function SendMoneyScreen() {
  const router = useRouter();
  const { recipientPhone, recipientName } = useLocalSearchParams<{
    recipientPhone?: string;
    recipientName?: string;
  }>();
  const { sendMoney, balance, user } = useTransactions();

  // Initialize with pre-filled recipient if provided via QR scan
  const prefilledRecipient = recipientPhone && recipientName ? {
    id: 'scanned',
    name: recipientName,
    bank: 'Unknown',
    account: '****0000',
    initials: recipientName.split(' ').map((n: string) => n[0]).join(''),
    phone: recipientPhone,
  } : null;

  console.log('SendMoney screen initialized:', {
    hasPrefilledRecipient: !!prefilledRecipient,
    recipientPhone,
    recipientName,
    initialStep: prefilledRecipient ? 'amount' : 'select'
  });

  const [step, setStep] = useState<'select' | 'amount' | 'confirm' | 'success'>(
    prefilledRecipient ? 'amount' : 'select'
  );
  const [selectedRecipient, setSelectedRecipient] = useState(prefilledRecipient);
  const [amount, setAmount] = useState('');
  const [transactionId, setTransactionId] = useState('');
  const [transferType, setTransferType] = useState<'instant' | 'scheduled'>('instant');
  const [searchQuery, setSearchQuery] = useState('');

  const handleSelectRecipient = (recipient: typeof allContacts[0]) => {
    setSelectedRecipient(recipient);
    setStep('amount');
  };

  const handleAmountChange = (digit: string) => {
    if (digit === 'backspace') {
      setAmount(amount.slice(0, -1));
    } else {
      setAmount(amount + digit);
    }
  };

  const handleQuickAmount = (amt: number) => {
    setAmount(amt.toString());
  };

  const handleProceed = () => {
    const amt = parseFloat(amount);
    if (amt > balance) {
      Alert.alert('Insufficient Balance', 'You do not have enough balance for this transfer.');
      return;
    }
    setStep('confirm');
  };

  const handleConfirm = async () => {
    const amt = parseFloat(amount);
    if (!selectedRecipient?.phone) {
      Alert.alert('Invalid Recipient', 'Please choose a valid recipient.');
      return;
    }

    console.log('Confirming send money via QR');
    console.log('QR payment recipient:', selectedRecipient.phone);
    console.log('QR payment amount:', amt);

    try {
      const result = await sendMoney(selectedRecipient.phone, selectedRecipient.name, amt);
      console.log('API call result:', JSON.stringify(result));

      // Use real transaction ID from backend response
      const txnId = result?.data?.transactionId || result?.transactionId || `TAPPAY-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
      setTransactionId(txnId);

      Alert.alert('Success', 'Transaction sent successfully!');
      setStep('success');
    } catch (error) {
      // Error already handled in sendMoney function
      console.log('Send money failed in UI:', error);
    }
  };

  const filteredContacts = allContacts.filter(contact =>
    contact.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    contact.account.includes(searchQuery)
  );

  if (step === 'success') {
    return (
      <ThemedView style={styles.container}>
        <View style={styles.successContainer}>
          <SuccessAnimation />
          <ThemedText style={styles.successTitle}>Transfer Successful!</ThemedText>
          <ThemedText style={styles.successAmount}>PKR {parseFloat(amount).toFixed(2)}</ThemedText>
          <ThemedText style={styles.successRecipient}>to {selectedRecipient?.name}</ThemedText>
          <ThemedText style={styles.successBalance}>
            Current Balance: {balance !== null ? `PKR ${balance.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` : 'Loading...'}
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
        <View style={styles.confirmContainer}>
          <ThemedText style={styles.confirmTitle}>Confirm Transfer</ThemedText>
          <View style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <ThemedText style={styles.summaryLabel}>From</ThemedText>
              <ThemedText style={styles.summaryValue}>{user?.name ?? 'User'}</ThemedText>
            </View>
            <View style={styles.summaryRow}>
              <ThemedText style={styles.summaryLabel}>To</ThemedText>
              <ThemedText style={styles.summaryValue}>{selectedRecipient?.name}</ThemedText>
            </View>
            <View style={styles.summaryRow}>
              <ThemedText style={styles.summaryLabel}>Amount</ThemedText>
              <ThemedText style={styles.summaryValue}>PKR {parseFloat(amount).toFixed(2)}</ThemedText>
            </View>
            <View style={styles.summaryRow}>
              <ThemedText style={styles.summaryLabel}>Fee</ThemedText>
              <ThemedText style={styles.summaryValue}>PKR 0.00 (Free!)</ThemedText>
            </View>
            <View style={[styles.summaryRow, styles.totalRow]}>
              <ThemedText style={styles.totalLabel}>Total</ThemedText>
              <ThemedText style={styles.totalValue}>PKR {parseFloat(amount).toFixed(2)}</ThemedText>
            </View>
          </View>
          <View style={styles.buttonRow}>
            <Pressable style={styles.cancelButton} onPress={() => setStep('amount')}>
              <ThemedText style={styles.cancelButtonText}>Cancel</ThemedText>
            </Pressable>
            <Pressable style={styles.confirmButton} onPress={handleConfirm}>
              <ThemedText style={styles.confirmButtonText}>Confirm & Send</ThemedText>
            </Pressable>
          </View>
        </View>
      </ThemedView>
    );
  }

  if (step === 'amount') {
    return (
      <ThemedView style={styles.container}>
        <ScrollView style={styles.amountScrollView} contentContainerStyle={styles.amountContent}>
          <Pressable style={styles.backButton} onPress={() => setStep('select')}>
            <MaterialCommunityIcons name="arrow-left" size={24} color={GOLD} />
          </Pressable>
          <View style={styles.recipientHeader}>
            <Avatar initials={selectedRecipient?.initials || ''} size={60} />
            <ThemedText style={styles.recipientName}>{selectedRecipient?.name}</ThemedText>
          </View>
          <View style={styles.amountContainer}>
            <ThemedText style={styles.amountLabel}>PKR</ThemedText>
            <ThemedText
              style={styles.amountText}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.5}
            >
              {amount || '0.00'}
            </ThemedText>
          </View>
          <ThemedText style={styles.balanceText}>Available: PKR {balance.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</ThemedText>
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
          <View style={styles.transferTypeRow}>
            <Pressable
              style={[styles.transferTypeButton, transferType === 'instant' && styles.transferTypeActive]}
              onPress={() => setTransferType('instant')}
            >
              <ThemedText style={[styles.transferTypeText, transferType === 'instant' && styles.transferTypeTextActive]}>
                Instant Transfer
              </ThemedText>
            </Pressable>
            <Pressable
              style={[styles.transferTypeButton, transferType === 'scheduled' && styles.transferTypeActive]}
              onPress={() => setTransferType('scheduled')}
            >
              <ThemedText style={[styles.transferTypeText, transferType === 'scheduled' && styles.transferTypeTextActive]}>
                Scheduled
              </ThemedText>
            </Pressable>
          </View>
          <View style={styles.numpad}>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
              <Pressable key={num} style={styles.numpadButton} onPress={() => handleAmountChange(num.toString())}>
                <ThemedText style={styles.numpadText}>{num}</ThemedText>
              </Pressable>
            ))}
            <View style={styles.numpadSpacer} />
            <Pressable style={styles.numpadButton} onPress={() => handleAmountChange('0')}>
              <ThemedText style={styles.numpadText}>0</ThemedText>
            </Pressable>
            <Pressable style={styles.numpadButton} onPress={() => handleAmountChange('backspace')}>
              <MaterialCommunityIcons name="backspace" size={24} color="#FFFFFF" />
            </Pressable>
          </View>
        </ScrollView>
        <View style={styles.proceedButtonContainer}>
          <Pressable style={styles.proceedButton} onPress={handleProceed} disabled={!amount}>
            <ThemedText style={styles.proceedButtonText}>Proceed</ThemedText>
          </Pressable>
        </View>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      {prefilledRecipient && (
        <View style={styles.scannedRecipientBanner}>
          <View style={styles.bannerContent}>
            <MaterialCommunityIcons name="qrcode" size={20} color={GOLD} />
            <View style={styles.bannerText}>
              <ThemedText style={styles.bannerLabel}>Scanned Recipient</ThemedText>
              <ThemedText style={styles.bannerName}>{selectedRecipient?.name}</ThemedText>
            </View>
          </View>
          <Pressable onPress={() => { setSelectedRecipient(null); setStep('select'); }}>
            <MaterialCommunityIcons name="close" size={20} color={GOLD} />
          </Pressable>
        </View>
      )}
      <View style={styles.searchContainer}>
        <MaterialCommunityIcons name="magnify" size={20} color="rgba(255,255,255,0.6)" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by name or account"
          placeholderTextColor="rgba(255,255,255,0.6)"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>
      <ScrollView style={styles.scrollView}>
        <ThemedText style={styles.sectionTitle}>Recent Recipients</ThemedText>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.recentScroll}>
          {recentRecipients.map(recipient => (
            <Pressable key={recipient.id} style={styles.recentItem} onPress={() => handleSelectRecipient(recipient as any)}>
              <Avatar initials={recipient.initials} />
              <ThemedText style={styles.recentName}>{recipient.name}</ThemedText>
            </Pressable>
          ))}
        </ScrollView>
        <ThemedText style={styles.sectionTitle}>All Contacts</ThemedText>
        <FlatList
          data={filteredContacts}
          keyExtractor={item => item.id}
          scrollEnabled={false}
          renderItem={({ item }) => (
            <Pressable style={styles.contactItem} onPress={() => handleSelectRecipient(item)}>
              <Avatar initials={item.initials} />
              <View style={styles.contactInfo}>
                <ThemedText style={styles.contactName}>{item.name}</ThemedText>
                <ThemedText style={styles.contactBank}>{item.bank} • {item.account}</ThemedText>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={20} color="rgba(255,255,255,0.6)" />
            </Pressable>
          )}
        />
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BG,
    padding: 24,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 24,
  },
  searchInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 16,
    marginLeft: 8,
  },
  scrollView: {
    flex: 1,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    marginTop: 8,
  },
  recentScroll: {
    marginBottom: 24,
  },
  recentItem: {
    alignItems: 'center',
    marginRight: 16,
  },
  recentName: {
    color: '#FFFFFF',
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  contactInfo: {
    flex: 1,
    marginLeft: 12,
  },
  contactName: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '500',
  },
  contactBank: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 14,
  },
  avatar: {
    backgroundColor: GOLD,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: BG,
    fontSize: 18,
    fontWeight: '600',
  },
  backButton: {
    marginBottom: 24,
  },
  recipientHeader: {
    alignItems: 'center',
    marginBottom: 32,
  },
  recipientName: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '600',
    marginTop: 12,
  },
  amountContainer: {
    alignItems: 'center',
    marginBottom: 8,
  },
  amountLabel: {
    color: GOLD,
    fontSize: 24,
    fontWeight: '600',
  },
  amountText: {
    color: GOLD,
    fontSize: 40,
    fontWeight: 'bold',
  },
  balanceText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 16,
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
    paddingVertical: 12,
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
  transferTypeRow: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    padding: 4,
    marginBottom: 32,
  },
  transferTypeButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 8,
  },
  transferTypeActive: {
    backgroundColor: GOLD,
  },
  transferTypeText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 14,
  },
  transferTypeTextActive: {
    color: BG,
    fontWeight: '600',
  },
  numpad: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 32,
  },
  numpadButton: {
    width: '30%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    marginBottom: 12,
  },
  numpadText: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '600',
  },
  numpadSpacer: {
    width: '30%',
  },
  proceedButton: {
    backgroundColor: GOLD,
    borderRadius: 24,
    paddingVertical: 16,
    alignItems: 'center',
  },
  proceedButtonText: {
    color: BG,
    fontSize: 18,
    fontWeight: '600',
  },
  amountScrollView: {
    flex: 1,
  },
  amountContent: {
    paddingBottom: 20,
  },
  proceedButtonContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    backgroundColor: BG,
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
  buttonRow: {
    flexDirection: 'row',
    gap: 16,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  confirmButton: {
    flex: 1,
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
  successBalance: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 8,
  },
  successRecipient: {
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
  scannedRecipientBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255,215,0,0.1)',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: GOLD,
  },
  bannerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  bannerText: {
    marginLeft: 12,
  },
  bannerLabel: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 12,
    fontWeight: '600',
  },
  bannerName: {
    color: GOLD,
    fontSize: 14,
    fontWeight: '600',
    marginTop: 2,
  },
});