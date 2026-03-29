import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing } from 'react-native';
import Svg, {
  Defs, LinearGradient, Stop, Filter, Rect, Circle, Ellipse,
  Line, Path, G, Text as SvgText,
} from 'react-native-svg';

const AnimatedG = Animated.createAnimatedComponent(G);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedRect = Animated.createAnimatedComponent(Rect);

const PR = '#FF1351';
const AC = '#FF4D7A';

export default function HeroApartment() {
  const [scene, setScene] = useState(0);
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const floatAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Cycle scenes
  useEffect(() => {
    const t = setInterval(() => {
      Animated.timing(fadeAnim, { toValue: 0, duration: 300, useNativeDriver: true }).start(() => {
        setScene((v) => (v + 1) % 5);
        Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }).start();
      });
    }, 4000);
    return () => clearInterval(t);
  }, []);

  // Float animation for clouds
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, { toValue: 8, duration: 3000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(floatAnim, { toValue: 0, duration: 3000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    ).start();
  }, []);

  // Pulse for badge
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.05, duration: 1200, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1200, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const labels = ['Finding Rooms', 'Finding PGs', 'Finding Roommates', 'Creating Team', 'Matched!'];
  const colors = [PR, AC, PR, AC, PR];
  const warmHues = ['#FFF8E1', '#E8F5E9', '#E3F2FD', '#FCE4EC', '#FFF3E0', '#F3E5F5'];

  const renderWindows = () => {
    const windows = [];
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 3; col++) {
        const idx = row * 3 + col;
        const wx = 124 + col * 78;
        const wy = 115 + row * 90;
        const isLit = scene >= 1;

        windows.push(
          <G key={idx}>
            <Rect x={wx} y={wy} width="48" height="52" rx="3" fill="#FAFAFA" stroke="#D1D5DB" strokeWidth="0.8" />
            <Rect x={wx + 2} y={wy + 2} width="44" height="48" rx="2" fill={isLit ? warmHues[idx] : '#F0F4F8'} opacity={isLit ? 0.9 : 1} />
            <Line x1={wx + 24} y1={wy + 2} x2={wx + 24} y2={wy + 50} stroke="#D1D5DB" strokeWidth="0.6" />
            <Line x1={wx + 2} y1={wy + 26} x2={wx + 46} y2={wy + 26} stroke="#D1D5DB" strokeWidth="0.6" />
            <Rect x={wx - 2} y={wy + 52} width="52" height="4" rx="1" fill="#E0E0E0" />
            {/* Curtains */}
            <Path d={`M${wx + 3} ${wy + 3} Q${wx + 12} ${wy + 15} ${wx + 3} ${wy + 25}`} fill={PR} opacity="0.04" />
            <Path d={`M${wx + 45} ${wy + 3} Q${wx + 36} ${wy + 15} ${wx + 45} ${wy + 25}`} fill={PR} opacity="0.04" />

            {/* Person silhouettes in windows for scene 2+ */}
            {scene >= 2 && [0, 2, 3, 5].includes(idx) && (
              <G>
                <Circle cx={wx + 24} cy={wy + 18} r="5" fill="#455A64" opacity="0.25" />
                <Rect x={wx + 19} y={wy + 24} width="10" height="14" rx="3" fill="#455A64" opacity="0.2" />
              </G>
            )}
          </G>
        );
      }
    }
    return windows;
  };

  const renderScene0 = () => (
    <G>
      {/* Magnifying glass at center window */}
      <G transform="translate(226, 167)">
        <Circle r="18" fill="white" opacity="0.9" />
        <Circle r="10" fill="none" stroke={PR} strokeWidth="2.5" />
        <Line x1="7" y1="7" x2="14" y2="14" stroke={PR} strokeWidth="2.5" strokeLinecap="round" />
        <Circle cx="-2" cy="-2" r="2" fill={PR} opacity="0.6" />
      </G>
      {/* Dashed search box around target window */}
      <Rect x="170" y="111" width="56" height="58" rx="6" fill="none" stroke={PR} strokeWidth="2" strokeDasharray="4" opacity="0.4" />
    </G>
  );

  const renderScene1 = () => {
    const iconLabels = ['Bed', 'Meals', 'WiFi', 'AC', 'Bath', 'Safe'];
    const labelColors = [AC, PR, AC, PR, AC, PR];
    return (
      <G>
        {[0, 1].map(row => [0, 1, 2].map(col => {
          const idx = row * 3 + col;
          const cx = 124 + col * 78 + 24;
          const cy = 115 + row * 90 + 22;
          return (
            <G key={`pg-${idx}`}>
              {idx === 0 && <G><Rect x={cx - 9} y={cy - 2} width="18" height="8" rx="2" fill="#8D6E63" opacity="0.5" /><Rect x={cx - 10} y={cy + 5} width="20" height="3" rx="1.5" fill="#8D6E63" opacity="0.35" /><Ellipse cx={cx - 5} cy={cy - 4} rx="4" ry="3" fill="#8D6E63" opacity="0.3" /></G>}
              {idx === 1 && <G><Circle cx={cx} cy={cy} r="8" fill="none" stroke={AC} strokeWidth="1.5" opacity="0.5" /><Circle cx={cx} cy={cy} r="4" fill={AC} opacity="0.15" /></G>}
              {idx === 2 && <G><Circle cx={cx} cy={cy + 4} r="2" fill={AC} opacity="0.5" /><Path d={`M${cx - 6} ${cy - 2} Q${cx} ${cy - 7} ${cx + 6} ${cy - 2}`} fill="none" stroke={AC} strokeWidth="1.5" strokeLinecap="round" opacity="0.4" /><Path d={`M${cx - 10} ${cy - 6} Q${cx} ${cy - 13} ${cx + 10} ${cy - 6}`} fill="none" stroke={AC} strokeWidth="1.5" strokeLinecap="round" opacity="0.3" /></G>}
              {idx === 3 && <G><Line x1={cx} y1={cy - 8} x2={cx} y2={cy + 8} stroke={PR} strokeWidth="1.5" strokeLinecap="round" opacity="0.4" /><Line x1={cx - 7} y1={cy - 4} x2={cx + 7} y2={cy + 4} stroke={PR} strokeWidth="1.5" strokeLinecap="round" opacity="0.4" /><Circle cx={cx} cy={cy} r="2" fill={PR} opacity="0.3" /></G>}
              {idx === 4 && <G><Rect x={cx - 1} y={cy - 10} width="2" height="10" rx="1" fill={AC} opacity="0.4" /><Circle cx={cx} cy={cy - 10} r="4" fill="none" stroke={AC} strokeWidth="1.5" opacity="0.4" /></G>}
              {idx === 5 && <G><Path d={`M${cx} ${cy - 10} L${cx + 9} ${cy - 5} L${cx + 9} ${cy + 2} C${cx + 9} ${cy + 8} ${cx + 4} ${cy + 12} ${cx} ${cy + 13} C${cx - 4} ${cy + 12} ${cx - 9} ${cy + 8} ${cx - 9} ${cy + 2} L${cx - 9} ${cy - 5} Z`} fill={PR} opacity="0.15" stroke={PR} strokeWidth="1" /><Path d={`M${cx - 3} ${cy} L${cx - 1} ${cy + 3} L${cx + 4} ${cy - 3}`} fill="none" stroke={PR} strokeWidth="1.5" strokeLinecap="round" opacity="0.5" /></G>}
              <SvgText x={cx} y={cy + 20} textAnchor="middle" fill={labelColors[idx]} fontSize="6" fontWeight="600" opacity="0.7">{iconLabels[idx]}</SvgText>
            </G>
          );
        }))}
      </G>
    );
  };

  const renderScene2 = () => (
    <G>
      <G>
        <Rect x="125" y="96" width="80" height="22" rx="8" fill="white" />
        <Path d="M148 118 L145 125 L153 118" fill="white" />
        <SvgText x="165" y="111" textAnchor="middle" fill="#455A64" fontSize="6.5" fontWeight="500">Room available?</SvgText>
      </G>
      <G>
        <Rect x="256" y="96" width="88" height="22" rx="8" fill={PR} />
        <Path d="M304 118 L307 125 L299 118" fill={PR} />
        <SvgText x="300" y="111" textAnchor="middle" fill="white" fontSize="6.5" fontWeight="500">Yes! Near metro</SvgText>
      </G>
      <G>
        <Rect x="120" y="186" width="78" height="22" rx="8" fill="white" />
        <Path d="M148 208 L145 215 L153 208" fill="white" />
        <SvgText x="159" y="201" textAnchor="middle" fill="#455A64" fontSize="6.5" fontWeight="500">Budget 12k ok?</SvgText>
      </G>
      <G>
        <Rect x="253" y="186" width="96" height="22" rx="8" fill={AC} />
        <Path d="M304 208 L307 215 L299 208" fill={AC} />
        <SvgText x="301" y="201" textAnchor="middle" fill="white" fontSize="6.5" fontWeight="500">Perfect, let's connect!</SvgText>
      </G>
    </G>
  );

  const renderPerson = (x, y, color) => (
    <G transform={`translate(${x},${y})`}>
      <Circle cx="0" cy="-18" r="8" fill="#FFDAB9" />
      <Ellipse cx="0" cy="-22" rx="8" ry="5" fill={color} opacity="0.6" />
      <Path d="M-8,0 Q-10,-12 0,-10 Q10,-12 8,0 Z" fill={color} />
      <Path d="M-8,-6 L-14,2" stroke={color} strokeWidth="2.5" strokeLinecap="round" fill="none" />
      <Path d="M8,-6 L14,2" stroke={color} strokeWidth="2.5" strokeLinecap="round" fill="none" />
      <Line x1="-3" y1="0" x2="-5" y2="14" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
      <Line x1="3" y1="0" x2="5" y2="14" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
    </G>
  );

  const renderScene3 = () => (
    <G>
      {renderPerson(60, 380, PR)}
      {renderPerson(120, 385, AC)}
      {renderPerson(340, 385, AC)}
      {renderPerson(400, 380, PR)}
      <Line x1="78" y1="387" x2="170" y2="387" stroke={PR} strokeWidth="1" strokeDasharray="3" opacity="0.3" />
      <Line x1="383" y1="387" x2="290" y2="387" stroke={AC} strokeWidth="1" strokeDasharray="3" opacity="0.3" />
      <Rect x="190" y="402" width="80" height="22" rx="11" fill={AC} />
      <SvgText x="230" y="417" textAnchor="middle" fill="white" fontSize="9" fontWeight="700">Team of 4!</SvgText>
    </G>
  );

  const renderScene4 = () => (
    <G>
      {renderPerson(190, 380, PR)}
      {renderPerson(270, 380, AC)}
      <Path d="M222 365 C222 358,228 356,232 361 C236 356,242 358,242 365 C242 374,232 380,232 380 C232 380,222 374,222 365Z" fill={PR} />
      <Line x1="202" y1="385" x2="258" y2="385" stroke={AC} strokeWidth="2" strokeDasharray="4" opacity="0.4" />
      <Rect x="185" y="410" width="90" height="24" rx="12" fill={PR} />
      <SvgText x="230" y="426" textAnchor="middle" fill="white" fontSize="10" fontWeight="700">92% Matched!</SvgText>
      {/* Confetti */}
      {[
        { x: 130, y: 80 }, { x: 330, y: 90 }, { x: 110, y: 200 }, { x: 350, y: 190 },
        { x: 160, y: 60 }, { x: 300, y: 70 }, { x: 140, y: 280 }, { x: 320, y: 270 },
      ].map((d, i) => (
        <Rect key={i} x={d.x} y={d.y}
          width={i % 3 === 0 ? 6 : 4} height={i % 3 === 0 ? 3 : 5} rx="1"
          fill={i % 2 === 0 ? PR : AC} opacity="0.6"
        />
      ))}
    </G>
  );

  const sceneRenderers = [renderScene0, renderScene1, renderScene2, renderScene3, renderScene4];

  return (
    <Animated.View style={{ opacity: fadeAnim }}>
      <Svg viewBox="0 0 460 440" width="100%" height="100%">
        <Defs>
          <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor="#EFF6FF" />
            <Stop offset="100%" stopColor="#F8F9FD" />
          </LinearGradient>
          <LinearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor="#FFFFFF" />
            <Stop offset="100%" stopColor="#F8F9FD" />
          </LinearGradient>
        </Defs>

        {/* Sky */}
        <Rect x="0" y="0" width="460" height="440" rx="16" fill="url(#sky)" />

        {/* Clouds */}
        <G>
          <Ellipse cx="80" cy="50" rx="30" ry="12" fill="white" opacity="0.7" />
          <Ellipse cx="65" cy="48" rx="20" ry="10" fill="white" opacity="0.5" />
        </G>
        <G>
          <Ellipse cx="380" cy="35" rx="25" ry="10" fill="white" opacity="0.6" />
          <Ellipse cx="395" cy="33" rx="18" ry="8" fill="white" opacity="0.4" />
        </G>

        {/* Ground */}
        <Rect x="0" y="365" width="460" height="75" fill="#E8F5E9" />
        <Rect x="0" y="365" width="460" height="8" fill="#C8E6C9" opacity="0.5" />
        <Rect x="185" y="365" width="90" height="75" fill="#E0E0E0" opacity="0.4" />
        <Rect x="195" y="365" width="70" height="75" fill="#EEEEEE" opacity="0.3" />

        {/* Building */}
        <G>
          <Rect x="98" y="370" width="264" height="10" rx="5" fill="#1E1E2F" opacity="0.04" />
          <Rect x="100" y="95" width="260" height="275" rx="4" fill="url(#wall)" />
          <Rect x="100" y="95" width="260" height="275" rx="4" stroke="#D1D5DB" strokeWidth="0.5" fill="none" />

          {/* Roof */}
          <Path d="M90 98 L230 38 L370 98 Z" fill="#FF8A80" opacity="0.15" />
          <Path d="M90 98 L230 38 L370 98" fill="none" stroke="#FFAB91" strokeWidth="1.5" />
          <Path d="M130 85 L230 48 L330 85" fill="none" stroke="#FFAB91" strokeWidth="0.5" opacity="0.4" />

          {/* Windows */}
          {renderWindows()}

          {/* Door */}
          <Rect x="198" y="310" width="64" height="60" rx="4" fill="#5D4037" opacity="0.12" />
          <Rect x="202" y="314" width="26" height="52" rx="3" fill="#8D6E63" opacity="0.1" />
          <Rect x="232" y="314" width="26" height="52" rx="3" fill="#8D6E63" opacity="0.1" />
          <Circle cx="226" cy="345" r="3" fill="#BDBDBD" />
          <Rect x="190" y="368" width="80" height="5" rx="2" fill="#E0E0E0" />
          <Rect x="185" y="372" width="90" height="4" rx="2" fill="#EEEEEE" />
        </G>

        {/* Scene-specific content */}
        {sceneRenderers[scene]()}

        {/* Status badge */}
        <G>
          <Rect x="150" y="5" width="160" height="26" rx="13" fill={colors[scene]} />
          {scene < 4 && (
            <G>
              <Circle cx="168" cy="18" r="2" fill="white" opacity="0.7" />
              <Circle cx="175" cy="18" r="2" fill="white" opacity="0.5" />
              <Circle cx="182" cy="18" r="2" fill="white" opacity="0.3" />
            </G>
          )}
          <SvgText x={scene < 4 ? 245 : 230} y="22" textAnchor="middle" fill="white" fontSize="10" fontWeight="700">{labels[scene]}</SvgText>
        </G>
      </Svg>
    </Animated.View>
  );
}
