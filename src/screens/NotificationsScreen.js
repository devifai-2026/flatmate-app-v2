import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, RefreshControl, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';
import { COLORS as _C } from '../utils/constants';
import { useTheme, useColors } from '../context/ThemeContext';
import api from '../services/api';
import { useNotifications } from '../context/NotificationContext';

const formatTime = (d) => {
  const diff = Math.floor((Date.now() - new Date(d)) / 1000);
  if (diff < 60) return 'Just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};

export default function NotificationsScreen() {
  const COLORS = useColors();
  const { refreshCount } = useNotifications();

  // Refresh badge count when screen opens
  useEffect(() => { return () => refreshCount(); }, []);

  const getNotifIcon = (type) => {
    switch (type) {
      case 'message': case 'chat': return { name: 'chatbubble', color: '#3B82F6' };
      case 'unlock': return { name: 'lock-open', color: COLORS.primary };
      case 'wallet': case 'recharge': return { name: 'wallet', color: COLORS.success };
      case 'listing': return { name: 'home', color: '#8B5CF6' };
      case 'team': return { name: 'people', color: '#F59E0B' };
      default: return { name: 'notifications', color: COLORS.primary };
    }
  };
  const nav = useNavigation();
  const { token } = useSelector((s) => s.auth);
  useFocusEffect(useCallback(() => { if (!token) { nav.goBack(); nav.navigate('Login'); } }, [token]));
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadNotifications = async () => {
    setLoading(true);
    try {
      const res = await api.get('/notifications');
      const d = res.data.data || res.data;
      const items = d?.notifications || (Array.isArray(d) ? d : []);
      setNotifications(items);
    } catch (err) { /* silently fail */ }
    setLoading(false);
  };

  useEffect(() => { loadNotifications(); }, []);

  const handleTap = async (item) => {
    if (!item.read) {
      try {
        await api.put(`/notifications/${item._id}/read`);
        setNotifications((prev) => prev.map((n) => n._id === item._id ? { ...n, read: true } : n));
      } catch (err) { /* ignore */ }
    }
    // Navigate based on notification type
    if (item.link?.type === 'chat' && item.link?.id) {
      nav.navigate('Chat', { conversationId: item.link.id });
    } else if (item.link?.type === 'room' && item.link?.id) {
      nav.navigate('RoomDetail', { id: item.link.id });
    } else if (item.link?.type === 'pg' && item.link?.id) {
      nav.navigate('PGDetail', { id: item.link.id });
    } else if (item.link?.type === 'requirement' && item.link?.id) {
      nav.navigate('RoommateDetail', { id: item.link.id });
    } else if (item.link?.type === 'team' && item.link?.id) {
      nav.navigate('Teams');
    }
  };

  const handleReadAll = async () => {
    try {
      await api.put('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      Toast.show({ type: 'success', text1: 'All marked as read' });
    } catch (err) { Toast.show({ type: 'error', text1: 'Failed' }); }
  };

  const handleClearAll = () => {
    Alert.alert('Clear All', 'Delete all notifications?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete All', style: 'destructive', onPress: async () => {
        try {
          await api.delete('/notifications');
          setNotifications([]);
          Toast.show({ type: 'success', text1: 'All notifications cleared' });
        } catch (err) { Toast.show({ type: 'error', text1: 'Failed' }); }
      }},
    ]);
  };

  const renderItem = ({ item }) => {
    const icon = getNotifIcon(item.type);
    return (
      <TouchableOpacity onPress={() => handleTap(item)} style={{ flexDirection: 'row', paddingHorizontal: 20, paddingVertical: 14, backgroundColor: item.read ? COLORS.card : COLORS.primary + '06', borderBottomWidth: 0.5, borderBottomColor: COLORS.border }}>
        <View style={{ width: 42, height: 42, borderRadius: 12, backgroundColor: icon.color + '12', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
          <Ionicons name={icon.name} size={20} color={icon.color} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 14, fontWeight: item.read ? '500' : '700', color: COLORS.text, marginBottom: 2 }}>{item.title}</Text>
          <Text style={{ fontSize: 12, color: COLORS.muted, lineHeight: 18 }} numberOfLines={2}>{item.body || item.message}</Text>
          <Text style={{ fontSize: 10, color: COLORS.muted, marginTop: 4 }}>{formatTime(item.createdAt)}</Text>
        </View>
        {!item.read && <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.primary, marginTop: 6 }} />}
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
        <Text style={{ flex: 1, fontSize: 17, fontWeight: '700', color: COLORS.text, textAlign: 'center' }}>Notifications</Text>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <TouchableOpacity onPress={handleReadAll}>
            <Text style={{ fontSize: 12, fontWeight: '600', color: COLORS.primary }}>Read All</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleClearAll}>
            <Text style={{ fontSize: 12, fontWeight: '600', color: COLORS.error }}>Clear All</Text>
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        data={notifications}
        keyExtractor={(item, idx) => item._id || `notif-${idx}`}
        renderItem={renderItem}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={loadNotifications} tintColor={COLORS.primary} />}
        ListEmptyComponent={!loading ? (
          <View style={{ alignItems: 'center', paddingTop: 80 }}>
            <View style={{ width: 70, height: 70, borderRadius: 35, backgroundColor: COLORS.primary + '10', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
              <Ionicons name="notifications-off-outline" size={32} color={COLORS.primary} />
            </View>
            <Text style={{ fontSize: 16, fontWeight: '700', color: COLORS.text, marginBottom: 6 }}>No notifications</Text>
            <Text style={{ fontSize: 13, color: COLORS.muted }}>You are all caught up!</Text>
          </View>
        ) : null}
        contentContainerStyle={{ flexGrow: 1, backgroundColor: COLORS.card, borderTopLeftRadius: 20, borderTopRightRadius: 20 }}
      />
    </SafeAreaView>
  );
}
