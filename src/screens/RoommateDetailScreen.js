import React, { useEffect, useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSelector, useDispatch } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';
import { COLORS as _C, getAvatar, LIFESTYLE_TAGS } from '../utils/constants';
import { useTheme, useColors } from '../context/ThemeContext';
import { SaveButton, ShareButton } from '../components/SaveShareButtons';
import { fetchBalance, addUnlocked } from '../redux/slices/walletSlice';
import api from '../services/api';

export default function RoommateDetailScreen() {
  const COLORS = useColors();
  const nav = useNavigation();
  const { id } = useRoute().params;
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const { balance, unlockedListings } = useSelector((s) => s.wallet);
  const [req, setReq] = useState(null);
  const [loading, setLoading] = useState(true);
  const [unlocking, setUnlocking] = useState(false);

  useEffect(() => {
    api.get(`/requirements/${id}`).then((r) => setReq(r.data.data)).catch(() => nav.goBack()).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.surface, justifyContent: 'center', alignItems: 'center' }}><ActivityIndicator size="large" color={COLORS.primary} /></SafeAreaView>;
  if (!req) return null;

  const ownerId = typeof req.createdBy === 'string' ? req.createdBy : req.createdBy?._id;
  const isOwn = user?._id === ownerId;
  const isUnlocked = isOwn || unlockedListings.some((u) => u.listingType === 'requirement' && u.listingId === req._id);

  const handleChat = async () => {
    if (!ownerId) return Toast.show({ type: 'error', text1: 'User info not available' });
    if (!isUnlocked) return handleUnlock();
    try {
      const res = await api.post('/messages', { receiverId: ownerId, text: 'Hi, I saw your requirement!' });
      nav.navigate('Chat', { conversationId: res.data.data?.conversation?._id });
    } catch (err) { Toast.show({ type: 'error', text1: err.response?.data?.message || 'Failed' }); }
  };

  const handleUnlock = async () => {
    if (balance < 19) { Toast.show({ type: 'error', text1: 'Insufficient tokens' }); nav.navigate('Wallet'); return; }
    setUnlocking(true);
    try {
      const res = await api.post('/wallet/unlock', { listingType: 'requirement', listingId: req._id });
      Toast.show({ type: 'success', text1: res.data.data.message });
      dispatch(addUnlocked({ listingType: 'requirement', listingId: req._id }));
      dispatch(fetchBalance());
    } catch (err) { Toast.show({ type: 'error', text1: err.response?.data?.message || 'Failed' }); }
    setUnlocking(false);
  };

  const getTagInfo = (tagId) => LIFESTYLE_TAGS.find((t) => t.id === tagId);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.surface }}>
      {/* Header */}
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 }}>
        <TouchableOpacity onPress={() => nav.goBack()} style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: COLORS.card, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 4, elevation: 2 }}>
          <Ionicons name="arrow-back" size={20} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={{ flex: 1, fontSize: 17, fontWeight: '700', color: COLORS.text, textAlign: 'center' }}>Roommate Requirement</Text>
        <View style={{ flexDirection: 'row' }}>
          <ShareButton title={req.title} url={`https://justflatmate.com/roommates/${req._id}`} c={COLORS} />
          <View style={{ width: 6 }} />
          <SaveButton itemType="requirement" itemId={req._id} c={COLORS} />
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 20 }}>
        {/* Profile Card */}
        <View style={{ backgroundColor: COLORS.card, borderRadius: 20, padding: 20, marginBottom: 16, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 12, elevation: 3, borderWidth: 0.5, borderColor: COLORS.border }}>
          <TouchableOpacity onPress={() => req.createdBy && nav.navigate('UserProfile', { userId: req.createdBy._id })}>
            <Image source={{ uri: getAvatar(req.createdBy?._id, req.createdBy?.profileImage) }} style={{ width: 80, height: 80, borderRadius: 40, marginBottom: 12, borderWidth: 3, borderColor: COLORS.primary + '20' }} />
          </TouchableOpacity>
          <Text style={{ fontSize: 20, fontWeight: '700', color: COLORS.text }}>{req.createdBy?.name || 'Anonymous'}</Text>
          {req.createdBy?.occupation && <Text style={{ fontSize: 13, color: COLORS.muted, marginTop: 2 }}>{req.createdBy.occupation}</Text>}
          {req.createdBy?.verified && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6, backgroundColor: COLORS.success + '15', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 }}>
              <Ionicons name="checkmark-circle" size={14} color={COLORS.success} />
              <Text style={{ fontSize: 11, fontWeight: '600', color: COLORS.success }}>Verified</Text>
            </View>
          )}
        </View>

        {/* Budget & Move-in */}
        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 16 }}>
          <View style={{ flex: 1, backgroundColor: COLORS.card, borderRadius: 16, padding: 16, borderWidth: 0.5, borderColor: COLORS.border }}>
            <View style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: COLORS.primary + '12', alignItems: 'center', justifyContent: 'center', marginBottom: 8 }}>
              <Ionicons name="wallet-outline" size={18} color={COLORS.primary} />
            </View>
            <Text style={{ fontSize: 9, color: COLORS.muted, textTransform: 'uppercase', fontWeight: '600' }}>Budget Range</Text>
            <Text style={{ fontSize: 15, fontWeight: '700', color: COLORS.text, marginTop: 2 }}>
              {req.budget?.min && req.budget?.max ? `₹${req.budget.min.toLocaleString('en-IN')} - ₹${req.budget.max.toLocaleString('en-IN')}` : req.budget?.min ? `₹${req.budget.min.toLocaleString('en-IN')}+` : 'Flexible'}
            </Text>
          </View>
          <View style={{ flex: 1, backgroundColor: COLORS.card, borderRadius: 16, padding: 16, borderWidth: 0.5, borderColor: COLORS.border }}>
            <View style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: COLORS.success + '12', alignItems: 'center', justifyContent: 'center', marginBottom: 8 }}>
              <Ionicons name="calendar-outline" size={18} color={COLORS.success} />
            </View>
            <Text style={{ fontSize: 9, color: COLORS.muted, textTransform: 'uppercase', fontWeight: '600' }}>Move-in Date</Text>
            <Text style={{ fontSize: 15, fontWeight: '700', color: COLORS.text, marginTop: 2 }}>
              {req.moveInDate ? new Date(req.moveInDate).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Flexible'}
            </Text>
          </View>
        </View>

        {/* Details */}
        <View style={{ backgroundColor: COLORS.card, borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 0.5, borderColor: COLORS.border }}>
          <Text style={{ fontSize: 14, fontWeight: '700', color: COLORS.text, marginBottom: 10 }}>Requirement Details</Text>
          {req.title && <Text style={{ fontSize: 16, fontWeight: '600', color: COLORS.text, marginBottom: 6 }}>{req.title}</Text>}
          {req.location && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 8 }}>
              <Ionicons name="location" size={14} color={COLORS.primary} />
              <Text style={{ fontSize: 13, color: COLORS.muted }}>{req.location}</Text>
            </View>
          )}
          {req.description && <Text style={{ fontSize: 13, color: COLORS.muted, lineHeight: 20 }}>{req.description}</Text>}
        </View>

        {/* Lifestyle Tags */}
        {req.lifestyleTags?.length > 0 && (
          <View style={{ backgroundColor: COLORS.card, borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 0.5, borderColor: COLORS.border }}>
            <Text style={{ fontSize: 14, fontWeight: '700', color: COLORS.text, marginBottom: 10 }}>Lifestyle</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {req.lifestyleTags.map((tagId) => {
                const tag = getTagInfo(tagId);
                return (
                  <View key={tagId} style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.primary + '10', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6, gap: 4 }}>
                    <Text style={{ fontSize: 12 }}>{tag?.emoji || '🏷️'}</Text>
                    <Text style={{ fontSize: 11, fontWeight: '600', color: COLORS.primary }}>{tag?.label || tagId}</Text>
                  </View>
                );
              })}
            </View>
          </View>
        )}

        {/* Details Grid */}
        {(req.gender || req.age || req.occupation || req.religion || req.foodPreference || req.languages || req.roomType) && (
          <View style={{ backgroundColor: COLORS.card, borderRadius: 16, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: COLORS.border }}>
            <Text style={{ fontSize: 14, fontWeight: '700', color: COLORS.text, marginBottom: 10 }}>About</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
              {[
                req.gender && { icon: 'person', label: 'Gender', value: req.gender },
                req.age && { icon: 'calendar', label: 'Age', value: req.age },
                req.occupation && { icon: 'briefcase', label: 'Occupation', value: req.occupation?.replace(/-/g, ' ') },
                req.religion && req.religion !== 'no-preference' && { icon: 'globe', label: 'Religion', value: req.religion },
                req.foodPreference && req.foodPreference !== 'no-preference' && { icon: 'restaurant', label: 'Food', value: req.foodPreference },
                req.roomType && { icon: 'bed', label: 'Room Type', value: req.roomType },
                req.languages?.length > 0 && { icon: 'chatbubble', label: 'Languages', value: Array.isArray(req.languages) ? req.languages.join(', ') : req.languages },
              ].filter(Boolean).map((info, i) => (
                <View key={i} style={{ width: '50%', flexDirection: 'row', alignItems: 'center', paddingVertical: 8, paddingRight: 8 }}>
                  <View style={{ width: 30, height: 30, borderRadius: 8, backgroundColor: COLORS.primary + '10', alignItems: 'center', justifyContent: 'center', marginRight: 8 }}>
                    <Ionicons name={info.icon} size={14} color={COLORS.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 9, color: COLORS.muted, fontWeight: '600', textTransform: 'uppercase' }}>{info.label}</Text>
                    <Text style={{ fontSize: 12, fontWeight: '700', color: COLORS.text, textTransform: 'capitalize' }}>{info.value}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Lifestyle Badges */}
        {(req.lifestyle?.smoking !== undefined || req.lifestyle?.drinking !== undefined || req.lifestyle?.pets !== undefined || req.lifestyle?.sleepSchedule || req.lifestyle?.cleanliness) && (
          <View style={{ backgroundColor: COLORS.card, borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: COLORS.border }}>
            <Text style={{ fontSize: 14, fontWeight: '700', color: COLORS.text, marginBottom: 10 }}>Lifestyle</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
              {[
                req.lifestyle?.smoking !== undefined && { label: req.lifestyle.smoking ? 'Smoker' : 'Non-Smoker', icon: req.lifestyle.smoking ? 'flame' : 'ban', color: req.lifestyle.smoking ? '#EF4444' : '#22C55E', bg: req.lifestyle.smoking ? '#FEE2E2' : '#D1FAE5' },
                req.lifestyle?.drinking !== undefined && { label: req.lifestyle.drinking ? 'Drinks' : 'Non-Drinker', icon: 'wine', color: req.lifestyle.drinking ? '#F59E0B' : '#22C55E', bg: req.lifestyle.drinking ? '#FEF3C7' : '#D1FAE5' },
                req.lifestyle?.pets !== undefined && { label: req.lifestyle.pets ? 'Pet Friendly' : 'No Pets', icon: 'paw', color: req.lifestyle.pets ? '#8B5CF6' : '#6B7280', bg: req.lifestyle.pets ? '#EDE9FE' : COLORS.border },
                req.lifestyle?.sleepSchedule && { label: req.lifestyle.sleepSchedule.replace(/-/g, ' '), icon: req.lifestyle.sleepSchedule === 'night-owl' ? 'moon' : 'sunny', color: '#6366F1', bg: '#EEF2FF' },
                req.lifestyle?.cleanliness && { label: req.lifestyle.cleanliness.replace(/-/g, ' '), icon: 'sparkles', color: '#10B981', bg: '#D1FAE5' },
              ].filter(Boolean).map((b, i) => (
                <View key={i} style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: b.bg, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 6, marginRight: 8, marginBottom: 8 }}>
                  <Ionicons name={b.icon} size={13} color={b.color} style={{ marginRight: 5 }} />
                  <Text style={{ fontSize: 11, fontWeight: '700', color: b.color, textTransform: 'capitalize' }}>{b.label}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Preferred Roommate */}
        {(req.preferredRoommate?.gender || req.preferredRoommate?.ageMin || req.preferredRoommate?.ageMax) && (
          <View style={{ backgroundColor: COLORS.card, borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: COLORS.border }}>
            <Text style={{ fontSize: 14, fontWeight: '700', color: COLORS.text, marginBottom: 10 }}>Looking For</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
              {req.preferredRoommate?.gender && req.preferredRoommate.gender !== 'any' && (
                <View style={{ backgroundColor: COLORS.primary + '10', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 6, marginRight: 8, marginBottom: 8 }}>
                  <Text style={{ fontSize: 12, fontWeight: '600', color: COLORS.primary, textTransform: 'capitalize' }}>{req.preferredRoommate.gender}</Text>
                </View>
              )}
              {(req.preferredRoommate?.ageMin || req.preferredRoommate?.ageMax) && (
                <View style={{ backgroundColor: COLORS.surface, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 6, marginBottom: 8 }}>
                  <Text style={{ fontSize: 12, fontWeight: '600', color: COLORS.text }}>Age: {req.preferredRoommate.ageMin || 18} - {req.preferredRoommate.ageMax || 'Any'}</Text>
                </View>
              )}
            </View>
          </View>
        )}

        {/* Notes */}
        {req.notes && (
          <View style={{ backgroundColor: COLORS.card, borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: COLORS.border }}>
            <Text style={{ fontSize: 14, fontWeight: '700', color: COLORS.text, marginBottom: 8 }}>Additional Notes</Text>
            <Text style={{ fontSize: 13, color: COLORS.muted, lineHeight: 20 }}>{req.notes}</Text>
          </View>
        )}

        {/* Safety Tips */}
        <View style={{ backgroundColor: COLORS.card, borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: COLORS.border }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
            <Ionicons name="shield-checkmark" size={16} color="#F59E0B" style={{ marginRight: 8 }} />
            <Text style={{ fontSize: 14, fontWeight: '700', color: COLORS.text }}>Safety Tips</Text>
          </View>
          {['Always meet in a public place first', 'Verify identity before sharing personal details', 'Never transfer money without visiting the property', 'Trust your instincts — if something feels off, it probably is'].map((tip, i) => (
            <View key={i} style={{ flexDirection: 'row', alignItems: 'flex-start', marginBottom: 6 }}>
              <Ionicons name="information-circle" size={14} color={COLORS.muted} style={{ marginRight: 8, marginTop: 2 }} />
              <Text style={{ fontSize: 12, color: COLORS.muted, flex: 1, lineHeight: 18 }}>{tip}</Text>
            </View>
          ))}
        </View>

        <View style={{ height: 20 }} />
      </ScrollView>

      {/* Bottom CTA */}
      {!isOwn && (
        <View style={{ paddingHorizontal: 20, paddingVertical: 12, backgroundColor: COLORS.card, borderTopWidth: 0.5, borderTopColor: COLORS.border }}>
          {isUnlocked ? (
            <TouchableOpacity onPress={handleChat} style={{ backgroundColor: COLORS.primary, borderRadius: 14, paddingVertical: 16, alignItems: 'center', shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 6 }}>
              <Text style={{ color: '#fff', fontWeight: '700', fontSize: 15 }}>Start Chat</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity onPress={handleUnlock} disabled={unlocking} style={{ backgroundColor: COLORS.primary, borderRadius: 14, paddingVertical: 16, alignItems: 'center', shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 6 }}>
              {unlocking ? <ActivityIndicator color="#fff" /> : <Text style={{ color: '#fff', fontWeight: '700', fontSize: 15 }}>Unlock Chat — 19 Tokens</Text>}
            </TouchableOpacity>
          )}
        </View>
      )}
    </SafeAreaView>
  );
}
