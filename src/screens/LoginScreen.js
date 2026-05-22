import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform, ImageBackground, ActivityIndicator, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Toast from 'react-native-toast-message';
import { sendOtp, verifyOtp, clearError, resetOtpState } from '../redux/slices/authSlice';
import { COLORS } from '../utils/constants';

const { width, height } = Dimensions.get('window');
const AUTH_BG = 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&q=80';


export default function LoginScreen() {
  const nav = useNavigation();
  const dispatch = useDispatch();
  const { loading, error, otpSent, token } = useSelector((s) => s.auth);
  const [step, setStep] = useState(0);
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState(['', '', '', '']);
  const otpRefs = useRef([]);

  useEffect(() => { if (error) { Toast.show({ type: 'error', text1: error }); dispatch(clearError()); } }, [error]);
  useEffect(() => { if (otpSent && step === 0) setStep(1); }, [otpSent]);
  useEffect(() => { if (token) nav.navigate('MainTabs'); }, [token]);

  const handleSend = () => {
    if (phone.length < 10) return Toast.show({ type: 'error', text1: 'Enter valid 10-digit number' });
    dispatch(sendOtp({ phone }));
  };

  const otpChange = (i, v) => {
    if (!/^\d?$/.test(v)) return;
    const n = [...otp]; n[i] = v; setOtp(n);
    if (v && i < 3) otpRefs.current[i + 1]?.focus();
  };

  const otpKeyPress = (i, key) => {
    if (key === 'Backspace' && !otp[i] && i > 0) otpRefs.current[i - 1]?.focus();
  };

  const handleVerify = () => {
    const code = otp.join('');
    if (code.length !== 4) return Toast.show({ type: 'error', text1: 'Enter all 4 digits' });
    dispatch(verifyOtp({ phone, otp: code }));
  };

  useEffect(() => { if (otp.every((d) => d) && step === 1) handleVerify(); }, [otp]);

  return (
    <View style={{ flex: 1 }}>
      {/* Background image with gradient overlay */}
      <ImageBackground source={{ uri: AUTH_BG }} style={{ position: 'absolute', width, height }} resizeMode="cover">
        <LinearGradient
          colors={[COLORS.primary + 'E6', COLORS.primaryDark + 'E6', COLORS.primaryLight + 'CC']}
          start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          style={{ flex: 1 }}
        />
      </ImageBackground>

      {/* Decorative floating circles */}
      <View style={{ position: 'absolute', top: 80, right: -30, width: 160, height: 160, borderRadius: 80, backgroundColor: '#ffffff10' }} />
      <View style={{ position: 'absolute', bottom: 120, left: -40, width: 120, height: 120, borderRadius: 60, backgroundColor: '#ffffff08' }} />

      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 24, paddingBottom: 40 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

            {/* Logo */}
            <View style={{ alignItems: 'center', marginBottom: 36 }}>
              <View style={{ width: 64, height: 64, borderRadius: 22, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', marginBottom: 14, shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.15, shadowRadius: 16, elevation: 10 }}>
                <Text style={{ color: COLORS.primary, fontWeight: '900', fontSize: 28 }}>F</Text>
              </View>
              <Text style={{ fontSize: 32, fontWeight: '800', color: '#fff' }}>
                Flat<Text style={{ color: '#ffffffCC' }}>Mate</Text>
              </Text>
              <Text style={{ color: '#ffffffAA', fontSize: 14, marginTop: 6 }}>Find your perfect living situation</Text>
            </View>

            {/* Glass card */}
            <View style={{ backgroundColor: '#ffffff18', borderRadius: 28, padding: 24, borderWidth: 1, borderColor: '#ffffff20' }}>
              {step === 0 ? (
                <>
                  <Text style={{ fontSize: 22, fontWeight: '800', color: '#fff', marginBottom: 4 }}>Welcome back</Text>
                  <Text style={{ color: '#ffffffAA', fontSize: 14, marginBottom: 24 }}>Enter your phone number to continue</Text>

                  {/* Phone input */}
                  <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#ffffff20', borderRadius: 18, paddingHorizontal: 16, paddingVertical: 15, borderWidth: 1, borderColor: '#ffffff25', marginBottom: 16 }}>
                    <Text style={{ fontSize: 16, marginRight: 8 }}>🇮🇳</Text>
                    <Text style={{ fontWeight: '700', color: '#fff', marginRight: 8 }}>+91</Text>
                    <View style={{ width: 1, height: 24, backgroundColor: '#ffffff30', marginRight: 12 }} />
                    <TextInput
                      value={phone}
                      onChangeText={(t) => setPhone(t.replace(/\D/g, '').slice(0, 10))}
                      placeholder="Enter 10-digit number"
                      placeholderTextColor="#ffffff60"
                      keyboardType="number-pad"
                      maxLength={10}
                      style={{ flex: 1, fontSize: 16, fontWeight: '600', color: '#fff', letterSpacing: 1.5 }}
                      autoFocus
                    />
                  </View>

                  <TouchableOpacity onPress={handleSend} disabled={loading} activeOpacity={0.8}
                    style={{ backgroundColor: '#fff', borderRadius: 18, paddingVertical: 17, alignItems: 'center', marginBottom: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 12, elevation: 6 }}>
                    {loading ? <ActivityIndicator color={COLORS.primary} /> : (
                      <Text style={{ color: COLORS.primary, fontWeight: '800', fontSize: 16 }}>Continue</Text>
                    )}
                  </TouchableOpacity>

                </>
              ) : (
                <>
                  <View style={{ alignItems: 'center', marginBottom: 8 }}>
                    <View style={{ width: 60, height: 60, borderRadius: 20, backgroundColor: '#ffffff20', alignItems: 'center', justifyContent: 'center', marginBottom: 14 }}>
                      <Ionicons name="shield-checkmark" size={28} color="#fff" />
                    </View>
                  </View>
                  <Text style={{ fontSize: 22, fontWeight: '800', color: '#fff', textAlign: 'center', marginBottom: 4 }}>Verify OTP</Text>
                  <Text style={{ color: '#ffffffAA', fontSize: 14, textAlign: 'center', marginBottom: 28 }}>
                    Code sent to <Text style={{ fontWeight: '700', color: '#fff' }}>+91 {phone}</Text>
                  </Text>

                  {/* OTP inputs */}
                  <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 12, marginBottom: 28 }}>
                    {otp.map((d, i) => (
                      <TextInput key={i} ref={(el) => (otpRefs.current[i] = el)}
                        value={d} onChangeText={(v) => otpChange(i, v)}
                        onKeyPress={({ nativeEvent }) => otpKeyPress(i, nativeEvent.key)}
                        keyboardType="number-pad" maxLength={1} autoFocus={i === 0}
                        style={{
                          width: 56, height: 64, borderRadius: 18, borderWidth: 2, textAlign: 'center',
                          fontSize: 24, fontWeight: '800', color: '#fff',
                          borderColor: d ? '#fff' : '#ffffff40', backgroundColor: d ? '#ffffff20' : '#ffffff10',
                        }}
                      />
                    ))}
                  </View>

                  <TouchableOpacity onPress={handleVerify} disabled={loading} activeOpacity={0.8}
                    style={{ backgroundColor: '#fff', borderRadius: 18, paddingVertical: 17, alignItems: 'center', marginBottom: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 12, elevation: 6 }}>
                    {loading ? <ActivityIndicator color={COLORS.primary} /> : (
                      <Text style={{ color: COLORS.primary, fontWeight: '800', fontSize: 16 }}>Verify</Text>
                    )}
                  </TouchableOpacity>

                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <TouchableOpacity onPress={() => { dispatch(resetOtpState()); setOtp(['', '', '', '']); setStep(0); }}>
                      <Text style={{ color: '#ffffffAA', fontSize: 13, fontWeight: '500' }}>← Change number</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={handleSend}>
                      <Text style={{ color: '#fff', fontWeight: '700', fontSize: 13 }}>Resend OTP</Text>
                    </TouchableOpacity>
                  </View>
                </>
              )}
            </View>

            {/* Trust badges */}
            <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 20, marginTop: 28 }}>
              {[
                { icon: 'shield-checkmark', label: 'Verified' },
                { icon: 'lock-closed', label: 'Secure' },
                { icon: 'cash-outline', label: 'Free' },
              ].map(({ icon, label }) => (
                <View key={label} style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                  <Ionicons name={icon} size={14} color="#ffffffAA" />
                  <Text style={{ fontSize: 12, fontWeight: '600', color: '#ffffffAA' }}>{label}</Text>
                </View>
              ))}
            </View>

            <Text style={{ color: '#ffffff60', fontSize: 11, textAlign: 'center', marginTop: 20, lineHeight: 16 }}>
              By continuing, you agree to our Terms & Privacy Policy
            </Text>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
