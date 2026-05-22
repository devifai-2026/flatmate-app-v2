import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, Image, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';
import { COLORS } from '../utils/constants';
import { useTheme, useColors } from '../context/ThemeContext';
import api from '../services/api';

const tabs = [
  { key: 'rooms', label: 'Rooms' },
  { key: 'pgs', label: 'PGs' },
  { key: 'requirements', label: 'Requirements' },
];

export default function ManageListingsScreen() {
  const COLORS = useColors();
  const nav = useNavigation();
  const { token } = useSelector((s) => s.auth);
  useFocusEffect(useCallback(() => { if (!token) { nav.goBack(); nav.navigate('Login'); } }, [token]));
  const [activeTab, setActiveTab] = useState('rooms');
  const [listings, setListings] = useState({ rooms: [], pgs: [], requirements: [] });
  const [loading, setLoading] = useState(true);

  const loadListings = async () => {
    setLoading(true);
    try {
      const res = await api.get('/listings/mine');
      const data = res.data.data || {};
      setListings({
        rooms: data.rooms || [],
        pgs: data.pgs || [],
        requirements: data.requirements || [],
      });
    } catch (err) { /* silently fail */ }
    setLoading(false);
  };

  useEffect(() => { loadListings(); }, []);

  const handleDelete = (item, type) => {
    Alert.alert('Delete Listing', 'Are you sure you want to delete this listing?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        try {
          const endpoint = type === 'rooms' ? `/rooms/${item._id}` : type === 'pgs' ? `/pgs/${item._id}` : `/requirements/${item._id}`;
          await api.delete(endpoint);
          setListings((prev) => ({ ...prev, [type]: prev[type].filter((l) => l._id !== item._id) }));
          Toast.show({ type: 'success', text1: 'Listing deleted' });
        } catch (err) { Toast.show({ type: 'error', text1: err.response?.data?.message || 'Failed' }); }
      }},
    ]);
  };

  const navigateToDetail = (item) => {
    if (activeTab === 'rooms') nav.navigate('RoomDetail', { id: item._id });
    else if (activeTab === 'pgs') nav.navigate('PGDetail', { id: item._id });
    else nav.navigate('RoommateDetail', { id: item._id });
  };

  const renderItem = ({ item }) => {
    const image = item.images?.[0] || 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=400';
    return (
      <TouchableOpacity onPress={() => navigateToDetail(item)} style={{ backgroundColor: COLORS.card, borderRadius: 16, marginBottom: 12, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2, borderWidth: 0.5, borderColor: COLORS.border }}>
        {activeTab !== 'requirements' && <Image source={{ uri: image }} style={{ width: '100%', height: 140 }} resizeMode="cover" />}
        <View style={{ padding: 14 }}>
          <Text style={{ fontSize: 15, fontWeight: '700', color: COLORS.text, marginBottom: 4 }} numberOfLines={1}>{item.title || 'Listing'}</Text>
          {item.rent && <Text style={{ fontSize: 16, fontWeight: '800', color: COLORS.primary, marginBottom: 4 }}>₹{item.rent?.toLocaleString('en-IN')}<Text style={{ fontSize: 12, fontWeight: '400', color: COLORS.muted }}>/mo</Text></Text>}
          {(item.budget || item.budgetMin) && <Text style={{ fontSize: 16, fontWeight: '800', color: COLORS.primary, marginBottom: 4 }}>₹{(item.budgetMin || item.budget)?.toLocaleString('en-IN')}{item.budgetMax ? ` - ₹${item.budgetMax?.toLocaleString('en-IN')}` : ''}</Text>}
          {item.location && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3, marginBottom: 8 }}>
              <Ionicons name="location" size={12} color={COLORS.muted} />
              <Text style={{ fontSize: 12, color: COLORS.muted }} numberOfLines={1}>{item.location}</Text>
            </View>
          )}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            {item.unlockCount !== undefined && (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: COLORS.success + '12', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 }}>
                <Ionicons name="lock-open-outline" size={12} color={COLORS.success} />
                <Text style={{ fontSize: 11, fontWeight: '600', color: COLORS.success }}>{item.unlockCount} unlocks</Text>
              </View>
            )}
            <TouchableOpacity onPress={() => handleDelete(item, activeTab)} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: COLORS.error + '10', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 }}>
              <Ionicons name="trash-outline" size={14} color={COLORS.error} />
              <Text style={{ fontSize: 12, fontWeight: '600', color: COLORS.error }}>Delete</Text>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const currentData = listings[activeTab] || [];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.surface }}>
      {/* Header */}
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 }}>
        <TouchableOpacity onPress={() => nav.goBack()} style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: COLORS.card, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 4, elevation: 2 }}>
          <Ionicons name="arrow-back" size={20} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={{ flex: 1, fontSize: 17, fontWeight: '700', color: COLORS.text, textAlign: 'center' }}>My Listings</Text>
        <View style={{ width: 36 }} />
      </View>

      {/* Tabs */}
      <View style={{ flexDirection: 'row', paddingHorizontal: 20, marginBottom: 16, gap: 8 }}>
        {tabs.map((tab) => (
          <TouchableOpacity key={tab.key} onPress={() => setActiveTab(tab.key)} style={{ flex: 1, backgroundColor: activeTab === tab.key ? COLORS.primary : COLORS.card, borderRadius: 12, paddingVertical: 10, alignItems: 'center', borderWidth: 0.5, borderColor: activeTab === tab.key ? COLORS.primary : COLORS.border }}>
            <Text style={{ fontSize: 13, fontWeight: '600', color: activeTab === tab.key ? '#fff' : COLORS.dark }}>{tab.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}><ActivityIndicator size="large" color={COLORS.primary} /></View>
      ) : (
        <FlatList
          data={currentData}
          keyExtractor={(item) => item._id}
          renderItem={renderItem}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 20, flexGrow: 1 }}
          ListEmptyComponent={(
            <View style={{ alignItems: 'center', paddingTop: 60 }}>
              <View style={{ width: 70, height: 70, borderRadius: 35, backgroundColor: COLORS.primary + '10', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
                <Ionicons name="documents-outline" size={32} color={COLORS.primary} />
              </View>
              <Text style={{ fontSize: 16, fontWeight: '700', color: COLORS.text, marginBottom: 6 }}>No listings</Text>
              <Text style={{ fontSize: 13, color: COLORS.muted }}>You haven't posted any {activeTab} yet</Text>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}
