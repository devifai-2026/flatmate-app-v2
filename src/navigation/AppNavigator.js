import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { View, Text, Platform, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import * as SecureStore from 'expo-secure-store';
import { loadStoredAuth } from '../redux/slices/authSlice';
import { fetchProfile } from '../redux/slices/userSlice';
import { fetchBalance, fetchUnlockedIds } from '../redux/slices/walletSlice';
import { fetchSavedIds } from '../redux/slices/wishlistSlice';
import { fetchConversations } from '../redux/slices/chatSlice';
import { COLORS } from '../utils/constants';
import { useTheme } from '../context/ThemeContext';
import useSocket from '../hooks/useSocket';
import { NotificationProvider, useNotifications } from '../context/NotificationContext';

// Screens
import LoginScreen from '../screens/LoginScreen';
import OnboardingScreen from '../screens/OnboardingScreen';
import HomeScreen from '../screens/HomeScreen';
import SearchScreen from '../screens/SearchScreen';
import ChatListScreen from '../screens/ChatListScreen';
import ChatScreen from '../screens/ChatScreen';
import ProfileScreen from '../screens/ProfileScreen';
import WalletScreen from '../screens/WalletScreen';
import RoomDetailScreen from '../screens/RoomDetailScreen';
import PGDetailScreen from '../screens/PGDetailScreen';
import RoommateDetailScreen from '../screens/RoommateDetailScreen';
import PostListingScreen from '../screens/PostListingScreen';
import NotificationsScreen from '../screens/NotificationsScreen';
import TeamsScreen from '../screens/TeamsScreen';
import SavedScreen from '../screens/SavedScreen';
import PreferencesScreen from '../screens/PreferencesScreen';
import ManageListingsScreen from '../screens/ManageListingsScreen';
import EditProfileScreen from '../screens/EditProfileScreen';
import SupportScreen from '../screens/SupportScreen';
import WelcomeScreen from '../screens/WelcomeScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

function TabIcon({ name, focused, size }) {
  return <Ionicons name={focused ? name : `${name}-outline`} size={size} color={focused ? t.primary : t.muted} />;
}

function ChatBadge() {
  const { conversations } = useSelector((s) => s.chat);
  const count = conversations.filter((c) => c.unreadCount > 0).length;
  if (!count) return null;
  return (
    <View style={{ position: 'absolute', top: -2, right: -6, backgroundColor: COLORS.primary, borderRadius: 10, minWidth: 16, height: 16, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3 }}>
      <Text style={{ color: '#fff', fontSize: 9, fontWeight: '800' }}>{count > 9 ? '9+' : count}</Text>
    </View>
  );
}

function FloatingTabBar({ state, descriptors, navigation }) {
  const { theme: t } = useTheme();
  const { token } = useSelector((s) => s.auth);
  const insets = useSafeAreaInsets();
  return (
    <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, paddingBottom: Math.max(insets.bottom, Platform.OS === 'ios' ? 16 : 8), paddingTop: 8, paddingHorizontal: 12, backgroundColor: t.tabBar, borderTopLeftRadius: 24, borderTopRightRadius: 24, shadowColor: '#000', shadowOffset: { width: 0, height: -4 }, shadowOpacity: t.isDark ? 0.3 : 0.08, shadowRadius: 16, elevation: 16, borderTopWidth: t.isDark ? 1 : 0, borderColor: t.border }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around' }}>
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const isPost = route.name === 'Post';

          const iconMap = { Home: 'home', Search: 'search', Post: 'add', Chats: 'chatbubble-ellipses', Profile: 'person' };
          const iconName = iconMap[route.name] || 'home';
          const label = isPost ? 'Post' : route.name;

          const onPress = () => {
            if (!token && ['Post', 'Chats', 'Profile'].includes(route.name)) {
              navigation.navigate('Login');
              return;
            }
            const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!focused && !event.defaultPrevented) navigation.navigate(route.name);
          };

          if (isPost) {
            return (
              <TouchableOpacity key={route.key} onPress={onPress} activeOpacity={0.8}
                style={{ alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 }}>
                <LinearGradient
                  colors={[t.primary, t.primaryDark]}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                  style={{
                    width: 44, height: 44, borderRadius: 14,
                    alignItems: 'center', justifyContent: 'center',
                    shadowColor: t.primary,
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: 0.35,
                    shadowRadius: 8,
                    elevation: 8,
                  }}>
                  <Ionicons name="add" size={24} color="#fff" />
                </LinearGradient>
                <Text style={{ fontSize: 10, fontWeight: '500', color: t.muted, marginTop: 3 }}>Post</Text>
              </TouchableOpacity>
            );
          }

          return (
            <TouchableOpacity key={route.key} onPress={onPress} activeOpacity={0.7}
              style={{ alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 }}>
              <View style={{ height: 44, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name={focused ? iconName : `${iconName}-outline`} size={24} color={focused ? t.primary : t.muted} />
                {route.name === 'Chats' && <ChatBadge />}
              </View>
              <Text style={{ fontSize: 10, fontWeight: focused ? '800' : '500', color: focused ? COLORS.primary : COLORS.muted, marginTop: 3 }}>{label}</Text>
              {focused && <View style={{ width: 5, height: 5, borderRadius: 2.5, backgroundColor: t.primary, marginTop: 2 }} />}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

function BottomTabs() {
  return (
    <Tab.Navigator
      tabBar={(props) => <FloatingTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Search" component={SearchScreen} />
      <Tab.Screen name="Post" component={PostListingScreen} />
      <Tab.Screen name="Chats" component={ChatListScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

function SocketProvider({ children }) {
  const socket = useSocket();
  const dispatch = useDispatch();
  const { increment } = useNotifications();

  useEffect(() => {
    if (!socket) return;
    const onNewMessage = () => dispatch(fetchConversations());
    const onMessagesRead = () => dispatch(fetchConversations());
    const onNewNotification = () => increment();
    const onTicketMessage = () => increment();
    const onTicketStatus = () => increment();

    socket.on('new-message', onNewMessage);
    socket.on('messages-read', onMessagesRead);
    socket.on('new-notification', onNewNotification);
    socket.on('ticket-message', onTicketMessage);
    socket.on('ticket-status', onTicketStatus);

    return () => {
      socket.off('new-message', onNewMessage);
      socket.off('messages-read', onMessagesRead);
      socket.off('new-notification', onNewNotification);
      socket.off('ticket-message', onTicketMessage);
      socket.off('ticket-status', onTicketStatus);
    };
  }, [socket, dispatch, increment]);

  return children;
}

const linking = {
  prefixes: ['justflatmate://', 'https://justflatmate.com', 'https://justflatmate.in'],
  config: {
    screens: {
      MainTabs: {
        screens: {
          Home: 'home',
          Search: 'search',
        },
      },
      RoomDetail: 'rooms/:id',
      PGDetail: 'pgs/:id',
      RoommateDetail: 'roommates/:id',
      Teams: 'teams',
      Wallet: 'wallet',
    },
  },
};

export default function AppNavigator() {
  const dispatch = useDispatch();
  const { token, user, hydrated } = useSelector((s) => s.auth);
  const { theme: t, loaded: themeLoaded } = useTheme();
  const [showWelcome, setShowWelcome] = useState(null);

  useEffect(() => { dispatch(loadStoredAuth()); }, [dispatch]);
  useEffect(() => {
    SecureStore.getItemAsync('welcome_seen').then(v => setShowWelcome(v !== 'true')).catch(() => setShowWelcome(true));
  }, []);
  useEffect(() => {
    if (token) {
      dispatch(fetchProfile());
      dispatch(fetchBalance());
      dispatch(fetchUnlockedIds());
      dispatch(fetchSavedIds());
      dispatch(fetchConversations());
    }
  }, [token, dispatch]);

  const dismissWelcome = async () => {
    await SecureStore.setItemAsync('welcome_seen', 'true');
    setShowWelcome(false);
  };

  if (!hydrated || showWelcome === null || !themeLoaded) return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: t.surface }}>
      <View style={{ width: 56, height: 56, borderRadius: 18, backgroundColor: t.primary, alignItems: 'center', justifyContent: 'center', marginBottom: 12 }}>
        <Text style={{ color: '#fff', fontWeight: '900', fontSize: 24 }}>F</Text>
      </View>
      <Text style={{ color: t.primary, fontWeight: '800', fontSize: 24 }}>FlatMate</Text>
    </View>
  );

  if (showWelcome && !token) return <WelcomeScreen onDone={dismissWelcome} />;

  const needsOnboarding = token && user && user.onboardingComplete === false;

  return (
    <NavigationContainer linking={linking}>
      <NotificationProvider>
      <SocketProvider>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          {needsOnboarding ? (
            <Stack.Screen name="Onboarding" component={OnboardingScreen} />
          ) : (
            <>
              <Stack.Screen name="MainTabs" component={BottomTabs} />
              <Stack.Screen name="Login" component={LoginScreen} />
              <Stack.Screen name="Chat" component={ChatScreen} />
              <Stack.Screen name="RoomDetail" component={RoomDetailScreen} />
              <Stack.Screen name="PGDetail" component={PGDetailScreen} />
              <Stack.Screen name="RoommateDetail" component={RoommateDetailScreen} />
              <Stack.Screen name="Notifications" component={NotificationsScreen} />
              <Stack.Screen name="Teams" component={TeamsScreen} />
              <Stack.Screen name="Saved" component={SavedScreen} />
              <Stack.Screen name="Wallet" component={WalletScreen} />
              <Stack.Screen name="Preferences" component={PreferencesScreen} />
              <Stack.Screen name="ManageListings" component={ManageListingsScreen} />
              <Stack.Screen name="EditProfile" component={EditProfileScreen} />
              <Stack.Screen name="Support" component={SupportScreen} />
              <Stack.Screen name="UserProfile" component={ProfileScreen} />
            </>
          )}
        </Stack.Navigator>
      </SocketProvider>
      </NotificationProvider>
    </NavigationContainer>
  );
}
