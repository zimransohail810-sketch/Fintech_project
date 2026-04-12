import { useRef, useState } from 'react';
import { useRouter } from 'expo-router';
import {
  FlatList,
  ListRenderItem,
  NativeScrollEvent,
  NativeSyntheticEvent,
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

  const goToSlide = (index: number) => {
    if (flatListRef.current) {
      flatListRef.current.scrollToIndex({ index, animated: true });
    }
    setActiveIndex(index);
  };

  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const scrollPos = event.nativeEvent.contentOffset.x;
    const newIndex = Math.round(scrollPos / width);
    if (newIndex !== activeIndex) {
      setActiveIndex(newIndex);
    }
  };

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
        onScroll={onScroll}
        scrollEventThrottle={16}
        onMomentumScrollEnd={onScroll}
        decelerationRate="fast"
      />

      <View style={styles.dotsContainer}>
        {slides.map((_, index) => (
          <Pressable
            key={index}
            onPress={() => goToSlide(index)}
            style={styles.dotWrapper}
          >
            <View
              style={[
                styles.dot,
                index === activeIndex && styles.activeDot,
              ]}
            />
          </Pressable>
        ))}
      </View>

      {activeIndex === slides.length - 1 && (
        <View style={styles.buttonWrapper} pointerEvents="box-none">
          <Pressable style={styles.button} onPress={() => router.push('/login')}>
            <ThemedText type="defaultSemiBold">Get Started</ThemedText>
          </Pressable>
        </View>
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
    paddingVertical: 16,
  },
  dotWrapper: {
    padding: 8,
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
  buttonWrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 32,
    alignItems: 'center',
    zIndex: 99,
  },
  button: {
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 24,
    backgroundColor: '#FFD700',
  },
});
