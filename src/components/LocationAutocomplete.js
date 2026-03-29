import React, { useState, useRef, useCallback } from 'react';
import { View, Text, TextInput, TouchableOpacity, Keyboard } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const MAPBOX_TOKEN = 'pk.eyJ1IjoiYWJoaWplZXRzYWxnYXIiLCJhIjoiY21uYWQ3bHNzMGdkajJwc2g3bTlrbHp5eCJ9.4zkAnhb6Q1Z5E_r6_6dwyA';

export default function LocationAutocomplete({ label, value, onChange, placeholder = 'Search location...', required, c }) {
  const [query, setQuery] = useState(value || '');
  const [suggestions, setSuggestions] = useState([]);
  const [showList, setShowList] = useState(false);
  const timerRef = useRef(null);

  const search = useCallback((text) => {
    setQuery(text);
    onChange(text);
    if (timerRef.current) clearTimeout(timerRef.current);
    if (text.length < 2) { setSuggestions([]); setShowList(false); return; }
    timerRef.current = setTimeout(async () => {
      try {
        const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(text)}.json?access_token=${MAPBOX_TOKEN}&types=address,poi,neighborhood,locality,place&country=in&limit=5`;
        const res = await fetch(url);
        const data = await res.json();
        if (data.features) {
          setSuggestions(data.features.map(f => ({ id: f.id, text: f.text, place: f.place_name })));
          setShowList(true);
        }
      } catch { setSuggestions([]); }
    }, 300);
  }, [onChange]);

  const select = (item) => {
    setQuery(item.place);
    onChange(item.place);
    setShowList(false);
    setSuggestions([]);
    Keyboard.dismiss();
  };

  return (
    <View style={{ marginBottom: 16, zIndex: 10 }}>
      {label && <Text style={{ fontSize: 11, fontWeight: '700', color: c.muted, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.8 }}>{label}{required ? ' *' : ''}</Text>}
      <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: c.card, borderRadius: 14, paddingHorizontal: 14, borderWidth: 1, borderColor: c.border }}>
        <Ionicons name="location" size={16} color={c.primary} style={{ marginRight: 8 }} />
        <TextInput
          value={query}
          onChangeText={search}
          placeholder={placeholder}
          placeholderTextColor={c.muted + '70'}
          onFocus={() => { if (suggestions.length) setShowList(true); }}
          onBlur={() => setTimeout(() => setShowList(false), 200)}
          style={{ flex: 1, paddingVertical: 14, fontSize: 14, color: c.text }}
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => { setQuery(''); onChange(''); setSuggestions([]); setShowList(false); }}>
            <Ionicons name="close-circle" size={18} color={c.muted} />
          </TouchableOpacity>
        )}
      </View>
      {showList && suggestions.length > 0 && (
        <View style={{ backgroundColor: c.card, borderRadius: 14, marginTop: 4, borderWidth: 1, borderColor: c.border, overflow: 'hidden', position: 'absolute', top: label ? 72 : 52, left: 0, right: 0, zIndex: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.12, shadowRadius: 12, elevation: 8 }}>
          {suggestions.map((item) => (
            <TouchableOpacity key={item.id} onPress={() => select(item)} activeOpacity={0.7}
              style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: c.border }}>
              <View style={{ width: 32, height: 32, borderRadius: 10, backgroundColor: c.primary + '10', alignItems: 'center', justifyContent: 'center', marginRight: 10 }}>
                <Ionicons name="location" size={14} color={c.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text numberOfLines={1} style={{ fontSize: 14, fontWeight: '600', color: c.text }}>{item.text}</Text>
                <Text numberOfLines={1} style={{ fontSize: 11, color: c.muted, marginTop: 1 }}>{item.place}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
}
