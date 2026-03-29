export const API_URL = 'https://justflatmate.in/api';
export const SOCKET_URL = 'https://justflatmate.in';
export const IMGBB_API_KEY = 'c9b3274f0ab709f131752ec398a9f041';
export const RAZORPAY_KEY_ID = 'rzp_test_SG44kbdRqtUqN8';
export const MAPBOX_TOKEN = 'pk.eyJ1IjoiYWJoaWplZXRzYWxnYXIiLCJhIjoiY21uYWQ3bHNzMGdkajJwc2g3bTlrbHp5eCJ9.4zkAnhb6Q1Z5E_r6_6dwyA';

export const COLORS = {
  primary: '#FF1351',
  primaryDark: '#D9103F',
  primaryLight: '#FF4D7A',
  secondary: '#2D2D2D',
  surface: '#FDF8F4',
  dark: '#2D2D2D',
  muted: '#7A7A7A',
  white: '#FFFFFF',
  border: '#E5E7EB',
  error: '#EF4444',
  success: '#22C55E',
};

export const FONTS = {
  regular: { fontSize: 14, color: COLORS.dark },
  bold: { fontSize: 14, fontWeight: '700', color: COLORS.dark },
  small: { fontSize: 12, color: COLORS.muted },
  title: { fontSize: 20, fontWeight: '800', color: COLORS.dark },
  heading: { fontSize: 16, fontWeight: '700', color: COLORS.dark },
};

export const USER_TYPES = [
  { id: 'seeker', label: 'Looking for Room/Flatmate', icon: '🔍' },
  { id: 'flat-owner', label: 'I have a Room/Flat', icon: '🏠' },
  { id: 'pg-owner', label: 'I own a PG', icon: '🏢' },
];

export const LIFESTYLE_TAGS = [
  { id: 'night-owl', emoji: '🦉', label: 'Night Owl' },
  { id: 'early-bird', emoji: '🐦', label: 'Early Bird' },
  { id: 'studious', emoji: '📚', label: 'Studious' },
  { id: 'fitness-freak', emoji: '💪', label: 'Fitness' },
  { id: 'sporty', emoji: '⚽', label: 'Sporty' },
  { id: 'wanderer', emoji: '🏔️', label: 'Wanderer' },
  { id: 'party-lover', emoji: '🎉', label: 'Party' },
  { id: 'pet-lover', emoji: '🐾', label: 'Pet Lover' },
  { id: 'vegan', emoji: '🌿', label: 'Vegan' },
  { id: 'non-alcoholic', emoji: '🍷', label: 'Non-Drinker' },
  { id: 'music-lover', emoji: '🎧', label: 'Music' },
  { id: 'non-smoker', emoji: '🚭', label: 'Non-Smoker' },
  { id: 'foodie', emoji: '🍽️', label: 'Foodie' },
  { id: 'gamer', emoji: '🎮', label: 'Gamer' },
  { id: 'workaholic', emoji: '💻', label: 'Workaholic' },
  { id: 'spiritual', emoji: '🧘', label: 'Spiritual' },
];

// ── Filter options (matching web) ──

export const AMENITIES = [
  'wifi', 'ac', 'parking', 'laundry', 'kitchen', 'gym',
  'power-backup', 'water-supply', 'security', 'cctv',
  'lift', 'fridge', 'geyser', 'tv', 'wardrobe', 'attached-bathroom',
];

export const ROOM_TYPES = ['1rk', '1bhk', '2bhk', '3bhk', '4bhk+', 'single-room', 'shared-room'];
export const FURNISHING = ['fully-furnished', 'semi-furnished', 'unfurnished'];
export const PARKING_OPTIONS = ['none', 'bike', 'car', 'both'];
export const PREFERRED_TENANT = ['any', 'male', 'female', 'family', 'students', 'working-professionals'];
export const SHARING_TYPES = ['single', 'double', 'triple', 'any'];
export const GENDER_OPTIONS = ['male', 'female', 'unisex'];
export const MEAL_TYPES = ['veg', 'non-veg', 'both'];
export const FOOD_PREFERENCES = ['any', 'veg', 'non-veg', 'egg', 'vegan'];
export const RELIGIONS = ['no-preference', 'hindu', 'muslim', 'christian', 'sikh', 'jain', 'buddhist', 'other'];
export const OCCUPATIONS = ['student', 'working-professional', 'freelancer', 'business', 'other'];
export const SCHEDULES = ['early-bird', 'night-owl', 'flexible'];
export const CLEANLINESS = ['very-clean', 'moderate', 'relaxed'];
export const REQUIREMENT_TYPES = ['room', 'flatmate', 'pg'];

export const DEFAULT_AVATAR = 'https://ui-avatars.com/api/?background=FF1351&color=fff&bold=true&size=100';
export const getAvatar = (id, img) => {
  if (!img) return `${DEFAULT_AVATAR}&name=${id || 'U'}`;
  if (img.includes('dicebear.com') && img.includes('/svg?')) return img.replace('/svg?', '/png?');
  return img;
};
