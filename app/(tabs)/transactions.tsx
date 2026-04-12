import { useMemo, useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

const GOLD = '#FFD700';
const BG = '#0D0D0D';

type TransactionStatus = 'Completed' | 'Pending' | 'Failed';

type Transaction = {
  id: string;
  merchant: string;
  icon: keyof typeof MaterialCommunityIcons['glyphMap'];
  date: string;
  time: string;
  amount: number;
  status: TransactionStatus;
  method: 'NFC' | 'QR' | 'Transfer';
  txnId: string;
};

const TRANSACTIONS: Transaction[] = [
  {
    id: 'tx1',
    merchant: 'Careem',
    icon: 'car',
    date: 'Mar 14',
    time: '08:22 AM',
    amount: -850,
    status: 'Completed',
    method: 'NFC',
    txnId: 'TAPPAY-0001',
  },
  {
    id: 'tx2',
    merchant: 'Foodpanda',
    icon: 'food',
    date: 'Mar 14',
    time: '12:17 PM',
    amount: -1200,
    status: 'Completed',
    method: 'QR',
    txnId: 'TAPPAY-0002',
  },
  {
    id: 'tx3',
    merchant: 'Utility Store',
    icon: 'store',
    date: 'Mar 13',
    time: '09:05 AM',
    amount: -4200,
    status: 'Pending',
    method: 'Transfer',
    txnId: 'TAPPAY-0003',
  },
  {
    id: 'tx4',
    merchant: 'Netflix',
    icon: 'video',
    date: 'Mar 12',
    time: '07:00 PM',
    amount: -999,
    status: 'Completed',
    method: 'NFC',
    txnId: 'TAPPAY-0004',
  },
  {
    id: 'tx5',
    merchant: 'Jazz',
    icon: 'phone',
    date: 'Mar 12',
    time: '02:22 PM',
    amount: -350,
    status: 'Completed',
    method: 'Transfer',
    txnId: 'TAPPAY-0005',
  },
  {
    id: 'tx6',
    merchant: 'PTCL',
    icon: 'wifi',
    date: 'Mar 11',
    time: '10:45 AM',
    amount: -1250,
    status: 'Failed',
    method: 'QR',
    txnId: 'TAPPAY-0006',
  },
  {
    id: 'tx7',
    merchant: 'Daraz',
    icon: 'shopping',
    date: 'Mar 10',
    time: '01:18 PM',
    amount: -2980,
    status: 'Completed',
    method: 'NFC',
    txnId: 'TAPPAY-0007',
  },
  {
    id: 'tx8',
    merchant: 'Airlift',
    icon: 'truck-delivery',
    date: 'Mar 09',
    time: '03:55 PM',
    amount: -550,
    status: 'Completed',
    method: 'QR',
    txnId: 'TAPPAY-0008',
  },
  {
    id: 'tx9',
    merchant: 'Amazon (USD)',
    icon: 'cart',
    date: 'Mar 08',
    time: '11:33 AM',
    amount: -28500,
    status: 'Completed',
    method: 'Transfer',
    txnId: 'TAPPAY-0009',
  },
  {
    id: 'tx10',
    merchant: 'Salary Credit',
    icon: 'bank',
    date: 'Mar 01',
    time: '09:00 AM',
    amount: 120000,
    status: 'Completed',
    method: 'Transfer',
    txnId: 'TAPPAY-0010',
  },
  {
    id: 'tx11',
    merchant: 'Coffee Shop',
    icon: 'coffee',
    date: 'Feb 28',
    time: '04:22 PM',
    amount: -420,
    status: 'Pending',
    method: 'NFC',
    txnId: 'TAPPAY-0011',
  },
  {
    id: 'tx12',
    merchant: 'Game Store',
    icon: 'gamepad-variant',
    date: 'Feb 25',
    time: '08:40 PM',
    amount: -2150,
    status: 'Completed',
    method: 'QR',
    txnId: 'TAPPAY-0012',
  },
  {
    id: 'tx13',
    merchant: 'Electricity Bill',
    icon: 'flash',
    date: 'Feb 24',
    time: '09:15 AM',
    amount: -6500,
    status: 'Completed',
    method: 'Transfer',
    txnId: 'TAPPAY-0013',
  },
  {
    id: 'tx14',
    merchant: 'Restaurant',
    icon: 'silverware-fork-knife',
    date: 'Feb 22',
    time: '07:30 PM',
    amount: -1795,
    status: 'Completed',
    method: 'NFC',
    txnId: 'TAPPAY-0014',
  },
  {
    id: 'tx15',
    merchant: 'Refund',
    icon: 'bank-transfer-in',
    date: 'Feb 20',
    time: '01:00 PM',
    amount: 950,
    status: 'Completed',
    method: 'Transfer',
    txnId: 'TAPPAY-0015',
  },
];

const filters = ['All', 'Paid', 'Received', 'Pending'] as const;

type FilterKey = (typeof filters)[number];

function formatAmount(amount: number) {
  const abs = Math.abs(amount);
  const formatted = abs.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${amount < 0 ? '-' : '+'}PKR ${formatted}`;
}

export default function TransactionsScreen() {
  const [activeFilter, setActiveFilter] = useState<FilterKey>('All');
  const [selected, setSelected] = useState<Transaction | null>(null);

  const filtered = useMemo(() => {
    return TRANSACTIONS.filter((t) => {
      if (activeFilter === 'All') return true;
      if (activeFilter === 'Paid') return t.amount < 0;
      if (activeFilter === 'Received') return t.amount > 0;
      if (activeFilter === 'Pending') return t.status === 'Pending';
      return true;
    });
  }, [activeFilter]);

  const statusStyle = (status: TransactionStatus): ViewStyle => {
    const base = {
      paddingVertical: 2,
      paddingHorizontal: 8,
      borderRadius: 12,
    } as ViewStyle;

    if (status === 'Completed') return { ...base, backgroundColor: 'rgba(76, 217, 100, 0.2)' };
    if (status === 'Pending') return { ...base, backgroundColor: 'rgba(255, 204, 0, 0.2)' };
    return { ...base, backgroundColor: 'rgba(255, 59, 95, 0.2)' };
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title" style={styles.header}>
        Transaction History
      </ThemedText>

      <View style={styles.filterRow}>
        {filters.map((filter) => (
          <Pressable
            key={filter}
            style={[
              styles.filterButton,
              activeFilter === filter && styles.filterButtonActive,
            ]}
            onPress={() => setActiveFilter(filter)}
          >
            <ThemedText
              style={[
                styles.filterText,
                activeFilter === filter && styles.filterTextActive,
              ]}
            >
              {filter}
            </ThemedText>
          </Pressable>
        ))}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => {
          const isCredit = item.amount > 0;
          return (
            <Pressable
              style={styles.txRow}
              onPress={() => setSelected(item)}
            >
              <View style={styles.txLeft}>
                <View style={styles.iconWrapper}>
                  <MaterialCommunityIcons
                    name={item.icon}
                    size={18}
                    color={BG}
                  />
                </View>
                <View style={styles.txText}>
                  <ThemedText style={styles.txName}>{item.merchant}</ThemedText>
                  <ThemedText style={styles.txDate}>{`${item.date} • ${item.time}`}</ThemedText>
                </View>
              </View>
              <View style={styles.txRight}>
                <ThemedText
                  style={[
                    styles.txAmount,
                    { color: isCredit ? '#4CD964' : '#FF375F' },
                  ]}
                >
                  {formatAmount(item.amount)}
                </ThemedText>
                <View style={statusStyle(item.status)}>
                  <ThemedText
                    style={[
                      styles.statusText,
                      item.status === 'Completed' && { color: '#4CD964' },
                      item.status === 'Pending' && { color: '#FFCC00' },
                      item.status === 'Failed' && { color: '#FF375F' },
                    ]}
                  >
                    {item.status}
                  </ThemedText>
                </View>
              </View>
            </Pressable>
          );
        }}
      />

      <Modal visible={!!selected} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHandle} />
            {selected && (
              <>
                <ThemedText type="title" style={styles.modalTitle}>
                  {selected.merchant}
                </ThemedText>
                <ThemedText style={styles.modalSubtitle}>
                  {selected.date} • {selected.time}
                </ThemedText>

                <View style={styles.modalRow}>
                  <ThemedText style={styles.modalLabel}>Amount</ThemedText>
                  <ThemedText
                    style={[
                      styles.modalValue,
                      { color: selected.amount > 0 ? '#4CD964' : '#FF375F' },
                    ]}
                  >
                    {formatAmount(selected.amount)}
                  </ThemedText>
                </View>

                <View style={styles.modalRow}>
                  <ThemedText style={styles.modalLabel}>Status</ThemedText>
                  <View style={statusStyle(selected.status)}>
                    <ThemedText style={styles.statusText}>{selected.status}</ThemedText>
                  </View>
                </View>

                <View style={styles.modalRow}>
                  <ThemedText style={styles.modalLabel}>Payment method</ThemedText>
                  <ThemedText style={styles.modalValue}>{selected.method}</ThemedText>
                </View>

                <View style={styles.modalRow}>
                  <ThemedText style={styles.modalLabel}>Transaction ID</ThemedText>
                  <ThemedText style={styles.modalValue}>{selected.txnId}</ThemedText>
                </View>

                <Pressable
                  style={styles.closeButton}
                  onPress={() => setSelected(null)}
                >
                  <ThemedText style={styles.closeButtonText}>Close</ThemedText>
                </Pressable>
              </>
            )}
          </View>
        </View>
      </Modal>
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
    color: '#FFFFFF',
    marginBottom: 18,
  },
  filterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 10,
    marginHorizontal: 4,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    backgroundColor: 'rgba(255,255,255,0.04)',
    alignItems: 'center',
  },
  filterButtonActive: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderColor: GOLD,
  },
  filterText: {
    color: 'rgba(255,255,255,0.75)',
    fontWeight: '600',
  },
  filterTextActive: {
    color: GOLD,
  },
  listContent: {
    paddingBottom: 40,
  },
  txRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    marginBottom: 12,
  },
  txLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconWrapper: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  txText: {
    minWidth: 140,
  },
  txName: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  txDate: {
    color: 'rgba(255,255,255,0.55)',
    fontSize: 12,
    marginTop: 2,
  },
  txRight: {
    alignItems: 'flex-end',
  },
  txAmount: {
    fontWeight: '700',
  },
  statusText: {
    fontSize: 10,
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: 'rgba(16,16,16,0.98)',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
  },
  modalHandle: {
    alignSelf: 'center',
    width: 60,
    height: 4,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.25)',
    marginBottom: 18,
  },
  modalTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    marginBottom: 6,
  },
  modalSubtitle: {
    color: 'rgba(255,255,255,0.6)',
    marginBottom: 18,
  },
  modalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  modalLabel: {
    color: 'rgba(255,255,255,0.65)',
  },
  modalValue: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  closeButton: {
    marginTop: 12,
    alignSelf: 'center',
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  closeButtonText: {
    color: GOLD,
    fontWeight: '700',
  },
});
