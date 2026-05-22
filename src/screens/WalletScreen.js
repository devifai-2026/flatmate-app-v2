import React, { useEffect, useState, useCallback } from 'react';
import { ScrollView, View, Text, TouchableOpacity, FlatList, ActivityIndicator, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useSelector, useDispatch } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import RazorpayCheckout from 'react-native-razorpay';
import Toast from 'react-native-toast-message';
import { COLORS, RAZORPAY_KEY_ID } from '../utils/constants';
import { useTheme, useColors } from '../context/ThemeContext';
import { fetchBalance } from '../redux/slices/walletSlice';
import api from '../services/api';

const typeFilters = ['all', 'recharge', 'debit'];

const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export default function WalletScreen() {
  const COLORS = useColors();
  const nav = useNavigation();
  const dispatch = useDispatch();
  const { balance } = useSelector((s) => s.wallet);
  const { user, token } = useSelector((s) => s.auth);
  useFocusEffect(useCallback(() => { if (!token) { nav.goBack(); nav.navigate('Login'); } }, [token]));

  const [transactions, setTransactions] = useState([]);
  const [txLoading, setTxLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [activeFilter, setActiveFilter] = useState('all');
  const [recharging, setRecharging] = useState(false);

  useEffect(() => { dispatch(fetchBalance()); loadTransactions(1, true); }, []);

  const loadTransactions = async (pg = 1, reset = false) => {
    if (txLoading) return;
    setTxLoading(true);
    try {
      const params = { page: pg, limit: 20 };
      if (activeFilter !== 'all') params.type = activeFilter;
      const res = await api.get('/wallet/transactions', { params });
      const items = res.data.data?.transactions || res.data.data || [];
      if (reset) { setTransactions(items); } else { setTransactions((prev) => [...prev, ...items]); }
      setHasMore(items.length >= 20);
      setPage(pg);
    } catch (err) { /* silently fail */ }
    setTxLoading(false);
  };

  useEffect(() => { loadTransactions(1, true); }, [activeFilter]);

  const handleLoadMore = () => {
    if (!hasMore || txLoading) return;
    loadTransactions(page + 1);
  };

  const handleRecharge = async () => {
    setRecharging(true);
    try {
      const res = await api.post('/wallet/recharge');
      const { orderId, amount, keyId } = res.data.data;

      const options = {
        key: keyId || RAZORPAY_KEY_ID,
        amount,
        currency: 'INR',
        name: 'FlatMate',
        description: 'Wallet Recharge — 20 Tokens',
        order_id: orderId,
        prefill: { contact: user?.phone || '' },
        theme: { color: '#FF1351' },
      };

      const paymentData = await RazorpayCheckout.open(options);

      // Verify payment
      Toast.show({ type: 'info', text1: 'Verifying payment...' });
      await api.post('/wallet/recharge/verify', {
        razorpayOrderId: paymentData.razorpay_order_id,
        razorpayPaymentId: paymentData.razorpay_payment_id,
        razorpaySignature: paymentData.razorpay_signature,
      });
      Toast.show({ type: 'success', text1: '20 tokens added!' });
      dispatch(fetchBalance());
      loadTransactions(1, true);
    } catch (err) {
      if (err?.code === 'PAYMENT_CANCELLED') {
        Toast.show({ type: 'info', text1: 'Payment cancelled' });
      } else {
        Toast.show({ type: 'error', text1: err.response?.data?.message || err.description || 'Payment failed' });
      }
    }
    setRecharging(false);
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'credit': case 'recharge': return { name: 'arrow-down-circle', color: COLORS.success };
      case 'debit': case 'unlock': return { name: 'arrow-up-circle', color: COLORS.error };
      case 'referral': return { name: 'gift', color: '#8B5CF6' };
      default: return { name: 'swap-horizontal', color: COLORS.muted };
    }
  };

  const renderTransaction = ({ item }) => {
    const icon = getTypeIcon(item.type);
    return (
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 16, borderBottomWidth: 0.5, borderBottomColor: COLORS.border }}>
        <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: icon.color + '12', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
          <Ionicons name={icon.name} size={20} color={icon.color} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 14, fontWeight: '600', color: COLORS.text, textTransform: 'capitalize' }}>{item.description || item.type}</Text>
          <Text style={{ fontSize: 11, color: COLORS.muted, marginTop: 2 }}>{formatDate(item.createdAt)}</Text>
        </View>
        <Text style={{ fontSize: 15, fontWeight: '700', color: item.amount > 0 ? COLORS.success : COLORS.error }}>
          {item.amount > 0 ? '+' : ''}{item.amount}
        </Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.surface }}>
      {/* Header */}
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 }}>
        <TouchableOpacity onPress={() => nav.goBack()} style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: COLORS.card, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 4, elevation: 2 }}>
          <Ionicons name="arrow-back" size={20} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={{ flex: 1, fontSize: 17, fontWeight: '700', color: COLORS.text, textAlign: 'center' }}>Wallet</Text>
        <View style={{ width: 36 }} />
      </View>

      <FlatList
        data={transactions}
        keyExtractor={(item, idx) => item._id || `tx-${idx}`}
        renderItem={renderTransaction}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.3}
        refreshControl={<RefreshControl refreshing={txLoading && page === 1} onRefresh={() => { dispatch(fetchBalance()); loadTransactions(1, true); }} tintColor={COLORS.primary} />}
        ListHeaderComponent={
          <View>
            {/* Balance Card */}
            <View style={{ marginHorizontal: 20, marginBottom: 20, borderRadius: 24, overflow: 'hidden', shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.25, shadowRadius: 16, elevation: 8 }}>
              <View style={{ backgroundColor: COLORS.primary, padding: 28 }}>
                <View style={{ position: 'absolute', top: -30, right: -30, width: 120, height: 120, borderRadius: 60, backgroundColor: '#ffffff10' }} />
                <View style={{ position: 'absolute', bottom: -20, left: -20, width: 80, height: 80, borderRadius: 40, backgroundColor: '#ffffff08' }} />
                <Text style={{ fontSize: 13, color: '#ffffff90', fontWeight: '600', marginBottom: 4 }}>Token Balance</Text>
                <Text style={{ fontSize: 40, fontWeight: '800', color: '#fff' }}>{balance}</Text>
                <Text style={{ fontSize: 12, color: '#ffffff70', marginTop: 4 }}>tokens available</Text>
              </View>
            </View>

            {/* Recharge Button */}
            <TouchableOpacity onPress={handleRecharge} disabled={recharging} style={{ marginHorizontal: 20, marginBottom: 20, backgroundColor: COLORS.card, borderRadius: 16, paddingVertical: 16, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3, borderWidth: 1, borderColor: COLORS.primary + '30' }}>
              {recharging ? <ActivityIndicator color={COLORS.primary} /> : (
                <>
                  <Ionicons name="flash" size={20} color={COLORS.primary} />
                  <Text style={{ fontSize: 15, fontWeight: '700', color: COLORS.primary }}>Add 20 Tokens for ₹19</Text>
                </>
              )}
            </TouchableOpacity>

            {/* Filter Pills */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 8, marginBottom: 12 }}>
              {typeFilters.map((f) => (
                <TouchableOpacity key={f} onPress={() => setActiveFilter(f)} style={{ backgroundColor: activeFilter === f ? COLORS.primary : COLORS.card, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, borderWidth: 1, borderColor: activeFilter === f ? COLORS.primary : COLORS.border }}>
                  <Text style={{ fontSize: 12, fontWeight: '600', color: activeFilter === f ? '#fff' : COLORS.text, textTransform: 'capitalize' }}>{f}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Transactions Header */}
            <View style={{ paddingHorizontal: 20, paddingVertical: 8 }}>
              <Text style={{ fontSize: 16, fontWeight: '700', color: COLORS.text }}>Transactions</Text>
            </View>
          </View>
        }
        ListEmptyComponent={!txLoading ? (
          <View style={{ alignItems: 'center', paddingTop: 40 }}>
            <Ionicons name="receipt-outline" size={40} color={COLORS.muted} />
            <Text style={{ fontSize: 14, color: COLORS.muted, marginTop: 8 }}>No transactions yet</Text>
          </View>
        ) : null}
        ListFooterComponent={txLoading && page > 1 ? <ActivityIndicator color={COLORS.primary} style={{ padding: 20 }} /> : null}
        contentContainerStyle={{ paddingBottom: 20, flexGrow: 1 }}
        style={{ backgroundColor: COLORS.card, borderTopLeftRadius: 0, borderTopRightRadius: 0 }}
      />

    </SafeAreaView>
  );
}
