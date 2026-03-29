import React, { useEffect, useState, useRef } from 'react';
import { ScrollView, View, Text, TouchableOpacity, TextInput, ActivityIndicator, FlatList, Modal, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';
import { useColors } from '../context/ThemeContext';
import api from '../services/api';

const CATEGORIES = ['account', 'listing', 'payment', 'chat', 'report', 'bug', 'other'];
const PRIORITIES = ['low', 'medium', 'high', 'urgent'];

const STATUS_STYLES = {
  open: { bg: '#3B82F6', label: 'Open' },
  'in-progress': { bg: '#F59E0B', label: 'In Progress' },
  resolved: { bg: '#10B981', label: 'Resolved' },
  closed: { bg: '#6B7280', label: 'Closed' },
};

const PRIORITY_STYLES = {
  low: { bg: '#6B7280', label: 'Low' },
  medium: { bg: '#3B82F6', label: 'Medium' },
  high: { bg: '#F59E0B', label: 'High' },
  urgent: { bg: '#EF4444', label: 'Urgent' },
};

const timeAgo = (date) => {
  const s = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (s < 60) return 'just now';
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
};

export default function SupportScreen() {
  const C = useColors();
  const nav = useNavigation();
  const scrollRef = useRef(null);

  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTicket, setActiveTicket] = useState(null);
  const [messages, setMessages] = useState([]);
  const [msgLoading, setMsgLoading] = useState(false);
  const [msgText, setMsgText] = useState('');
  const [sending, setSending] = useState(false);

  // Create modal
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ subject: '', description: '', category: 'other', priority: 'medium' });
  const [creating, setCreating] = useState(false);

  useEffect(() => { fetchTickets(); }, []);

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const res = await api.get('/tickets');
      setTickets(res.data.data || []);
    } catch { Toast.show({ type: 'error', text1: 'Failed to load tickets' }); }
    setLoading(false);
  };

  const openTicket = async (ticket) => {
    setActiveTicket(ticket);
    setMsgLoading(true);
    try {
      const res = await api.get(`/tickets/${ticket._id}`);
      setMessages(res.data.data?.messages || []);
    } catch { Toast.show({ type: 'error', text1: 'Failed to load messages' }); }
    setMsgLoading(false);
  };

  const sendMessage = async () => {
    if (!msgText.trim() || sending) return;
    setSending(true);
    try {
      const res = await api.post(`/tickets/${activeTicket._id}/messages`, { text: msgText.trim() });
      setMessages((prev) => [...prev, res.data.data]);
      setMsgText('');
      setTimeout(() => scrollRef.current?.scrollToEnd?.({ animated: true }), 100);
    } catch (err) { Toast.show({ type: 'error', text1: err.response?.data?.message || 'Failed to send' }); }
    setSending(false);
  };

  const createTicket = async () => {
    if (!form.subject.trim()) return Toast.show({ type: 'error', text1: 'Subject is required' });
    if (!form.description.trim()) return Toast.show({ type: 'error', text1: 'Description is required' });
    setCreating(true);
    try {
      await api.post('/tickets', form);
      Toast.show({ type: 'success', text1: 'Ticket created' });
      setShowCreate(false);
      setForm({ subject: '', description: '', category: 'other', priority: 'medium' });
      fetchTickets();
    } catch (err) { Toast.show({ type: 'error', text1: err.response?.data?.message || 'Failed' }); }
    setCreating(false);
  };

  // ── Ticket Detail View ──
  if (activeTicket) {
    const st = STATUS_STYLES[activeTicket.status] || STATUS_STYLES.open;
    const pr = PRIORITY_STYLES[activeTicket.priority] || PRIORITY_STYLES.medium;
    const isClosed = activeTicket.status === 'resolved' || activeTicket.status === 'closed';

    return (
      <View style={{ flex: 1, backgroundColor: C.surface }}>
        <SafeAreaView style={{ flex: 1 }}>
          {/* Header */}
          <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.border }}>
            <TouchableOpacity onPress={() => { setActiveTicket(null); setMessages([]); }} style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: C.border }}>
              <Ionicons name="arrow-back" size={20} color={C.text} />
            </TouchableOpacity>
            <Text numberOfLines={1} style={{ flex: 1, fontSize: 16, fontWeight: '700', color: C.text, marginLeft: 12 }}>{activeTicket.subject}</Text>
          </View>

          {/* Ticket info */}
          <View style={{ backgroundColor: C.card, paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.border }}>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              <View style={{ backgroundColor: st.bg + '18', borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 }}>
                <Text style={{ fontSize: 11, fontWeight: '700', color: st.bg }}>{st.label}</Text>
              </View>
              <View style={{ backgroundColor: pr.bg + '18', borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 }}>
                <Text style={{ fontSize: 11, fontWeight: '700', color: pr.bg }}>{pr.label} Priority</Text>
              </View>
              <View style={{ backgroundColor: C.primary + '12', borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 }}>
                <Text style={{ fontSize: 11, fontWeight: '600', color: C.primary, textTransform: 'capitalize' }}>{activeTicket.category}</Text>
              </View>
            </View>
            <Text style={{ fontSize: 11, color: C.muted, marginTop: 6 }}>Created {timeAgo(activeTicket.createdAt)}</Text>
          </View>

          {/* Messages */}
          {msgLoading ? (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
              <ActivityIndicator size="large" color={C.primary} />
            </View>
          ) : (
            <ScrollView ref={scrollRef} style={{ flex: 1 }} contentContainerStyle={{ padding: 16, paddingBottom: 8 }}
              onContentSizeChange={() => scrollRef.current?.scrollToEnd?.({ animated: false })}>
              {messages.map((msg, i) => {
                const isUser = msg.senderRole === 'user';
                return (
                  <View key={msg._id || i} style={{ alignItems: isUser ? 'flex-end' : 'flex-start', marginBottom: 12 }}>
                    <Text style={{ fontSize: 10, color: C.muted, marginBottom: 4, fontWeight: '600' }}>
                      {isUser ? 'You' : 'Support Team'}
                    </Text>
                    <View style={{
                      maxWidth: '80%',
                      backgroundColor: isUser ? C.primary : C.card,
                      borderRadius: 16,
                      borderBottomRightRadius: isUser ? 4 : 16,
                      borderBottomLeftRadius: isUser ? 16 : 4,
                      paddingHorizontal: 14,
                      paddingVertical: 10,
                      borderWidth: isUser ? 0 : 1,
                      borderColor: C.border,
                    }}>
                      <Text style={{ fontSize: 13, color: isUser ? '#fff' : C.text, lineHeight: 19 }}>{msg.text}</Text>
                    </View>
                    <Text style={{ fontSize: 9, color: C.muted, marginTop: 3 }}>
                      {new Date(msg.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                    </Text>
                  </View>
                );
              })}
              {messages.length === 0 && (
                <View style={{ alignItems: 'center', paddingVertical: 40 }}>
                  <Ionicons name="chatbubbles-outline" size={40} color={C.muted} />
                  <Text style={{ fontSize: 13, color: C.muted, marginTop: 8 }}>No messages yet</Text>
                </View>
              )}
            </ScrollView>
          )}

          {/* Message input */}
          {isClosed ? (
            <View style={{ paddingHorizontal: 16, paddingVertical: 14, backgroundColor: C.card, borderTopWidth: 1, borderTopColor: C.border, alignItems: 'center' }}>
              <Text style={{ fontSize: 13, color: C.muted }}>This ticket has been {activeTicket.status}</Text>
            </View>
          ) : (
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={0}>
              <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 10, backgroundColor: C.card, borderTopWidth: 1, borderTopColor: C.border, gap: 8 }}>
                <TextInput
                  value={msgText}
                  onChangeText={setMsgText}
                  placeholder="Type your message..."
                  placeholderTextColor={C.muted}
                  multiline
                  style={{ flex: 1, fontSize: 14, color: C.text, backgroundColor: C.surface, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10, maxHeight: 100, borderWidth: 1, borderColor: C.border }}
                />
                <TouchableOpacity onPress={sendMessage} disabled={!msgText.trim() || sending}
                  style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: msgText.trim() ? C.primary : C.border, alignItems: 'center', justifyContent: 'center' }}>
                  {sending ? <ActivityIndicator size="small" color="#fff" /> : <Ionicons name="send" size={18} color="#fff" />}
                </TouchableOpacity>
              </View>
            </KeyboardAvoidingView>
          )}
        </SafeAreaView>
      </View>
    );
  }

  // ── Ticket List View ──
  return (
    <View style={{ flex: 1, backgroundColor: C.surface }}>
      <SafeAreaView style={{ flex: 1 }}>
        {/* Header */}
        <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.border }}>
          <TouchableOpacity onPress={() => nav.goBack()} style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: C.border }}>
            <Ionicons name="arrow-back" size={20} color={C.text} />
          </TouchableOpacity>
          <Text style={{ flex: 1, fontSize: 18, fontWeight: '800', color: C.text, marginLeft: 12 }}>Support</Text>
          <TouchableOpacity onPress={() => setShowCreate(true)}
            style={{ backgroundColor: C.primary, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Ionicons name="add" size={18} color="#fff" />
            <Text style={{ fontSize: 13, fontWeight: '700', color: '#fff' }}>New Ticket</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <ActivityIndicator size="large" color={C.primary} />
          </View>
        ) : tickets.length === 0 ? (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 40 }}>
            <View style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: C.primary + '10', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
              <Ionicons name="help-circle-outline" size={36} color={C.primary} />
            </View>
            <Text style={{ fontSize: 18, fontWeight: '700', color: C.text, marginBottom: 6, textAlign: 'center' }}>No tickets yet</Text>
            <Text style={{ fontSize: 13, color: C.muted, textAlign: 'center', lineHeight: 20 }}>Need help? Create a ticket and our support team will get back to you.</Text>
          </View>
        ) : (
          <FlatList
            data={tickets}
            keyExtractor={(t) => t._id}
            contentContainerStyle={{ padding: 16 }}
            renderItem={({ item }) => {
              const st = STATUS_STYLES[item.status] || STATUS_STYLES.open;
              return (
                <TouchableOpacity onPress={() => openTicket(item)} activeOpacity={0.7}
                  style={{ backgroundColor: C.card, borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: C.border }}>
                  <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
                    <View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: st.bg + '15', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                      <Ionicons
                        name={item.status === 'resolved' ? 'checkmark-circle' : item.status === 'in-progress' ? 'time' : item.status === 'closed' ? 'lock-closed' : 'chatbubble-ellipses'}
                        size={18} color={st.bg}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text numberOfLines={1} style={{ fontSize: 14, fontWeight: '700', color: C.text, marginBottom: 4 }}>{item.subject}</Text>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                        <View style={{ backgroundColor: st.bg + '18', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 }}>
                          <Text style={{ fontSize: 10, fontWeight: '700', color: st.bg }}>{st.label}</Text>
                        </View>
                        <Text style={{ fontSize: 11, color: C.muted, textTransform: 'capitalize' }}>{item.category}</Text>
                        <Text style={{ fontSize: 11, color: C.muted }}>{timeAgo(item.createdAt)}</Text>
                      </View>
                    </View>
                    <Ionicons name="chevron-forward" size={18} color={C.muted} style={{ marginTop: 8 }} />
                  </View>
                </TouchableOpacity>
              );
            }}
          />
        )}

        {/* Create Ticket Modal */}
        <Modal visible={showCreate} animationType="slide" transparent>
          <View style={{ flex: 1, backgroundColor: '#00000060', justifyContent: 'flex-end' }}>
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
              <View style={{ backgroundColor: C.card, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: Platform.OS === 'ios' ? 36 : 20 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                  <Text style={{ fontSize: 18, fontWeight: '800', color: C.text }}>New Ticket</Text>
                  <TouchableOpacity onPress={() => setShowCreate(false)} style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center' }}>
                    <Ionicons name="close" size={20} color={C.text} />
                  </TouchableOpacity>
                </View>

                {/* Subject */}
                <Text style={{ fontSize: 12, fontWeight: '600', color: C.muted, marginBottom: 6 }}>SUBJECT</Text>
                <TextInput
                  value={form.subject}
                  onChangeText={(v) => setForm((p) => ({ ...p, subject: v }))}
                  placeholder="Brief summary of your issue"
                  placeholderTextColor={C.muted}
                  maxLength={200}
                  style={{ backgroundColor: C.surface, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, color: C.text, borderWidth: 1, borderColor: C.border, marginBottom: 14 }}
                />

                {/* Description */}
                <Text style={{ fontSize: 12, fontWeight: '600', color: C.muted, marginBottom: 6 }}>DESCRIPTION</Text>
                <TextInput
                  value={form.description}
                  onChangeText={(v) => setForm((p) => ({ ...p, description: v }))}
                  placeholder="Describe your issue in detail..."
                  placeholderTextColor={C.muted}
                  multiline
                  numberOfLines={4}
                  maxLength={2000}
                  style={{ backgroundColor: C.surface, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, color: C.text, borderWidth: 1, borderColor: C.border, marginBottom: 14, minHeight: 100, textAlignVertical: 'top' }}
                />

                {/* Category */}
                <Text style={{ fontSize: 12, fontWeight: '600', color: C.muted, marginBottom: 6 }}>CATEGORY</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
                  {CATEGORIES.map((cat) => (
                    <TouchableOpacity key={cat} onPress={() => setForm((p) => ({ ...p, category: cat }))}
                      style={{ backgroundColor: form.category === cat ? C.primary : C.surface, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, borderWidth: 1, borderColor: form.category === cat ? C.primary : C.border }}>
                      <Text style={{ fontSize: 12, fontWeight: '600', color: form.category === cat ? '#fff' : C.text, textTransform: 'capitalize' }}>{cat}</Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {/* Priority */}
                <Text style={{ fontSize: 12, fontWeight: '600', color: C.muted, marginBottom: 6 }}>PRIORITY</Text>
                <View style={{ flexDirection: 'row', gap: 8, marginBottom: 20 }}>
                  {PRIORITIES.map((p) => {
                    const ps = PRIORITY_STYLES[p];
                    return (
                      <TouchableOpacity key={p} onPress={() => setForm((prev) => ({ ...prev, priority: p }))}
                        style={{ flex: 1, backgroundColor: form.priority === p ? ps.bg : C.surface, borderRadius: 10, paddingVertical: 10, alignItems: 'center', borderWidth: 1, borderColor: form.priority === p ? ps.bg : C.border }}>
                        <Text style={{ fontSize: 12, fontWeight: '700', color: form.priority === p ? '#fff' : C.text }}>{ps.label}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* Buttons */}
                <View style={{ flexDirection: 'row', gap: 12 }}>
                  <TouchableOpacity onPress={() => setShowCreate(false)}
                    style={{ flex: 1, borderRadius: 14, paddingVertical: 14, alignItems: 'center', backgroundColor: C.surface, borderWidth: 1, borderColor: C.border }}>
                    <Text style={{ fontSize: 14, fontWeight: '600', color: C.text }}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={createTicket} disabled={creating}
                    style={{ flex: 2, borderRadius: 14, paddingVertical: 14, alignItems: 'center', backgroundColor: C.primary }}>
                    {creating ? <ActivityIndicator color="#fff" /> : <Text style={{ fontSize: 14, fontWeight: '700', color: '#fff' }}>Submit Ticket</Text>}
                  </TouchableOpacity>
                </View>
              </View>
            </KeyboardAvoidingView>
          </View>
        </Modal>
      </SafeAreaView>
    </View>
  );
}
