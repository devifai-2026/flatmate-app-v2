import React from 'react';
import Svg, { Path, Circle, Rect, Line } from 'react-native-svg';

// Custom SVG icons for amenities that don't have good Ionicons equivalents

export const TapIcon = ({ size = 20, color = '#06B6D4' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M12 2C12 2 12 8 12 8" stroke={color} strokeWidth="2" strokeLinecap="round" />
    <Path d="M7 8H17C17 8 18 8 18 9V11C18 12.1 17.1 13 16 13H14" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <Path d="M12 8V13" stroke={color} strokeWidth="2" strokeLinecap="round" />
    <Path d="M10 13H14C14 13 14 15 12 17C10 19 10 21 10 21" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <Circle cx="12" cy="21" r="1" fill={color} />
    <Circle cx="11" cy="19" r="0.5" fill={color} />
  </Svg>
);

export const BathtubIcon = ({ size = 20, color = '#0284C7' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M4 12H20V16C20 18.21 18.21 20 16 20H8C5.79 20 4 18.21 4 16V12Z" stroke={color} strokeWidth="2" strokeLinejoin="round" />
    <Path d="M6 20V22" stroke={color} strokeWidth="2" strokeLinecap="round" />
    <Path d="M18 20V22" stroke={color} strokeWidth="2" strokeLinecap="round" />
    <Path d="M4 12V5C4 3.9 4.9 3 6 3H7C8.1 3 9 3.9 9 5V12" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <Path d="M9 7H7" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
  </Svg>
);

export const PowerBackupIcon = ({ size = 20, color = '#EAB308' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect x="6" y="4" width="12" height="16" rx="2" stroke={color} strokeWidth="2" />
    <Path d="M10 4V2" stroke={color} strokeWidth="2" strokeLinecap="round" />
    <Path d="M14 4V2" stroke={color} strokeWidth="2" strokeLinecap="round" />
    <Path d="M13 9L11 13H14L11 17" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill={color} fillOpacity="0.2" />
  </Svg>
);

export const FridgeIcon = ({ size = 20, color = '#14B8A6' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect x="5" y="2" width="14" height="20" rx="2" stroke={color} strokeWidth="2" />
    <Line x1="5" y1="10" x2="19" y2="10" stroke={color} strokeWidth="2" />
    <Line x1="9" y1="6" x2="9" y2="8" stroke={color} strokeWidth="2" strokeLinecap="round" />
    <Line x1="9" y1="13" x2="9" y2="16" stroke={color} strokeWidth="2" strokeLinecap="round" />
  </Svg>
);

export const WardrobeIcon = ({ size = 20, color = '#A855F7' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect x="3" y="3" width="18" height="18" rx="2" stroke={color} strokeWidth="2" />
    <Line x1="12" y1="3" x2="12" y2="21" stroke={color} strokeWidth="2" />
    <Line x1="9" y1="10" x2="9" y2="14" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
    <Line x1="15" y1="10" x2="15" y2="14" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
  </Svg>
);

export const LiftIcon = ({ size = 20, color = '#78716C' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect x="4" y="2" width="16" height="20" rx="2" stroke={color} strokeWidth="2" />
    <Line x1="12" y1="2" x2="12" y2="22" stroke={color} strokeWidth="1.5" />
    <Path d="M8 8L10 5L12 8" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <Path d="M12 16L14 19L16 16" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

export const CCTVIcon = ({ size = 20, color = '#EF4444' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M3 8H15C16.1 8 17 8.9 17 10V16C17 17.1 16.1 18 15 18H5C3.9 18 3 17.1 3 16V8Z" stroke={color} strokeWidth="2" strokeLinejoin="round" />
    <Path d="M17 11L21 9V17L17 15" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <Circle cx="8" cy="5" r="2" stroke={color} strokeWidth="1.5" />
    <Line x1="8" y1="7" x2="8" y2="8" stroke={color} strokeWidth="1.5" />
  </Svg>
);

export const GeyserIcon = ({ size = 20, color = '#F97316' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect x="6" y="4" width="12" height="14" rx="2" stroke={color} strokeWidth="2" />
    <Circle cx="12" cy="11" r="3" stroke={color} strokeWidth="1.5" />
    <Path d="M10 20H14" stroke={color} strokeWidth="2" strokeLinecap="round" />
    <Path d="M12 18V20" stroke={color} strokeWidth="2" strokeLinecap="round" />
    <Path d="M11 2V4" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
    <Path d="M13 2V4" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
  </Svg>
);
