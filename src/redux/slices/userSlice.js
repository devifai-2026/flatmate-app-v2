import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';
import { updateUser } from './authSlice';

export const fetchProfile = createAsyncThunk('user/fetchProfile', async (_, { dispatch, rejectWithValue }) => {
  try {
    const res = await api.get('/users/me');
    dispatch(updateUser(res.data.data));
    return res.data.data;
  } catch (err) { return rejectWithValue(err.response?.data?.message || 'Failed'); }
});

export const updatePreferences = createAsyncThunk('user/updatePreferences', async (data, { rejectWithValue }) => {
  try {
    const res = await api.put('/users/preferences', data);
    return res.data.data;
  } catch (err) { return rejectWithValue(err.response?.data?.message || 'Failed'); }
});

const userSlice = createSlice({
  name: 'user',
  initialState: { profile: null, loading: false, error: null },
  reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchProfile.pending, (s) => { s.loading = true; });
    b.addCase(fetchProfile.fulfilled, (s, a) => { s.loading = false; s.profile = a.payload; });
    b.addCase(fetchProfile.rejected, (s, a) => { s.loading = false; s.error = a.payload; });
    b.addCase(updatePreferences.fulfilled, (s, a) => { s.profile = a.payload; });
  },
});

export default userSlice.reducer;
