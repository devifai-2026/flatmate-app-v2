import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, Image, ActivityIndicator, ScrollView, Modal, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import {
  COLORS, getAvatar, ROOM_TYPES, FURNISHING, PREFERRED_TENANT,
  SHARING_TYPES, GENDER_OPTIONS, MEAL_TYPES, FOOD_PREFERENCES,
  RELIGIONS, OCCUPATIONS, SCHEDULES, PARKING_OPTIONS, LIFESTYLE_TAGS,
} from '../utils/constants';
import { useTheme } from '../context/ThemeContext';
import { useSelector } from 'react-redux';
import { SaveButton, ShareButton, MatchBadge } from '../components/SaveShareButtons';
import { calcMatch } from '../utils/matchScore';
import api from '../services/api';

const { width } = Dimensions.get('window');
const TABS = ['Rooms', 'PGs', 'Roommates'];
const TAB_ICONS = ['bed', 'business', 'people'];
const SORT_OPTIONS = [
  { id: 'default', label: 'Relevance' },
  { id: 'price_asc', label: 'Price: Low-High' },
  { id: 'price_desc', label: 'Price: High-Low' },
];

export default function SearchScreen() {
  const nav = useNavigation();
  const route = useRoute();
  const { theme: t } = useTheme();
  const { user, token } = useSelector((s) => s.auth);
  const prefs = user?.preferences;
  const [tab, setTab] = useState(route.params?.tab ?? 0);

  useEffect(() => {
    if (route.params?.tab !== undefined) setTab(route.params.tab);
  }, [route.params?.tab, route.params?._ts]);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('default');
  const [data, setData] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const [fMin, setFMin] = useState('');
  const [fMax, setFMax] = useState('');
  const [fRoomType, setFRoomType] = useState('');
  const [fFurnishing, setFFurnishing] = useState('');
  const [fTenant, setFTenant] = useState('');
  const [fParking, setFParking] = useState('');
  const [fGender, setFGender] = useState('');
  const [fSharing, setFSharing] = useState('');
  const [fMeals, setFMeals] = useState(false);
  const [fMealType, setFMealType] = useState('');
  const [fFood, setFFood] = useState('');
  const [fReligion, setFReligion] = useState('');
  const [fOccupation, setFOccupation] = useState('');
  const [fSchedule, setFSchedule] = useState('');
  const [fRoomPref, setFRoomPref] = useState('');
  const [fNonSmoke, setFNonSmoke] = useState(false);
  const [fNonDrink, setFNonDrink] = useState(false);
  const [fPet, setFPet] = useState(false);
  const [fTags, setFTags] = useState([]);

  const filterCount = [!!fMin, !!fMax, !!fRoomType, !!fFurnishing, !!fTenant, !!fParking, !!fGender, !!fSharing, fMeals, !!fMealType, !!fFood, !!fReligion, !!fOccupation, !!fSchedule, !!fRoomPref, fNonSmoke, fNonDrink, fPet, fTags.length > 0].filter(Boolean).length;

  const fetchData = useCallback(async (p = 1, append = false) => {
    setLoading(true);
    const endpoints = ['/rooms', '/pgs', '/requirements'];
    const params = { page: p, limit: 10 };
    if (search.trim()) params.location = search.trim();
    if (sort === 'price_asc') params.sort = 'rent';
    if (sort === 'price_desc') params.sort = '-rent';
    if (fMin) params.minBudget = Number(fMin);
    if (fMax) params.maxBudget = Number(fMax);
    if (tab === 0) { if (fRoomType) params.roomType = fRoomType; if (fFurnishing) params.furnishing = fFurnishing; if (fTenant) params.preferredTenant = fTenant; if (fParking) params.parking = fParking; }
    if (tab === 1) { if (fGender) params.gender = fGender; if (fSharing) params.sharing = fSharing; if (fMeals) params.meals = true; if (fMealType) params.mealType = fMealType; }
    if (tab === 2) { if (fGender) params.gender = fGender; if (fFood) params.foodPreference = fFood; if (fReligion) params.religion = fReligion; if (fOccupation) params.occupation = fOccupation; if (fSchedule) params.schedule = fSchedule; if (fRoomPref) params.roomType = fRoomPref; if (fTags.length) params.tags = fTags.join(','); }
    try {
      const res = await api.get(endpoints[tab], { params });
      const resKeys = ['rooms', 'pgs', 'requirements'];
      const items = res.data[resKeys[tab]] || res.data.data || [];
      setData(append ? (prev) => [...prev, ...items] : items);
      setHasMore(items.length >= 10);
      setPage(p);
    } catch { setData(append ? (prev) => prev : []); }
    setLoading(false);
  }, [tab, search, sort, fMin, fMax, fRoomType, fFurnishing, fTenant, fParking, fGender, fSharing, fMeals, fMealType, fFood, fReligion, fOccupation, fSchedule, fRoomPref, fTags]);

  useEffect(() => { fetchData(1); }, [tab, sort]);
  const onSearch = () => fetchData(1);
  const loadMore = () => { if (hasMore && !loading) fetchData(page + 1, true); };
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchData(1);
    setRefreshing(false);
  }, [fetchData]);
  const applyFilters = () => { setShowFilters(false); fetchData(1); };
  const resetFilters = () => { setFMin(''); setFMax(''); setFRoomType(''); setFFurnishing(''); setFTenant(''); setFParking(''); setFGender(''); setFSharing(''); setFMeals(false); setFMealType(''); setFFood(''); setFReligion(''); setFOccupation(''); setFSchedule(''); setFRoomPref(''); setFNonSmoke(false); setFNonDrink(false); setFPet(false); setFTags([]); };

  const navigateDetail = (item) => {
    if (tab === 0) nav.navigate('RoomDetail', { id: item._id });
    else if (tab === 1) nav.navigate('PGDetail', { id: item._id });
    else nav.navigate('RoommateDetail', { id: item._id });
  };

  // no chips needed — filter modal handles everything

  /* ── Premium Badge ── */
  const Badge = ({ label, color, bg, icon }) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: bg, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4, marginRight: 6, marginBottom: 4 }}>
      {icon && <Ionicons name={icon} size={11} color={color} style={{ marginRight: 3 }} />}
      <Text style={{ fontSize: 11, color, fontWeight: '600', textTransform: 'capitalize' }}>{label}</Text>
    </View>
  );

  /* ── Card renderers ── */
  const renderItem = useCallback(({ item }) => {
    const ownerId = tab === 0 ? (item.postedBy?._id || item.postedBy) : tab === 1 ? (item.postedBy?._id || item.postedBy) : (item.createdBy?._id || item.createdBy);
    const isOwn = user && ownerId === user._id;

    // Room card
    if (tab === 0) return (
      <TouchableOpacity onPress={() => navigateDetail(item)} activeOpacity={0.9}
        style={{ backgroundColor: t.card, borderRadius: 20, overflow: 'hidden', marginHorizontal: 20, marginBottom: 16, borderWidth: 1, borderColor: t.border }}>
        {/* Image */}
        <View style={{ position: 'relative' }}>
          <Image source={{ uri: item.images?.[0] || 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=400' }} style={{ width: '100%', height: 180 }} />
          <LinearGradient colors={['transparent', 'rgba(0,0,0,0.6)']} style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 70, justifyContent: 'flex-end', padding: 14 }}>
            <Text style={{ fontSize: 20, fontWeight: '900', color: '#fff' }}>₹{item.rent?.toLocaleString('en-IN')}<Text style={{ fontSize: 12, fontWeight: '500', color: '#ffffffCC' }}>/mo</Text></Text>
          </LinearGradient>
          {/* Top badges */}
          <View style={{ position: 'absolute', top: 12, left: 12, flexDirection: 'row' }}>
            {item.createdAt && (Date.now() - new Date(item.createdAt).getTime() < 86400000) && (
              <View style={{ backgroundColor: t.primary, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5, marginRight: 6 }}>
                <Text style={{ fontSize: 10, fontWeight: '800', color: '#fff' }}>NEW</Text>
              </View>
            )}
            {item.roomType && (
              <View style={{ backgroundColor: '#000000AA', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5, marginRight: 6 }}>
                <Text style={{ fontSize: 10, fontWeight: '800', color: '#fff', textTransform: 'uppercase' }}>{item.roomType}</Text>
              </View>
            )}
            {item.furnishing && (
              <View style={{ backgroundColor: '#000000AA', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5 }}>
                <Text style={{ fontSize: 10, fontWeight: '700', color: '#fff', textTransform: 'capitalize' }}>{item.furnishing?.replace(/-/g, ' ')}</Text>
              </View>
            )}
          </View>
          {/* Top-right: Save + Share */}
          <View style={{ position: 'absolute', top: 12, right: 12, flexDirection: 'row' }}>
            <ShareButton title={item.title} url={`https://justflatmate.com/rooms/${item._id}`} c={t} />
            <View style={{ width: 6 }} />
            <SaveButton itemType="room" itemId={item._id} c={t} />
          </View>
        </View>
        <View style={{ padding: 16 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
            <Text numberOfLines={1} style={{ fontSize: 16, fontWeight: '700', color: t.text, flex: 1, marginRight: 8 }}>{item.title}</Text>
            {isOwn ? (
              <View style={{ backgroundColor: t.primary, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 }}>
                <Text style={{ fontSize: 9, fontWeight: '800', color: '#fff' }}>YOUR LISTING</Text>
              </View>
            ) : (
              <MatchBadge score={calcMatch(item, prefs, user?.city, 'room')} c={t} />
            )}
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
            <Ionicons name="location" size={14} color={t.primary} style={{ marginRight: 4 }} />
            <Text numberOfLines={1} style={{ fontSize: 13, color: t.muted, flex: 1 }}>{item.location}</Text>
          </View>
          {item.amenities?.length > 0 && (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
              {item.amenities.slice(0, 5).map((a) => (
                <Badge key={a} label={a.replace(/-/g, ' ')} color={t.text} bg={t.isDark ? t.border : '#F3F4F6'} />
              ))}
              {item.amenities.length > 5 && <Badge label={`+${item.amenities.length - 5}`} color={t.primary} bg={t.primary + '12'} />}
            </View>
          )}
        </View>
      </TouchableOpacity>
    );

    // PG card
    if (tab === 1) return (
      <TouchableOpacity onPress={() => navigateDetail(item)} activeOpacity={0.9}
        style={{ backgroundColor: t.card, borderRadius: 20, overflow: 'hidden', marginHorizontal: 20, marginBottom: 16, borderWidth: 1, borderColor: t.border }}>
        <View style={{ position: 'relative' }}>
          <Image source={{ uri: item.images?.[0] || 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=400' }} style={{ width: '100%', height: 170 }} />
          <LinearGradient colors={['transparent', 'rgba(0,0,0,0.6)']} style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 70, justifyContent: 'flex-end', padding: 14 }}>
            <Text style={{ fontSize: 20, fontWeight: '900', color: '#fff' }}>₹{item.rent?.toLocaleString('en-IN')}<Text style={{ fontSize: 12, fontWeight: '500', color: '#ffffffCC' }}>/mo</Text></Text>
          </LinearGradient>
          <View style={{ position: 'absolute', top: 12, right: 12, flexDirection: 'row' }}>
            <ShareButton title={item.title} url={`https://justflatmate.com/pgs/${item._id}`} c={t} />
            <View style={{ width: 6 }} />
            <SaveButton itemType="pg" itemId={item._id} c={t} />
          </View>
        </View>
        <View style={{ padding: 16 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
            <Text numberOfLines={1} style={{ fontSize: 16, fontWeight: '700', color: t.text, flex: 1, marginRight: 8 }}>{item.title}</Text>
            {isOwn ? (
              <View style={{ backgroundColor: t.primary, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 }}>
                <Text style={{ fontSize: 9, fontWeight: '800', color: '#fff' }}>YOUR LISTING</Text>
              </View>
            ) : (
              <MatchBadge score={calcMatch(item, prefs, user?.city, 'pg')} c={t} />
            )}
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
            <Ionicons name="location" size={14} color={t.primary} style={{ marginRight: 4 }} />
            <Text numberOfLines={1} style={{ fontSize: 13, color: t.muted, flex: 1 }}>{item.location}</Text>
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {item.gender && <Badge label={item.gender} color={t.primary} bg={t.primary + '12'} icon="person" />}
            {item.sharing && <Badge label={item.sharing} color="#4F46E5" bg="#EEF2FF" icon="bed" />}
            {item.meals && <Badge label="Meals" color="#065F46" bg="#D1FAE5" icon="restaurant" />}
            {item.foodType && <Badge label={item.foodType === 'veg' ? 'Veg' : 'Non-Veg'} color={item.foodType === 'veg' ? '#065F46' : '#991B1B'} bg={item.foodType === 'veg' ? '#D1FAE5' : '#FEE2E2'} />}
          </View>
        </View>
      </TouchableOpacity>
    );

    // Roommate card
    return (
      <TouchableOpacity onPress={() => navigateDetail(item)} activeOpacity={0.9}
        style={{ backgroundColor: t.card, borderRadius: 20, marginHorizontal: 20, marginBottom: 16, borderWidth: 1, borderColor: t.border, overflow: 'hidden' }}>
        <LinearGradient colors={[t.primary, t.primaryDark]} style={{ height: 4 }} />
        <View style={{ padding: 16 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ position: 'relative' }}>
              <Image source={{ uri: getAvatar(item.createdBy?._id, item.createdBy?.profileImage) }} style={{ width: 52, height: 52, borderRadius: 26, borderWidth: 2.5, borderColor: t.primary + '20' }} />
              <View style={{ position: 'absolute', bottom: -2, right: -2, width: 18, height: 18, borderRadius: 9, backgroundColor: '#22C55E', borderWidth: 2, borderColor: t.card, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="checkmark" size={10} color="#fff" />
              </View>
            </View>
            <View style={{ flex: 1, marginLeft: 14 }}>
              <Text numberOfLines={1} style={{ fontSize: 16, fontWeight: '700', color: t.text }}>{item.createdBy?.name || 'User'}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 2 }}>
                <Ionicons name="location" size={12} color={t.primary} style={{ marginRight: 3 }} />
                <Text numberOfLines={1} style={{ fontSize: 12, color: t.muted }}>{item.location}</Text>
              </View>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              {isOwn ? (
                <View style={{ backgroundColor: t.primary, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3, marginRight: 6 }}>
                  <Text style={{ fontSize: 9, fontWeight: '800', color: '#fff' }}>YOUR LISTING</Text>
                </View>
              ) : (
                <>
                  <MatchBadge score={calcMatch(item, prefs, user?.city, 'roommate')} c={t} />
                  <View style={{ width: 6 }} />
                </>
              )}
              <ShareButton title={item.title} url={`https://justflatmate.com/roommates/${item._id}`} c={t} />
              <View style={{ width: 6 }} />
              <SaveButton itemType="requirement" itemId={item._id} c={t} />
            </View>
          </View>
          <Text numberOfLines={2} style={{ fontSize: 14, color: t.textSecondary || t.muted, marginTop: 12, lineHeight: 20 }}>{item.title}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 14, paddingTop: 14, borderTopWidth: 1, borderTopColor: t.border }}>
            <View>
              <Text style={{ fontSize: 10, color: t.muted, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 }}>Budget</Text>
              <Text style={{ fontSize: 18, fontWeight: '800', color: t.primary, marginTop: 2 }}>
                ₹{item.budget?.min?.toLocaleString('en-IN')} – ₹{item.budget?.max?.toLocaleString('en-IN')}
              </Text>
            </View>
            <Ionicons name="chevron-forward-circle" size={28} color={t.primary + '60'} />
          </View>
        </View>
      </TouchableOpacity>
    );
  }, [tab, t]);

  /* ── Reusable filter components ── */
  const ChipGroup = ({ label, options, value, onChange }) => (
    <View style={{ marginBottom: 20 }}>
      <Text style={{ fontSize: 12, fontWeight: '700', color: t.muted, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10 }}>{label}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {options.map(o => {
          const display = String(o).replace(/-/g, ' ');
          const on = value === o;
          return (
            <TouchableOpacity key={o} onPress={() => onChange(o)} activeOpacity={0.7}
              style={{ paddingHorizontal: 12, paddingVertical: 9, borderRadius: 12, marginRight: 6, marginBottom: 6, backgroundColor: on ? t.primary : t.card, borderWidth: 1.5, borderColor: on ? t.primary : t.border }}>
              <Text style={{ fontSize: 12, fontWeight: '600', color: on ? '#fff' : t.text, textTransform: 'capitalize' }}>{display}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );

  const Toggle = ({ label, icon, value, onChange }) => (
    <TouchableOpacity onPress={() => onChange(!value)} activeOpacity={0.7}
      style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: value ? t.primary + '08' : t.card, borderRadius: 14, padding: 14, marginBottom: 8, borderWidth: 1.5, borderColor: value ? t.primary : t.border }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Ionicons name={icon} size={18} color={value ? t.primary : t.muted} style={{ marginRight: 10 }} />
        <Text style={{ fontSize: 14, fontWeight: '600', color: value ? t.text : t.muted }}>{label}</Text>
      </View>
      <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: value ? t.primary : t.border, backgroundColor: value ? t.primary : t.card, alignItems: 'center', justifyContent: 'center' }}>
        {value && <Ionicons name="checkmark" size={13} color="#fff" />}
      </View>
    </TouchableOpacity>
  );

  const listHeader = (
    <View>
      <View style={{ paddingHorizontal: 20, paddingTop: 6, paddingBottom: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <Text style={{ fontSize: 26, fontWeight: '800', color: t.text }}>Explore</Text>
          <TouchableOpacity onPress={() => nav.navigate('Notifications')} activeOpacity={0.7}
            style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: t.card, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: t.border }}>
            <Ionicons name="notifications-outline" size={20} color={t.text} />
          </TouchableOpacity>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: t.card, borderRadius: 16, paddingHorizontal: 14, borderWidth: 1, borderColor: t.border }}>
          <Ionicons name="search" size={18} color={t.primary} />
          <TextInput value={search} onChangeText={setSearch} onSubmitEditing={onSearch} returnKeyType="search"
            placeholder="Search by location..." placeholderTextColor={t.muted + '80'}
            style={{ flex: 1, paddingVertical: 13, paddingHorizontal: 10, fontSize: 15, color: t.text }} />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => { setSearch(''); fetchData(1); }}
              style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: t.isDark ? t.border : '#F3F4F6', alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="close" size={13} color={t.muted} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={{ paddingHorizontal: 20, marginBottom: 6 }}>
        <View style={{ flexDirection: 'row', backgroundColor: t.card, borderRadius: 16, padding: 3, borderWidth: 1, borderColor: t.border }}>
          {TABS.map((tabLabel, i) => (
            <TouchableOpacity key={tabLabel} onPress={() => setTab(i)} activeOpacity={0.8}
              style={{ flex: 1, borderRadius: 13, paddingVertical: 11, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', backgroundColor: tab === i ? t.primary : 'transparent' }}>
              <Ionicons name={tab === i ? TAB_ICONS[i] : TAB_ICONS[i] + '-outline'} size={16} color={tab === i ? '#fff' : t.muted} style={{ marginRight: 5 }} />
              <Text style={{ fontSize: 13, fontWeight: '700', color: tab === i ? '#fff' : t.muted }}>{tabLabel}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Filter + Create Post row */}
      <View style={{ flexDirection: 'row', paddingHorizontal: 20, paddingVertical: 10, alignItems: 'center' }}>
        <TouchableOpacity onPress={() => setShowFilters(true)} activeOpacity={0.7}
          style={{ flexDirection: 'row', alignItems: 'center', flex: 1, height: 42, paddingHorizontal: 16, borderTopLeftRadius: 21, borderBottomLeftRadius: 21, backgroundColor: filterCount > 0 ? t.primary : t.card, borderWidth: 1, borderRightWidth: 0, borderColor: filterCount > 0 ? t.primary : t.border }}>
          <Ionicons name="options" size={16} color={filterCount > 0 ? '#fff' : t.text} style={{ marginRight: 6 }} />
          <Text style={{ fontSize: 14, fontWeight: '700', color: filterCount > 0 ? '#fff' : t.text }}>Filters</Text>
          {filterCount > 0 && (
            <View style={{ backgroundColor: '#fff', width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginLeft: 8 }}>
              <Text style={{ fontSize: 11, fontWeight: '800', color: t.primary }}>{filterCount}</Text>
            </View>
          )}
          {sort !== 'default' && (
            <View style={{ backgroundColor: filterCount > 0 ? '#ffffff30' : t.primary + '12', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2, marginLeft: 8 }}>
              <Text style={{ fontSize: 10, fontWeight: '700', color: filterCount > 0 ? '#fff' : t.primary }}>{SORT_OPTIONS.find(s => s.id === sort)?.label}</Text>
            </View>
          )}
        </TouchableOpacity>
        <TouchableOpacity onPress={() => token ? nav.navigate('Post') : nav.navigate('Login')} activeOpacity={0.8}
          style={{ flexDirection: 'row', alignItems: 'center', height: 42, paddingHorizontal: 16, borderTopRightRadius: 21, borderBottomRightRadius: 21, backgroundColor: t.primary, borderWidth: 1, borderColor: t.primary }}>
          <Ionicons name="add" size={18} color="#fff" style={{ marginRight: 4 }} />
          <Text style={{ fontSize: 13, fontWeight: '700', color: '#fff' }}>Create Post</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: t.surface }}>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <FlatList
          data={data}
          keyExtractor={(i) => i._id}
          renderItem={renderItem}
          ListHeaderComponent={listHeader}
          contentContainerStyle={{ paddingBottom: 100 }}
          onEndReached={loadMore}
          onEndReachedThreshold={0.3}
          refreshing={refreshing}
          onRefresh={onRefresh}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={!loading ? (
            <View style={{ alignItems: 'center', paddingTop: 70, paddingHorizontal: 20 }}>
              <View style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: t.primary + '08', alignItems: 'center', justifyContent: 'center', marginBottom: 14 }}>
                <Ionicons name="search-outline" size={32} color={t.primary + '40'} />
              </View>
              <Text style={{ color: t.text, fontSize: 16, fontWeight: '700', marginBottom: 4 }}>No results found</Text>
              <Text style={{ color: t.muted, fontSize: 13 }}>Try a different location or filter</Text>
            </View>
          ) : null}
          ListFooterComponent={loading ? <ActivityIndicator color={t.primary} style={{ paddingVertical: 20 }} /> : null}
        />
      </SafeAreaView>

      {/* Filter Modal */}
      <Modal visible={showFilters} animationType="slide" transparent>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: t.surface, borderTopLeftRadius: 28, borderTopRightRadius: 28, maxHeight: '85%' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 20, borderBottomWidth: 1, borderBottomColor: t.border }}>
              <Text style={{ fontSize: 20, fontWeight: '800', color: t.text }}>Filters</Text>
              <TouchableOpacity onPress={() => setShowFilters(false)}
                style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: t.isDark ? t.border : '#F3F4F6', alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="close" size={18} color={t.text} />
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={{ padding: 20 }} nestedScrollEnabled>
              <Text style={{ fontSize: 12, fontWeight: '700', color: t.muted, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10 }}>Budget Range</Text>
              <View style={{ flexDirection: 'row', marginBottom: 20 }}>
                <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: t.inputBg, borderRadius: 14, paddingHorizontal: 14, marginRight: 10, borderWidth: 1, borderColor: t.border }}>
                  <Text style={{ color: t.muted, fontWeight: '600', marginRight: 4 }}>₹</Text>
                  <TextInput value={fMin} onChangeText={(v) => setFMin(v.replace(/[^0-9]/g, ''))} placeholder="Min" placeholderTextColor={t.muted + '60'} keyboardType="number-pad" style={{ flex: 1, paddingVertical: 12, fontSize: 14, color: t.text }} />
                </View>
                <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: t.inputBg, borderRadius: 14, paddingHorizontal: 14, borderWidth: 1, borderColor: t.border }}>
                  <Text style={{ color: t.muted, fontWeight: '600', marginRight: 4 }}>₹</Text>
                  <TextInput value={fMax} onChangeText={(v) => setFMax(v.replace(/[^0-9]/g, ''))} placeholder="Max" placeholderTextColor={t.muted + '60'} keyboardType="number-pad" style={{ flex: 1, paddingVertical: 12, fontSize: 14, color: t.text }} />
                </View>
              </View>

              {tab === 0 && (<><ChipGroup label="Room Type" options={ROOM_TYPES} value={fRoomType} onChange={(v) => setFRoomType(v === fRoomType ? '' : v)} /><ChipGroup label="Furnishing" options={FURNISHING} value={fFurnishing} onChange={(v) => setFFurnishing(v === fFurnishing ? '' : v)} /><ChipGroup label="Preferred Tenant" options={PREFERRED_TENANT} value={fTenant} onChange={(v) => setFTenant(v === fTenant ? '' : v)} /><ChipGroup label="Parking" options={PARKING_OPTIONS} value={fParking} onChange={(v) => setFParking(v === fParking ? '' : v)} /></>)}
              {tab === 1 && (<><ChipGroup label="Gender" options={GENDER_OPTIONS} value={fGender} onChange={(v) => setFGender(v === fGender ? '' : v)} /><ChipGroup label="Sharing Type" options={SHARING_TYPES} value={fSharing} onChange={(v) => setFSharing(v === fSharing ? '' : v)} /><Toggle label="Meals Included" icon="restaurant" value={fMeals} onChange={setFMeals} />{fMeals && <ChipGroup label="Meal Type" options={MEAL_TYPES} value={fMealType} onChange={(v) => setFMealType(v === fMealType ? '' : v)} />}</>)}
              {tab === 2 && (<><ChipGroup label="Gender" options={['male', 'female', 'non-binary']} value={fGender} onChange={(v) => setFGender(v === fGender ? '' : v)} /><ChipGroup label="Food Preference" options={FOOD_PREFERENCES} value={fFood} onChange={(v) => setFFood(v === fFood ? '' : v)} /><ChipGroup label="Religion" options={RELIGIONS} value={fReligion} onChange={(v) => setFReligion(v === fReligion ? '' : v)} /><ChipGroup label="Occupation" options={OCCUPATIONS} value={fOccupation} onChange={(v) => setFOccupation(v === fOccupation ? '' : v)} /><ChipGroup label="Room Type" options={['any', 'single', 'shared']} value={fRoomPref} onChange={(v) => setFRoomPref(v === fRoomPref ? '' : v)} /><ChipGroup label="Schedule" options={SCHEDULES} value={fSchedule} onChange={(v) => setFSchedule(v === fSchedule ? '' : v)} /><View style={{ marginBottom: 16 }}><Text style={{ fontSize: 12, fontWeight: '700', color: t.muted, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10 }}>Lifestyle</Text><Toggle label="Non-Smoking" icon="ban" value={fNonSmoke} onChange={setFNonSmoke} /><Toggle label="Non-Drinking" icon="wine" value={fNonDrink} onChange={setFNonDrink} /><Toggle label="Pet Friendly" icon="paw" value={fPet} onChange={setFPet} /></View><View style={{ marginBottom: 20 }}><Text style={{ fontSize: 12, fontWeight: '700', color: t.muted, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10 }}>Lifestyle Tags</Text><View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>{LIFESTYLE_TAGS.map(tag => { const on = fTags.includes(tag.id); return (<TouchableOpacity key={tag.id} onPress={() => setFTags(on ? fTags.filter(x => x !== tag.id) : [...fTags, tag.id])} activeOpacity={0.7} style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12, marginRight: 6, marginBottom: 6, backgroundColor: on ? t.primary + '12' : t.card, borderWidth: 1.5, borderColor: on ? t.primary : t.border }}><Text style={{ fontSize: 14, marginRight: 4 }}>{tag.emoji}</Text><Text style={{ fontSize: 12, fontWeight: '600', color: on ? t.primary : t.text }}>{tag.label}</Text></TouchableOpacity>); })}</View></View></>)}

              <ChipGroup label="Sort By" options={SORT_OPTIONS.map(s => s.label)} value={SORT_OPTIONS.find(s => s.id === sort)?.label || 'Relevance'} onChange={(l) => { const f = SORT_OPTIONS.find(s => s.label === l); if (f) setSort(f.id); }} />
            </ScrollView>

            <View style={{ flexDirection: 'row', padding: 20, paddingBottom: 34, borderTopWidth: 1, borderTopColor: t.border }}>
              <TouchableOpacity onPress={resetFilters} activeOpacity={0.7}
                style={{ flex: 1, paddingVertical: 16, borderRadius: 16, alignItems: 'center', backgroundColor: t.card, borderWidth: 1.5, borderColor: t.border, marginRight: 12 }}>
                <Text style={{ fontSize: 15, fontWeight: '700', color: t.text }}>Reset</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={applyFilters} activeOpacity={0.8} style={{ flex: 2 }}>
                <LinearGradient colors={[t.primary, t.primaryDark]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                  style={{ paddingVertical: 16, borderRadius: 16, alignItems: 'center' }}>
                  <Text style={{ fontSize: 15, fontWeight: '700', color: '#fff' }}>Apply Filters</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
