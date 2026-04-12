import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useFocusEffect } from '@react-navigation/native';
import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';

import { TabHeader } from '@/components/tab-header';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Transaction, useTransactions } from '../context/transactions';

const GOLD = '#FFD700';
const BG = '#0D0D0D';

const filters = ['All', 'Paid', 'Received', 'Pending'] as const;

type FilterKey = (typeof filters)[number];

function formatAmount(amount: number) {
  const abs = Math.abs(amount);
  const formatted = abs.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${amount < 0 ? '-' : '+'}PKR ${formatted}`;
}

export default function TransactionsScreen() {
  const { transactions, refreshTransactions } = useTransactions();
  const [activeFilter, setActiveFilter] = useState<FilterKey>('All');
  const [selected, setSelected] = useState<Transaction | null>(null);

  console.log('Transactions in context:', transactions.length);
  console.log('Transactions data:', JSON.stringify(transactions.slice(0, 3))); // First 3 for debugging

  useFocusEffect(
    React.useCallback(() => {
      refreshTransactions();
    }, [refreshTransactions])
  );

  const filtered = useMemo(() => {
    return transactions.filter((t) => {
      if (activeFilter === 'All') return true;
      if (activeFilter === 'Paid') return t.amount < 0;
      if (activeFilter === 'Received') return t.amount > 0;
      if (activeFilter === 'Pending') return t.status === 'Pending';
      return true;
    });
  }, [activeFilter, transactions]);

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
      <TabHeader />
      <View style={styles.content}>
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
                    <ThemedText style={styles.txDate}>{`${item.date} â€¢ ${item.time}`}</ThemedText>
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
      </View>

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
                  {selected.date} â€¢ {selected.time}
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
  },
  content: {
    flex: 1,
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
