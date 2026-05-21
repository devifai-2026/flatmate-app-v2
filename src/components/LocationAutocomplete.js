import React, { useState, useRef, useCallback, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, Keyboard, ActivityIndicator, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MAPBOX_TOKEN } from '../utils/constants';

export default function LocationAutocomplete({ label, value, onChange, placeholder = 'Search location...', required, c }) {
  const [query, setQuery] = useState(value || '');
  const [suggestions, setSuggestions] = useState([]);
  const [showList, setShowList] = useState(false);
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState(false);
  const timerRef = useRef(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(-8)).current;

  useEffect(() => {
    const visible = showList && suggestions.length > 0;
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: visible ? 1 : 0, duration: 180, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: visible ? 0 : -8, duration: 180, useNativeDriver: true }),
    ]).start();
  }, [showList, suggestions.length]);

  const search = useCallback((text) => {
    setQuery(text);
    onChange(text);
    if (timerRef.current) clearTimeout(timerRef.current);
    if (text.length < 2) {
      setSuggestions([]);
      setShowList(false);
      setLoading(false);
      return;
    }
    setLoading(true);
    timerRef.current = setTimeout(async () => {
      try {
        const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(text)}.json?access_token=${MAPBOX_TOKEN}&types=address,poi,neighborhood,locality,place&country=in&limit=5`;
        const res = await fetch(url);
        const data = await res.json();
        if (data.features) {
          setSuggestions(data.features.map(f => ({ id: f.id, text: f.text, place: f.place_name })));
          setShowList(true);
        }
      } catch {
        setSuggestions([]);
      } finally {
        setLoading(false);
      }
    }, 400);
  }, [onChange]);

  const select = (item) => {
    setQuery(item.place);
    onChange(item.place);
    setShowList(false);
    setSuggestions([]);
    setLoading(false);
    Keyboard.dismiss();
  };

  const clear = () => {
    setQuery('');
    onChange('');
    setSuggestions([]);
    setShowList(false);
    setLoading(false);
  };

  return (
    <View style={{ marginBottom: 16 }}>
      {label && (
        <Text style={{ fontSize: 11, fontWeight: '700', color: c.muted, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.8 }}>
          {label}{required ? ' *' : ''}
        </Text>
      )}

      {/* Input row */}
      <View style={{
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: c.card, borderRadius: 14, paddingHorizontal: 14,
        borderWidth: 1.5, borderColor: focused ? c.primary : c.border,
      }}>
        <Ionicons name="location" size={16} color={focused ? c.primary : c.muted} style={{ marginRight: 8 }} />
        <TextInput
          value={query}
          onChangeText={search}
          placeholder={placeholder}
          placeholderTextColor={c.muted + '70'}
          onFocus={() => { setFocused(true); if (suggestions.length) setShowList(true); }}
          onBlur={() => setFocused(false)}
          style={{ flex: 1, paddingVertical: 14, fontSize: 14, color: c.text }}
        />
        {loading
          ? <ActivityIndicator size="small" color={c.primary} style={{ marginLeft: 6 }} />
          : query.length > 0
            ? (
              <TouchableOpacity onPress={clear} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Ionicons name="close-circle" size={18} color={c.muted} />
              </TouchableOpacity>
            ) : null
        }
      </View>

      {/* Inline animated suggestions — no Modal, keyboard stays open */}
      {suggestions.length > 0 && (
        <Animated.View style={{
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
          marginTop: 6,
          backgroundColor: c.card,
          borderRadius: 14,
          borderWidth: 1,
          borderColor: c.border,
          overflow: 'hidden',
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.10,
          shadowRadius: 14,
          elevation: 6,
        }}>
          {suggestions.map((item, index) => (
            <TouchableOpacity
              key={item.id}
              onPress={() => select(item)}
              activeOpacity={0.65}
              style={{
                flexDirection: 'row', alignItems: 'center',
                paddingHorizontal: 14, paddingVertical: 13,
                borderBottomWidth: index < suggestions.length - 1 ? 1 : 0,
                borderBottomColor: c.border + '70',
              }}
            >
              <View style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: c.primary + '12', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                <Ionicons name="location" size={15} color={c.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text numberOfLines={1} style={{ fontSize: 14, fontWeight: '600', color: c.text }}>{item.text}</Text>
                <Text numberOfLines={1} style={{ fontSize: 11, color: c.muted, marginTop: 2 }}>{item.place}</Text>
              </View>
              <Ionicons name="chevron-forward" size={14} color={c.muted + '80'} style={{ marginLeft: 6 }} />
            </TouchableOpacity>
          ))}
        </Animated.View>
      )}
    </View>
  );
}
