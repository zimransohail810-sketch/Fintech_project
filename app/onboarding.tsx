import { useRef, useState } from 'react';
import { useRouter } from 'expo-router';
import {
  FlatList,
  ListRenderItem,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

type Slide = {
  key: string;
  icon: keyof typeof MaterialCommunityIcons['glyphMap'];
  title: string;
  subtitle: string;
};

const slides: Slide[] = [
  {
    key: 'pay',
    icon: 'qrcode-scan',
    title: 'Pay Instantly',
    subtitle: 'Tap your phone or scan a QR to pay anywhere',
  },
  {
    key: 'cards',
    icon: 'credit-card-multiple',
    title: 'All Your Cards',
    subtitle: 'Link HBL, Meezan, UBL and more in one place',
  },
  {
    key: 'secure',
    icon: 'shield-lock',
    title: '100% Secure',
    subtitle: 'Biometric authentication and encrypted transactions',
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const flatListRef = useRef<FlatList<Slide>>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: { index: number | null }[] }) => {
    const index = viewableItems[0]?.index;
    if (typeof index === 'number') {
      setActiveIndex(index);
    }
  }).current;

  const viewabilityConfig = useRef({ viewAreaCoveragePercentThreshold: 50 }).current;

  const renderItem: ListRenderItem<Slide> = ({ item }) => (
    <View style={[styles.slide, { width }]}> 
      <View style={styles.iconBackground}>
        <MaterialCommunityIcons name={item.icon} size={72} color="#FFD700" />
      </View>
      <ThemedText type="title" style={styles.slideTitle}>
        {item.title}
      </ThemedText>
      <ThemedText style={styles.slideSubtitle}>{item.subtitle}</ThemedText>
    </View>
  );

  return (
    <ThemedView style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={slides}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.key}
        renderItem={renderItem}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
      />

      <View style={styles.dotsContainer}>
        {slides.map((_, index) => (
          <View
            key={index}
            style={[
              styles.dot,
              index === activeIndex && styles.activeDot,
            ]}
          />
        ))}
      </View>

      {activeIndex === slides.length - 1 && (
        <Pressable style={styles.button} onPress={() => router.push('/login')}>
          <ThemedText type="defaultSemiBold">Get Started</ThemedText>
        </Pressable>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D0D0D',
    paddingTop: 64,
    paddingBottom: 32,
  },
  slide: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  iconBackground: {
    width: 120,
    height: 120,
    borderRadius: 64,
    borderWidth: 2,
    borderColor: '#FFD700',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  slideTitle: {
    color: '#FFD700',
    textAlign: 'center',
    marginBottom: 12,
  },
  slideSubtitle: {
    color: '#FFD700',
    textAlign: 'center',
    fontSize: 16,
    lineHeight: 22,
  },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginTop: 32,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#4A4A4A',
  },
  activeDot: {
    backgroundColor: '#FFD700',
  },
  button: {
    marginTop: 32,
    alignSelf: 'center',
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 24,
    backgroundColor: '#FFD700',
  },
});
