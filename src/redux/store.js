import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import roomReducer from './slices/roomSlice';
import chatReducer from './slices/chatSlice';
import wishlistReducer from './slices/wishlistSlice';
import walletReducer from './slices/walletSlice';
import userReducer from './slices/userSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    rooms: roomReducer,
    chat: chatReducer,
    wishlist: wishlistReducer,
    wallet: walletReducer,
    user: userReducer,
  },
  middleware: (getDefault) => getDefault({ serializableCheck: false }),
});
