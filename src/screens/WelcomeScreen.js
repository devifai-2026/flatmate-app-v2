import React, { useRef, useState } from 'react';
import { View, Text, Dimensions, FlatList, TouchableOpacity, ImageBackground, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Rect, Path, G, Ellipse, Line, Text as SvgText } from 'react-native-svg';
import { COLORS } from '../utils/constants';

const { width, height } = Dimensions.get('window');

const BG_IMAGES = [
  'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&q=80',
  'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&q=80',
  'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&q=80',
];

/* ── SVG Illustrations ── */

function IllustrationOne() {
  // Apartment building with magnifying glass
  return (
    <Svg viewBox="0 0 280 280" width={240} height={240}>
      {/* Building */}
      <Rect x="60" y="70" width="160" height="170" rx="6" fill="#fff" opacity="0.95" />
      <Path d="M50 73 L140 30 L230 73" fill="none" stroke="#fff" strokeWidth="2" opacity="0.8" />
      {/* Windows */}
      {[0,1,2].map(r => [0,1,2].map(c => (
        <G key={`${r}${c}`}>
          <Rect x={82 + c * 50} y={85 + r * 50} width="30" height="32" rx="4" fill={['#FFF8E1','#E8F5E9','#E3F2FD','#FCE4EC','#FFF3E0','#F3E5F5','#E0F7FA','#FFF8E1','#E8F5E9'][r*3+c]} opacity="0.9" />
          <Line x1={82 + c * 50 + 15} y1={85 + r * 50} x2={82 + c * 50 + 15} y2={85 + r * 50 + 32} stroke="#fff" strokeWidth="0.5" opacity="0.5" />
        </G>
      )))}
      {/* Door */}
      <Rect x="120" y="210" width="40" height="30" rx="4" fill="#FF1351" opacity="0.15" />
      <Circle cx="150" cy="228" r="2.5" fill="#fff" opacity="0.6" />
      {/* Magnifying glass */}
      <G transform="translate(200, 55)">
        <Circle r="20" fill="#fff" opacity="0.2" />
        <Circle r="14" fill="none" stroke="#fff" strokeWidth="3" />
        <Line x1="10" y1="10" x2="20" y2="20" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      </G>
      {/* Stars */}
      <Circle cx="45" cy="50" r="3" fill="#fff" opacity="0.4" />
      <Circle cx="240" cy="100" r="2" fill="#fff" opacity="0.3" />
      <Circle cx="35" cy="180" r="2.5" fill="#fff" opacity="0.35" />
    </Svg>
  );
}

function IllustrationTwo() {
  // People matching with hearts
  return (
    <Svg viewBox="0 0 280 280" width={240} height={240}>
      {/* Person 1 */}
      <G transform="translate(80, 120)">
        <Circle cy="-20" r="18" fill="#fff" opacity="0.9" />
        <Rect x="-22" y="2" width="44" height="50" rx="12" fill="#fff" opacity="0.85" />
        <Circle cy="-20" r="12" fill="#FFDAB9" opacity="0.7" />
        <Ellipse cy="-26" rx="10" ry="6" fill="#FF1351" opacity="0.3" />
      </G>
      {/* Person 2 */}
      <G transform="translate(200, 120)">
        <Circle cy="-20" r="18" fill="#fff" opacity="0.9" />
        <Rect x="-22" y="2" width="44" height="50" rx="12" fill="#fff" opacity="0.85" />
        <Circle cy="-20" r="12" fill="#FFDAB9" opacity="0.7" />
        <Ellipse cy="-26" rx="10" ry="6" fill="#FF4D7A" opacity="0.3" />
      </G>
      {/* Connection line */}
      <Line x1="102" y1="125" x2="178" y2="125" stroke="#fff" strokeWidth="2" strokeDasharray="6" opacity="0.4" />
      {/* Heart */}
      <Path d="M131 90 C131 80,140 77,145 84 C150 77,159 80,159 90 C159 102,145 112,145 112 C145 112,131 102,131 90Z" fill="#fff" opacity="0.9" />
      {/* Match badge */}
      <Rect x="105" y="185" width="70" height="28" rx="14" fill="#fff" opacity="0.9" />
      <SvgText x="140" y="204" textAnchor="middle" fill="#FF1351" fontSize="12" fontWeight="800">92% Match</SvgText>
      {/* Sparkles */}
      {[[50,60],[230,70],[40,200],[245,190],[140,40]].map(([x,y], i) => (
        <G key={i} transform={`translate(${x},${y})`}>
          <Line x1="0" y1="-5" x2="0" y2="5" stroke="#fff" strokeWidth="1.5" opacity="0.5" strokeLinecap="round" />
          <Line x1="-5" y1="0" x2="5" y2="0" stroke="#fff" strokeWidth="1.5" opacity="0.5" strokeLinecap="round" />
        </G>
      ))}
    </Svg>
  );
}

function IllustrationThree() {
  // Shield + chat + free badge
  return (
    <Svg viewBox="0 0 280 280" width={240} height={240}>
      {/* Shield */}
      <G transform="translate(140, 100)">
        <Path d="M0 -50 L40 -30 L40 10 C40 40 20 55 0 60 C-20 55 -40 40 -40 10 L-40 -30 Z" fill="#fff" opacity="0.2" />
        <Path d="M0 -50 L40 -30 L40 10 C40 40 20 55 0 60 C-20 55 -40 40 -40 10 L-40 -30 Z" fill="none" stroke="#fff" strokeWidth="2" opacity="0.7" />
        <Path d="M-12 5 L-4 14 L16 -8" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" opacity="0.9" />
      </G>
      {/* Chat bubble left */}
      <G transform="translate(45, 185)">
        <Rect x="0" y="0" width="65" height="28" rx="10" fill="#fff" opacity="0.85" />
        <Path d="M20 28 L16 36 L26 28" fill="#fff" opacity="0.85" />
        <Circle cx="18" cy="14" r="3" fill="#FF1351" opacity="0.4" />
        <Circle cx="30" cy="14" r="3" fill="#FF1351" opacity="0.3" />
        <Circle cx="42" cy="14" r="3" fill="#FF1351" opacity="0.2" />
      </G>
      {/* Chat bubble right */}
      <G transform="translate(170, 175)">
        <Rect x="0" y="0" width="65" height="28" rx="10" fill="#fff" opacity="0.6" />
        <Path d="M45 28 L49 36 L39 28" fill="#fff" opacity="0.6" />
      </G>
      {/* Free badge */}
      <Rect x="95" y="235" width="90" height="30" rx="15" fill="#fff" opacity="0.9" />
      <SvgText x="140" y="255" textAnchor="middle" fill="#FF1351" fontSize="12" fontWeight="800">100% FREE</SvgText>
      {/* Floating circles */}
      <Circle cx="50" cy="60" r="12" fill="#fff" opacity="0.1" />
      <Circle cx="235" cy="80" r="8" fill="#fff" opacity="0.1" />
      <Circle cx="260" cy="220" r="15" fill="#fff" opacity="0.08" />
    </Svg>
  );
}

const SLIDES = [
  {
    title: 'Find Your\nPerfect Room',
    subtitle: '5,000+ verified rooms across 50+ cities.\nSearch by location, budget & amenities.',
    stats: [
      { icon: 'home', value: '5,000+', label: 'Rooms' },
      { icon: 'location', value: '50+', label: 'Cities' },
    ],
    Illustration: IllustrationOne,
    bg: BG_IMAGES[0],
    gradient: [COLORS.primary + 'E8', COLORS.primaryDark + 'F0', '#8B1A3A'],
  },
  {
    title: 'Smart Roommate\nMatching',
    subtitle: 'AI-powered compatibility scoring based on\nlifestyle, budget & personality.',
    stats: [
      { icon: 'people', value: '10,000+', label: 'Users' },
      { icon: 'sparkles', value: '25,000+', label: 'Matches' },
    ],
    Illustration: IllustrationTwo,
    bg: BG_IMAGES[1],
    gradient: ['#C62368', COLORS.primary + 'F0', COLORS.primaryDark + 'E8'],
  },
  {
    title: 'Secure, Free\n& Verified',
    subtitle: 'Verified profiles, encrypted chat &\nabsolutely zero brokerage.',
    stats: [
      { icon: 'shield-checkmark', value: '100%', label: 'Verified' },
      { icon: 'cash', value: '₹0', label: 'Brokerage' },
    ],
    Illustration: IllustrationThree,
    bg: BG_IMAGES[2],
    gradient: [COLORS.primaryDark + 'E8', '#9B1B4A', COLORS.primary + 'E8'],
  },
];

export default function WelcomeScreen({ onDone }) {
  const flatListRef = useRef(null);
  const scrollX = useRef(new Animated.Value(0)).current;
  const [currentIndex, setCurrentIndex] = useState(0);

  const onViewRef = useRef(({ viewableItems }) => {
    if (viewableItems?.[0]) setCurrentIndex(viewableItems[0].index);
  });
  const viewConfigRef = useRef({ viewAreaCoveragePercentThreshold: 50 });

  const goNext = () => {
    if (currentIndex < SLIDES.length - 1) {
      flatListRef.current?.scrollToIndex({ index: currentIndex + 1, animated: true });
    } else {
      onDone();
    }
  };

  const renderSlide = ({ item, index }) => {
    const { title, subtitle, stats, Illustration, bg, gradient } = item;
    return (
      <View style={{ width, height }}>
        <ImageBackground source={{ uri: bg }} style={{ flex: 1 }} resizeMode="cover">
          <LinearGradient colors={gradient} start={{ x: 0, y: 0 }} end={{ x: 0.5, y: 1 }} style={{ flex: 1 }}>
            {/* Floating decorative circles */}
            <View style={{ position: 'absolute', top: 60, right: -30, width: 120, height: 120, borderRadius: 60, backgroundColor: '#ffffff08' }} />
            <View style={{ position: 'absolute', bottom: 200, left: -40, width: 100, height: 100, borderRadius: 50, backgroundColor: '#ffffff06' }} />
            <View style={{ position: 'absolute', top: height * 0.35, right: 30, width: 60, height: 60, borderRadius: 30, backgroundColor: '#ffffff05' }} />

            {/* Skip */}
            {currentIndex < SLIDES.length - 1 && (
              <TouchableOpacity onPress={onDone} activeOpacity={0.7}
                style={{ position: 'absolute', top: 60, right: 24, zIndex: 10, backgroundColor: '#ffffff15', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: '#ffffff20' }}>
                <Text style={{ color: '#fff', fontSize: 13, fontWeight: '600' }}>Skip</Text>
              </TouchableOpacity>
            )}

            {/* Content */}
            <View style={{ flex: 1, justifyContent: 'space-between', paddingTop: height * 0.12, paddingBottom: 50 }}>
              {/* Illustration area */}
              <View style={{ alignItems: 'center', paddingTop: 20 }}>
                <Illustration />
              </View>

              {/* Text + controls */}
              <View style={{ paddingHorizontal: 28 }}>
                {/* Title */}
                <Text style={{ fontSize: 36, fontWeight: '900', color: '#fff', lineHeight: 44, letterSpacing: -1, marginBottom: 14 }}>{title}</Text>
                <Text style={{ fontSize: 15, color: '#ffffffBB', lineHeight: 22, marginBottom: 24 }}>{subtitle}</Text>

                {/* Stats row */}
                <View style={{ flexDirection: 'row', marginBottom: 36 }}>
                  {stats.map((s, i) => (
                    <View key={i} style={{ flexDirection: 'row', alignItems: 'center', marginRight: 24 }}>
                      <View style={{ width: 40, height: 40, borderRadius: 13, backgroundColor: '#ffffff15', alignItems: 'center', justifyContent: 'center', marginRight: 10, borderWidth: 1, borderColor: '#ffffff15' }}>
                        <Ionicons name={s.icon} size={18} color="#fff" />
                      </View>
                      <View>
                        <Text style={{ fontSize: 18, fontWeight: '800', color: '#fff' }}>{s.value}</Text>
                        <Text style={{ fontSize: 11, color: '#ffffffAA', fontWeight: '500' }}>{s.label}</Text>
                      </View>
                    </View>
                  ))}
                </View>

                {/* Dots + Button */}
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  {/* Dots */}
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    {SLIDES.map((_, i) => {
                      const inputRange = [(i - 1) * width, i * width, (i + 1) * width];
                      const dotWidth = scrollX.interpolate({ inputRange, outputRange: [8, 28, 8], extrapolate: 'clamp' });
                      const dotOpacity = scrollX.interpolate({ inputRange, outputRange: [0.3, 1, 0.3], extrapolate: 'clamp' });
                      return (
                        <Animated.View key={i} style={{ width: dotWidth, height: 8, borderRadius: 4, backgroundColor: '#fff', opacity: dotOpacity, marginRight: 6 }} />
                      );
                    })}
                  </View>

                  {/* Button */}
                  <TouchableOpacity onPress={goNext} activeOpacity={0.85}
                    style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', height: 56, paddingHorizontal: currentIndex === SLIDES.length - 1 ? 28 : 20, borderRadius: 28, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 12, elevation: 6 }}>
                    {currentIndex === SLIDES.length - 1 ? (
                      <>
                        <Text style={{ fontSize: 16, fontWeight: '800', color: COLORS.primary, marginRight: 8 }}>Get Started</Text>
                        <Ionicons name="arrow-forward" size={20} color={COLORS.primary} />
                      </>
                    ) : (
                      <Ionicons name="arrow-forward" size={22} color={COLORS.primary} />
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </LinearGradient>
        </ImageBackground>
      </View>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <Animated.FlatList
        ref={flatListRef}
        data={SLIDES}
        keyExtractor={(_, i) => String(i)}
        renderItem={renderSlide}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        bounces={false}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], { useNativeDriver: false })}
        scrollEventThrottle={16}
        onViewableItemsChanged={onViewRef.current}
        viewabilityConfig={viewConfigRef.current}
      />
    </View>
  );
}
