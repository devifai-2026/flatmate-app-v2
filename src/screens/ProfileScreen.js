import React, { useEffect, useState, useCallback } from 'react';
import { ScrollView, View, Text, TouchableOpacity, Image, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { useSelector, useDispatch } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Toast from 'react-native-toast-message';
import { COLORS as _C, getAvatar, LIFESTYLE_TAGS } from '../utils/constants';
import { useTheme, useColors } from '../context/ThemeContext';
import { logout } from '../redux/slices/authSlice';
import api from '../services/api';

const menuItems = [
  { id: 'edit', label: 'Edit Profile', icon: 'person-outline', route: 'EditProfile' },
  { id: 'listings', label: 'My Listings', icon: 'list-outline', route: 'ManageListings' },
  { id: 'wallet', label: 'Wallet', icon: 'wallet-outline', route: 'Wallet' },
  { id: 'teams', label: 'Teams', icon: 'people-outline', route: 'Teams' },
  { id: 'saved', label: 'Saved', icon: 'bookmark-outline', route: 'Saved' },
  { id: 'preferences', label: 'Preferences', icon: 'options-outline', route: 'Preferences' },
  { id: 'notifications', label: 'Notifications', icon: 'notifications-outline', route: 'Notifications' },
  { id: 'support', label: 'Support', icon: 'help-circle-outline', route: 'Support' },
];

export default function ProfileScreen() {
  const C = useColors();
  const { theme: t, toggleTheme } = useTheme();
  const nav = useNavigation();
  const route = useRoute();
  const dispatch = useDispatch();
  const { user: authUser, token } = useSelector((s) => s.auth);
  const isOtherUser = route.params?.userId && route.params.userId !== authUser?._id;
  useFocusEffect(useCallback(() => {
    if (!isOtherUser && !token) { nav.navigate('Home'); nav.navigate('Login'); }
  }, [isOtherUser, token]));
  const [profile, setProfile] = useState(isOtherUser ? null : authUser);
  const [loading, setLoading] = useState(isOtherUser);

  useEffect(() => {
    if (isOtherUser) {
      api.get(`/users/${route.params.userId}`)
        .then((r) => setProfile(r.data.data))
        .catch(() => nav.goBack())
        .finally(() => setLoading(false));
    } else {
      setProfile(authUser);
    }
  }, [route.params?.userId, authUser]);

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: () => dispatch(logout()) },
    ]);
  };

  if (loading) return <View style={{ flex: 1, backgroundColor: C.surface, justifyContent: 'center', alignItems: 'center' }}><ActivityIndicator size="large" color={C.primary} /></View>;
  if (!profile) return null;

  const getTagInfo = (tagId) => LIFESTYLE_TAGS.find((t) => t.id === tagId);

  return (
    <View style={{ flex: 1, backgroundColor: C.surface }}>
      <SafeAreaView style={{ flex: 1 }}>
        {isOtherUser && (
          <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 }}>
            <TouchableOpacity onPress={() => nav.goBack()} style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: C.border }}>
              <Ionicons name="arrow-back" size={20} color={C.text} />
            </TouchableOpacity>
            <Text style={{ flex: 1, fontSize: 17, fontWeight: '700', color: C.text, textAlign: 'center' }}>Profile</Text>
            <View style={{ width: 36 }} />
          </View>
        )}

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 20, paddingBottom: 100 }}>
          {/* Profile Card */}
          <View style={{ backgroundColor: C.card, borderRadius: 24, padding: 24, alignItems: 'center', marginBottom: 16, borderWidth: 1, borderColor: C.border }}>
            <Image source={{ uri: getAvatar(profile._id, profile.profileImage) }} style={{ width: 90, height: 90, borderRadius: 45, marginBottom: 14, borderWidth: 3, borderColor: C.primary + '20' }} />
            <Text style={{ fontSize: 22, fontWeight: '800', color: C.text }}>{profile.name || `${profile.firstName || ''} ${profile.surname || ''}`.trim() || 'User'}</Text>
            {profile.phone && <Text style={{ fontSize: 13, color: C.muted, marginTop: 4 }}>{profile.phone}</Text>}
            {profile.city && (
              <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 6 }}>
                <Ionicons name="location-outline" size={14} color={C.primary} style={{ marginRight: 4 }} />
                <Text style={{ fontSize: 13, color: C.muted }}>{profile.city}</Text>
              </View>
            )}
            {/* Badges */}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', marginTop: 14 }}>
              {profile.verified && (
                <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: C.success + '15', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6, marginRight: 6, marginBottom: 6 }}>
                  <Ionicons name="checkmark-circle" size={14} color={C.success} style={{ marginRight: 4 }} />
                  <Text style={{ fontSize: 11, fontWeight: '600', color: C.success }}>Verified</Text>
                </View>
              )}
              {profile.userType && (
                <View style={{ backgroundColor: C.primary + '12', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6, marginRight: 6, marginBottom: 6 }}>
                  <Text style={{ fontSize: 11, fontWeight: '600', color: C.primary, textTransform: 'capitalize' }}>{profile.userType}</Text>
                </View>
              )}
              {profile.occupation && (
                <View style={{ backgroundColor: '#3B82F615', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6, marginBottom: 6 }}>
                  <Text style={{ fontSize: 11, fontWeight: '600', color: '#3B82F6', textTransform: 'capitalize' }}>{profile.occupation}</Text>
                </View>
              )}
            </View>
          </View>

          {/* Lifestyle Tags */}
          {profile.lifestyleTags?.length > 0 && (
            <View style={{ backgroundColor: C.card, borderRadius: 18, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: C.border }}>
              <Text style={{ fontSize: 14, fontWeight: '700', color: C.text, marginBottom: 10 }}>Lifestyle</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                {profile.lifestyleTags.map((tagId) => {
                  const tag = getTagInfo(tagId);
                  return (
                    <View key={tagId} style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: C.primary + '10', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 5, marginRight: 6, marginBottom: 6 }}>
                      <Text style={{ fontSize: 12, marginRight: 4 }}>{tag?.emoji || ''}</Text>
                      <Text style={{ fontSize: 11, fontWeight: '600', color: C.primary }}>{tag?.label || tagId}</Text>
                    </View>
                  );
                })}
              </View>
            </View>
          )}

          {/* Menu (only for own profile) */}
          {!isOtherUser && (
            <View style={{ backgroundColor: C.card, borderRadius: 18, overflow: 'hidden', marginBottom: 16, borderWidth: 1, borderColor: C.border }}>
              {menuItems.map((item, idx) => (
                <TouchableOpacity key={item.id} onPress={() => nav.navigate(item.route)} activeOpacity={0.7}
                  style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: idx < menuItems.length - 1 ? 1 : 0, borderBottomColor: C.border }}>
                  <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: C.primary + '08', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                    <Ionicons name={item.icon} size={18} color={C.primary} />
                  </View>
                  <Text style={{ flex: 1, fontSize: 14, fontWeight: '500', color: C.text }}>{item.label}</Text>
                  <Ionicons name="chevron-forward" size={18} color={C.muted} />
                </TouchableOpacity>
              ))}

              {/* Dark mode toggle inside menu */}
              <TouchableOpacity onPress={toggleTheme} activeOpacity={0.7}
                style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, borderTopWidth: 1, borderTopColor: C.border }}>
                <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: t.isDark ? '#F59E0B15' : '#6366F115', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                  <Ionicons name={t.isDark ? 'sunny' : 'moon'} size={18} color={t.isDark ? '#F59E0B' : '#6366F1'} />
                </View>
                <Text style={{ flex: 1, fontSize: 14, fontWeight: '500', color: C.text }}>{t.isDark ? 'Light Mode' : 'Dark Mode'}</Text>
                <View style={{ width: 44, height: 26, borderRadius: 13, backgroundColor: t.isDark ? C.primary : C.border, justifyContent: 'center', padding: 2 }}>
                  <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: '#fff', alignSelf: t.isDark ? 'flex-end' : 'flex-start' }} />
                </View>
              </TouchableOpacity>
            </View>
          )}

          {/* Logout */}
          {!isOtherUser && (
            <TouchableOpacity onPress={handleLogout} activeOpacity={0.7}
              style={{ backgroundColor: C.error + '10', borderRadius: 16, paddingVertical: 16, alignItems: 'center', borderWidth: 1, borderColor: C.error + '20' }}>
              <Text style={{ color: C.error, fontWeight: '700', fontSize: 15 }}>Logout</Text>
            </TouchableOpacity>
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
