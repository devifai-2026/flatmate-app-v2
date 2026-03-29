import React, { useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity, TextInput, Image, ActivityIndicator, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import Toast from 'react-native-toast-message';
import {
  COLORS, IMGBB_API_KEY, AMENITIES, ROOM_TYPES, FURNISHING,
  PARKING_OPTIONS, PREFERRED_TENANT, SHARING_TYPES, GENDER_OPTIONS,
  MEAL_TYPES, FOOD_PREFERENCES, RELIGIONS, OCCUPATIONS, SCHEDULES,
  CLEANLINESS, REQUIREMENT_TYPES, LIFESTYLE_TAGS,
} from '../utils/constants';
import { useTheme, useColors } from '../context/ThemeContext';
import LocationAutocomplete from '../components/LocationAutocomplete';
import DatePickerField from '../components/DatePickerField';
import api from '../services/api';

const InputField = ({ label, value, onChangeText, placeholder, multiline, keyboardType, required, c, maxLength }) => {
  const isNumeric = keyboardType === 'number-pad' || keyboardType === 'numeric';
  const handleChange = (t) => {
    if (isNumeric) onChangeText(t.replace(/[^0-9]/g, ''));
    else onChangeText(t);
  };
  return (
    <View style={{ marginBottom: 16 }}>
      <Text style={{ fontSize: 11, fontWeight: '700', color: c.muted, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.8 }}>{label}{required ? ' *' : ''}</Text>
      <TextInput value={value} onChangeText={handleChange} placeholder={placeholder} placeholderTextColor={c.muted + '70'}
        multiline={multiline} keyboardType={keyboardType} maxLength={maxLength}
        style={{ backgroundColor: c.card, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 14, fontSize: 14, color: c.text, borderWidth: 1, borderColor: c.border, minHeight: multiline ? 90 : undefined, textAlignVertical: multiline ? 'top' : 'center' }} />
    </View>
  );
};

const ChipSelect = ({ label, options, selected, onSelect, multi = false, c }) => (
  <View style={{ marginBottom: 16 }}>
    <Text style={{ fontSize: 11, fontWeight: '700', color: c.muted, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.8 }}>{label}</Text>
    <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
      {options.map((opt) => {
        const val = typeof opt === 'string' ? opt : opt.id;
        const lbl = typeof opt === 'string' ? opt : (opt.emoji ? `${opt.emoji} ${opt.label}` : opt.label);
        const on = multi ? selected.includes(val) : selected === val;
        return (
          <TouchableOpacity key={val} onPress={() => {
            if (multi) onSelect(on ? selected.filter((x) => x !== val) : [...selected, val]);
            else onSelect(on ? '' : val);
          }} style={{ backgroundColor: on ? c.primary + '12' : c.card, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 9, marginRight: 8, marginBottom: 8, borderWidth: 1.5, borderColor: on ? c.primary : c.border }}>
            <Text style={{ fontSize: 12, fontWeight: '600', color: on ? c.primary : c.text, textTransform: 'capitalize' }}>{lbl.replace(/-/g, ' ')}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  </View>
);

const PhotoPicker = ({ images, onPick, onRemove, uploading, max = 8, c }) => (
  <View style={{ marginBottom: 20 }}>
    <Text style={{ fontSize: 11, fontWeight: '700', color: c.muted, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.8 }}>Photos (max {max})</Text>
    <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
      {images.map((img, idx) => (
        <View key={idx} style={{ position: 'relative', marginRight: 10, marginBottom: 10 }}>
          <Image source={{ uri: img }} style={{ width: 80, height: 80, borderRadius: 14 }} />
          <TouchableOpacity onPress={() => onRemove(idx)} style={{ position: 'absolute', top: -6, right: -6, width: 22, height: 22, borderRadius: 11, backgroundColor: c.error, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="close" size={13} color="#fff" />
          </TouchableOpacity>
        </View>
      ))}
      {images.length < max && (
        <TouchableOpacity onPress={onPick} disabled={uploading} style={{ width: 80, height: 80, borderRadius: 14, borderWidth: 1.5, borderColor: c.border, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center', backgroundColor: c.card, marginBottom: 10 }}>
          {uploading ? <ActivityIndicator color={c.primary} /> : (
            <View style={{ alignItems: 'center' }}>
              <Ionicons name="camera-outline" size={22} color={c.muted} />
              <Text style={{ fontSize: 9, color: c.muted, marginTop: 2 }}>Add</Text>
            </View>
          )}
        </TouchableOpacity>
      )}
    </View>
  </View>
);

const SectionHeader = ({ title, c }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16, marginTop: 8 }}>
    <View style={{ flex: 1, height: 1, backgroundColor: c.border }} />
    <Text style={{ fontSize: 11, fontWeight: '700', color: c.primary, marginHorizontal: 12, textTransform: 'uppercase', letterSpacing: 1 }}>{title}</Text>
    <View style={{ flex: 1, height: 1, backgroundColor: c.border }} />
  </View>
);

const ToggleRow = ({ label, icon, value, onChange, subtitle, c }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: c.card, borderRadius: 14, padding: 16, borderWidth: 1, borderColor: c.border, marginBottom: 10 }}>
    <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
      <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: value ? c.primary + '12' : c.border, alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
        <Ionicons name={icon} size={18} color={value ? c.primary : c.muted} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 14, fontWeight: '600', color: c.text }}>{label}</Text>
        {subtitle && <Text style={{ fontSize: 11, color: c.muted }}>{subtitle}</Text>}
      </View>
    </View>
    <Switch value={value} onValueChange={onChange} trackColor={{ false: c.border, true: c.primary + '50' }} thumbColor={value ? c.primary : c.muted} />
  </View>
);

export default function PostListingScreen() {
  const COLORS = useColors();
  const nav = useNavigation();
  const route = useRoute();
  const { user } = useSelector((s) => s.auth);
  const [tab, setTab] = useState(route.params?.tab || 'room');
  const [submitting, setSubmitting] = useState(false);

  // ── Room state ──
  const [room, setRoom] = useState({ title: '', description: '', location: '', rent: '', deposit: '', availableFrom: '', bathrooms: '', floor: '', area: '' });
  const [roomType, setRoomType] = useState('');
  const [roomFurnishing, setRoomFurnishing] = useState('');
  const [roomParking, setRoomParking] = useState('none');
  const [roomTenant, setRoomTenant] = useState('any');
  const [roomAmenities, setRoomAmenities] = useState([]);
  const [roomImages, setRoomImages] = useState([]);
  const [roomUploading, setRoomUploading] = useState(false);

  // ── PG state ──
  const [pg, setPg] = useState({ title: '', description: '', location: '', city: '', rent: '', deposit: '' });
  const [pgSharing, setPgSharing] = useState('any');
  const [pgGender, setPgGender] = useState('unisex');
  const [pgMeals, setPgMeals] = useState(false);
  const [pgMealType, setPgMealType] = useState('');
  const [pgAmenities, setPgAmenities] = useState([]);
  const [pgImages, setPgImages] = useState([]);
  const [pgUploading, setPgUploading] = useState(false);

  // ── Requirement (Find Flatmate) state ──
  const [reqType, setReqType] = useState('room');
  // About you
  const [reqTitle, setReqTitle] = useState('');
  const [reqDesc, setReqDesc] = useState('');
  const [reqGender, setReqGender] = useState('');
  const [reqAge, setReqAge] = useState('');
  const [reqOccupation, setReqOccupation] = useState('');
  const [reqReligion, setReqReligion] = useState('');
  const [reqFood, setReqFood] = useState('');
  const [reqLanguages, setReqLanguages] = useState('');
  // Location & budget
  const [reqLocation, setReqLocation] = useState('');
  const [reqBudgetMin, setReqBudgetMin] = useState('');
  const [reqBudgetMax, setReqBudgetMax] = useState('');
  const [reqMoveIn, setReqMoveIn] = useState('');
  const [reqRoomType, setReqRoomType] = useState('any');
  // Lifestyle
  const [reqSmoking, setReqSmoking] = useState(false);
  const [reqDrinking, setReqDrinking] = useState(false);
  const [reqPets, setReqPets] = useState(false);
  const [reqSchedule, setReqSchedule] = useState('');
  const [reqCleanliness, setReqCleanliness] = useState('');
  // Preferred flatmate
  const [reqPrefGender, setReqPrefGender] = useState('any');
  const [reqPrefAgeMin, setReqPrefAgeMin] = useState('');
  const [reqPrefAgeMax, setReqPrefAgeMax] = useState('');
  // Tags
  const [reqTags, setReqTags] = useState([]);
  const [reqNotes, setReqNotes] = useState('');
  const [reqImages, setReqImages] = useState([]);
  const [reqUploading, setReqUploading] = useState(false);

  const uploadImages = async (files, setImgs, setUpl) => {
    setUpl(true);
    const uploaded = [];
    for (const asset of files) {
      try {
        const fd = new FormData();
        fd.append('image', asset.base64);
        const res = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`, { method: 'POST', body: fd });
        const data = await res.json();
        if (data.success) uploaded.push(data.data.url);
      } catch {}
    }
    setImgs((prev) => [...prev, ...uploaded]);
    if (uploaded.length) Toast.show({ type: 'success', text1: `${uploaded.length} photo(s) uploaded` });
    setUpl(false);
  };

  const pickImages = async (setImgs, setUpl, max = 5) => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') { Toast.show({ type: 'error', text1: 'Permission required', text2: 'Please allow photo library access in Settings' }); return; }
      const result = await ImagePicker.launchImageLibraryAsync({ quality: 0.7, base64: true, allowsMultipleSelection: true, selectionLimit: max });
      if (!result.canceled) await uploadImages(result.assets, setImgs, setUpl);
    } catch { Toast.show({ type: 'error', text1: 'Failed to pick images' }); }
  };

  const submitRoom = async () => {
    if (!room.title.trim()) return Toast.show({ type: 'error', text1: 'Enter title' });
    if (!room.location.trim()) return Toast.show({ type: 'error', text1: 'Enter location' });
    if (!room.rent || isNaN(Number(room.rent)) || Number(room.rent) <= 0) return Toast.show({ type: 'error', text1: 'Enter valid rent amount' });
    if (room.deposit && isNaN(Number(room.deposit))) return Toast.show({ type: 'error', text1: 'Enter valid deposit amount' });
    if (!roomType) return Toast.show({ type: 'error', text1: 'Select room type' });
    if (!roomFurnishing) return Toast.show({ type: 'error', text1: 'Select furnishing' });
    if (room.bathrooms && isNaN(Number(room.bathrooms))) return Toast.show({ type: 'error', text1: 'Enter valid bathroom count' });
    if (room.area && isNaN(Number(room.area))) return Toast.show({ type: 'error', text1: 'Enter valid area' });
    setSubmitting(true);
    try {
      await api.post('/rooms', {
        title: room.title.trim(), description: room.description.trim(), location: room.location.trim(),
        rent: parseInt(room.rent), deposit: room.deposit ? parseInt(room.deposit) : 0,
        roomType, furnishing: roomFurnishing, parking: roomParking, preferredTenant: roomTenant,
        bathrooms: room.bathrooms ? parseInt(room.bathrooms) : undefined,
        floor: room.floor || undefined, area: room.area ? parseInt(room.area) : undefined,
        amenities: roomAmenities, availableFrom: room.availableFrom || undefined, images: roomImages,
      });
      Toast.show({ type: 'success', text1: 'Room posted!' });
      nav.goBack();
    } catch (err) { Toast.show({ type: 'error', text1: err.response?.data?.message || 'Failed' }); }
    setSubmitting(false);
  };

  const submitPG = async () => {
    if (!pg.title.trim()) return Toast.show({ type: 'error', text1: 'Enter PG name' });
    if (!pg.location.trim()) return Toast.show({ type: 'error', text1: 'Enter location' });
    if (!pg.city.trim()) return Toast.show({ type: 'error', text1: 'Enter city' });
    if (!pg.rent || isNaN(Number(pg.rent)) || Number(pg.rent) <= 0) return Toast.show({ type: 'error', text1: 'Enter valid rent amount' });
    if (pg.deposit && isNaN(Number(pg.deposit))) return Toast.show({ type: 'error', text1: 'Enter valid deposit amount' });
    setSubmitting(true);
    try {
      await api.post('/pgs', {
        title: pg.title.trim(), description: pg.description.trim(), location: pg.location.trim(), city: pg.city.trim(),
        rent: parseInt(pg.rent), deposit: pg.deposit ? parseInt(pg.deposit) : 0,
        sharing: pgSharing, gender: pgGender, meals: pgMeals,
        mealType: pgMeals ? pgMealType : undefined,
        amenities: pgAmenities, images: pgImages,
      });
      Toast.show({ type: 'success', text1: 'PG posted!' });
      nav.goBack();
    } catch (err) { Toast.show({ type: 'error', text1: err.response?.data?.message || 'Failed' }); }
    setSubmitting(false);
  };

  const submitReq = async () => {
    if (!reqTitle.trim()) return Toast.show({ type: 'error', text1: 'Enter headline' });
    if (!reqLocation.trim()) return Toast.show({ type: 'error', text1: 'Enter location' });
    if (!reqBudgetMin || isNaN(Number(reqBudgetMin)) || Number(reqBudgetMin) <= 0) return Toast.show({ type: 'error', text1: 'Enter valid minimum budget' });
    if (!reqBudgetMax || isNaN(Number(reqBudgetMax)) || Number(reqBudgetMax) <= 0) return Toast.show({ type: 'error', text1: 'Enter valid maximum budget' });
    if (Number(reqBudgetMin) > Number(reqBudgetMax)) return Toast.show({ type: 'error', text1: 'Min budget cannot exceed max budget' });
    if (reqAge && (isNaN(Number(reqAge)) || Number(reqAge) < 18 || Number(reqAge) > 120)) return Toast.show({ type: 'error', text1: 'Age must be between 18-120' });
    if (reqPrefAgeMin && (isNaN(Number(reqPrefAgeMin)) || Number(reqPrefAgeMin) < 18)) return Toast.show({ type: 'error', text1: 'Preferred age min must be 18+' });
    if (reqPrefAgeMax && (isNaN(Number(reqPrefAgeMax)) || Number(reqPrefAgeMax) > 120)) return Toast.show({ type: 'error', text1: 'Preferred age max must be under 120' });
    if (reqPrefAgeMin && reqPrefAgeMax && Number(reqPrefAgeMin) > Number(reqPrefAgeMax)) return Toast.show({ type: 'error', text1: 'Min age cannot exceed max age' });
    if (reqTags.length < 5) return Toast.show({ type: 'error', text1: 'Select at least 5 lifestyle tags' });
    setSubmitting(true);
    try {
      await api.post('/requirements', {
        title: reqTitle.trim(),
        description: reqDesc.trim(),
        gender: reqGender || undefined,
        age: reqAge ? parseInt(reqAge) : undefined,
        occupation: reqOccupation || undefined,
        religion: reqReligion || undefined,
        foodPreference: reqFood || undefined,
        languages: reqLanguages ? reqLanguages.split(',').map(l => l.trim()).filter(Boolean) : undefined,
        location: reqLocation.trim(),
        budget: { min: parseInt(reqBudgetMin), max: parseInt(reqBudgetMax) },
        moveInDate: reqMoveIn || undefined,
        roomType: reqRoomType || undefined,
        lifestyle: {
          smoking: reqSmoking,
          drinking: reqDrinking,
          pets: reqPets,
          sleepSchedule: reqSchedule || undefined,
          cleanliness: reqCleanliness || undefined,
        },
        preferredRoommate: {
          gender: reqPrefGender || undefined,
          ageMin: reqPrefAgeMin ? parseInt(reqPrefAgeMin) : undefined,
          ageMax: reqPrefAgeMax ? parseInt(reqPrefAgeMax) : undefined,
        },
        lifestyleTags: reqTags,
        notes: reqNotes.trim(),
        images: reqImages,
      });
      Toast.show({ type: 'success', text1: 'Requirement posted!' });
      nav.goBack();
    } catch (err) { Toast.show({ type: 'error', text1: err.response?.data?.message || 'Failed' }); }
    setSubmitting(false);
  };

  const SubmitBtn = ({ onPress, label }) => (
    <TouchableOpacity onPress={onPress} disabled={submitting} activeOpacity={0.8} style={{ marginBottom: 40, marginTop: 8 }}>
      <LinearGradient colors={[COLORS.primary, COLORS.primaryDark]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
        style={{ borderRadius: 18, paddingVertical: 17, alignItems: 'center', shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.35, shadowRadius: 12, elevation: 8 }}>
        {submitting ? <ActivityIndicator color="#fff" /> : <Text style={{ color: '#fff', fontWeight: '800', fontSize: 16 }}>{label}</Text>}
      </LinearGradient>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.surface }}>
      {/* Header */}
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 }}>
        <TouchableOpacity onPress={() => nav.goBack()} style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: COLORS.card, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: COLORS.border }}>
          <Ionicons name="arrow-back" size={20} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={{ flex: 1, fontSize: 18, fontWeight: '800', color: COLORS.text, textAlign: 'center' }}>Post Listing</Text>
        <View style={{ width: 36 }} />
      </View>

      {/* Tabs */}
      <View style={{ flexDirection: 'row', marginHorizontal: 20, marginBottom: 16, backgroundColor: COLORS.card, borderRadius: 14, padding: 3, borderWidth: 1, borderColor: COLORS.border }}>
        {[{ id: 'room', icon: 'bed-outline', label: 'Room' }, { id: 'pg', icon: 'business-outline', label: 'PG' }, { id: 'requirement', icon: 'search-outline', label: 'Find Roommate' }].map((t) => (
          <TouchableOpacity key={t.id} onPress={() => setTab(t.id)}
            style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: tab === t.id ? COLORS.primary : 'transparent', borderRadius: 11, paddingVertical: 10 }}>
            <Ionicons name={t.icon} size={14} color={tab === t.id ? '#fff' : COLORS.muted} style={{ marginRight: 4 }} />
            <Text style={{ fontSize: 12, fontWeight: '700', color: tab === t.id ? '#fff' : COLORS.dark }}>{t.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 20 }} keyboardShouldPersistTaps="handled">

        {/* ═══ ROOM ═══ */}
        {tab === 'room' && (
          <>
            <InputField c={COLORS} label="Title" value={room.title} onChangeText={(t) => setRoom({ ...room, title: t })} placeholder="Spacious 2BHK in Andheri" required />
            <InputField c={COLORS} label="Description" value={room.description} onChangeText={(t) => setRoom({ ...room, description: t })} placeholder="Describe your room..." multiline required />
            <LocationAutocomplete c={COLORS} label="Location" value={room.location} onChange={(t) => setRoom({ ...room, location: t })} placeholder="HSR Layout, Bangalore" required />
            <View style={{ flexDirection: 'row' }}>
              <View style={{ flex: 1, marginRight: 10 }}><InputField c={COLORS} label="Rent (₹/mo)" value={room.rent} onChangeText={(t) => setRoom({ ...room, rent: t })} placeholder="12000" keyboardType="number-pad" required /></View>
              <View style={{ flex: 1 }}><InputField c={COLORS} label="Deposit (₹)" value={room.deposit} onChangeText={(t) => setRoom({ ...room, deposit: t })} placeholder="24000" keyboardType="number-pad" /></View>
            </View>
            <ChipSelect c={COLORS} label="Room Type *" options={ROOM_TYPES} selected={roomType} onSelect={setRoomType} />
            <ChipSelect c={COLORS} label="Furnishing *" options={FURNISHING} selected={roomFurnishing} onSelect={setRoomFurnishing} />
            <View style={{ flexDirection: 'row' }}>
              <View style={{ flex: 1, marginRight: 10 }}><InputField c={COLORS} label="Bathrooms" value={room.bathrooms} onChangeText={(t) => setRoom({ ...room, bathrooms: t })} placeholder="2" keyboardType="number-pad" /></View>
              <View style={{ flex: 1, marginRight: 10 }}><InputField c={COLORS} label="Floor" value={room.floor} onChangeText={(t) => setRoom({ ...room, floor: t })} placeholder="3rd" /></View>
              <View style={{ flex: 1 }}><InputField c={COLORS} label="Area (sqft)" value={room.area} onChangeText={(t) => setRoom({ ...room, area: t })} placeholder="800" keyboardType="number-pad" /></View>
            </View>
            <ChipSelect c={COLORS} label="Parking" options={PARKING_OPTIONS} selected={roomParking} onSelect={setRoomParking} />
            <DatePickerField c={COLORS} label="Available From" value={room.availableFrom} onChange={(t) => setRoom({ ...room, availableFrom: t })} required />
            <ChipSelect c={COLORS} label="Preferred Tenant" options={PREFERRED_TENANT} selected={roomTenant} onSelect={setRoomTenant} />
            <ChipSelect c={COLORS} label="Amenities" options={AMENITIES} selected={roomAmenities} onSelect={setRoomAmenities} multi />
            <PhotoPicker c={COLORS} images={roomImages} onPick={() => pickImages(setRoomImages, setRoomUploading)} onRemove={(i) => setRoomImages((p) => p.filter((_, j) => j !== i))} uploading={roomUploading} />
            <SubmitBtn onPress={submitRoom} label="Post Room" />
          </>
        )}

        {/* ═══ PG ═══ */}
        {tab === 'pg' && (
          <>
            <InputField c={COLORS} label="PG Name" value={pg.title} onChangeText={(t) => setPg({ ...pg, title: t })} placeholder="Sunshine PG for Girls" required />
            <InputField c={COLORS} label="Description" value={pg.description} onChangeText={(t) => setPg({ ...pg, description: t })} placeholder="Describe your PG, rules, facilities..." multiline />
            <LocationAutocomplete c={COLORS} label="Full Address" value={pg.location} onChange={(t) => setPg({ ...pg, location: t })} placeholder="No. 123, 5th Cross, Koramangala" required />
            <InputField c={COLORS} label="City" value={pg.city} onChangeText={(t) => setPg({ ...pg, city: t })} placeholder="Bangalore" required />
            <View style={{ flexDirection: 'row' }}>
              <View style={{ flex: 1, marginRight: 10 }}><InputField c={COLORS} label="Rent (₹/mo)" value={pg.rent} onChangeText={(t) => setPg({ ...pg, rent: t })} placeholder="8000" keyboardType="number-pad" required /></View>
              <View style={{ flex: 1 }}><InputField c={COLORS} label="Deposit (₹)" value={pg.deposit} onChangeText={(t) => setPg({ ...pg, deposit: t })} placeholder="16000" keyboardType="number-pad" /></View>
            </View>
            <ChipSelect c={COLORS} label="Sharing Type" options={SHARING_TYPES} selected={pgSharing} onSelect={setPgSharing} />
            <ChipSelect c={COLORS} label="Gender" options={GENDER_OPTIONS} selected={pgGender} onSelect={setPgGender} />
            <ToggleRow c={COLORS} label="Meals Included" icon="restaurant-outline" value={pgMeals} onChange={setPgMeals} subtitle="Breakfast, lunch, dinner" />
            {pgMeals && <ChipSelect c={COLORS} label="Meal Type" options={MEAL_TYPES} selected={pgMealType} onSelect={setPgMealType} />}
            <ChipSelect c={COLORS} label="Amenities" options={AMENITIES} selected={pgAmenities} onSelect={setPgAmenities} multi />
            <PhotoPicker c={COLORS} images={pgImages} onPick={() => pickImages(setPgImages, setPgUploading)} onRemove={(i) => setPgImages((p) => p.filter((_, j) => j !== i))} uploading={pgUploading} />
            <SubmitBtn onPress={submitPG} label="Post PG" />
          </>
        )}

        {/* ═══ FIND FLATMATE / REQUIREMENT ═══ */}
        {tab === 'requirement' && (
          <>
            <SectionHeader c={COLORS} title="About You" />
            <InputField c={COLORS} label="Headline" value={reqTitle} onChangeText={setReqTitle} placeholder="Looking for 1BHK near metro" required />
            <InputField c={COLORS} label="About Yourself" value={reqDesc} onChangeText={setReqDesc} placeholder="Tell potential roommates about you..." multiline />
            <ChipSelect c={COLORS} label="Gender" options={['male', 'female', 'non-binary']} selected={reqGender} onSelect={setReqGender} />
            <InputField c={COLORS} label="Age" value={reqAge} onChangeText={setReqAge} placeholder="25" keyboardType="number-pad" maxLength={3} />
            <ChipSelect c={COLORS} label="Occupation" options={OCCUPATIONS} selected={reqOccupation} onSelect={setReqOccupation} />
            <ChipSelect c={COLORS} label="Religion" options={RELIGIONS} selected={reqReligion} onSelect={setReqReligion} />
            <ChipSelect c={COLORS} label="Food Preference" options={FOOD_PREFERENCES} selected={reqFood} onSelect={setReqFood} />
            <InputField c={COLORS} label="Languages" value={reqLanguages} onChangeText={setReqLanguages} placeholder="Hindi, English, Kannada" />

            <SectionHeader c={COLORS} title="Location & Budget" />
            <LocationAutocomplete c={COLORS} label="Preferred Location" value={reqLocation} onChange={setReqLocation} placeholder="Koramangala, Bangalore" required />
            <View style={{ flexDirection: 'row' }}>
              <View style={{ flex: 1, marginRight: 10 }}><InputField c={COLORS} label="Budget Min (₹)" value={reqBudgetMin} onChangeText={setReqBudgetMin} placeholder="5000" keyboardType="number-pad" required /></View>
              <View style={{ flex: 1 }}><InputField c={COLORS} label="Budget Max (₹)" value={reqBudgetMax} onChangeText={setReqBudgetMax} placeholder="15000" keyboardType="number-pad" required /></View>
            </View>
            <DatePickerField c={COLORS} label="Move-in Date" value={reqMoveIn} onChange={setReqMoveIn} />
            <ChipSelect c={COLORS} label="Room Type" options={['single', 'shared', 'any']} selected={reqRoomType} onSelect={setReqRoomType} />

            <SectionHeader c={COLORS} title="Lifestyle" />
            <ToggleRow c={COLORS} label="Smoking" icon="flame-outline" value={reqSmoking} onChange={setReqSmoking} />
            <ToggleRow c={COLORS} label="Drinking" icon="wine-outline" value={reqDrinking} onChange={setReqDrinking} />
            <ToggleRow c={COLORS} label="Pets" icon="paw-outline" value={reqPets} onChange={setReqPets} />
            <ChipSelect c={COLORS} label="Sleep Schedule" options={SCHEDULES} selected={reqSchedule} onSelect={setReqSchedule} />
            <ChipSelect c={COLORS} label="Cleanliness" options={CLEANLINESS} selected={reqCleanliness} onSelect={setReqCleanliness} />

            <SectionHeader c={COLORS} title="Preferred Roommate" />
            <ChipSelect c={COLORS} label="Gender Preference" options={['any', 'male', 'female']} selected={reqPrefGender} onSelect={setReqPrefGender} />
            <InputField c={COLORS} label="Preferred Age Min" value={reqPrefAgeMin} onChangeText={setReqPrefAgeMin} placeholder="20" keyboardType="number-pad" maxLength={3} />
            <InputField c={COLORS} label="Preferred Age Max" value={reqPrefAgeMax} onChangeText={setReqPrefAgeMax} placeholder="35" keyboardType="number-pad" maxLength={3} />

            <SectionHeader c={COLORS} title="Lifestyle Tags" />
            <Text style={{ fontSize: 12, color: COLORS.muted, marginBottom: 10 }}>Select at least 5 tags ({reqTags.length}/5)</Text>
            <ChipSelect c={COLORS} label="" options={LIFESTYLE_TAGS} selected={reqTags} onSelect={setReqTags} multi />

            <InputField c={COLORS} label="Additional Notes" value={reqNotes} onChangeText={setReqNotes} placeholder="WFH, need good wifi..." multiline />
            <PhotoPicker c={COLORS} images={reqImages} onPick={() => pickImages(setReqImages, setReqUploading, 3)} onRemove={(i) => setReqImages((p) => p.filter((_, j) => j !== i))} uploading={reqUploading} max={3} />
            <SubmitBtn onPress={submitReq} label="Post Requirement" />
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
