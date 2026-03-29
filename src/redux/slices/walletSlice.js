import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchBalance = createAsyncThunk('wallet/balance', async (_, { rejectWithValue }) => {
  try {
    const res = await api.get('/wallet/balance');
    return res.data.data.balance;
  } catch (err) { return rejectWithValue(err.response?.data?.message || 'Failed'); }
});

export const fetchUnlockedIds = createAsyncThunk('wallet/unlocked', async (_, { rejectWithValue }) => {
  try {
    const res = await api.get('/wallet/unlocked');
    return res.data.data;
  } catch (err) { return rejectWithValue(err.response?.data?.message || 'Failed'); }
});

const walletSlice = createSlice({
  name: 'wallet',
  initialState: { balance: 0, unlockedListings: [], loading: false },
  reducers: {
    addUnlocked(s, a) { s.unlockedListings.push(a.payload); },
  },
  extraReducers: (b) => {
    b.addCase(fetchBalance.fulfilled, (s, a) => { s.balance = a.payload; });
    b.addCase(fetchUnlockedIds.fulfilled, (s, a) => { s.unlockedListings = a.payload; });
  },
});

export const { addUnlocked } = walletSlice.actions;
export default walletSlice.reducer;
