import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, Image, RefreshControl, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useSelector, useDispatch } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';
import { COLORS } from '../utils/constants';
import { useTheme, useColors } from '../context/ThemeContext';
import { toggleSave } from '../redux/slices/wishlistSlice';
import api from '../services/api';

export default function SavedScreen() {
  const COLORS = useColors();
  const nav = useNavigation();
  const { token } = useSelector((s) => s.auth);
  useFocusEffect(useCallback(() => { if (!token) { nav.goBack(); nav.navigate('Login'); } }, [token]));
  const dispatch = useDispatch();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadSaved = async () => {
    setLoading(true);
    try {
      const res = await api.get('/wishlist');
      setItems(res.data.data || []);
    } catch (err) { /* silently fail */ }
    setLoading(false);
  };

  useEffect(() => { loadSaved(); }, []);

  const handleRemove = (item) => {
    Alert.alert('Remove', 'Remove from saved?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: async () => {
        try {
          await dispatch(toggleSave({ itemType: item.itemType, itemId: item.itemId || item._id })).unwrap();
          setItems((prev) => prev.filter((i) => (i.itemId || i._id) !== (item.itemId || item._id)));
          Toast.show({ type: 'success', text1: 'Removed from saved' });
        } catch (err) { Toast.show({ type: 'error', text1: 'Failed' }); }
      }},
    ]);
  };

  const navigateToDetail = (item) => {
    const data = item.data || item;
    const type = item.itemType || data.type;
    const id = item.itemId || data._id;
    if (!id) return;
    if (type === 'room') nav.navigate('RoomDetail', { id });
    else if (type === 'pg') nav.navigate('PGDetail', { id });
    else if (type === 'requirement') nav.navigate('RoommateDetail', { id });
  };

  const renderItem = ({ item }) => {
    const data = item.data || item;
    const image = data.images?.[0] || 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=400';
    return (
      <TouchableOpacity onPress={() => navigateToDetail(item)} style={{ flexDirection: 'row', backgroundColor: COLORS.card, borderRadius: 16, marginHorizontal: 20, marginBottom: 12, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2, borderWidth: 0.5, borderColor: COLORS.border }}>
        <Image source={{ uri: image }} style={{ width: 100, height: 100 }} resizeMode="cover" />
        <View style={{ flex: 1, padding: 12, justifyContent: 'center' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
            <View style={{ backgroundColor: COLORS.primary + '15', borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 }}>
              <Text style={{ fontSize: 9, fontWeight: '700', color: COLORS.primary, textTransform: 'uppercase' }}>{item.itemType === 'requirement' ? 'Roommate' : item.itemType}</Text>
            </View>
            <Text style={{ fontSize: 14, fontWeight: '700', color: COLORS.text, flex: 1 }} numberOfLines={1}>{data.title || data.name || 'Listing'}</Text>
          </View>
          {data.rent ? (
            <Text style={{ fontSize: 15, fontWeight: '800', color: COLORS.primary }}>₹{data.rent?.toLocaleString('en-IN')}<Text style={{ fontSize: 11, fontWeight: '400', color: COLORS.muted }}>/mo</Text></Text>
          ) : data.budget?.min ? (
            <Text style={{ fontSize: 13, fontWeight: '700', color: COLORS.primary }}>₹{data.budget.min.toLocaleString('en-IN')} - ₹{data.budget.max?.toLocaleString('en-IN')}</Text>
          ) : null}
          {data.location && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 4 }}>
              <Ionicons name="location" size={11} color={COLORS.muted} />
              <Text style={{ fontSize: 11, color: COLORS.muted }} numberOfLines={1}>{data.location}</Text>
            </View>
          )}
        </View>
        <TouchableOpacity onPress={() => handleRemove(item)} style={{ padding: 12, justifyContent: 'center' }}>
          <Ionicons name="heart" size={22} color={COLORS.primary} />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.surface }}>
      {/* Header */}
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 }}>
        <TouchableOpacity onPress={() => nav.goBack()} style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: COLORS.card, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 4, elevation: 2 }}>
          <Ionicons name="arrow-back" size={20} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={{ flex: 1, fontSize: 17, fontWeight: '700', color: COLORS.text, textAlign: 'center' }}>Saved</Text>
        <View style={{ width: 36 }} />
      </View>

      <FlatList
        data={items}
        keyExtractor={(item, idx) => item._id || `saved-${idx}`}
        renderItem={renderItem}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={loadSaved} tintColor={COLORS.primary} />}
        ListEmptyComponent={!loading ? (
          <View style={{ alignItems: 'center', paddingTop: 80 }}>
            <View style={{ width: 70, height: 70, borderRadius: 35, backgroundColor: COLORS.primary + '10', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
              <Ionicons name="bookmark-outline" size={32} color={COLORS.primary} />
            </View>
            <Text style={{ fontSize: 16, fontWeight: '700', color: COLORS.text, marginBottom: 6 }}>No saved items</Text>
            <Text style={{ fontSize: 13, color: COLORS.muted, textAlign: 'center', paddingHorizontal: 40 }}>Items you save will appear here</Text>
          </View>
        ) : null}
        contentContainerStyle={{ paddingVertical: 8, flexGrow: 1 }}
      />
    </SafeAreaView>
  );
}
