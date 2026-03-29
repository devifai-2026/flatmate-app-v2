# FlatMate - Mobile App

React Native (Expo) mobile app for [JustFlatMate](https://justflatmate.com) — India's platform for finding rooms, PGs, and roommates.

## Features

- **Room & PG Listings** — Browse, search, filter, and post rooms/PGs with photos, amenities, and location
- **Roommate Matching** — Find compatible roommates with lifestyle-based match % scoring
- **Real-time Chat** — Text, photo, audio messages, and live location sharing via Socket.io
- **Teams** — Create/join house-hunting teams with shared wishlists and group chat
- **Wallet** — Token-based system with Razorpay payments to unlock contacts
- **Dark/Light Mode** — Full theme support with persistence
- **Deep Linking** — Shared links open in-app if installed, otherwise in browser
- **Support Tickets** — In-app help desk with chat-style messaging
- **Notifications** — Real-time notifications with read all / clear all

## Tech Stack

- **Framework:** React Native with Expo SDK 55
- **Navigation:** React Navigation (Stack + Bottom Tabs)
- **State:** Redux Toolkit
- **Chat:** Socket.io
- **Payments:** Razorpay
- **Location:** Mapbox Geocoding API
- **Image Upload:** ImgBB
- **Theme:** Custom ThemeContext with expo-secure-store persistence

## Getting Started

```bash
# Install dependencies
npm install

# Start development
npx expo start

# Run on Android
npx expo run:android

# Run on iOS
npx expo run:ios
```

## Building

```bash
# APK for testing
npx eas-cli build --profile preview --platform android

# Production APK
npx eas-cli build --profile production-apk --platform android

# AAB for Play Store
npx eas-cli build --profile production --platform android
```

## Project Structure

```
src/
├── components/       # Reusable UI components
├── context/          # Theme, Notification contexts
├── hooks/            # Custom hooks (useSocket)
├── navigation/       # App navigator with tab bar
├── redux/            # Redux store and slices
├── screens/          # All app screens
├── services/         # API client
└── utils/            # Constants, match score algorithm
```

## API

Backend: [justflatmate.in/api](https://justflatmate.in/api)
Web: [justflatmate.com](https://justflatmate.com)
