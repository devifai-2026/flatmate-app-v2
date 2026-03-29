import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as SecureStore from 'expo-secure-store';
import api from '../../services/api';

export const loadStoredAuth = createAsyncThunk('auth/loadStored', async () => {
  const token = await SecureStore.getItemAsync('token');
  const userStr = await SecureStore.getItemAsync('user');
  if (token && userStr) return { token, user: JSON.parse(userStr) };
  return { token: null, user: null };
});

export const sendOtp = createAsyncThunk('auth/sendOtp', async ({ phone }, { rejectWithValue }) => {
  try {
    const res = await api.post('/auth/send-otp', { phone });
    return res.data.data;
  } catch (err) { return rejectWithValue(err.response?.data?.message || 'Failed to send OTP'); }
});

export const verifyOtp = createAsyncThunk('auth/verifyOtp', async ({ phone, otp }, { rejectWithValue }) => {
  try {
    const res = await api.post('/auth/verify-otp', { phone, otp });
    await SecureStore.setItemAsync('token', res.data.data.token);
    await SecureStore.setItemAsync('user', JSON.stringify(res.data.data.user));
    return res.data.data;
  } catch (err) { return rejectWithValue(err.response?.data?.message || 'Verification failed'); }
});

const authSlice = createSlice({
  name: 'auth',
  initialState: { user: null, token: null, loading: false, otpSent: false, isNewUser: false, error: null, hydrated: false },
  reducers: {
    logout(state) {
      state.user = null; state.token = null; state.otpSent = false; state.isNewUser = false;
      SecureStore.deleteItemAsync('token');
      SecureStore.deleteItemAsync('user');
    },
    clearError(state) { state.error = null; },
    resetOtpState(state) { state.otpSent = false; },
    updateUser(state, action) {
      state.user = { ...state.user, ...action.payload };
      SecureStore.setItemAsync('user', JSON.stringify(state.user));
    },
  },
  extraReducers: (b) => {
    b.addCase(loadStoredAuth.fulfilled, (state, action) => {
      state.token = action.payload.token;
      state.user = action.payload.user;
      state.hydrated = true;
    });
    b.addCase(sendOtp.pending, (s) => { s.loading = true; s.error = null; });
    b.addCase(sendOtp.fulfilled, (s) => { s.loading = false; s.otpSent = true; });
    b.addCase(sendOtp.rejected, (s, a) => { s.loading = false; s.error = a.payload; });
    b.addCase(verifyOtp.pending, (s) => { s.loading = true; s.error = null; });
    b.addCase(verifyOtp.fulfilled, (s, a) => {
      s.loading = false; s.user = a.payload.user; s.token = a.payload.token;
      s.isNewUser = a.payload.isNewUser; s.otpSent = false;
    });
    b.addCase(verifyOtp.rejected, (s, a) => { s.loading = false; s.error = a.payload; });
  },
});

export const { logout, clearError, resetOtpState, updateUser } = authSlice.actions;
export default authSlice.reducer;
