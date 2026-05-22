import React, { useState, useCallback } from 'react';
import { ScrollView, View, Text, TouchableOpacity, TextInput, ActivityIndicator, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useSelector, useDispatch } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import Toast from 'react-native-toast-message';
import { COLORS, getAvatar, IMGBB_API_KEY, LIFESTYLE_TAGS } from '../utils/constants';
import { useTheme, useColors } from '../context/ThemeContext';
import LocationAutocomplete from '../components/LocationAutocomplete';
import { updateUser } from '../redux/slices/authSlice';
import api from '../services/api';

const genderOptions = ['male', 'female', 'other'];
const occupationOptions = ['student', 'working-professional', 'freelancer', 'business', 'other'];

export default function EditProfileScreen() {
  const COLORS = useColors();
  const nav = useNavigation();
  const dispatch = useDispatch();
  const { user, token } = useSelector((s) => s.auth);
  useFocusEffect(useCallback(() => { if (!token) { nav.goBack(); nav.navigate('Login'); } }, [token]));

  const [firstName, setFirstName] = useState(user?.firstName || user?.name?.split(' ')[0] || '');
  const [surname, setSurname] = useState(user?.surname || user?.name?.split(' ').slice(1).join(' ') || '');
  const [age, setAge] = useState(user?.age?.toString() || '');
  const [gender, setGender] = useState(user?.gender || '');
  const [occupation, setOccupation] = useState(user?.occupation || '');
  const [city, setCity] = useState(user?.city || '');
  const [profileImage, setProfileImage] = useState(user?.profileImage || '');
  const [selectedTags, setSelectedTags] = useState(user?.lifestyleTags || []);
  // Preferences
  const [budgetMin, setBudgetMin] = useState(user?.preferences?.budgetMin?.toString() || '');
  const [budgetMax, setBudgetMax] = useState(user?.preferences?.budgetMax?.toString() || '');
  const [prefLocation, setPrefLocation] = useState(user?.preferences?.preferredLocation || '');
  const [prefSmoking, setPrefSmoking] = useState(user?.preferences?.smoking || false);
  const [prefDrinking, setPrefDrinking] = useState(user?.preferences?.drinking || false);
  const [prefPets, setPrefPets] = useState(user?.preferences?.pets || false);
  const [prefSchedule, setPrefSchedule] = useState(user?.preferences?.sleepSchedule || '');
  const [prefRmGender, setPrefRmGender] = useState(user?.preferences?.roommatePreferences?.gender || 'any');
  const [prefRmAgeMin, setPrefRmAgeMin] = useState(user?.preferences?.roommatePreferences?.ageMin?.toString() || '');
  const [prefRmAgeMax, setPrefRmAgeMax] = useState(user?.preferences?.roommatePreferences?.ageMax?.toString() || '');
  const [saving, setSaving] = useState(false);
  const [savingPrefs, setSavingPrefs] = useState(false);
  const [uploading, setUploading] = useState(false);

  const nameEdited = user?.nameEdited || false;

  const handlePickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') { Toast.show({ type: 'error', text1: 'Permission required', text2: 'Please allow photo library access in Settings' }); return; }
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.7, base64: true, allowsEditing: true, aspect: [1, 1] });
      if (result.canceled) return;
      setUploading(true);
      const asset = result.assets[0];
      const formData = new FormData();
      formData.append('image', asset.base64);
      const imgRes = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`, { method: 'POST', body: formData });
      const imgData = await imgRes.json();
      if (imgData.success) setProfileImage(imgData.data.url);
      else throw new Error('Upload failed');
    } catch (err) { Toast.show({ type: 'error', text1: 'Image upload failed' }); }
    setUploading(false);
  };

  const toggleTag = (tagId) => {
    setSelectedTags((prev) => prev.includes(tagId) ? prev.filter((t) => t !== tagId) : [...prev, tagId]);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const body = { firstName, surname, age: age ? parseInt(age) : undefined, gender, occupation, city, profileImage, lifestyleTags: selectedTags };
      const res = await api.put('/users/me', body);
      dispatch(updateUser(res.data.data || body));
      Toast.show({ type: 'success', text1: 'Profile updated!' });
      nav.goBack();
    } catch (err) { Toast.show({ type: 'error', text1: err.response?.data?.message || 'Failed to save' }); }
    setSaving(false);
  };

  const InputField = ({ label, value, onChangeText, placeholder, editable = true, keyboardType }) => (
    <View style={{ marginBottom: 16 }}>
      <Text style={{ fontSize: 12, fontWeight: '600', color: COLORS.muted, marginBottom: 6, textTransform: 'uppercase' }}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={COLORS.muted + '80'}
        editable={editable}
        keyboardType={keyboardType}
        style={{ backgroundColor: editable ? COLORS.card : COLORS.surface, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14, fontSize: 14, color: editable ? COLORS.text : COLORS.muted, borderWidth: 0.5, borderColor: COLORS.border }}
      />
    </View>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.surface }}>
      {/* Header */}
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 }}>
        <TouchableOpacity onPress={() => nav.goBack()} style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: COLORS.card, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 4, elevation: 2 }}>
          <Ionicons name="arrow-back" size={20} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={{ flex: 1, fontSize: 17, fontWeight: '700', color: COLORS.text, textAlign: 'center' }}>Edit Profile</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 20 }}>
        {/* Profile Image */}
        <View style={{ alignItems: 'center', marginBottom: 24 }}>
          <TouchableOpacity onPress={handlePickImage} disabled={uploading}>
            <Image source={{ uri: profileImage || getAvatar(user?._id, null) }} style={{ width: 100, height: 100, borderRadius: 50, borderWidth: 3, borderColor: COLORS.primary + '20' }} />
            <View style={{ position: 'absolute', bottom: 0, right: 0, width: 32, height: 32, borderRadius: 16, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#fff' }}>
              {uploading ? <ActivityIndicator size="small" color="#fff" /> : <Ionicons name="camera" size={16} color="#fff" />}
            </View>
          </TouchableOpacity>
        </View>

        {/* Fields */}
        <InputField label="First Name" value={firstName} onChangeText={setFirstName} placeholder="First name" editable={!nameEdited} />
        {nameEdited && <Text style={{ fontSize: 11, color: COLORS.muted, marginTop: -12, marginBottom: 16 }}>Name can only be edited once</Text>}
        <InputField label="Surname" value={surname} onChangeText={setSurname} placeholder="Surname" />
        <InputField label="Age" value={age} onChangeText={setAge} placeholder="Your age" keyboardType="number-pad" />

        {/* Gender */}
        <View style={{ marginBottom: 16 }}>
          <Text style={{ fontSize: 12, fontWeight: '600', color: COLORS.muted, marginBottom: 6, textTransform: 'uppercase' }}>Gender</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {genderOptions.map((g) => (
              <TouchableOpacity key={g} onPress={() => setGender(g)} style={{ flex: 1, backgroundColor: gender === g ? COLORS.primary : COLORS.card, borderRadius: 12, paddingVertical: 12, alignItems: 'center', borderWidth: 0.5, borderColor: gender === g ? COLORS.primary : COLORS.border }}>
                <Text style={{ fontSize: 13, fontWeight: '600', color: gender === g ? '#fff' : COLORS.text, textTransform: 'capitalize' }}>{g}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Occupation */}
        <View style={{ marginBottom: 16 }}>
          <Text style={{ fontSize: 12, fontWeight: '600', color: COLORS.muted, marginBottom: 6, textTransform: 'uppercase' }}>Occupation</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {occupationOptions.map((o) => (
              <TouchableOpacity key={o} onPress={() => setOccupation(o)} style={{ backgroundColor: occupation === o ? COLORS.primary : COLORS.card, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, borderWidth: 0.5, borderColor: occupation === o ? COLORS.primary : COLORS.border }}>
                <Text style={{ fontSize: 12, fontWeight: '600', color: occupation === o ? '#fff' : COLORS.text, textTransform: 'capitalize' }}>{o.replace('-', ' ')}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <LocationAutocomplete c={COLORS} label="City" value={city} onChange={setCity} placeholder="Your city" />

        {/* Preferences / Lifestyle Tags */}
        <View style={{ marginBottom: 24, marginTop: 8 }}>
          <Text style={{ fontSize: 16, fontWeight: '700', color: COLORS.text, marginBottom: 12 }}>Lifestyle Preferences</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {LIFESTYLE_TAGS.map((tag) => {
              const isSelected = selectedTags.includes(tag.id);
              return (
                <TouchableOpacity key={tag.id} onPress={() => toggleTag(tag.id)} style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: isSelected ? COLORS.primary + '15' : COLORS.card, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 8, gap: 4, borderWidth: 1, borderColor: isSelected ? COLORS.primary : COLORS.border }}>
                  <Text style={{ fontSize: 12 }}>{tag.emoji}</Text>
                  <Text style={{ fontSize: 11, fontWeight: '600', color: isSelected ? COLORS.primary : COLORS.text }}>{tag.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Save Profile */}
        <TouchableOpacity onPress={handleSave} disabled={saving} style={{ backgroundColor: COLORS.primary, borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginBottom: 20, shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 6 }}>
          {saving ? <ActivityIndicator color="#fff" /> : <Text style={{ color: '#fff', fontWeight: '700', fontSize: 15 }}>Save Profile</Text>}
        </TouchableOpacity>

        {/* ── Search Preferences ── */}
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16, marginTop: 8 }}>
          <View style={{ flex: 1, height: 1, backgroundColor: COLORS.border }} />
          <Text style={{ fontSize: 11, fontWeight: '700', color: COLORS.primary, marginHorizontal: 12, textTransform: 'uppercase', letterSpacing: 1 }}>Search Preferences</Text>
          <View style={{ flex: 1, height: 1, backgroundColor: COLORS.border }} />
        </View>

        <Text style={{ fontSize: 12, color: COLORS.muted, marginBottom: 14 }}>These help us find better matches for you</Text>

        <Text style={{ fontSize: 12, fontWeight: '600', color: COLORS.muted, marginBottom: 6, textTransform: 'uppercase' }}>Budget Range</Text>
        <View style={{ flexDirection: 'row', marginBottom: 16 }}>
          <View style={{ flex: 1, marginRight: 10 }}>
            <TextInput value={budgetMin} onChangeText={(v) => setBudgetMin(v.replace(/[^0-9]/g, ''))} placeholder="Min ₹" placeholderTextColor={COLORS.muted + '80'} keyboardType="number-pad"
              style={{ backgroundColor: COLORS.card, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14, fontSize: 14, color: COLORS.text, borderWidth: 1, borderColor: COLORS.border }} />
          </View>
          <View style={{ flex: 1 }}>
            <TextInput value={budgetMax} onChangeText={(v) => setBudgetMax(v.replace(/[^0-9]/g, ''))} placeholder="Max ₹" placeholderTextColor={COLORS.muted + '80'} keyboardType="number-pad"
              style={{ backgroundColor: COLORS.card, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14, fontSize: 14, color: COLORS.text, borderWidth: 1, borderColor: COLORS.border }} />
          </View>
        </View>

        <LocationAutocomplete c={COLORS} label="Preferred Location" value={prefLocation} onChange={setPrefLocation} placeholder="Preferred area or city" />

        <Text style={{ fontSize: 12, fontWeight: '600', color: COLORS.muted, marginBottom: 8, textTransform: 'uppercase' }}>Lifestyle</Text>
        {[
          { label: 'Non-Smoking', icon: 'ban', value: !prefSmoking, onChange: () => setPrefSmoking(!prefSmoking) },
          { label: 'Non-Drinking', icon: 'wine', value: !prefDrinking, onChange: () => setPrefDrinking(!prefDrinking) },
          { label: 'Pet Friendly', icon: 'paw', value: prefPets, onChange: () => setPrefPets(!prefPets) },
        ].map((t) => (
          <TouchableOpacity key={t.label} onPress={t.onChange} activeOpacity={0.7}
            style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: COLORS.card, borderRadius: 12, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: t.value ? COLORS.primary + '30' : COLORS.border }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name={t.icon} size={16} color={t.value ? COLORS.primary : COLORS.muted} style={{ marginRight: 10 }} />
              <Text style={{ fontSize: 14, fontWeight: '600', color: t.value ? COLORS.text : COLORS.muted }}>{t.label}</Text>
            </View>
            <View style={{ width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: t.value ? COLORS.primary : COLORS.border, backgroundColor: t.value ? COLORS.primary : COLORS.card, alignItems: 'center', justifyContent: 'center' }}>
              {t.value && <Ionicons name="checkmark" size={12} color="#fff" />}
            </View>
          </TouchableOpacity>
        ))}

        <Text style={{ fontSize: 12, fontWeight: '600', color: COLORS.muted, marginBottom: 8, marginTop: 8, textTransform: 'uppercase' }}>Sleep Schedule</Text>
        <View style={{ flexDirection: 'row', marginBottom: 16 }}>
          {['early-bird', 'night-owl', 'flexible'].map((s) => (
            <TouchableOpacity key={s} onPress={() => setPrefSchedule(prefSchedule === s ? '' : s)}
              style={{ flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center', marginRight: s !== 'flexible' ? 8 : 0, backgroundColor: prefSchedule === s ? COLORS.primary : COLORS.card, borderWidth: 1, borderColor: prefSchedule === s ? COLORS.primary : COLORS.border }}>
              <Text style={{ fontSize: 12, fontWeight: '600', color: prefSchedule === s ? '#fff' : COLORS.text, textTransform: 'capitalize' }}>{s.replace('-', ' ')}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={{ fontSize: 12, fontWeight: '600', color: COLORS.muted, marginBottom: 8, textTransform: 'uppercase' }}>Roommate Preferences</Text>
        <View style={{ flexDirection: 'row', marginBottom: 12 }}>
          {['any', 'male', 'female'].map((g) => (
            <TouchableOpacity key={g} onPress={() => setPrefRmGender(g)}
              style={{ flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center', marginRight: g !== 'female' ? 8 : 0, backgroundColor: prefRmGender === g ? COLORS.primary : COLORS.card, borderWidth: 1, borderColor: prefRmGender === g ? COLORS.primary : COLORS.border }}>
              <Text style={{ fontSize: 12, fontWeight: '600', color: prefRmGender === g ? '#fff' : COLORS.text, textTransform: 'capitalize' }}>{g}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <View style={{ flexDirection: 'row', marginBottom: 16 }}>
          <View style={{ flex: 1, marginRight: 10 }}>
            <TextInput value={prefRmAgeMin} onChangeText={(v) => setPrefRmAgeMin(v.replace(/[^0-9]/g, ''))} placeholder="Age min" placeholderTextColor={COLORS.muted + '80'} keyboardType="number-pad" maxLength={3}
              style={{ backgroundColor: COLORS.card, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14, fontSize: 14, color: COLORS.text, borderWidth: 1, borderColor: COLORS.border }} />
          </View>
          <View style={{ flex: 1 }}>
            <TextInput value={prefRmAgeMax} onChangeText={(v) => setPrefRmAgeMax(v.replace(/[^0-9]/g, ''))} placeholder="Age max" placeholderTextColor={COLORS.muted + '80'} keyboardType="number-pad" maxLength={3}
              style={{ backgroundColor: COLORS.card, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14, fontSize: 14, color: COLORS.text, borderWidth: 1, borderColor: COLORS.border }} />
          </View>
        </View>

        {/* Save Preferences */}
        <TouchableOpacity onPress={async () => {
          setSavingPrefs(true);
          try {
            await api.put('/users/preferences', {
              budgetMin: budgetMin ? Number(budgetMin) : undefined,
              budgetMax: budgetMax ? Number(budgetMax) : undefined,
              preferredLocation: prefLocation || undefined,
              smoking: prefSmoking, drinking: prefDrinking, pets: prefPets,
              sleepSchedule: prefSchedule || undefined,
              roommatePreferences: { gender: prefRmGender, ageMin: prefRmAgeMin ? Number(prefRmAgeMin) : undefined, ageMax: prefRmAgeMax ? Number(prefRmAgeMax) : undefined },
            });
            Toast.show({ type: 'success', text1: 'Preferences saved!' });
          } catch (err) { Toast.show({ type: 'error', text1: err.response?.data?.message || 'Failed' }); }
          setSavingPrefs(false);
        }} disabled={savingPrefs} style={{ backgroundColor: COLORS.card, borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginBottom: 30, borderWidth: 1.5, borderColor: COLORS.primary }}>
          {savingPrefs ? <ActivityIndicator color={COLORS.primary} /> : <Text style={{ color: COLORS.primary, fontWeight: '700', fontSize: 15 }}>Save Preferences</Text>}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
