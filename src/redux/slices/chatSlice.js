import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchConversations = createAsyncThunk('chat/fetchConvos', async (_, { rejectWithValue }) => {
  try {
    const res = await api.get('/chat/conversations');
    return res.data.data;
  } catch (err) { return rejectWithValue(err.response?.data?.message || 'Failed'); }
});

export const fetchMessages = createAsyncThunk('chat/fetchMsgs', async ({ conversationId, page = 1, prepend = false }, { rejectWithValue }) => {
  try {
    const res = await api.get(`/chat/${conversationId}/messages`, { params: { page, limit: 30 } });
    return { conversationId, messages: res.data.messages || res.data.data || [], pagination: res.data.pagination, prepend };
  } catch (err) { return rejectWithValue(err.response?.data?.message || 'Failed'); }
});

export const sendMessage = createAsyncThunk('chat/send', async ({ conversationId, text }, { rejectWithValue }) => {
  try {
    const res = await api.post(`/chat/${conversationId}/messages`, { text });
    return { conversationId, message: res.data.data };
  } catch (err) { return rejectWithValue(err.response?.data?.message || 'Failed'); }
});

const chatSlice = createSlice({
  name: 'chat',
  initialState: {
    conversations: [], messages: {}, messagePagination: {},
    activeConversation: null, loading: false,
  },
  reducers: {
    setActiveConversation(s, a) { s.activeConversation = a.payload; },
    addMessage(s, a) {
      const { conversationId, message } = a.payload;
      if (!s.messages[conversationId]) s.messages[conversationId] = [];
      const exists = s.messages[conversationId].some((m) => m._id === message._id);
      if (!exists) s.messages[conversationId].push(message);
    },
    markMessagesRead(s, a) {
      const { conversationId } = a.payload;
      if (s.messages[conversationId]) {
        s.messages[conversationId] = s.messages[conversationId].map((m) => ({ ...m, status: 'read' }));
      }
    },
  },
  extraReducers: (b) => {
    b.addCase(fetchConversations.pending, (s) => { s.loading = true; });
    b.addCase(fetchConversations.fulfilled, (s, a) => { s.loading = false; s.conversations = a.payload; });
    b.addCase(fetchConversations.rejected, (s) => { s.loading = false; });
    b.addCase(fetchMessages.fulfilled, (s, a) => {
      const { conversationId, messages, pagination, prepend } = a.payload;
      if (prepend) {
        const existing = s.messages[conversationId] || [];
        const ids = new Set(existing.map((m) => m._id));
        s.messages[conversationId] = [...messages.filter((m) => !ids.has(m._id)), ...existing];
      } else {
        s.messages[conversationId] = messages;
      }
      s.messagePagination[conversationId] = pagination;
    });
    b.addCase(sendMessage.fulfilled, (s, a) => {
      const { conversationId, message } = a.payload;
      if (!s.messages[conversationId]) s.messages[conversationId] = [];
      const exists = s.messages[conversationId].some((m) => m._id === message._id);
      if (!exists) s.messages[conversationId].push(message);
    });
  },
});

export const { setActiveConversation, addMessage, markMessagesRead } = chatSlice.actions;
export default chatSlice.reducer;
