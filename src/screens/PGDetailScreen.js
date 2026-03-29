import React, { useEffect, useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity, Image, ActivityIndicator, Dimensions, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSelector, useDispatch } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';
import { COLORS as _C, getAvatar } from '../utils/constants';
import { useTheme, useColors } from '../context/ThemeContext';
import { SaveButton, ShareButton } from '../components/SaveShareButtons';
import { fetchBalance, addUnlocked } from '../redux/slices/walletSlice';
import { TapIcon, BathtubIcon, PowerBackupIcon, FridgeIcon, WardrobeIcon, LiftIcon, CCTVIcon, GeyserIcon } from '../components/AmenityIcons';
import api from '../services/api';

const { width } = Dimensions.get('window');

const AMENITY_MAP = {
  laundry: { icon: 'shirt', color: '#3B82F6' },
  cctv: { custom: CCTVIcon, color: '#EF4444' },
  security: { icon: 'shield-checkmark', color: '#10B981' },
  parking: { icon: 'car', color: '#6366F1' },
  'water supply': { icon: 'water', color: '#06B6D4' },
  wifi: { icon: 'wifi', color: '#8B5CF6' },
  ac: { icon: 'snow', color: '#0EA5E9' },
  geyser: { custom: GeyserIcon, color: '#F97316' },
  tv: { icon: 'tv', color: '#64748B' },
  'power backup': { custom: PowerBackupIcon, color: '#EAB308' },
  gym: { icon: 'barbell', color: '#EC4899' },
  fridge: { custom: FridgeIcon, color: '#14B8A6' },
  lift: { custom: LiftIcon, color: '#78716C' },
  kitchen: { icon: 'restaurant', color: '#F59E0B' },
  'attached bathroom': { custom: BathtubIcon, color: '#0284C7' },
  wardrobe: { custom: WardrobeIcon, color: '#A855F7' },
};

export default function PGDetailScreen() {
  const COLORS = useColors();
  const nav = useNavigation();
  const { id } = useRoute().params;
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const { balance, unlockedListings } = useSelector((s) => s.wallet);
  const [pg, setPG] = useState(null);
  const [loading, setLoading] = useState(true);
  const [imgIdx, setImgIdx] = useState(0);
  const [unlocking, setUnlocking] = useState(false);

  useEffect(() => {
    api.get(`/pgs/${id}`).then((r) => setPG(r.data.data)).catch(() => nav.goBack()).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.surface, justifyContent: 'center', alignItems: 'center' }}><ActivityIndicator size="large" color={COLORS.primary} /></SafeAreaView>;
  if (!pg) return null;

  const ownerId = typeof pg.postedBy === 'string' ? pg.postedBy : pg.postedBy?._id;
  const isOwn = user?._id === ownerId;
  const isUnlocked = isOwn || unlockedListings.some((u) => u.listingType === 'pg' && u.listingId === pg._id);
  const images = pg.images?.length > 0 ? pg.images : ['https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800'];

  const handleChat = async () => {
    if (!ownerId) return Toast.show({ type: 'error', text1: 'Owner info not available' });
    if (!isUnlocked) return handleUnlock();
    try {
      const res = await api.post('/messages', { receiverId: ownerId, text: 'Hi, I am interested in your PG!' });
      nav.navigate('Chat', { conversationId: res.data.data?.conversation?._id });
    } catch (err) { Toast.show({ type: 'error', text1: err.response?.data?.message || 'Failed' }); }
  };

  const handleUnlock = async () => {
    if (balance < 19) { Toast.show({ type: 'error', text1: 'Insufficient tokens' }); nav.navigate('Wallet'); return; }
    setUnlocking(true);
    try {
      const res = await api.post('/wallet/unlock', { listingType: 'pg', listingId: pg._id });
      Toast.show({ type: 'success', text1: res.data.data.message });
      dispatch(addUnlocked({ listingType: 'pg', listingId: pg._id }));
      dispatch(fetchBalance());
    } catch (err) { Toast.show({ type: 'error', text1: err.response?.data?.message || 'Failed' }); }
    setUnlocking(false);
  };

  const Badge = ({ icon, label, color }) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: (color || COLORS.primary) + '12', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6, gap: 4 }}>
      {icon && <Text style={{ fontSize: 12 }}>{icon}</Text>}
      <Text style={{ fontSize: 11, fontWeight: '600', color: color || COLORS.primary }}>{label}</Text>
    </View>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.surface }}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Image Carousel */}
        <View style={{ position: 'relative' }}>
          <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} onMomentumScrollEnd={(e) => setImgIdx(Math.round(e.nativeEvent.contentOffset.x / width))}>
            {images.map((img, i) => <Image key={i} source={{ uri: img }} style={{ width, height: 280 }} resizeMode="cover" />)}
          </ScrollView>
          <TouchableOpacity onPress={() => nav.goBack()} style={{ position: 'absolute', top: 12, left: 16, width: 36, height: 36, borderRadius: 12, backgroundColor: '#00000050', alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="arrow-back" size={20} color="#fff" />
          </TouchableOpacity>
          <View style={{ position: 'absolute', top: 12, right: 16, flexDirection: 'row' }}>
            <ShareButton title={pg.title} url={`https://justflatmate.com/pgs/${pg._id}`} c={COLORS} size="lg" />
            <View style={{ width: 8 }} />
            <SaveButton itemType="pg" itemId={pg._id} c={COLORS} size="lg" />
          </View>
          {images.length > 1 && (
            <View style={{ position: 'absolute', bottom: 12, alignSelf: 'center', flexDirection: 'row', gap: 4 }}>
              {images.map((_, i) => <View key={i} style={{ width: i === imgIdx ? 20 : 6, height: 6, borderRadius: 3, backgroundColor: i === imgIdx ? '#fff' : '#ffffff60' }} />)}
            </View>
          )}
        </View>

        <View style={{ padding: 20 }}>
          {/* Price */}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <Text style={{ fontSize: 26, fontWeight: '800', color: COLORS.text }}>₹{pg.rent?.toLocaleString('en-IN')}<Text style={{ fontSize: 14, fontWeight: '400', color: COLORS.muted }}>/mo</Text></Text>
            {pg.deposit > 0 && <View style={{ backgroundColor: COLORS.surface, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 }}><Text style={{ fontSize: 11, color: COLORS.muted }}>Deposit: ₹{pg.deposit?.toLocaleString('en-IN')}</Text></View>}
          </View>

          {/* Title + Location */}
          <Text style={{ fontSize: 20, fontWeight: '700', color: COLORS.text, marginBottom: 4 }}>{pg.title}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 12 }}>
            <Ionicons name="location" size={14} color={COLORS.primary} />
            <Text style={{ fontSize: 13, color: COLORS.muted }}>{pg.location}</Text>
          </View>

          {/* Badges */}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
            {pg.sharing && <Badge icon="🛏️" label={pg.sharing} />}
            {pg.gender && <Badge icon={pg.gender === 'male' ? '👨' : pg.gender === 'female' ? '👩' : '👥'} label={pg.gender.charAt(0).toUpperCase() + pg.gender.slice(1)} color={pg.gender === 'male' ? '#3B82F6' : pg.gender === 'female' ? '#EC4899' : COLORS.primary} />}
            {pg.meals && <Badge icon="🍽️" label={pg.meals === true || pg.meals === 'included' ? 'Meals Included' : 'No Meals'} color={COLORS.success} />}
            {pg.ac && <Badge icon="❄️" label="AC" />}
            {pg.wifi && <Badge icon="📶" label="WiFi" />}
          </View>

          {/* Quick info grid */}
          <View style={{ backgroundColor: COLORS.card, borderRadius: 16, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: COLORS.border }}>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
              {[
                pg.sharing && { icon: 'home', label: 'Sharing', value: pg.sharing },
                pg.gender && { icon: 'people', label: 'Gender', value: pg.gender },
                pg.meals && { icon: 'restaurant', label: 'Meals', value: pg.mealType ? pg.mealType : 'Included' },
                pg.city && { icon: 'location', label: 'City', value: pg.city },
                pg.availableFrom && { icon: 'calendar', label: 'Available', value: new Date(pg.availableFrom).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' }) },
              ].filter(Boolean).map((info, i) => (
                <View key={i} style={{ width: '50%', flexDirection: 'row', alignItems: 'center', paddingVertical: 10, paddingRight: 8 }}>
                  <View style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: COLORS.primary + '10', alignItems: 'center', justifyContent: 'center', marginRight: 10 }}>
                    <Ionicons name={info.icon} size={16} color={COLORS.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 10, color: COLORS.muted, fontWeight: '600', textTransform: 'uppercase' }}>{info.label}</Text>
                    <Text style={{ fontSize: 13, fontWeight: '700', color: COLORS.text, textTransform: 'capitalize', marginTop: 1 }}>{info.value}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>

          {/* Description */}
          <View style={{ backgroundColor: COLORS.card, borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 0.5, borderColor: COLORS.border }}>
            <Text style={{ fontSize: 14, fontWeight: '700', color: COLORS.text, marginBottom: 8 }}>About this PG</Text>
            <Text style={{ fontSize: 13, color: COLORS.muted, lineHeight: 20 }}>{pg.description}</Text>
          </View>

          {/* Amenities */}
          {pg.amenities?.length > 0 && (
            <View style={{ backgroundColor: COLORS.card, borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 0.5, borderColor: COLORS.border }}>
              <Text style={{ fontSize: 14, fontWeight: '700', color: COLORS.text, marginBottom: 14 }}>Amenities</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                {pg.amenities.map((a) => {
                  const key = a.toLowerCase().replace(/-/g, ' ').trim();
                  const info = AMENITY_MAP[key] || { icon: 'checkmark-circle', color: COLORS.primary };
                  const CustomIcon = info.custom;
                  return (
                    <View key={a} style={{ width: '25%', alignItems: 'center', marginBottom: 16 }}>
                      <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: info.color + '12', alignItems: 'center', justifyContent: 'center', marginBottom: 6 }}>
                        {CustomIcon ? <CustomIcon size={22} color={info.color} /> : <Ionicons name={info.icon} size={20} color={info.color} />}
                      </View>
                      <Text style={{ fontSize: 10, fontWeight: '600', color: COLORS.muted, textAlign: 'center', textTransform: 'capitalize' }}>{a.replace(/-/g, ' ')}</Text>
                    </View>
                  );
                })}
              </View>
            </View>
          )}

          {/* Posted by */}
          {pg.postedBy && (
            <View style={{ backgroundColor: COLORS.card, borderRadius: 16, padding: 16, borderWidth: 0.5, borderColor: COLORS.border }}>
              <Text style={{ fontSize: 14, fontWeight: '700', color: COLORS.text, marginBottom: 12 }}>Posted by</Text>
              <TouchableOpacity onPress={() => nav.navigate('UserProfile', { userId: pg.postedBy._id })} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <Image source={{ uri: getAvatar(pg.postedBy._id, pg.postedBy.profileImage) }} style={{ width: 48, height: 48, borderRadius: 24 }} />
                <View>
                  <Text style={{ fontSize: 14, fontWeight: '600', color: COLORS.text }}>{pg.postedBy.name}</Text>
                  {pg.postedBy.verified && <Text style={{ fontSize: 10, color: COLORS.primary, fontWeight: '600' }}>Verified</Text>}
                </View>
              </TouchableOpacity>
            </View>
          )}

          {/* Safety Tips */}
          <View style={{ backgroundColor: COLORS.card, borderRadius: 16, padding: 16, marginTop: 12, borderWidth: 1, borderColor: COLORS.border }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
              <Ionicons name="shield-checkmark" size={16} color="#F59E0B" style={{ marginRight: 8 }} />
              <Text style={{ fontSize: 14, fontWeight: '700', color: COLORS.text }}>Safety Tips</Text>
            </View>
            {['Visit the PG before making any payment', 'Check food quality and hygiene standards', 'Verify the owner identity and PG registration'].map((tip, i) => (
              <View key={i} style={{ flexDirection: 'row', alignItems: 'flex-start', marginBottom: 6 }}>
                <Ionicons name="information-circle" size={14} color={COLORS.muted} style={{ marginRight: 8, marginTop: 2 }} />
                <Text style={{ fontSize: 12, color: COLORS.muted, flex: 1, lineHeight: 18 }}>{tip}</Text>
              </View>
            ))}
          </View>
        </View>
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
