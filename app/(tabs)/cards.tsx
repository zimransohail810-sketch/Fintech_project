import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useFocusEffect } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import React, { useMemo } from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { TabHeader } from '@/components/tab-header';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useTransactions } from '../context/transactions';

const BG = '#0D0D0D';
const GOLD = '#FFD700';

export default function CardsScreen() {
  const router = useRouter();
  const { cards, refreshCards, removeCard } = useTransactions();

  useFocusEffect(
    React.useCallback(() => {
      refreshCards()
    }, [])
  )

  const progress = useMemo(() => 23840 / 100000, []);

  const handleRemoveCard = (cardId: string, bankName: string) => {
    Alert.alert(
      'Remove Card',
      `Are you sure you want to remove your ${bankName} card?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              await removeCard(cardId)
              Alert.alert('Success', 'Card removed successfully')
            } catch (error) {
              console.error('Error removing card:', error)
            }
          }
        }
      ]
    )
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <TabHeader />
      <ThemedView style={styles.container}>
        <ThemedText type="title" style={styles.header}>
          My Cards
        </ThemedText>

      <View style={styles.carouselContainer}>
        <FlatList
          data={cards}
          horizontal
          snapToAlignment="center"
          snapToInterval={280}
          decelerationRate="fast"
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.carousel}
          renderItem={({ item }) => (
            <View style={[styles.card, { backgroundColor: item.color }]}>
              <View style={styles.cardHeader}>
                <ThemedText style={styles.cardBank}>{item.bankName} {item.type}</ThemedText>
                <View style={styles.cardHeaderRight}>
                  <MaterialCommunityIcons name="credit-card" size={20} color="#FFFFFF" />
                  <Pressable
                    style={styles.removeButton}
                    onPress={() => handleRemoveCard(item._id, item.bankName)}
                  >
                    <MaterialCommunityIcons name="trash-can" size={18} color="#FF375F" />
                  </Pressable>
                </View>
              </View>

              <ThemedText style={styles.cardNum}>{item.cardNumber}</ThemedText>

              <View style={styles.cardFooter}>
                <View>
                  <ThemedText style={styles.cardLabel}>Card holder</ThemedText>
                  <ThemedText style={styles.cardValue}>{item.cardHolder}</ThemedText>
                </View>
                <View>
                  <ThemedText style={styles.cardLabel}>Expiry</ThemedText>
                  <ThemedText style={styles.cardValue}>{item.expiry}</ThemedText>
                </View>
              </View>
            </View>
          )}
        />
      </View>


      <Pressable style={styles.addButton} onPress={() => router.push('/add-card')}>
        <View style={styles.addIcon}>
          <MaterialCommunityIcons name="plus" size={22} color={BG} />
        </View>
        <ThemedText style={styles.addText}>Add New Card</ThemedText>
      </Pressable>

      <ScrollView style={styles.details}>
        <ThemedText style={styles.sectionTitle}>Card Details</ThemedText>

        <View style={styles.detailRow}>
          <ThemedText style={styles.detailLabel}>Spending limit</ThemedText>
          <ThemedText style={styles.detailValue}>PKR 1,00,000</ThemedText>
        </View>
        <View style={styles.detailRow}>
          <ThemedText style={styles.detailLabel}>This month spent</ThemedText>
          <ThemedText style={styles.detailValue}>PKR 23,840</ThemedText>
        </View>

        <View style={styles.progressBarBackground}>
          <View style={[styles.progressBarFill, { width: `${Math.min(progress * 100, 100)}%` }]} />
        </View>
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
    backgroundColor: BG,
    padding: 24,
  },
  header: {
    color: '#FFFFFF',
    marginBottom: 18,
  },
  carouselContainer: {
    height: 200,
  },
  carousel: {
    paddingRight: 24,
  },
  card: {
    width: 260,
    borderRadius: 22,
    padding: 18,
    marginRight: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 10,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  removeButton: {
    padding: 6,
  },
  cardBank: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  cardNetwork: {
    color: GOLD,
    fontWeight: '700',
  },
  cardNum: {
    color: 'rgba(255,255,255,0.8)',
    marginTop: 22,
    fontSize: 20,
    letterSpacing: 2,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  cardLabel: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 12,
  },
  cardValue: {
    color: '#FFFFFF',
    fontWeight: '700',
    marginTop: 4,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 18,
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  addIcon: {
    width: 34,
    height: 34,
    borderRadius: 14,
    backgroundColor: GOLD,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  addText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  details: {
    marginTop: 22,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 14,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  detailLabel: {
    color: 'rgba(255,255,255,0.7)',
  },
  detailValue: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  progressBarBackground: {
    height: 10,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.08)',
    overflow: 'hidden',
    marginVertical: 16,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: GOLD,
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  toggleLabel: {
    color: 'rgba(255,255,255,0.8)',
    fontWeight: '600',
  },
});
