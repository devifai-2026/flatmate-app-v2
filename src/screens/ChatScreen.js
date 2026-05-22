import React, { useEffect, useState, useRef, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, Image, TextInput, ActivityIndicator, KeyboardAvoidingView, Platform, Linking, Animated, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { useSelector, useDispatch } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { Audio } from 'expo-av';
import Toast from 'react-native-toast-message';
import { COLORS, getAvatar, IMGBB_API_KEY } from '../utils/constants';
import { useTheme, useColors } from '../context/ThemeContext';
import { fetchMessages, addMessage, markMessagesRead, setActiveConversation } from '../redux/slices/chatSlice';
import useSocket from '../hooks/useSocket';
import api from '../services/api';

const formatTime = (d) => new Date(d).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
const formatDate = (d) => {
  const date = new Date(d);
  const now = new Date();
  const diff = Math.floor((now - date) / 86400000);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Yesterday';
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

export default function ChatScreen() {
  const COLORS = useColors();
  const nav = useNavigation();
  const { conversationId } = useRoute().params;
  const dispatch = useDispatch();
  const socket = useSocket();
  const { user, token } = useSelector((s) => s.auth);
  useFocusEffect(useCallback(() => { if (!token) nav.navigate('Login'); }, [token]));
  const messages = useSelector((s) => s.chat.messages[conversationId] || []);
  const pagination = useSelector((s) => s.chat.messagePagination[conversationId]);
  const conversations = useSelector((s) => s.chat.conversations);

  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [recording, setRecording] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [otherTyping, setOtherTyping] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [showAttach, setShowAttach] = useState(false);
  const [sendingLocation, setSendingLocation] = useState(false);
  const [uploading, setUploading] = useState(false);
  const flatListRef = useRef(null);
  const typingTimeout = useRef(null);
  const dotAnim = useRef([new Animated.Value(0), new Animated.Value(0), new Animated.Value(0)]).current;

  const convo = conversations.find((c) => c._id === conversationId);
  const otherUser = convo?.participants?.find((p) => p._id !== user?._id) || convo?.participants?.[0];

  useEffect(() => {
    dispatch(setActiveConversation(conversationId));
    dispatch(fetchMessages({ conversationId }));
    return () => { dispatch(setActiveConversation(null)); };
  }, [conversationId]);

  // Socket events
  useEffect(() => {
    if (!socket) return;
    socket.emit('join-conversation', { conversationId });

    const onNewMessage = (data) => {
      if (data.conversationId === conversationId || data.message?.conversation === conversationId) {
        dispatch(addMessage({ conversationId, message: data.message || data }));
        socket.emit('mark-read', { conversationId });
      }
    };
    const onTyping = (data) => {
      if (data.conversationId === conversationId && data.userId !== user?._id) {
        setOtherTyping(true);
        clearTimeout(typingTimeout.current);
        typingTimeout.current = setTimeout(() => setOtherTyping(false), 3000);
      }
    };

    socket.on('new-message', onNewMessage);
    socket.on('typing', onTyping);
    socket.emit('mark-read', { conversationId });
    dispatch(markMessagesRead({ conversationId }));

    return () => {
      socket.off('new-message', onNewMessage);
      socket.off('typing', onTyping);
    };
  }, [socket, conversationId]);

  // Typing dots animation
  useEffect(() => {
    if (!otherTyping) return;
    const anims = dotAnim.map((dot, i) =>
      Animated.loop(Animated.sequence([
        Animated.delay(i * 200),
        Animated.timing(dot, { toValue: 1, duration: 300, useNativeDriver: true }),
        Animated.timing(dot, { toValue: 0, duration: 300, useNativeDriver: true }),
      ]))
    );
    anims.forEach((a) => a.start());
    return () => anims.forEach((a) => a.stop());
  }, [otherTyping]);

  const handleSend = async () => {
    if (!text.trim()) return;
    const msg = text.trim();
    setText('');
    setSending(true);
    try {
      if (socket) {
        socket.emit('send-message', { conversationId, text: msg });
      } else {
        const res = await api.post(`/chat/${conversationId}/messages`, { text: msg });
        dispatch(addMessage({ conversationId, message: res.data.data }));
      }
    } catch (err) { Toast.show({ type: 'error', text1: 'Failed to send' }); }
    setSending(false);
  };

  const handleTyping = () => {
    if (socket) socket.emit('typing', { conversationId });
  };

  const handleImagePick = async () => {
    setShowAttach(false);
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Toast.show({ type: 'error', text1: 'Permission required', text2: 'Please allow photo library access in Settings' });
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.7, base64: true });
      if (result.canceled) return;
      const asset = result.assets[0];
      setUploading(true);
      const formData = new FormData();
      formData.append('image', asset.base64);
      const imgRes = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`, { method: 'POST', body: formData });
      const imgData = await imgRes.json();
      setUploading(false);
      if (!imgData.success) throw new Error('Upload failed');
      const imageUrl = imgData.data.url;
      if (socket) {
        socket.emit('send-message', { conversationId, text: '', mediaType: 'image', mediaUrl: imageUrl });
      } else {
        const res = await api.post(`/chat/${conversationId}/messages`, { text: '', mediaType: 'image', mediaUrl: imageUrl });
        dispatch(addMessage({ conversationId, message: res.data.data }));
      }
    } catch (err) { setUploading(false); Toast.show({ type: 'error', text1: 'Failed to send image' }); }
  };

  const handleCamera = async () => {
    setShowAttach(false);
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Toast.show({ type: 'error', text1: 'Permission required', text2: 'Please allow camera access in Settings' });
        return;
      }
      const result = await ImagePicker.launchCameraAsync({ quality: 0.7, base64: true });
      if (result.canceled) return;
      const asset = result.assets[0];
      setUploading(true);
      const formData = new FormData();
      formData.append('image', asset.base64);
      const imgRes = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`, { method: 'POST', body: formData });
      const imgData = await imgRes.json();
      setUploading(false);
      if (!imgData.success) throw new Error('Upload failed');
      const imageUrl = imgData.data.url;
      if (socket) {
        socket.emit('send-message', { conversationId, text: '', mediaType: 'image', mediaUrl: imageUrl });
      } else {
        const res = await api.post(`/chat/${conversationId}/messages`, { text: '', mediaType: 'image', mediaUrl: imageUrl });
        dispatch(addMessage({ conversationId, message: res.data.data }));
      }
    } catch (err) { setUploading(false); Toast.show({ type: 'error', text1: 'Failed to send photo' }); }
  };

  const handleLocation = async () => {
    setShowAttach(false);
    setSendingLocation(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Toast.show({ type: 'error', text1: 'Permission required', text2: 'Please allow location access in Settings' });
        setSendingLocation(false);
        return;
      }
      setUploading(true);
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      const { latitude, longitude } = loc.coords;
      const locationData = { lat: latitude, lng: longitude, label: 'Live Location' };
      if (socket) {
        socket.emit('send-message', { conversationId, text: '', mediaType: 'location', location: locationData });
      } else {
        const res = await api.post(`/chat/${conversationId}/messages`, { text: '', mediaType: 'location', location: locationData });
        dispatch(addMessage({ conversationId, message: res.data.data }));
      }
      setUploading(false);
    } catch (err) { setUploading(false); Toast.show({ type: 'error', text1: 'Failed to get location' }); }
    setSendingLocation(false);
  };

  const handleAudioRecord = async () => {
    try {
      if (isRecording && recording) {
        setIsRecording(false);
        await recording.stopAndUnloadAsync();
        const uri = recording.getURI();
        setRecording(null);
        setUploading(true);
        const formData = new FormData();
        formData.append('file', { uri, type: 'audio/m4a', name: 'audio.m4a' });
        const res = await api.post('/chat/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
        const audioUrl = res.data.data?.url;
        if (audioUrl) {
          if (socket) {
            socket.emit('send-message', { conversationId, text: '', mediaType: 'audio', mediaUrl: audioUrl });
          } else {
            const msgRes = await api.post(`/chat/${conversationId}/messages`, { text: '', mediaType: 'audio', mediaUrl: audioUrl });
            dispatch(addMessage({ conversationId, message: msgRes.data.data }));
          }
        }
        setUploading(false);
      } else {
        const perm = await Audio.requestPermissionsAsync();
        if (!perm.granted) { Toast.show({ type: 'error', text1: 'Microphone permission required' }); return; }
        await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });
        const { recording: rec } = await Audio.Recording.createAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
        setRecording(rec);
        setIsRecording(true);
      }
    } catch (err) { setUploading(false); Toast.show({ type: 'error', text1: 'Audio recording failed' }); setIsRecording(false); setRecording(null); }
  };

  const handleLoadMore = () => {
    if (loadingMore || !pagination?.hasMore) return;
    setLoadingMore(true);
    dispatch(fetchMessages({ conversationId, page: (pagination?.page || 1) + 1, prepend: true })).finally(() => setLoadingMore(false));
  };

  const handleBlock = () => {
    api.post(`/users/block`, { userId: otherUser?._id })
      .then(() => { Toast.show({ type: 'success', text1: 'User blocked' }); nav.goBack(); })
      .catch((err) => Toast.show({ type: 'error', text1: err.response?.data?.message || 'Failed' }));
  };

  // Group messages by date
  const sortedMessages = [...messages].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  const groupedData = [];
  let lastDate = '';
  sortedMessages.forEach((msg) => {
    const msgDate = formatDate(msg.createdAt);
    if (msgDate !== lastDate) {
      groupedData.push({ type: 'date', date: msgDate, _id: 'date-' + msgDate });
      lastDate = msgDate;
    }
    if (msg.type === 'system' || msg.messageType === 'system') {
      groupedData.push({ ...msg, type: 'system' });
    } else {
      groupedData.push({ ...msg, type: msg.mediaType || msg.type || 'text' });
    }
  });

  const renderMessage = ({ item }) => {
    if (item.type === 'date') {
      return (
        <View style={{ alignItems: 'center', marginVertical: 12 }}>
          <View style={{ backgroundColor: COLORS.border, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 4 }}>
            <Text style={{ fontSize: 11, color: COLORS.muted, fontWeight: '500' }}>{item.date}</Text>
          </View>
        </View>
      );
    }

    if (item.type === 'system') {
      return (
        <View style={{ alignItems: 'center', marginVertical: 8 }}>
          <Text style={{ fontSize: 12, color: COLORS.muted, fontStyle: 'italic' }}>{item.text || item.content}</Text>
        </View>
      );
    }

    const isMe = item.sender === user?._id || item.sender?._id === user?._id;

    // Image message
    if (item.type === 'image' || item.mediaType === 'image') {
      return (
        <View style={{ alignItems: isMe ? 'flex-end' : 'flex-start', marginVertical: 2, paddingHorizontal: 16 }}>
          <TouchableOpacity onPress={() => Linking.openURL(item.text || item.mediaUrl)} style={{ backgroundColor: isMe ? COLORS.primary : COLORS.card, borderRadius: 16, padding: 4, maxWidth: '70%', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 1 }}>
            <Image source={{ uri: item.text || item.mediaUrl }} style={{ width: 200, height: 200, borderRadius: 12 }} resizeMode="cover" />
            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 2 }}>
              <Text style={{ fontSize: 10, color: isMe ? '#ffffff90' : COLORS.muted }}>{formatTime(item.createdAt)}</Text>
              {isMe && <Ionicons name={item.status === 'read' ? 'checkmark-done' : item.status === 'delivered' ? 'checkmark-done' : 'checkmark'} size={12} color={item.status === 'read' ? '#4FC3F7' : '#ffffff70'} />}
            </View>
          </TouchableOpacity>
        </View>
      );
    }

    // Audio message
    if (item.type === 'audio' || item.mediaType === 'audio') {
      return (
        <View style={{ alignItems: isMe ? 'flex-end' : 'flex-start', marginVertical: 2, paddingHorizontal: 16 }}>
          <View style={{ backgroundColor: isMe ? COLORS.primary : COLORS.card, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 10, maxWidth: '70%', flexDirection: 'row', alignItems: 'center', gap: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 1, borderWidth: isMe ? 0 : 0.5, borderColor: COLORS.border }}>
            <TouchableOpacity onPress={async () => {
              try {
                await Audio.setAudioModeAsync({ allowsRecordingIOS: false, playsInSilentModeIOS: true });
                const { sound } = await Audio.Sound.createAsync({ uri: item.mediaUrl || item.text }, { shouldPlay: true });
                sound.setOnPlaybackStatusUpdate((status) => { if (status.didJustFinish) sound.unloadAsync(); });
              } catch (e) { Toast.show({ type: 'error', text1: 'Failed to play audio' }); }
            }}>
              <Ionicons name="play" size={20} color={isMe ? '#fff' : COLORS.primary} />
            </TouchableOpacity>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2, flex: 1 }}>
              {[...Array(12)].map((_, i) => (
                <View key={i} style={{ width: 3, height: 4 + Math.random() * 12, backgroundColor: isMe ? '#ffffff60' : COLORS.primary + '40', borderRadius: 2 }} />
              ))}
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Text style={{ fontSize: 10, color: isMe ? '#ffffff90' : COLORS.muted }}>{formatTime(item.createdAt)}</Text>
              {isMe && <Ionicons name={item.status === 'read' ? 'checkmark-done' : 'checkmark'} size={12} color={item.status === 'read' ? '#4FC3F7' : '#ffffff70'} />}
            </View>
          </View>
        </View>
      );
    }

    // Location message
    if (item.type === 'location' || item.mediaType === 'location') {
      const coords = item.location || {};
      return (
        <View style={{ alignItems: isMe ? 'flex-end' : 'flex-start', marginVertical: 2, paddingHorizontal: 16 }}>
          <TouchableOpacity onPress={() => Linking.openURL(`https://maps.google.com/?q=${coords.lat},${coords.lng}`)} style={{ backgroundColor: isMe ? COLORS.primary : COLORS.card, borderRadius: 16, padding: 12, maxWidth: '70%', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 1, borderWidth: isMe ? 0 : 0.5, borderColor: COLORS.border }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Ionicons name="location" size={18} color={isMe ? '#fff' : COLORS.primary} />
              <Text style={{ fontSize: 13, color: isMe ? '#fff' : COLORS.text, fontWeight: '500' }}>Shared Location</Text>
            </View>
            <Text style={{ fontSize: 11, color: isMe ? '#ffffff80' : COLORS.muted, marginTop: 4 }}>Tap to open in maps</Text>
            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 4, marginTop: 4 }}>
              <Text style={{ fontSize: 10, color: isMe ? '#ffffff90' : COLORS.muted }}>{formatTime(item.createdAt)}</Text>
              {isMe && <Ionicons name={item.status === 'read' ? 'checkmark-done' : 'checkmark'} size={12} color={item.status === 'read' ? '#4FC3F7' : '#ffffff70'} />}
            </View>
          </TouchableOpacity>
        </View>
      );
    }

    // Text message
    return (
      <View style={{ alignItems: isMe ? 'flex-end' : 'flex-start', marginVertical: 2, paddingHorizontal: 16 }}>
        <View style={{ backgroundColor: isMe ? COLORS.primary : COLORS.card, borderRadius: 16, borderBottomRightRadius: isMe ? 4 : 16, borderBottomLeftRadius: isMe ? 16 : 4, paddingHorizontal: 14, paddingVertical: 10, maxWidth: '75%', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 1, borderWidth: isMe ? 0 : 0.5, borderColor: COLORS.border }}>
          <Text style={{ fontSize: 14, color: isMe ? '#fff' : COLORS.text, lineHeight: 20 }}>{item.text || item.content}</Text>
          <View style={{ flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 4, marginTop: 4 }}>
            <Text style={{ fontSize: 10, color: isMe ? '#ffffff90' : COLORS.muted }}>{formatTime(item.createdAt)}</Text>
            {isMe && <Ionicons name={item.status === 'read' ? 'checkmark-done' : item.status === 'delivered' ? 'checkmark-done' : 'checkmark'} size={12} color={item.status === 'read' ? '#4FC3F7' : isMe ? '#ffffff70' : COLORS.muted} />}
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.surface }}>
      {/* Header */}
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, backgroundColor: COLORS.card, borderBottomWidth: 0.5, borderBottomColor: COLORS.border }}>
        <TouchableOpacity onPress={() => nav.goBack()} style={{ marginRight: 12 }}>
          <Ionicons name="arrow-back" size={22} color={COLORS.text} />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => otherUser && nav.navigate('UserProfile', { userId: otherUser._id })} style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
          <Image source={{ uri: getAvatar(otherUser?._id, otherUser?.profileImage) }} style={{ width: 40, height: 40, borderRadius: 20 }} />
          <View style={{ marginLeft: 10 }}>
            <Text style={{ fontSize: 15, fontWeight: '700', color: COLORS.text }}>{otherUser?.name || 'User'}</Text>
            {otherTyping && <Text style={{ fontSize: 11, color: COLORS.success }}>typing...</Text>}
          </View>
        </TouchableOpacity>
        <TouchableOpacity onPress={handleBlock} style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, backgroundColor: COLORS.error + '12' }}>
          <Text style={{ fontSize: 12, fontWeight: '600', color: COLORS.error }}>Block</Text>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}>
        {/* Messages */}
        <FlatList
          ref={flatListRef}
          data={groupedData.reverse()}
          keyExtractor={(item, idx) => item._id || `msg-${idx}`}
          renderItem={renderMessage}
          inverted
          contentContainerStyle={{ paddingVertical: 10 }}
          showsVerticalScrollIndicator={false}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.3}
          ListHeaderComponent={
            otherTyping ? (
              <View style={{ paddingHorizontal: 16, paddingVertical: 4, alignItems: 'flex-start' }}>
                <View style={{ backgroundColor: COLORS.card, borderRadius: 16, paddingHorizontal: 16, paddingVertical: 10, flexDirection: 'row', gap: 4, borderWidth: 0.5, borderColor: COLORS.border }}>
                  {dotAnim.map((anim, i) => (
                    <Animated.View key={i} style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.muted, transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [0, -6] }) }] }} />
                  ))}
                </View>
              </View>
            ) : null
          }
          ListFooterComponent={loadingMore ? <ActivityIndicator color={COLORS.primary} style={{ padding: 10 }} /> : null}
        />

        {/* Attachment Menu Modal */}
        <Modal visible={showAttach} transparent animationType="fade" onRequestClose={() => setShowAttach(false)}>
          <TouchableOpacity activeOpacity={1} onPress={() => setShowAttach(false)} style={{ flex: 1, backgroundColor: '#00000040', justifyContent: 'flex-end' }}>
            <View style={{ backgroundColor: COLORS.card, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, paddingBottom: Platform.OS === 'ios' ? 36 : 20 }}>
              <View style={{ width: 36, height: 4, borderRadius: 2, backgroundColor: COLORS.border, alignSelf: 'center', marginBottom: 16 }} />
              <View style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
                {[
                  { icon: 'images', label: 'Photo Library', color: '#3B82F6', onPress: handleImagePick },
                  { icon: 'camera', label: 'Camera', color: '#8B5CF6', onPress: handleCamera },
                  { icon: 'location', label: 'Live Location', color: '#10B981', onPress: handleLocation },
                ].map((opt) => (
                  <TouchableOpacity key={opt.icon} onPress={opt.onPress} activeOpacity={0.7} style={{ alignItems: 'center', width: 80 }}>
                    <View style={{ width: 56, height: 56, borderRadius: 16, backgroundColor: opt.color + '15', alignItems: 'center', justifyContent: 'center', marginBottom: 8 }}>
                      <Ionicons name={opt.icon} size={26} color={opt.color} />
                    </View>
                    <Text style={{ fontSize: 11, fontWeight: '600', color: COLORS.text, textAlign: 'center' }}>{opt.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </TouchableOpacity>
        </Modal>

        {/* Upload indicator */}
        {uploading && (
          <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 8, backgroundColor: COLORS.card, borderTopWidth: 0.5, borderTopColor: COLORS.border, gap: 8 }}>
            <ActivityIndicator size="small" color={COLORS.primary} />
            <Text style={{ fontSize: 12, color: COLORS.muted, fontWeight: '500' }}>Uploading...</Text>
          </View>
        )}

        {/* Input Bar */}
        <View style={{ flexDirection: 'row', alignItems: 'center', padding: 10, backgroundColor: COLORS.card, borderTopWidth: uploading ? 0 : 0.5, borderTopColor: COLORS.border, gap: 8 }}>
          <TouchableOpacity onPress={() => setShowAttach(true)} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.primary + '10', alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="add" size={22} color={COLORS.primary} />
          </TouchableOpacity>
          <View style={{ flex: 1, backgroundColor: COLORS.surface, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8, minHeight: 40, justifyContent: 'center' }}>
            <TextInput
              value={text}
              onChangeText={(t) => { setText(t); handleTyping(); }}
              placeholder="Type a message..."
              placeholderTextColor={COLORS.muted}
              style={{ fontSize: 14, color: COLORS.text, maxHeight: 100 }}
              multiline
            />
          </View>
          {text.trim() ? (
            <TouchableOpacity onPress={handleSend} disabled={sending} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center', shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.3, shadowRadius: 4, elevation: 3 }}>
              <Ionicons name="send" size={18} color="#fff" />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity onPress={handleAudioRecord} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: isRecording ? COLORS.error : COLORS.primary + '10', alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name={isRecording ? 'stop' : 'mic'} size={20} color={isRecording ? '#fff' : COLORS.primary} />
            </TouchableOpacity>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
