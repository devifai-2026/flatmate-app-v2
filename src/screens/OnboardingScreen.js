import React, { useState, useRef, useEffect } from 'react';
import { ScrollView, View, Text, TextInput, TouchableOpacity, Image, ActivityIndicator, Dimensions, Animated, Easing, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch } from 'react-redux';
import Toast from 'react-native-toast-message';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, LIFESTYLE_TAGS, USER_TYPES } from '../utils/constants';
import { useColors } from '../context/ThemeContext';
import { updateUser } from '../redux/slices/authSlice';
import { fetchProfile } from '../redux/slices/userSlice';
import api from '../services/api';
import LocationAutocomplete from '../components/LocationAutocomplete';

const { width } = Dimensions.get('window');
const TAG_W = (width - 40 - 24) / 4; // 40 = padding, 24 = 3 gaps of 8

const AVATARS = [
  'https://api.dicebear.com/7.x/avataaars/png?seed=1&backgroundColor=b6e3f4',
  'https://api.dicebear.com/7.x/avataaars/png?seed=2&backgroundColor=ffdfbf',
  'https://api.dicebear.com/7.x/avataaars/png?seed=3&backgroundColor=c0aede',
  'https://api.dicebear.com/7.x/avataaars/png?seed=4&backgroundColor=ffd5dc',
  'https://api.dicebear.com/7.x/avataaars/png?seed=5&backgroundColor=d1f4d1',
  'https://api.dicebear.com/7.x/avataaars/png?seed=6&backgroundColor=ffe0b2',
];

function Input({ label, colors, ...props }) {
  return (
    <View style={{ marginBottom: 16 }}>
      <Text style={{ fontSize: 11, fontWeight: '700', color: colors.muted, textTransform: 'uppercase', letterSpacing: 1.2, marginBottom: 6 }}>{label}</Text>
      <View style={{ backgroundColor: colors.card, borderRadius: 16, borderWidth: 1, borderColor: colors.border, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4, elevation: 1 }}>
        <TextInput placeholderTextColor={colors.muted + '80'} style={{ paddingHorizontal: 18, paddingVertical: 15, fontSize: 14, color: colors.text }} {...props} />
      </View>
    </View>
  );
}

export default function OnboardingScreen() {
  const COLORS = useColors();
  const dispatch = useDispatch();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ firstName: '', surname: '', age: '', userType: '', gender: '', city: '', profileImage: '' });
  const [tags, setTags] = useState([]);

  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 600, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start();
  }, [step]);

  const saveProfile = async () => {
    if (!form.firstName.trim()) return Toast.show({ type: 'error', text1: 'Enter your first name' });
    if (!form.age || Number(form.age) < 18) return Toast.show({ type: 'error', text1: 'Age must be 18+' });
    if (!form.userType) return Toast.show({ type: 'error', text1: 'Select who you are' });
    if (!form.gender) return Toast.show({ type: 'error', text1: 'Select gender' });
    if (!form.city.trim()) return Toast.show({ type: 'error', text1: 'Enter your location' });
    setLoading(true);
    try {
      const payload = { ...form, age: Number(form.age), name: [form.firstName, form.surname].filter(Boolean).join(' ') };
      await api.put('/onboarding/step1', payload);
      dispatch(updateUser({ name: payload.name, profileImage: form.profileImage, gender: form.gender, city: form.city }));
      fadeAnim.setValue(0);
      slideAnim.setValue(30);
      setStep(1);
    } catch (err) { Toast.show({ type: 'error', text1: err.response?.data?.message || 'Failed' }); }
    setLoading(false);
  };

  const saveTags = async () => {
    if (tags.length < 5) return Toast.show({ type: 'error', text1: 'Select at least 5 tags' });
    setLoading(true);
    try {
      await api.put('/onboarding/step2', { lifestyleTags: tags });
      dispatch(updateUser({ onboardingComplete: true, lifestyleTags: tags }));
      dispatch(fetchProfile());
      Toast.show({ type: 'success', text1: 'Welcome to FlatMate!' });
    } catch (err) { Toast.show({ type: 'error', text1: err.response?.data?.message || 'Failed' }); }
    setLoading(false);
  };

  const toggleTag = (id) => setTags((p) => p.includes(id) ? p.filter((t) => t !== id) : [...p, id]);

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.surface }}>
      {/* Gradient header background */}
      <LinearGradient
        colors={[COLORS.primary + '12', COLORS.primaryLight + '08', COLORS.surface]}
        style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 300 }}
      />

      {/* Decorative gradient orbs */}
      <View style={{ position: 'absolute', top: -60, right: -40, width: 180, height: 180, borderRadius: 90, backgroundColor: COLORS.primary, opacity: 0.04 }} />
      <View style={{ position: 'absolute', top: 80, left: -60, width: 140, height: 140, borderRadius: 70, backgroundColor: COLORS.primaryLight, opacity: 0.05 }} />

      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 20, paddingBottom: 16 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

          {/* Logo + Progress */}
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 24, gap: 12 }}>
            <View style={{ width: 40, height: 40, borderRadius: 14, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center', shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.25, shadowRadius: 8, elevation: 6 }}>
              <Text style={{ color: '#fff', fontWeight: '900', fontSize: 18 }}>F</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 12, fontWeight: '700', color: COLORS.muted, marginBottom: 4 }}>Step {step + 1} of 2</Text>
              <View style={{ height: 4, backgroundColor: COLORS.border, borderRadius: 2, overflow: 'hidden' }}>
                <Animated.View style={{ width: step === 0 ? '50%' : '100%', height: '100%', backgroundColor: COLORS.primary, borderRadius: 2 }} />
              </View>
            </View>
          </View>

          {step === 0 ? (
            <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
              <Text style={{ fontSize: 28, fontWeight: '800', color: COLORS.text, marginBottom: 4, letterSpacing: -0.5 }}>Set up your profile</Text>
              <Text style={{ color: COLORS.muted, fontSize: 14, marginBottom: 24, lineHeight: 20 }}>This helps us find the best matches for you</Text>

              {/* Form Card */}
              <View style={{ backgroundColor: COLORS.card, borderRadius: 20, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.06, shadowRadius: 12, elevation: 4, borderWidth: 1, borderColor: COLORS.border + '60' }}>
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  <View style={{ flex: 1 }}><Input label="First Name *" colors={COLORS} value={form.firstName} onChangeText={(t) => setForm({ ...form, firstName: t })} placeholder="First name" /></View>
                  <View style={{ flex: 1 }}><Input label="Surname" colors={COLORS} value={form.surname} onChangeText={(t) => setForm({ ...form, surname: t })} placeholder="Surname" /></View>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#FEF3C7', borderRadius: 10, padding: 10, marginBottom: 16, marginTop: -8, gap: 6 }}>
                  <Ionicons name="information-circle" size={14} color="#92400E" />
                  <Text style={{ fontSize: 11, color: '#92400E', fontWeight: '500' }}>Name cannot be changed after setup</Text>
                </View>

                <Input label="Age *" colors={COLORS} value={form.age} onChangeText={(t) => setForm({ ...form, age: t.replace(/\D/g, '') })} placeholder="25" keyboardType="number-pad" maxLength={3} />

                <Text style={{ fontSize: 11, fontWeight: '700', color: COLORS.muted, textTransform: 'uppercase', letterSpacing: 1.2, marginBottom: 10 }}>I am a *</Text>
                {USER_TYPES.map((t) => (
                  <TouchableOpacity key={t.id} onPress={() => setForm({ ...form, userType: t.id })} activeOpacity={0.7}
                    style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: form.userType === t.id ? COLORS.primary + '08' : COLORS.card, borderRadius: 16, padding: 16, marginBottom: 8, borderWidth: 1.5, borderColor: form.userType === t.id ? COLORS.primary : COLORS.border, ...(form.userType === t.id ? { shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 6, elevation: 2 } : {}) }}>
                    <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: form.userType === t.id ? COLORS.primary + '15' : COLORS.border, alignItems: 'center', justifyContent: 'center', marginRight: 14 }}>
                      <Text style={{ fontSize: 20 }}>{t.icon}</Text>
                    </View>
                    <Text style={{ flex: 1, fontSize: 14, fontWeight: '600', color: form.userType === t.id ? COLORS.text : COLORS.muted }}>{t.label}</Text>
                    {form.userType === t.id && <Ionicons name="checkmark-circle" size={22} color={COLORS.primary} />}
                  </TouchableOpacity>
                ))}

                <Text style={{ fontSize: 11, fontWeight: '700', color: COLORS.muted, textTransform: 'uppercase', letterSpacing: 1.2, marginBottom: 10, marginTop: 8 }}>Gender *</Text>
                <View style={{ flexDirection: 'row', gap: 10, marginBottom: 16 }}>
                  {['male', 'female'].map((g) => (
                    <TouchableOpacity key={g} onPress={() => setForm({ ...form, gender: g })} activeOpacity={0.7}
                      style={{ flex: 1, paddingVertical: 16, borderRadius: 16, alignItems: 'center', backgroundColor: form.gender === g ? COLORS.primary : COLORS.card, borderWidth: 1.5, borderColor: form.gender === g ? COLORS.primary : COLORS.border, ...(form.gender === g ? { shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.25, shadowRadius: 8, elevation: 4 } : {}) }}>
                      <Text style={{ fontSize: 14, fontWeight: '700', color: form.gender === g ? '#fff' : COLORS.muted }}>
                        {g === 'male' ? '👨 Male' : '👩 Female'}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={{ fontSize: 11, fontWeight: '700', color: COLORS.muted, textTransform: 'uppercase', letterSpacing: 1.2, marginBottom: 10 }}>Choose Avatar</Text>
                <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 10, marginBottom: 8 }}>
                  {AVATARS.map((url) => (
                    <TouchableOpacity key={url} onPress={() => setForm({ ...form, profileImage: url })} activeOpacity={0.7}
                      style={{ width: 46, height: 46, borderRadius: 23, overflow: 'hidden', borderWidth: 2.5, borderColor: form.profileImage === url ? COLORS.primary : 'transparent', ...(form.profileImage === url ? { shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.3, shadowRadius: 6, elevation: 3 } : {}) }}>
                      <Image source={{ uri: url }} style={{ width: '100%', height: '100%' }} />
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Location outside the elevated form card — inline dropdown won't be clipped or painted over */}
              <View style={{ marginTop: 16 }}>
                <LocationAutocomplete c={COLORS} label="Location" value={form.city} onChange={(t) => setForm({ ...form, city: t })} placeholder="Area, city or neighborhood" required />
              </View>
            </Animated.View>
          ) : (
            <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
              <Text style={{ fontSize: 28, fontWeight: '800', color: COLORS.text, marginBottom: 4, letterSpacing: -0.5 }}>Choose your vibe</Text>
              <Text style={{ color: COLORS.muted, fontSize: 14, marginBottom: 20, lineHeight: 20 }}>Select at least 5 lifestyle tags that define you</Text>

              {/* Progress bar */}
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 20, gap: 10 }}>
                <View style={{ flex: 1, height: 6, backgroundColor: COLORS.border, borderRadius: 3, overflow: 'hidden' }}>
                  <View style={{ width: `${Math.min((tags.length / 5) * 100, 100)}%`, height: '100%', backgroundColor: tags.length >= 5 ? COLORS.primary : COLORS.primaryLight, borderRadius: 3 }} />
                </View>
                <View style={{ backgroundColor: tags.length >= 5 ? COLORS.primary + '15' : COLORS.border, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 }}>
                  <Text style={{ fontSize: 12, fontWeight: '800', color: tags.length >= 5 ? COLORS.primary : COLORS.muted }}>
                    {tags.length >= 5 ? '✓ Ready' : `${tags.length}/5`}
                  </Text>
                </View>
              </View>

              {/* Tags Grid */}
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 }}>
                {LIFESTYLE_TAGS.map((tag) => {
                  const on = tags.includes(tag.id);
                  return (
                    <TouchableOpacity key={tag.id} onPress={() => toggleTag(tag.id)} activeOpacity={0.7}
                      style={{ width: TAG_W, paddingVertical: 16, borderRadius: 16, alignItems: 'center', backgroundColor: on ? COLORS.primary + '10' : COLORS.card, borderWidth: 1.5, borderColor: on ? COLORS.primary : COLORS.border, ...(on ? { shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.12, shadowRadius: 6, elevation: 2 } : { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.03, shadowRadius: 3, elevation: 1 }) }}>
                      <Text style={{ fontSize: 24, marginBottom: 6 }}>{tag.emoji}</Text>
                      <Text style={{ fontSize: 10, fontWeight: '700', color: on ? COLORS.primary : COLORS.muted, textAlign: 'center', letterSpacing: 0.2 }}>{tag.label}</Text>
                      {on && (
                        <View style={{ position: 'absolute', top: 6, right: 6, width: 16, height: 16, borderRadius: 8, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' }}>
                          <Ionicons name="checkmark" size={10} color="#fff" />
                        </View>
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>
            </Animated.View>
          )}

          {/* Trust badges */}
          <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 16, marginTop: 28, paddingTop: 20, borderTopWidth: 1, borderTopColor: COLORS.border + '50' }}>
            {[
              { icon: 'shield-checkmark', label: 'Verified' },
              { icon: 'chatbubbles', label: 'Secure Chat' },
              { icon: 'cash', label: 'Zero Brokerage' },
            ].map(({ icon, label }) => (
              <View key={label} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <Ionicons name={icon} size={14} color={COLORS.primary} />
                <Text style={{ fontSize: 11, fontWeight: '600', color: COLORS.muted }}>{label}</Text>
              </View>
            ))}
          </View>
        </ScrollView>

        {/* CTA bar — sits below ScrollView in the flex column, rises with keyboard */}
        <View style={{ paddingHorizontal: 20, paddingBottom: 20, paddingTop: 12, backgroundColor: COLORS.surface, borderTopWidth: 1, borderTopColor: COLORS.border + '40' }}>
          {step === 0 ? (
            <TouchableOpacity onPress={saveProfile} disabled={loading} activeOpacity={0.8}>
              <LinearGradient
                colors={[COLORS.primary, COLORS.primaryDark]}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                style={{ borderRadius: 18, paddingVertical: 18, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 8, shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.35, shadowRadius: 12, elevation: 8 }}>
                {loading ? <ActivityIndicator color="#fff" /> : (
                  <>
                    <Text style={{ color: '#fff', fontWeight: '700', fontSize: 16, letterSpacing: 0.3 }}>Continue to Preferences</Text>
                    <Ionicons name="arrow-forward" size={18} color="#fff" />
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>
          ) : (
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <TouchableOpacity onPress={() => { fadeAnim.setValue(0); slideAnim.setValue(30); setStep(0); }} activeOpacity={0.7}
                style={{ width: 56, height: 56, borderRadius: 18, backgroundColor: COLORS.card, borderWidth: 1.5, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 4, elevation: 1 }}>
                <Ionicons name="arrow-back" size={20} color={COLORS.text} />
              </TouchableOpacity>
              <TouchableOpacity onPress={saveTags} disabled={tags.length < 5 || loading} activeOpacity={0.8} style={{ flex: 1 }}>
                <LinearGradient
                  colors={tags.length >= 5 ? [COLORS.primary, COLORS.primaryDark] : [COLORS.muted + '30', COLORS.muted + '20']}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                  style={{ borderRadius: 18, height: 56, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8, ...(tags.length >= 5 ? { shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.35, shadowRadius: 12, elevation: 8 } : {}) }}>
                  {loading ? <ActivityIndicator color="#fff" /> : (
                    <>
                      <Text style={{ color: '#fff', fontWeight: '800', fontSize: 16, letterSpacing: 0.3 }}>Get Started</Text>
                      <Ionicons name="sparkles" size={18} color="#fff" />
                    </>
                  )}
                </LinearGradient>
              </TouchableOpacity>
            </View>
          )}
        </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
