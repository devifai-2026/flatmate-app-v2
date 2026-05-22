import React, { useEffect, useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity, Image, FlatList, Dimensions, RefreshControl, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { getAvatar } from '../utils/constants';
import { useTheme } from '../context/ThemeContext';
import { fetchBalance } from '../redux/slices/walletSlice';
import api from '../services/api';
import { useNotifications } from '../context/NotificationContext';

const { width } = Dimensions.get('window');

const CATEGORIES = [
  { label: 'Rooms', icon: 'bed', color: '#FF1351' },
  { label: 'PGs', icon: 'business', color: '#6366F1' },
  { label: 'Roommates', icon: 'people', color: '#F59E0B' },
  { label: 'Teams', icon: 'people-circle', color: '#10B981' },
];

export default function HomeScreen() {
  const nav = useNavigation();
  const dispatch = useDispatch();
  const { theme, toggleTheme } = useTheme();
  const { user, token } = useSelector((s) => s.auth);
  const { balance } = useSelector((s) => s.wallet);
  const { unreadCount } = useNotifications();
  const [rooms, setRooms] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const t = theme;

  const load = () => {
    api.get('/rooms?limit=5').then((r) => setRooms(r.data.rooms || r.data.data || [])).catch(() => {});
    dispatch(fetchBalance());
  };

  useEffect(() => { load(); }, []);
  const onRefresh = () => { setRefreshing(true); load(); setTimeout(() => setRefreshing(false), 500); };

  return (
    <View style={{ flex: 1, backgroundColor: t.surface }}>
      <StatusBar barStyle={t.statusBar === 'light' ? 'light-content' : 'dark-content'} />
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={t.primary} />} showsVerticalScrollIndicator={false}>

          {/* ── Header ── */}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 10, paddingBottom: 6 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Image source={{ uri: getAvatar(user?._id, user?.profileImage) }} style={{ width: 46, height: 46, borderRadius: 23, borderWidth: 2.5, borderColor: t.primary + '25', marginRight: 12 }} />
              <View>
                <Text style={{ fontSize: 13, color: t.muted, fontWeight: '500' }}>Welcome back</Text>
                <Text style={{ fontSize: 22, fontWeight: '800', color: t.text }}>{user?.name?.split(' ')[0] || 'Hello'}</Text>
              </View>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <TouchableOpacity onPress={toggleTheme} activeOpacity={0.7}
                style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: t.card, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: t.border, marginRight: 8 }}>
                <Ionicons name={t.isDark ? 'sunny' : 'moon'} size={18} color={t.isDark ? '#F59E0B' : '#6366F1'} />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => nav.navigate('Notifications')} activeOpacity={0.7}
                style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: t.card, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: t.border }}>
                <Ionicons name="notifications-outline" size={18} color={t.text} />
                {unreadCount > 0 && (
                  <View style={{ position: 'absolute', top: -2, right: -2, backgroundColor: '#FF1351', borderRadius: 9, minWidth: 18, height: 18, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4, borderWidth: 2, borderColor: t.card }}>
                    <Text style={{ color: '#fff', fontSize: 9, fontWeight: '800' }}>{unreadCount > 99 ? '99+' : unreadCount}</Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>
          </View>

          {/* ── Search Bar ── */}
          <TouchableOpacity onPress={() => nav.navigate('Search')} activeOpacity={0.8}
            style={{ marginHorizontal: 20, marginTop: 14, flexDirection: 'row', alignItems: 'center', backgroundColor: t.card, borderRadius: 18, paddingHorizontal: 16, paddingVertical: 14, borderWidth: 1, borderColor: t.border }}>
            <View style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: t.primary + '12', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
              <Ionicons name="search" size={18} color={t.primary} />
            </View>
            <Text style={{ flex: 1, fontSize: 15, color: t.muted }}>Search rooms, PGs, roommates...</Text>
            <View style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: t.primary, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="options" size={16} color="#fff" />
            </View>
          </TouchableOpacity>

          {/* ── Categories ── */}
          <View style={{ flexDirection: 'row', paddingHorizontal: 20, marginTop: 20 }}>
            {CATEGORIES.map((c, i) => (
              <TouchableOpacity key={c.label} onPress={() => {
                if (c.label === 'Teams') nav.navigate('Teams');
                else {
                  const tabIdx = c.label === 'Rooms' ? 0 : c.label === 'PGs' ? 1 : 2;
                  nav.navigate('MainTabs', { screen: 'Search', params: { tab: tabIdx, _ts: Date.now() } });
                }
              }} activeOpacity={0.8}
                style={{ flex: 1, alignItems: 'center', marginRight: i < 3 ? 10 : 0 }}>
                <View style={{ width: 56, height: 56, borderRadius: 18, backgroundColor: c.color + (t.isDark ? '20' : '10'), alignItems: 'center', justifyContent: 'center', marginBottom: 6 }}>
                  <Ionicons name={c.icon} size={24} color={c.color} />
                </View>
                <Text style={{ fontSize: 11, fontWeight: '700', color: t.text }}>{c.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* ── Create Post CTA ── */}
          <TouchableOpacity onPress={() => token ? nav.navigate('Post') : nav.navigate('Login')} activeOpacity={0.85} style={{ marginHorizontal: 20, marginTop: 20 }}>
            <LinearGradient
              colors={t.isDark ? [t.primary + '18', t.primaryDark + '12'] : [t.primary + '08', t.primaryLight + '06']}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              style={{ borderRadius: 18, padding: 18, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: t.primary + '25' }}>
              <View style={{ width: 48, height: 48, borderRadius: 16, backgroundColor: t.primary, alignItems: 'center', justifyContent: 'center', marginRight: 14 }}>
                <Ionicons name="add" size={26} color="#fff" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 16, fontWeight: '800', color: t.text }}>Create a Post</Text>
                <Text style={{ fontSize: 12, color: t.muted, marginTop: 2 }}>List your room, PG or find a roommate</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={t.primary} />
            </LinearGradient>
          </TouchableOpacity>

          {/* ── Wallet Card ── */}
          <TouchableOpacity onPress={() => nav.navigate('Wallet')} activeOpacity={0.85} style={{ marginHorizontal: 20, marginTop: 16 }}>
            <LinearGradient
              colors={t.isDark ? ['#1E1E2E', '#2A1A30'] : [t.primary, t.primaryDark]}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
              style={{ borderRadius: 22, padding: 20, overflow: 'hidden', borderWidth: t.isDark ? 1 : 0, borderColor: t.primary + '30' }}>
              <View style={{ position: 'absolute', top: -20, right: -20, width: 100, height: 100, borderRadius: 50, backgroundColor: t.isDark ? t.primary + '10' : '#ffffff10' }} />
              <View style={{ position: 'absolute', bottom: -30, left: -20, width: 80, height: 80, borderRadius: 40, backgroundColor: t.isDark ? t.primary + '08' : '#ffffff08' }} />
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <View>
                  <Text style={{ color: t.isDark ? t.primary : '#ffffffAA', fontSize: 12, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1.2 }}>Wallet Balance</Text>
                  <Text style={{ color: t.isDark ? t.text : '#fff', fontSize: 38, fontWeight: '800', marginTop: 2 }}>{balance}<Text style={{ fontSize: 15, fontWeight: '500' }}> tokens</Text></Text>
                </View>
                <View style={{ width: 50, height: 50, borderRadius: 17, backgroundColor: t.isDark ? t.primary + '15' : '#ffffff15', alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name="wallet" size={24} color={t.isDark ? t.primary : '#fff'} />
                </View>
              </View>
              <TouchableOpacity onPress={() => nav.navigate('Wallet')} activeOpacity={0.8}
                style={{ marginTop: 14, backgroundColor: t.isDark ? t.primary + '20' : '#ffffff20', borderRadius: 14, paddingVertical: 12, alignItems: 'center', borderWidth: 1, borderColor: t.isDark ? t.primary + '25' : '#ffffff15' }}>
                <Text style={{ color: t.isDark ? t.primary : '#fff', fontWeight: '700', fontSize: 14 }}>Add 20 Tokens for ₹19</Text>
              </TouchableOpacity>
            </LinearGradient>
          </TouchableOpacity>

          {/* ── Quick Actions ── */}
          <View style={{ paddingHorizontal: 20, marginTop: 22 }}>
            <Text style={{ fontSize: 17, fontWeight: '800', color: t.text, marginBottom: 12 }}>Quick Actions</Text>
            <View style={{ flexDirection: 'row', marginBottom: 8 }}>
              {[
                { icon: 'list', label: 'My Listings', color: t.primary, route: 'ManageListings' },
                { icon: 'heart', label: 'Saved', color: '#EF4444', route: 'Saved' },
              ].map((a, i) => (
                <TouchableOpacity key={a.label} onPress={() => nav.navigate(a.route)} activeOpacity={0.8}
                  style={{ flex: 1, backgroundColor: t.card, borderRadius: 18, padding: 16, alignItems: 'center', borderWidth: 1, borderColor: t.border, marginRight: i === 0 ? 8 : 0 }}>
                  <View style={{ width: 46, height: 46, borderRadius: 15, backgroundColor: a.color + '10', alignItems: 'center', justifyContent: 'center', marginBottom: 8 }}>
                    <Ionicons name={a.icon} size={22} color={a.color} />
                  </View>
                  <Text style={{ fontSize: 11, fontWeight: '700', color: t.text }}>{a.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={{ flexDirection: 'row' }}>
              {[
                { icon: 'sparkles', label: 'Preferences', color: '#8B5CF6', route: 'Preferences' },
                { icon: 'wallet', label: 'Wallet', color: '#F59E0B', route: 'Wallet' },
              ].map((a, i) => (
                <TouchableOpacity key={a.label} onPress={() => nav.navigate(a.route)} activeOpacity={0.8}
                  style={{ flex: 1, backgroundColor: t.card, borderRadius: 18, padding: 16, alignItems: 'center', borderWidth: 1, borderColor: t.border, marginRight: i === 0 ? 8 : 0 }}>
                  <View style={{ width: 46, height: 46, borderRadius: 15, backgroundColor: a.color + '10', alignItems: 'center', justifyContent: 'center', marginBottom: 8 }}>
                    <Ionicons name={a.icon} size={22} color={a.color} />
                  </View>
                  <Text style={{ fontSize: 11, fontWeight: '700', color: t.text }}>{a.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* ── Latest 5 Rooms ── */}
          <View style={{ marginTop: 24 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, marginBottom: 12 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={{ fontSize: 17, fontWeight: '800', color: t.text }}>Latest Rooms</Text>
                {rooms.length > 0 && (
                  <View style={{ backgroundColor: t.primary + '15', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2, marginLeft: 8 }}>
                    <Text style={{ fontSize: 11, fontWeight: '700', color: t.primary }}>{rooms.length}</Text>
                  </View>
                )}
              </View>
              <TouchableOpacity onPress={() => nav.navigate('Search')} activeOpacity={0.7} style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={{ fontSize: 13, fontWeight: '600', color: t.primary }}>See All</Text>
                <Ionicons name="chevron-forward" size={14} color={t.primary} style={{ marginLeft: 2 }} />
              </TouchableOpacity>
            </View>

            {rooms.length === 0 ? (
              <View style={{ alignItems: 'center', paddingVertical: 30, marginHorizontal: 20, backgroundColor: t.card, borderRadius: 18, borderWidth: 1, borderColor: t.border }}>
                <Ionicons name="home-outline" size={32} color={t.muted + '40'} />
                <Text style={{ fontSize: 13, color: t.muted, marginTop: 8 }}>No rooms listed yet</Text>
              </View>
            ) : (
              <FlatList
                data={rooms}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: 20 }}
                keyExtractor={(i) => i._id}
                renderItem={({ item }) => (
                  <TouchableOpacity onPress={() => nav.navigate('RoomDetail', { id: item._id })} activeOpacity={0.85}
                    style={{ width: width * 0.65, backgroundColor: t.card, borderRadius: 18, overflow: 'hidden', marginRight: 12, borderWidth: 1, borderColor: t.border }}>
                    <View>
                      <Image source={{ uri: item.images?.[0] || 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=400' }} style={{ width: '100%', height: 130 }} />
                      <LinearGradient colors={['transparent', 'rgba(0,0,0,0.5)']} style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 50, justifyContent: 'flex-end', paddingHorizontal: 12, paddingBottom: 8 }}>
                        <Text style={{ fontSize: 16, fontWeight: '800', color: '#fff' }}>₹{item.rent?.toLocaleString('en-IN')}<Text style={{ fontSize: 10, fontWeight: '500' }}>/mo</Text></Text>
                      </LinearGradient>
                      {item.createdAt && (Date.now() - new Date(item.createdAt).getTime() < 86400000) && (
                        <View style={{ position: 'absolute', top: 8, left: 8, backgroundColor: t.primary, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5 }}>
                          <Text style={{ fontSize: 10, fontWeight: '800', color: '#fff' }}>NEW</Text>
                        </View>
                      )}
                    </View>
                    <View style={{ padding: 12 }}>
                      <Text numberOfLines={1} style={{ fontSize: 14, fontWeight: '700', color: t.text }}>{item.title}</Text>
                      <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
                        <Ionicons name="location" size={12} color={t.primary} style={{ marginRight: 3 }} />
                        <Text numberOfLines={1} style={{ fontSize: 11, color: t.muted, flex: 1 }}>{item.location}</Text>
                      </View>
                      {(item.roomType || item.furnishing) && (
                        <View style={{ flexDirection: 'row', marginTop: 6 }}>
                          {item.roomType && (
                            <View style={{ backgroundColor: t.isDark ? t.border : '#F3F4F6', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2, marginRight: 6 }}>
                              <Text style={{ fontSize: 10, fontWeight: '600', color: t.text, textTransform: 'uppercase' }}>{item.roomType}</Text>
                            </View>
                          )}
                          {item.furnishing && (
                            <View style={{ backgroundColor: t.isDark ? t.border : '#F3F4F6', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2 }}>
                              <Text style={{ fontSize: 10, fontWeight: '600', color: t.text, textTransform: 'capitalize' }}>{item.furnishing?.replace(/-/g, ' ')}</Text>
                            </View>
                          )}
                        </View>
                      )}
                    </View>
                  </TouchableOpacity>
                )}
              />
            )}
          </View>

          {/* ── List Property CTA ── */}
          <View style={{ marginHorizontal: 20, marginTop: 24 }}>
            <LinearGradient
              colors={t.isDark ? [t.primary + '12', t.primaryDark + '08'] : [t.primary + '08', t.primaryLight + '06']}
              style={{ borderRadius: 20, padding: 20, borderWidth: 1, borderColor: t.primary + '20' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 14 }}>
                <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: t.primary + '15', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                  <Ionicons name="home" size={20} color={t.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 16, fontWeight: '800', color: t.text }}>List Your Property</Text>
                  <Text style={{ fontSize: 12, color: t.muted, marginTop: 2 }}>Start receiving enquiries today. Zero brokerage.</Text>
                </View>
              </View>
              <View style={{ flexDirection: 'row' }}>
                <TouchableOpacity onPress={() => token ? nav.navigate('Post', { tab: 'room' }) : nav.navigate('Login')} activeOpacity={0.8}
                  style={{ flex: 1, backgroundColor: t.primary, borderRadius: 14, paddingVertical: 13, alignItems: 'center', marginRight: 8 }}>
                  <Text style={{ color: '#fff', fontWeight: '700', fontSize: 13 }}>Post Room</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => token ? nav.navigate('Post', { tab: 'pg' }) : nav.navigate('Login')} activeOpacity={0.8}
                  style={{ flex: 1, backgroundColor: t.card, borderRadius: 14, paddingVertical: 13, alignItems: 'center', borderWidth: 1, borderColor: t.primary + '40' }}>
                  <Text style={{ color: t.primary, fontWeight: '700', fontSize: 13 }}>Post PG</Text>
                </TouchableOpacity>
              </View>
            </LinearGradient>
          </View>

          {/* ── Find Roommate CTA ── */}
          <View style={{ marginHorizontal: 20, marginTop: 16 }}>
            <LinearGradient
              colors={t.isDark ? ['#2A1A20', '#1A1A2E'] : [t.primary + '08', '#FFF1F4']}
              style={{ borderRadius: 20, padding: 20, borderWidth: 1, borderColor: t.primary + '20' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View style={{ width: 48, height: 48, borderRadius: 16, backgroundColor: t.primary + '12', alignItems: 'center', justifyContent: 'center', marginRight: 14 }}>
                  <Ionicons name="people" size={24} color={t.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 16, fontWeight: '800', color: t.text }}>Looking for a Roommate?</Text>
                  <Text style={{ fontSize: 12, color: t.muted, marginTop: 2 }}>Post your requirement and get matched with compatible people</Text>
                </View>
              </View>
              <TouchableOpacity onPress={() => token ? nav.navigate('Post', { tab: 'requirement' }) : nav.navigate('Login')} activeOpacity={0.8}
                style={{ marginTop: 14, backgroundColor: t.primary, borderRadius: 14, paddingVertical: 14, alignItems: 'center', flexDirection: 'row', justifyContent: 'center' }}>
                <Ionicons name="search" size={16} color="#fff" style={{ marginRight: 6 }} />
                <Text style={{ color: '#fff', fontWeight: '700', fontSize: 14 }}>Find Roommate</Text>
              </TouchableOpacity>
            </LinearGradient>
          </View>

          {/* ── Why FlatMate ── */}
          <View style={{ marginHorizontal: 20, marginTop: 20, backgroundColor: t.card, borderRadius: 20, padding: 20, borderWidth: 1, borderColor: t.border }}>
            <Text style={{ fontSize: 15, fontWeight: '800', color: t.text, marginBottom: 14 }}>Why FlatMate?</Text>
            <View style={{ flexDirection: 'row' }}>
              {[
                { icon: 'shield-checkmark', label: 'Verified\nProfiles', color: '#10B981' },
                { icon: 'chatbubbles', label: 'Secure\nChat', color: '#6366F1' },
                { icon: 'cash', label: 'Zero\nBrokerage', color: '#F59E0B' },
                { icon: 'sparkles', label: 'Smart\nMatching', color: t.primary },
              ].map((s) => (
                <View key={s.label} style={{ flex: 1, alignItems: 'center' }}>
                  <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: s.color + (t.isDark ? '18' : '10'), alignItems: 'center', justifyContent: 'center', marginBottom: 8 }}>
                    <Ionicons name={s.icon} size={20} color={s.color} />
                  </View>
                  <Text style={{ fontSize: 10, fontWeight: '600', color: t.muted, textAlign: 'center', lineHeight: 14 }}>{s.label}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* ── Platform Stats ── */}
          <View style={{ flexDirection: 'row', marginHorizontal: 20, marginTop: 16 }}>
            {[
              { val: '10K+', label: 'Users', icon: 'people' },
              { val: '5K+', label: 'Rooms', icon: 'home' },
              { val: '25K+', label: 'Matches', icon: 'heart' },
              { val: '50+', label: 'Cities', icon: 'globe' },
            ].map((s, i) => (
              <View key={s.label} style={{ flex: 1, alignItems: 'center', backgroundColor: t.card, borderRadius: 16, paddingVertical: 14, marginRight: i < 3 ? 8 : 0, borderWidth: 1, borderColor: t.border }}>
                <Ionicons name={s.icon} size={18} color={t.primary} />
                <Text style={{ fontSize: 16, fontWeight: '800', color: t.text, marginTop: 4 }}>{s.val}</Text>
                <Text style={{ fontSize: 9, fontWeight: '600', color: t.muted, marginTop: 2 }}>{s.label}</Text>
              </View>
            ))}
          </View>

          <View style={{ height: 100 }} />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
