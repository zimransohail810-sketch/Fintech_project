import { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  View,
} from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

const BG = '#0D0D0D';
const GOLD = '#FFD700';

type CardItem = {
  id: string;
  bank: string;
  masked: string;
  holder: string;
  expiry: string;
  network: 'Visa' | 'Mastercard';
  color: string;
  contactlessEnabled: boolean;
};

const CARDS: CardItem[] = [
  {
    id: 'c1',
    bank: 'HBL Debit',
    masked: '•••• 4291',
    holder: 'Ahmed Khan',
    expiry: '12/27',
    network: 'Visa',
    color: '#2d2d2d',
    contactlessEnabled: true,
  },
  {
    id: 'c2',
    bank: 'Meezan Bank',
    masked: '•••• 8823',
    holder: 'Ahmed Khan',
    expiry: '12/27',
    network: 'Mastercard',
    color: '#1f3d30',
    contactlessEnabled: true,
  },
  {
    id: 'c3',
    bank: 'Sadapay',
    masked: '•••• 1174',
    holder: 'Ahmed Khan',
    expiry: '12/27',
    network: 'Visa',
    color: '#3d1f4f',
    contactlessEnabled: false,
  },
];

export default function CardsScreen() {
  const [selectedCard, setSelectedCard] = useState(0);
  const [cards, setCards] = useState(CARDS);

  const current = cards[selectedCard];

  const toggleContactless = (index: number) => {
    setCards((prev) =>
      prev.map((card, i) =>
        i === index ? { ...card, contactlessEnabled: !card.contactlessEnabled } : card
      )
    );
  };

  const progress = useMemo(() => 23840 / 100000, []);

  return (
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
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.carousel}
          onScroll={({ nativeEvent }) => {
            const index = Math.round(nativeEvent.contentOffset.x / 280);
            setSelectedCard(index);
          }}
          renderItem={({ item }) => (
            <View style={[styles.card, { backgroundColor: item.color }]}> 
              <View style={styles.cardHeader}>
                <ThemedText style={styles.cardBank}>{item.bank}</ThemedText>
                <ThemedText style={styles.cardNetwork}>{item.network}</ThemedText>
              </View>

              <ThemedText style={styles.cardNum}>{item.masked}</ThemedText>

              <View style={styles.cardFooter}>
                <View>
                  <ThemedText style={styles.cardLabel}>Card holder</ThemedText>
                  <ThemedText style={styles.cardValue}>{item.holder}</ThemedText>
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

      <Pressable style={styles.addButton}>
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

        <View style={styles.toggleRow}>
          <ThemedText style={styles.toggleLabel}>Contactless payments</ThemedText>
          <Switch
            value={current.contactlessEnabled}
            onValueChange={() => toggleContactless(selectedCard)}
            thumbColor={current.contactlessEnabled ? GOLD : 'rgba(255,255,255,0.5)'}
            trackColor={{ false: 'rgba(255,255,255,0.15)', true: 'rgba(255,215,0,0.35)' }}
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
