import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import {
    Alert,
    Pressable,
    ScrollView,
    StyleSheet,
    TextInput,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { TabHeader } from '@/components/tab-header';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Toast } from '@/components/toast';
import { useTransactions } from './context/transactions';

const BG = '#0D0D0D';
const GOLD = '#FFD700';

const BANKS = ['HBL', 'Meezan', 'UBL', 'Sadapay', 'Allied', 'MCB'];
const CARD_TYPES = ['Debit', 'Credit'] as const;

type CardType = (typeof CARD_TYPES)[number];

function formatCardNumber(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(.{4})/g, '$1 ').trim();
}

function formatExpiry(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export default function AddCardScreen() {
  const router = useRouter();
  const { addCard } = useTransactions();

  const [name, setName] = useState('');
  const [number, setNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [bank, setBank] = useState(BANKS[0]);
  const [type, setType] = useState<CardType>('Debit');
  const [bankDropdownOpen, setBankDropdownOpen] = useState(false);
  const [typeDropdownOpen, setTypeDropdownOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState({ message: '', visible: false });

  const isValidNumber = number.replace(/\s/g, '').length === 16;
  const isValidExpiry = /^((0[1-9])|(1[0-2]))\/\d{2}$/.test(expiry);
  const isValidCvv = cvv.length === 3;
  const isValidName = name.trim().length > 0;
  const isFormValid = isValidNumber && isValidExpiry && isValidCvv && isValidName;

  const showToast = (message: string) => {
    setToast({ message, visible: true });
    setTimeout(() => setToast({ message: '', visible: false }), 2500);
  };

  const resetForm = () => {
    setName('');
    setNumber('');
    setExpiry('');
    setCvv('');
    setBank(BANKS[0]);
    setType('Debit');
    setBankDropdownOpen(false);
    setTypeDropdownOpen(false);
  };

  const cardNumberDisplay = useMemo(() => {
    const formatted = formatCardNumber(number);
    return formatted.padEnd(19, '•');
  }, [number]);

  const expiryDisplay = useMemo(() => {
    const formatted = formatExpiry(expiry);
    return formatted.padEnd(5, '•');
  }, [expiry]);

  const handleAddCard = async () => {
    if (!isFormValid) {
      showToast('Please fill all fields correctly');
      return;
    }

    if (isSubmitting) return; // prevent double tap

    setIsSubmitting(true);
    try {
      // Generate a color based on bank
      const colors = ['#2d2d2d', '#1f3d30', '#3d1f4f', '#4f1f3d', '#1f4f3d', '#3d4f1f'];
      const colorIndex = BANKS.indexOf(bank) % colors.length;
      const cardColor = colors[colorIndex];

      // Mask the card number for storage (show only last 4 digits)
      const maskedNumber = `**** **** **** ${number.slice(-4)}`;

      console.log('handleAddCard: Submitting card data');
      const result = await addCard({
        bankName: bank,
        cardNumber: maskedNumber,
        cardHolder: name,
        expiry,
        type,
        color: cardColor,
        network: 'Visa', // Add default network
      });
      console.log('handleAddCard: API result received:', JSON.stringify(result));

      // Show success alert - button stays disabled until dismissed
      Alert.alert('Card Added Successfully!', 'Your card has been added to your wallet.', [
        {
          text: 'OK',
          onPress: () => {
            console.log('handleAddCard: User dismissed alert, resetting form and navigating back');
            resetForm();
            setIsSubmitting(false);
            router.back();
          }
        }
      ]);
    } catch (error: any) {
      console.error('handleAddCard: Error caught:', error.message || error);
      setIsSubmitting(false);
      Alert.alert('Error', 'Failed to add card. Please try again.');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <TabHeader showNotifications={false} />
      <ThemedView style={styles.container}>
        <Toast message={toast.message} visible={toast.visible} />
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.previewCard}>
            <View style={styles.previewRow}>
              <ThemedText style={styles.previewBank}>{bank}</ThemedText>
              <MaterialCommunityIcons name="flash" size={20} color={GOLD} />
            </View>
            <ThemedText style={styles.previewNumber}>{cardNumberDisplay}</ThemedText>
            <View style={styles.previewRow}>
              <View>
                <ThemedText style={styles.previewLabel}>Cardholder</ThemedText>
                <ThemedText style={styles.previewValue}>{name || 'FULL NAME'}</ThemedText>
              </View>
              <View>
                <ThemedText style={styles.previewLabel}>Expiry</ThemedText>
                <ThemedText style={styles.previewValue}>{expiryDisplay}</ThemedText>
              </View>
            </View>
          </View>

          <View style={styles.field}>
            <ThemedText style={styles.fieldLabel}>Cardholder Name</ThemedText>
            <TextInput
              style={styles.input}
              placeholder="Full Name"
              placeholderTextColor="rgba(255,255,255,0.4)"
              value={name}
              onChangeText={setName}
            />
          </View>

          <View style={styles.field}>
            <ThemedText style={styles.fieldLabel}>Card Number</ThemedText>
            <TextInput
              style={styles.input}
              placeholder="1234 5678 9012 3456"
              placeholderTextColor="rgba(255,255,255,0.4)"
              keyboardType="numeric"
              value={number}
              onChangeText={(text) => setNumber(formatCardNumber(text))}
              maxLength={19}
            />
          </View>

          <View style={styles.row}>
            <View style={[styles.field, styles.halfField]}>
              <ThemedText style={styles.fieldLabel}>Expiry (MM/YY)</ThemedText>
              <TextInput
                style={styles.input}
                placeholder="MM/YY"
                placeholderTextColor="rgba(255,255,255,0.4)"
                keyboardType="numeric"
                value={expiry}
                onChangeText={(text) => setExpiry(formatExpiry(text))}
                maxLength={5}
              />
            </View>
            <View style={[styles.field, styles.halfField]}>
              <ThemedText style={styles.fieldLabel}>CVV</ThemedText>
              <TextInput
                style={styles.input}
                placeholder="•••"
                placeholderTextColor="rgba(255,255,255,0.4)"
                keyboardType="numeric"
                secureTextEntry
                value={cvv}
                onChangeText={(text) => setCvv(text.replace(/\D/g, '').slice(0, 3))}
                maxLength={3}
              />
            </View>
          </View>

          <View style={styles.field}>
            <ThemedText style={styles.fieldLabel}>Bank</ThemedText>
            <Pressable style={styles.selector} onPress={() => setBankDropdownOpen((open) => !open)}>
              <ThemedText style={styles.selectorText}>{bank}</ThemedText>
              <MaterialCommunityIcons name="chevron-down" size={20} color={GOLD} />
            </Pressable>
            {bankDropdownOpen && (
              <View style={styles.dropdown}>
                {BANKS.map((b) => (
                  <Pressable
                    key={b}
                    style={styles.dropdownItem}
                    onPress={() => {
                      setBank(b);
                      setBankDropdownOpen(false);
                    }}
                  >
                    <ThemedText style={styles.dropdownText}>{b}</ThemedText>
                  </Pressable>
                ))}
              </View>
            )}
          </View>

          <View style={styles.field}>
            <ThemedText style={styles.fieldLabel}>Card Type</ThemedText>
            <Pressable style={styles.selector} onPress={() => setTypeDropdownOpen((open) => !open)}>
              <ThemedText style={styles.selectorText}>{type}</ThemedText>
              <MaterialCommunityIcons name="chevron-down" size={20} color={GOLD} />
            </Pressable>
            {typeDropdownOpen && (
              <View style={styles.dropdown}>
                {CARD_TYPES.map((t) => (
                  <Pressable
                    key={t}
                    style={styles.dropdownItem}
                    onPress={() => {
                      setType(t);
                      setTypeDropdownOpen(false);
                    }}
                  >
                    <ThemedText style={styles.dropdownText}>{t}</ThemedText>
                  </Pressable>
                ))}
              </View>
            )}
          </View>

          <Pressable
            style={[styles.addButton, (!isFormValid || isSubmitting) && styles.addButtonDisabled]}
            onPress={handleAddCard}
            disabled={!isFormValid || isSubmitting}
          >
            <ThemedText style={styles.addButtonText}>
              {isSubmitting ? 'Adding Card...' : 'Add Card'}
            </ThemedText>
          </Pressable>
        </ScrollView>
      </ThemedView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: BG,
  },
  container: {
    flex: 1,
    padding: 24,
  },
  content: {
    paddingBottom: 48,
  },
  previewCard: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 18,
    padding: 18,
    marginBottom: 20,
  },
  previewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  previewBank: {
    color: GOLD,
    fontSize: 16,
    fontWeight: '700',
  },
  previewNumber: {
    color: '#FFFFFF',
    fontSize: 20,
    letterSpacing: 2,
    marginBottom: 18,
  },
  previewLabel: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 12,
  },
  previewValue: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  field: {
    marginBottom: 18,
  },
  fieldLabel: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 12,
    marginBottom: 8,
  },
  input: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: '#FFFFFF',
    fontSize: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfField: {
    flex: 1,
  },
  selector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  selectorText: {
    color: '#FFFFFF',
    fontSize: 16,
  },
  dropdown: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderRadius: 14,
    marginTop: 8,
    overflow: 'hidden',
  },
  dropdownItem: {
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  dropdownText: {
    color: '#FFFFFF',
    fontSize: 16,
  },
  addButton: {
    marginTop: 30,
    backgroundColor: GOLD,
    borderRadius: 24,
    paddingVertical: 16,
    alignItems: 'center',
  },
  addButtonDisabled: {
    opacity: 0.55,
  },
  addButtonText: {
    color: BG,
    fontSize: 18,
    fontWeight: '700',
  },
});