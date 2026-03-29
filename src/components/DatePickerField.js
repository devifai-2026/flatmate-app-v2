import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Modal, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTH_FULL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function getDaysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate();
}

function CalendarModal({ visible, onClose, onSelect, c, minimumDate }) {
  const today = new Date();
  const minDate = minimumDate || today;
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());

  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = new Date(year, month, 1).getDay();
  const days = [];

  // Empty slots for alignment
  for (let i = 0; i < firstDay; i++) days.push(null);
  for (let i = 1; i <= daysInMonth; i++) days.push(i);

  const prevMonth = () => {
    if (month === 0) { setMonth(11); setYear(year - 1); }
    else setMonth(month - 1);
  };
  const nextMonth = () => {
    if (month === 11) { setMonth(0); setYear(year + 1); }
    else setMonth(month + 1);
  };

  const isDisabled = (day) => {
    if (!day) return true;
    const d = new Date(year, month, day);
    return d < new Date(minDate.getFullYear(), minDate.getMonth(), minDate.getDate());
  };

  const isToday = (day) => {
    return day && year === today.getFullYear() && month === today.getMonth() && day === today.getDate();
  };

  const selectDay = (day) => {
    if (isDisabled(day)) return;
    const m = String(month + 1).padStart(2, '0');
    const d = String(day).padStart(2, '0');
    onSelect(`${year}-${m}-${d}`);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <TouchableOpacity activeOpacity={1} onPress={onClose} style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: 30 }}>
        <TouchableOpacity activeOpacity={1} style={{ backgroundColor: c.card, borderRadius: 24, padding: 20, width: '100%', maxWidth: 360, borderWidth: 1, borderColor: c.border }}>
          {/* Month/Year header */}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
            <TouchableOpacity onPress={prevMonth} style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: c.primary + '10', alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="chevron-back" size={18} color={c.primary} />
            </TouchableOpacity>
            <Text style={{ fontSize: 16, fontWeight: '800', color: c.text }}>{MONTH_FULL[month]} {year}</Text>
            <TouchableOpacity onPress={nextMonth} style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: c.primary + '10', alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="chevron-forward" size={18} color={c.primary} />
            </TouchableOpacity>
          </View>

          {/* Day headers */}
          <View style={{ flexDirection: 'row', marginBottom: 8 }}>
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => (
              <View key={d} style={{ flex: 1, alignItems: 'center' }}>
                <Text style={{ fontSize: 11, fontWeight: '700', color: c.muted }}>{d}</Text>
              </View>
            ))}
          </View>

          {/* Day grid */}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {days.map((day, idx) => {
              const disabled = isDisabled(day);
              const todayMark = isToday(day);
              return (
                <TouchableOpacity key={idx} onPress={() => day && selectDay(day)} disabled={disabled}
                  style={{ width: '14.28%', aspectRatio: 1, alignItems: 'center', justifyContent: 'center' }}>
                  {day && (
                    <View style={{
                      width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center',
                      backgroundColor: todayMark ? c.primary + '12' : 'transparent',
                      borderWidth: todayMark ? 1.5 : 0, borderColor: c.primary,
                    }}>
                      <Text style={{ fontSize: 14, fontWeight: todayMark ? '800' : '500', color: disabled ? c.muted + '40' : c.text }}>{day}</Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Quick actions */}
          <View style={{ flexDirection: 'row', marginTop: 14, justifyContent: 'space-between' }}>
            <TouchableOpacity onPress={onClose} style={{ paddingVertical: 10, paddingHorizontal: 20, borderRadius: 12, backgroundColor: c.border }}>
              <Text style={{ fontSize: 13, fontWeight: '600', color: c.text }}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => selectDay(today.getDate())} disabled={month !== today.getMonth() || year !== today.getFullYear()}
              style={{ paddingVertical: 10, paddingHorizontal: 20, borderRadius: 12, backgroundColor: c.primary }}>
              <Text style={{ fontSize: 13, fontWeight: '600', color: '#fff' }}>Today</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
}

export default function DatePickerField({ label, value, onChange, placeholder = 'Select date', required, c, minimumDate }) {
  const [show, setShow] = useState(false);

  const formatDisplay = (val) => {
    if (!val) return null;
    try {
      const parts = val.split('-');
      return `${parseInt(parts[2])} ${MONTHS[parseInt(parts[1]) - 1]} ${parts[0]}`;
    } catch { return val; }
  };

  return (
    <View style={{ marginBottom: 16 }}>
      {label && <Text style={{ fontSize: 11, fontWeight: '700', color: c.muted, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.8 }}>{label}{required ? ' *' : ''}</Text>}
      <TouchableOpacity onPress={() => setShow(true)} activeOpacity={0.7}
        style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: c.card, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 14, borderWidth: 1, borderColor: c.border }}>
        <Ionicons name="calendar" size={16} color={c.primary} style={{ marginRight: 10 }} />
        <Text style={{ flex: 1, fontSize: 14, color: value ? c.text : c.muted + '70' }}>
          {formatDisplay(value) || placeholder}
        </Text>
        {value ? (
          <TouchableOpacity onPress={() => onChange('')} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Ionicons name="close-circle" size={18} color={c.muted} />
          </TouchableOpacity>
        ) : (
          <Ionicons name="chevron-down" size={16} color={c.muted} />
        )}
      </TouchableOpacity>
      <CalendarModal visible={show} onClose={() => setShow(false)} onSelect={onChange} c={c} minimumDate={minimumDate} />
    </View>
  );
}
