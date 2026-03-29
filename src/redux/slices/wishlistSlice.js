import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchSavedIds = createAsyncThunk('wishlist/ids', async (_, { rejectWithValue }) => {
  try {
    const res = await api.get('/wishlist/ids');
    return res.data.data;
  } catch (err) { return rejectWithValue(err.response?.data?.message || 'Failed'); }
});

export const toggleSave = createAsyncThunk('wishlist/toggle', async ({ itemType, itemId }, { rejectWithValue }) => {
  try {
    const res = await api.post('/wishlist/toggle', { itemType, itemId });
    return { itemType, itemId, saved: res.data.data?.saved };
  } catch (err) { return rejectWithValue(err.response?.data?.message || 'Failed'); }
});

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState: { savedIds: {}, loading: false },
  reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchSavedIds.fulfilled, (s, a) => { s.savedIds = a.payload || {}; });
    b.addCase(toggleSave.fulfilled, (s, a) => {
      const { itemType, itemId, saved } = a.payload;
      const key = `${itemType}_${itemId}`;
      if (saved) {
        s.savedIds[key] = true;
      } else {
        delete s.savedIds[key];
      }
    });
  },
});

export default wishlistSlice.reducer;
