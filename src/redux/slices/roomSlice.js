import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchRooms = createAsyncThunk('rooms/fetch', async (params = {}, { rejectWithValue }) => {
  try {
    const res = await api.get('/rooms', { params });
    return { data: res.data.data, pagination: res.data.pagination, append: params.page > 1 };
  } catch (err) { return rejectWithValue(err.response?.data?.message || 'Failed'); }
});

export const fetchPGs = createAsyncThunk('rooms/fetchPGs', async (params = {}, { rejectWithValue }) => {
  try {
    const res = await api.get('/pgs', { params });
    return { data: res.data.data, pagination: res.data.pagination, append: params.page > 1 };
  } catch (err) { return rejectWithValue(err.response?.data?.message || 'Failed'); }
});

export const fetchRequirements = createAsyncThunk('rooms/fetchReqs', async (params = {}, { rejectWithValue }) => {
  try {
    const res = await api.get('/requirements', { params });
    return { data: res.data.data, pagination: res.data.pagination, append: params.page > 1 };
  } catch (err) { return rejectWithValue(err.response?.data?.message || 'Failed'); }
});

const roomSlice = createSlice({
  name: 'rooms',
  initialState: {
    rooms: [], pgs: [], requirements: [],
    roomsPag: null, pgsPag: null, reqsPag: null,
    loading: false, error: null,
  },
  reducers: { clearRooms: (s) => { s.rooms = []; s.pgs = []; s.requirements = []; } },
  extraReducers: (b) => {
    b.addCase(fetchRooms.pending, (s) => { s.loading = true; });
    b.addCase(fetchRooms.fulfilled, (s, a) => {
      s.loading = false;
      s.rooms = a.payload.append ? [...s.rooms, ...a.payload.data] : a.payload.data;
      s.roomsPag = a.payload.pagination;
    });
    b.addCase(fetchRooms.rejected, (s, a) => { s.loading = false; s.error = a.payload; });

    b.addCase(fetchPGs.fulfilled, (s, a) => {
      s.pgs = a.payload.append ? [...s.pgs, ...a.payload.data] : a.payload.data;
      s.pgsPag = a.payload.pagination;
    });
    b.addCase(fetchRequirements.fulfilled, (s, a) => {
      s.requirements = a.payload.append ? [...s.requirements, ...a.payload.data] : a.payload.data;
      s.reqsPag = a.payload.pagination;
    });
  },
});

export const { clearRooms } = roomSlice.actions;
export default roomSlice.reducer;
