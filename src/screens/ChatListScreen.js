import React, { useEffect, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, Image, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useSelector, useDispatch } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { COLORS as _C, getAvatar } from '../utils/constants';
import { useTheme, useColors } from '../context/ThemeContext';
import { fetchConversations } from '../redux/slices/chatSlice';

const formatTime = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  const now = new Date();
  const diffMs = now - d;
  const diffDays = Math.floor(diffMs / 86400000);
  if (diffDays === 0) return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return d.toLocaleDateString('en-IN', { weekday: 'short' });
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};

const getMessagePreview = (msg) => {
  if (!msg) return 'No messages yet';
  if (msg.type === 'image' || msg.mediaType === 'image') return '📷 Photo';
  if (msg.type === 'audio' || msg.mediaType === 'audio') return '🎵 Audio';
  if (msg.type === 'video' || msg.mediaType === 'video') return '🎬 Video';
  if (msg.type === 'location' || msg.mediaType === 'location') return '📍 Location';
  return msg.text || msg.content || 'Message';
};

export default function ChatListScreen() {
  const C = useColors();
  const nav = useNavigation();
  const dispatch = useDispatch();
  const { conversations, loading } = useSelector((s) => s.chat);
  const { user, token } = useSelector((s) => s.auth);
  useFocusEffect(useCallback(() => {
    if (!token) { nav.navigate('Home'); nav.navigate('Login'); }
  }, [token]));

  useEffect(() => { dispatch(fetchConversations()); }, []);
  const onRefresh = useCallback(() => { dispatch(fetchConversations()); }, []);

  const getOtherUser = (convo) => {
    if (!convo?.participants) return null;
    return convo.participants.find((p) => p._id !== user?._id) || convo.participants[0];
  };

  const renderItem = ({ item }) => {
    const other = getOtherUser(item);
    const lastMsg = item.lastMessage;
    const unread = item.unreadCount || 0;

    return (
      <TouchableOpacity
        onPress={() => nav.navigate('Chat', { conversationId: item._id })}
        activeOpacity={0.8}
        style={{
          flexDirection: 'row', alignItems: 'center', padding: 14,
          backgroundColor: C.card, marginHorizontal: 16, marginBottom: 8,
          borderRadius: 18, borderWidth: 1, borderColor: C.border,
        }}
      >
        {/* Avatar */}
        <View style={{ position: 'relative' }}>
          <Image source={{ uri: getAvatar(other?._id, other?.profileImage) }}
            style={{ width: 52, height: 52, borderRadius: 26, borderWidth: 2, borderColor: unread > 0 ? C.primary + '30' : C.border }} />
          {unread > 0 && (
            <View style={{ position: 'absolute', bottom: 0, right: 0, width: 14, height: 14, borderRadius: 7, backgroundColor: '#22C55E', borderWidth: 2, borderColor: C.card }} />
          )}
        </View>

        {/* Content */}
        <View style={{ flex: 1, marginLeft: 12 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
            <Text style={{ fontSize: 15, fontWeight: unread > 0 ? '700' : '600', color: C.text }} numberOfLines={1}>{other?.name || 'User'}</Text>
            <Text style={{ fontSize: 11, color: unread > 0 ? C.primary : C.muted, fontWeight: unread > 0 ? '600' : '400' }}>{formatTime(lastMsg?.createdAt || item.updatedAt)}</Text>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ fontSize: 13, color: unread > 0 ? C.text : C.muted, fontWeight: unread > 0 ? '600' : '400', flex: 1 }} numberOfLines={1}>
              {getMessagePreview(lastMsg)}
            </Text>
            {unread > 0 && (
              <View style={{ backgroundColor: C.primary, borderRadius: 10, minWidth: 20, height: 20, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6, marginLeft: 8 }}>
                <Text style={{ color: '#fff', fontSize: 10, fontWeight: '700' }}>{unread > 99 ? '99+' : unread}</Text>
              </View>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const EmptyState = () => (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 40, paddingTop: 80 }}>
      <View style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: C.primary + '10', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
        <Ionicons name="chatbubbles-outline" size={36} color={C.primary} />
      </View>
      <Text style={{ fontSize: 18, fontWeight: '700', color: C.text, marginBottom: 8 }}>No conversations yet</Text>
      <Text style={{ fontSize: 13, color: C.muted, textAlign: 'center', lineHeight: 20 }}>Start a conversation by unlocking a listing and chatting with the owner</Text>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: C.surface }}>
      <SafeAreaView style={{ flex: 1 }}>
        <View style={{ paddingHorizontal: 20, paddingVertical: 14 }}>
          <Text style={{ fontSize: 28, fontWeight: '800', color: C.text }}>Messages</Text>
        </View>
        <FlatList
          data={conversations}
          keyExtractor={(item) => item._id}
          renderItem={renderItem}
          ListEmptyComponent={!loading ? EmptyState : null}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={onRefresh} tintColor={C.primary} />}
          contentContainerStyle={{ paddingBottom: 100, flexGrow: 1 }}
          showsVerticalScrollIndicator={false}
        />
      </SafeAreaView>
    </View>
  );
}
