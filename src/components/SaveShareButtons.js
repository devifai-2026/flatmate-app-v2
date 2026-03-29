import React from 'react';
import { View, TouchableOpacity, Share, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSelector, useDispatch } from 'react-redux';
import Toast from 'react-native-toast-message';
import { toggleSave } from '../redux/slices/wishlistSlice';

export function SaveButton({ itemType, itemId, c, size = 'sm' }) {
  const dispatch = useDispatch();
  const { savedIds } = useSelector((s) => s.wishlist);
  const key = `${itemType}_${itemId}`;
  const isSaved = !!savedIds[key];
  const s = size === 'lg' ? 40 : 32;
  const iconSize = size === 'lg' ? 20 : 16;

  const handleSave = () => {
    dispatch(toggleSave({ itemType, itemId }));
  };

  return (
    <TouchableOpacity onPress={handleSave} activeOpacity={0.7}
      style={{ width: s, height: s, borderRadius: s / 2, backgroundColor: isSaved ? c.primary + '15' : c.card, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: isSaved ? c.primary + '30' : c.border }}>
      <Ionicons name={isSaved ? 'heart' : 'heart-outline'} size={iconSize} color={isSaved ? c.primary : c.muted} />
    </TouchableOpacity>
  );
}

export function ShareButton({ title, url, c, size = 'sm' }) {
  const s = size === 'lg' ? 40 : 32;
  const iconSize = size === 'lg' ? 20 : 16;

  const handleShare = async () => {
    try {
      await Share.share({ message: `${title || 'Check this out'} — ${url || 'https://justflatmate.com'}` });
    } catch { Toast.show({ type: 'error', text1: 'Could not share' }); }
  };

  return (
    <TouchableOpacity onPress={handleShare} activeOpacity={0.7}
      style={{ width: s, height: s, borderRadius: s / 2, backgroundColor: c.card, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: c.border }}>
      <Ionicons name="share-outline" size={iconSize} color={c.muted} />
    </TouchableOpacity>
  );
}

export function MatchBadge({ score, c }) {
  if (!score) return null;
  const color = score >= 80 ? '#22C55E' : score >= 50 ? '#F59E0B' : c.primary;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: color + '18', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 4, borderWidth: 1, borderColor: color + '30' }}>
      <Ionicons name="sparkles" size={12} color={color} style={{ marginRight: 3 }} />
      <Text style={{ fontSize: 11, fontWeight: '800', color }}>{score}%</Text>
    </View>
  );
}
