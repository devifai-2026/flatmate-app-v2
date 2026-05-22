import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator, Dimensions, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useSelector, useDispatch } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Toast from 'react-native-toast-message';
import { COLORS, LIFESTYLE_TAGS } from '../utils/constants';
import { useTheme, useColors } from '../context/ThemeContext';
import { updateUser } from '../redux/slices/authSlice';
import api from '../services/api';

const { width } = Dimensions.get('window');
const TAG_GAP = 8;
const TAG_W = (width - 40 - TAG_GAP * 3) / 4;

export default function PreferencesScreen() {
  const COLORS = useColors();
  const nav = useNavigation();
  const dispatch = useDispatch();
  const { user, token } = useSelector((s) => s.auth);
  useFocusEffect(useCallback(() => { if (!token) { nav.goBack(); nav.navigate('Login'); } }, [token]));
  const [selected, setSelected] = useState(user?.lifestyleTags || []);
  const [saving, setSaving] = useState(false);

  const toggle = (id) => {
    setSelected((prev) => prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await api.put('/users/me', { lifestyleTags: selected });
      dispatch(updateUser(res.data.data || { lifestyleTags: selected }));
      Toast.show({ type: 'success', text1: 'Preferences saved!' });
      nav.goBack();
    } catch (err) { Toast.show({ type: 'error', text1: err.response?.data?.message || 'Failed' }); }
    setSaving(false);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.surface }} edges={['top']}>
      {/* Gradient background */}
      <LinearGradient
        colors={[COLORS.primary + '10', COLORS.primaryLight + '06', COLORS.surface]}
        style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 220 }}
      />

      {/* Header */}
      <View style={{ paddingTop: 12, paddingBottom: 12, paddingHorizontal: 20 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <TouchableOpacity onPress={() => nav.goBack()} activeOpacity={0.7}
            style={{ width: 40, height: 40, borderRadius: 14, backgroundColor: COLORS.card, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: COLORS.border, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 6, elevation: 3 }}>
            <Ionicons name="arrow-back" size={18} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={{ flex: 1, fontSize: 18, fontWeight: '800', color: COLORS.text, textAlign: 'center', letterSpacing: -0.3 }}>Preferences</Text>
          <View style={{ width: 40 }} />
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 20, paddingBottom: 120 }}>
        <Text style={{ fontSize: 14, color: COLORS.muted, marginBottom: 8, lineHeight: 20 }}>
          Select tags that describe your lifestyle
        </Text>

        {/* Selected count badge */}
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 20, gap: 8 }}>
          <View style={{ backgroundColor: selected.length >= 5 ? COLORS.primary + '12' : COLORS.border, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            {selected.length >= 5 && <Ionicons name="checkmark-circle" size={14} color={COLORS.primary} />}
            <Text style={{ fontSize: 13, fontWeight: '700', color: selected.length >= 5 ? COLORS.primary : COLORS.muted }}>
              {selected.length} selected
            </Text>
          </View>
          <View style={{ flex: 1, height: 4, backgroundColor: COLORS.border, borderRadius: 2, overflow: 'hidden' }}>
            <View style={{ width: `${Math.min((selected.length / LIFESTYLE_TAGS.length) * 100, 100)}%`, height: '100%', backgroundColor: COLORS.primary, borderRadius: 2 }} />
          </View>
        </View>

        {/* Tags grid */}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' }}>
          {LIFESTYLE_TAGS.map((tag, idx) => {
            const on = selected.includes(tag.id);
            const isLastInRow = (idx + 1) % 4 === 0;
            return (
              <TouchableOpacity
                key={tag.id}
                onPress={() => toggle(tag.id)}
                activeOpacity={0.7}
                style={{
                  width: TAG_W,
                  paddingVertical: 16,
                  borderRadius: 16,
                  alignItems: 'center',
                  marginRight: isLastInRow ? 0 : TAG_GAP,
                  marginBottom: TAG_GAP,
                  backgroundColor: COLORS.card,
                  borderWidth: on ? 2 : 1,
                  borderColor: on ? COLORS.primary : COLORS.border,
                  overflow: 'hidden',
                }}
              >
                {on && (
                  <LinearGradient
                    colors={[COLORS.primary + '10', COLORS.primaryLight + '08']}
                    style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
                  />
                )}
                <Text style={{ fontSize: 26, marginBottom: 6 }}>{tag.emoji}</Text>
                <Text style={{ fontSize: 10, fontWeight: '700', color: on ? COLORS.primary : COLORS.muted, textAlign: 'center', letterSpacing: 0.2 }}>{tag.label}</Text>
                {on && (
                  <View style={{ position: 'absolute', top: 5, right: 5, width: 18, height: 18, borderRadius: 9, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' }}>
                    <Ionicons name="checkmark" size={11} color="#fff" />
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      {/* Premium bottom bar */}
      <View style={{
        position: 'absolute', bottom: 0, left: 0, right: 0,
        backgroundColor: COLORS.card,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -6 },
        shadowOpacity: 0.08,
        shadowRadius: 16,
        elevation: 16,
        borderTopWidth: 1,
        borderTopColor: COLORS.border + '40',
      }}>
        <View style={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: Platform.OS === 'ios' ? 34 : 20 }}>
          {/* Info text */}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginBottom: 14 }}>
            <Ionicons name="sparkles" size={14} color={COLORS.primary} />
            <Text style={{ fontSize: 12, color: COLORS.muted, fontWeight: '500' }}>
              Better tags = better matches
            </Text>
          </View>

          {/* Save button */}
          <TouchableOpacity onPress={handleSave} disabled={saving} activeOpacity={0.8}>
            <LinearGradient
              colors={[COLORS.primary, COLORS.primaryDark]}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
              style={{
                borderRadius: 18,
                paddingVertical: 18,
                alignItems: 'center',
                flexDirection: 'row',
                justifyContent: 'center',
                gap: 8,
                shadowColor: COLORS.primary,
                shadowOffset: { width: 0, height: 6 },
                shadowOpacity: 0.35,
                shadowRadius: 12,
                elevation: 8,
              }}>
              {saving ? <ActivityIndicator color="#fff" /> : (
                <>
                  <Ionicons name="checkmark-circle" size={18} color="#fff" />
                  <Text style={{ color: '#fff', fontWeight: '800', fontSize: 16, letterSpacing: 0.3 }}>Save Preferences</Text>
                </>
              )}
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}
