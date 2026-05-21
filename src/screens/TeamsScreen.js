import React, { useEffect, useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity, Pressable, FlatList, TextInput, Modal, ActivityIndicator, Alert, Share, Image, Clipboard, Keyboard } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';
import { COLORS as _C, getAvatar } from '../utils/constants';
import { useTheme, useColors } from '../context/ThemeContext';
import api from '../services/api';

function Input({ value, onChangeText, placeholder, kbt, colors }) {
  return (
    <TextInput value={value} onChangeText={kbt ? (v) => onChangeText(v.replace(/[^0-9]/g, '')) : onChangeText} placeholder={placeholder} placeholderTextColor={colors.muted}
      keyboardType={kbt ? 'number-pad' : 'default'}
      style={{ backgroundColor: colors.surface, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14, fontSize: 14, color: colors.text, marginBottom: 12, borderWidth: 1, borderColor: colors.border }} />
  );
}

export default function TeamsScreen() {
  const COLORS = useColors();
  const nav = useNavigation();
  const { user } = useSelector((s) => s.auth);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [showJoin, setShowJoin] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [wishlist, setWishlist] = useState([]);
  const [wlLoading, setWlLoading] = useState(false);

  // Create form
  const [cName, setCName] = useState('');
  const [cLocation, setCLocation] = useState('');
  const [cDesc, setCDesc] = useState('');
  const [cBudgetMin, setCBudgetMin] = useState('');
  const [cBudgetMax, setCBudgetMax] = useState('');
  const [cMaxMembers, setCMaxMembers] = useState(4);
  const [creating, setCreating] = useState(false);

  const [passkey, setPasskey] = useState('');
  const [joining, setJoining] = useState(false);

  const loadTeams = async () => {
    setLoading(true);
    try { const res = await api.get('/teams'); setTeams(res.data.data || []); } catch {}
    setLoading(false);
  };

  useEffect(() => { loadTeams(); }, []);

  const openTeam = async (team) => {
    try {
      const res = await api.get(`/teams/${team._id}`);
      setSelectedTeam(res.data.data);
      setWlLoading(true);
      const wlRes = await api.get(`/teams/${team._id}/wishlist`);
      setWishlist(wlRes.data.data || []);
    } catch { setWishlist([]); }
    setWlLoading(false);
  };

  const handleCreate = async () => {
    if (!cName.trim()) return Toast.show({ type: 'error', text1: 'Enter team name' });
    setCreating(true);
    try {
      const body = { name: cName.trim(), maxMembers: cMaxMembers };
      if (cLocation.trim()) body.location = cLocation.trim();
      if (cDesc.trim()) body.description = cDesc.trim();
      if (cBudgetMin || cBudgetMax) body.budget = { min: Number(cBudgetMin) || 0, max: Number(cBudgetMax) || 0 };
      await api.post('/teams', body);
      Toast.show({ type: 'success', text1: 'Team created!' });
      setShowCreate(false); setCName(''); setCLocation(''); setCDesc(''); setCBudgetMin(''); setCBudgetMax(''); setCMaxMembers(4);
      loadTeams();
    } catch (err) { Toast.show({ type: 'error', text1: err.response?.data?.message || 'Failed' }); }
    setCreating(false);
  };

  const handleJoin = async () => {
    if (!passkey.trim()) return Toast.show({ type: 'error', text1: 'Enter passkey' });
    setJoining(true);
    try {
      await api.post('/teams/join', { passkey: passkey.trim() });
      Toast.show({ type: 'success', text1: 'Joined team!' });
      setShowJoin(false); setPasskey('');
      loadTeams();
    } catch (err) { Toast.show({ type: 'error', text1: err.response?.data?.message || 'Failed' }); }
    setJoining(false);
  };

  const handleLeave = (team) => {
    Alert.alert('Leave Team', `Leave "${team.name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Leave', style: 'destructive', onPress: async () => {
        try { await api.post(`/teams/${team._id}/leave`); Toast.show({ type: 'success', text1: 'Left team' }); setSelectedTeam(null); loadTeams(); }
        catch (err) { Toast.show({ type: 'error', text1: err.response?.data?.message || 'Failed' }); }
      }},
    ]);
  };

  const handleDelete = (team) => {
    Alert.alert('Delete Team', `Delete "${team.name}"? This cannot be undone.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        try { await api.delete(`/teams/${team._id}`); Toast.show({ type: 'success', text1: 'Team deleted' }); setSelectedTeam(null); loadTeams(); }
        catch (err) { Toast.show({ type: 'error', text1: err.response?.data?.message || 'Failed' }); }
      }},
    ]);
  };

  const removeWlItem = async (itemType, itemId) => {
    try {
      await api.delete(`/teams/${selectedTeam._id}/wishlist`, { data: { itemType, itemId } });
      setWishlist(wl => wl.filter(w => !(w.itemType === itemType && w.itemId === itemId)));
      Toast.show({ type: 'success', text1: 'Removed from wishlist' });
    } catch (err) { Toast.show({ type: 'error', text1: err.response?.data?.message || 'Failed' }); }
  };

  const copyPasskey = (pk) => {
    Clipboard.setString(pk);
    Toast.show({ type: 'success', text1: 'Passkey copied!' });
  };

  const handleShareTeam = async (team) => {
    try { await Share.share({ message: `Join my team "${team.name}" on FlatMate! Passkey: ${team.passkey}` }); } catch {}
  };

  const isCreator = (team) => {
    const creatorId = typeof team.createdBy === 'string' ? team.createdBy : team.createdBy?._id;
    return creatorId === user?._id;
  };

  // ── Team Detail Modal ──
  if (selectedTeam) {
    const t = selectedTeam;
    const members = t.members || [];
    const creator = isCreator(t);
    return (
      <View style={{ flex: 1, backgroundColor: COLORS.surface }}>
        <SafeAreaView style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 }}>
            <TouchableOpacity onPress={() => setSelectedTeam(null)} style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: COLORS.card, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: COLORS.border }}>
              <Ionicons name="arrow-back" size={20} color={COLORS.text} />
            </TouchableOpacity>
            <Text style={{ flex: 1, fontSize: 17, fontWeight: '700', color: COLORS.text, textAlign: 'center' }}>{t.name}</Text>
            <TouchableOpacity onPress={() => handleShareTeam(t)} style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: COLORS.card, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: COLORS.border }}>
              <Ionicons name="share-outline" size={18} color={COLORS.primary} />
            </TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
            {/* Passkey */}
            <View style={{ backgroundColor: COLORS.card, borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: COLORS.border }}>
              <Text style={{ fontSize: 11, fontWeight: '700', color: COLORS.muted, textTransform: 'uppercase', marginBottom: 8 }}>Passkey</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={{ flex: 1, fontSize: 20, fontWeight: '800', color: COLORS.text, letterSpacing: 3, fontFamily: 'monospace' }}>{t.passkey}</Text>
                <TouchableOpacity onPress={() => copyPasskey(t.passkey)} style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: COLORS.primary + '10', alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name="copy" size={16} color={COLORS.primary} />
                </TouchableOpacity>
              </View>
            </View>

            {/* Info */}
            {(t.location || t.description) && (
              <View style={{ backgroundColor: COLORS.card, borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: COLORS.border }}>
                {t.location && (
                  <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: t.description ? 8 : 0 }}>
                    <Ionicons name="location" size={14} color={COLORS.primary} style={{ marginRight: 6 }} />
                    <Text style={{ fontSize: 13, color: COLORS.muted }}>{t.location}</Text>
                  </View>
                )}
                {t.description && <Text style={{ fontSize: 13, color: COLORS.muted, lineHeight: 20 }}>{t.description}</Text>}
              </View>
            )}

            {/* Budget */}
            {t.budget && (t.budget.min || t.budget.max) && (
              <View style={{ backgroundColor: COLORS.card, borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: COLORS.border }}>
                <Text style={{ fontSize: 11, fontWeight: '700', color: COLORS.muted, textTransform: 'uppercase', marginBottom: 4 }}>Budget Range</Text>
                <Text style={{ fontSize: 18, fontWeight: '800', color: COLORS.primary }}>₹{t.budget.min?.toLocaleString('en-IN')} – ₹{t.budget.max?.toLocaleString('en-IN')}</Text>
              </View>
            )}

            {/* Members */}
            <View style={{ backgroundColor: COLORS.card, borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: COLORS.border }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                <Text style={{ fontSize: 14, fontWeight: '700', color: COLORS.text }}>Members ({members.length}{t.maxMembers ? `/${t.maxMembers}` : ''})</Text>
              </View>
              {/* Progress bar */}
              {t.maxMembers && (
                <View style={{ height: 4, backgroundColor: COLORS.border, borderRadius: 2, marginBottom: 12, overflow: 'hidden' }}>
                  <View style={{ width: `${(members.length / t.maxMembers) * 100}%`, height: '100%', backgroundColor: COLORS.primary, borderRadius: 2 }} />
                </View>
              )}
              {members.map((m) => {
                const memberId = typeof m === 'string' ? m : m._id;
                const name = typeof m === 'string' ? 'Member' : m.name;
                const img = typeof m === 'string' ? null : m.profileImage;
                const creatorId = typeof t.createdBy === 'string' ? t.createdBy : t.createdBy?._id;
                return (
                  <View key={memberId} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8 }}>
                    <Image source={{ uri: getAvatar(memberId, img) }} style={{ width: 36, height: 36, borderRadius: 18, marginRight: 10 }} />
                    <Text style={{ flex: 1, fontSize: 14, fontWeight: '600', color: COLORS.text }}>{name}</Text>
                    {memberId === creatorId && (
                      <View style={{ backgroundColor: '#F59E0B15', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 }}>
                        <Text style={{ fontSize: 10, fontWeight: '700', color: '#F59E0B' }}>Creator</Text>
                      </View>
                    )}
                  </View>
                );
              })}
            </View>

            {/* Shared Wishlist */}
            <View style={{ backgroundColor: COLORS.card, borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: COLORS.border }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
                <Ionicons name="heart" size={16} color={COLORS.primary} style={{ marginRight: 8 }} />
                <Text style={{ fontSize: 14, fontWeight: '700', color: COLORS.text }}>Shared Wishlist</Text>
              </View>
              {wlLoading ? <ActivityIndicator color={COLORS.primary} /> : wishlist.length === 0 ? (
                <Text style={{ fontSize: 13, color: COLORS.muted, textAlign: 'center', paddingVertical: 12 }}>No saved items yet</Text>
              ) : wishlist.map((w, i) => (
                <View key={i} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderTopWidth: i > 0 ? 1 : 0, borderTopColor: COLORS.border }}>
                  {w.item?.images?.[0] && <Image source={{ uri: w.item.images[0] }} style={{ width: 44, height: 44, borderRadius: 10, marginRight: 10 }} />}
                  <View style={{ flex: 1 }}>
                    <Text numberOfLines={1} style={{ fontSize: 13, fontWeight: '600', color: COLORS.text }}>{w.item?.title || 'Listing'}</Text>
                    <Text style={{ fontSize: 11, color: COLORS.muted }}>{w.itemType} {w.addedBy?.name ? `• by ${w.addedBy.name}` : ''}</Text>
                  </View>
                  <TouchableOpacity onPress={() => removeWlItem(w.itemType, w.itemId)} style={{ padding: 6 }}>
                    <Ionicons name="trash-outline" size={16} color={COLORS.error} />
                  </TouchableOpacity>
                </View>
              ))}
            </View>

            {/* Actions */}
            {t.conversation && (
              <TouchableOpacity onPress={() => nav.navigate('Chat', { conversationId: t.conversation })} style={{ backgroundColor: COLORS.primary, borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginBottom: 10, flexDirection: 'row', justifyContent: 'center' }}>
                <Ionicons name="chatbubbles" size={18} color="#fff" style={{ marginRight: 8 }} />
                <Text style={{ color: '#fff', fontWeight: '700', fontSize: 15 }}>Group Chat</Text>
              </TouchableOpacity>
            )}
            {!creator && (
              <TouchableOpacity onPress={() => handleLeave(t)} style={{ backgroundColor: COLORS.error + '10', borderRadius: 14, paddingVertical: 16, alignItems: 'center', borderWidth: 1, borderColor: COLORS.error + '20' }}>
                <Text style={{ color: COLORS.error, fontWeight: '700', fontSize: 15 }}>Leave Team</Text>
              </TouchableOpacity>
            )}
            {creator && (
              <TouchableOpacity onPress={() => handleDelete(t)} style={{ backgroundColor: COLORS.error + '10', borderRadius: 14, paddingVertical: 16, alignItems: 'center', borderWidth: 1, borderColor: COLORS.error + '20' }}>
                <Text style={{ color: COLORS.error, fontWeight: '700', fontSize: 15 }}>Delete Team</Text>
              </TouchableOpacity>
            )}
          </ScrollView>
        </SafeAreaView>
      </View>
    );
  }

  // ── Team List ──
  const renderTeam = ({ item }) => (
    <TouchableOpacity onPress={() => openTeam(item)} activeOpacity={0.8}
      style={{ backgroundColor: COLORS.card, borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: COLORS.border }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
        <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: COLORS.primary + '12', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
          <Ionicons name="people" size={22} color={COLORS.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 16, fontWeight: '700', color: COLORS.text }}>{item.name}</Text>
          <Text style={{ fontSize: 12, color: COLORS.muted, marginTop: 2 }}>{item.members?.length || 0} member{(item.members?.length || 0) !== 1 ? 's' : ''}{item.location ? ` • ${item.location}` : ''}</Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={COLORS.muted} />
      </View>
      {/* Member avatars */}
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        {(item.members || []).slice(0, 4).map((m, i) => {
          const mid = typeof m === 'string' ? m : m._id;
          const img = typeof m === 'string' ? null : m.profileImage;
          return <Image key={mid} source={{ uri: getAvatar(mid, img) }} style={{ width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: COLORS.card, marginLeft: i > 0 ? -8 : 0 }} />;
        })}
        <View style={{ marginLeft: 8, backgroundColor: COLORS.surface, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 }}>
          <Text style={{ fontSize: 11, fontWeight: '600', color: COLORS.muted, letterSpacing: 1 }}>{item.passkey}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  const BottomModal = ({ visible, onClose, title, children }) => (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: '#00000040' }}>
        <View style={{ backgroundColor: COLORS.card, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 20 }}>
            <Text style={{ flex: 1, fontSize: 18, fontWeight: '700', color: COLORS.text }}>{title}</Text>
            <TouchableOpacity onPress={onClose}><Ionicons name="close" size={24} color={COLORS.muted} /></TouchableOpacity>
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            {children}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.surface }}>
      <SafeAreaView style={{ flex: 1 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 }}>
          <TouchableOpacity onPress={() => nav.goBack()} style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: COLORS.card, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: COLORS.border }}>
            <Ionicons name="arrow-back" size={20} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={{ flex: 1, fontSize: 17, fontWeight: '700', color: COLORS.text, textAlign: 'center' }}>Teams</Text>
          <View style={{ width: 36 }} />
        </View>

        <View style={{ flexDirection: 'row', paddingHorizontal: 20, marginBottom: 16 }}>
          <TouchableOpacity onPress={() => setShowCreate(true)} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.primary, borderRadius: 14, paddingVertical: 14, marginRight: 10 }}>
            <Ionicons name="add-circle-outline" size={18} color="#fff" style={{ marginRight: 6 }} />
            <Text style={{ color: '#fff', fontWeight: '700', fontSize: 14 }}>Create Team</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setShowJoin(true)} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.card, borderRadius: 14, paddingVertical: 14, borderWidth: 1, borderColor: COLORS.primary }}>
            <Ionicons name="enter-outline" size={18} color={COLORS.primary} style={{ marginRight: 6 }} />
            <Text style={{ color: COLORS.primary, fontWeight: '700', fontSize: 14 }}>Join Team</Text>
          </TouchableOpacity>
        </View>

        <FlatList data={teams} keyExtractor={(i) => i._id} renderItem={renderTeam}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100, flexGrow: 1 }}
          ListEmptyComponent={!loading ? (
            <View style={{ alignItems: 'center', paddingTop: 60 }}>
              <View style={{ width: 70, height: 70, borderRadius: 35, backgroundColor: COLORS.primary + '10', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
                <Ionicons name="people-outline" size={32} color={COLORS.primary} />
              </View>
              <Text style={{ fontSize: 16, fontWeight: '700', color: COLORS.text, marginBottom: 6 }}>No teams yet</Text>
              <Text style={{ fontSize: 13, color: COLORS.muted, textAlign: 'center' }}>Create a team or join one with a passkey</Text>
            </View>
          ) : <ActivityIndicator color={COLORS.primary} style={{ paddingTop: 40 }} />}
        />

        {/* Create Team Modal */}
        <BottomModal visible={showCreate} onClose={() => setShowCreate(false)} title="Create Team">
          <Input value={cName} onChangeText={setCName} placeholder="Team name *" colors={COLORS} />
          <Input value={cLocation} onChangeText={setCLocation} placeholder="City (optional)" colors={COLORS} />
          <Input value={cDesc} onChangeText={setCDesc} placeholder="Description (optional)" colors={COLORS} />
          <View style={{ flexDirection: 'row' }}>
            <View style={{ flex: 1, marginRight: 8 }}><Input value={cBudgetMin} onChangeText={setCBudgetMin} placeholder="Budget min" kbt colors={COLORS} /></View>
            <View style={{ flex: 1 }}><Input value={cBudgetMax} onChangeText={setCBudgetMax} placeholder="Budget max" kbt colors={COLORS} /></View>
          </View>
          <Text style={{ fontSize: 12, fontWeight: '700', color: COLORS.muted, marginBottom: 8 }}>Max Members</Text>
          <View style={{ flexDirection: 'row', marginBottom: 16 }}>
            {[2, 3, 4, 5, 6].map(n => (
              <Pressable key={n} onPress={() => setCMaxMembers(n)}
                style={{ flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center', backgroundColor: cMaxMembers === n ? COLORS.primary : COLORS.surface, marginRight: n < 6 ? 6 : 0, borderWidth: 1, borderColor: cMaxMembers === n ? COLORS.primary : COLORS.border }}>
                <Text style={{ fontSize: 14, fontWeight: '700', color: cMaxMembers === n ? '#fff' : COLORS.text }}>{n}</Text>
              </Pressable>
            ))}
          </View>
          <TouchableOpacity onPress={handleCreate} disabled={creating} style={{ backgroundColor: COLORS.primary, borderRadius: 14, paddingVertical: 16, alignItems: 'center' }}>
            {creating ? <ActivityIndicator color="#fff" /> : <Text style={{ color: '#fff', fontWeight: '700', fontSize: 15 }}>Create Team</Text>}
          </TouchableOpacity>
        </BottomModal>

        {/* Join Team Modal */}
        <BottomModal visible={showJoin} onClose={() => setShowJoin(false)} title="Join Team">
          <Input value={passkey} onChangeText={setPasskey} placeholder="Enter passkey" colors={COLORS} />
          <TouchableOpacity onPress={handleJoin} disabled={joining} style={{ backgroundColor: COLORS.primary, borderRadius: 14, paddingVertical: 16, alignItems: 'center' }}>
            {joining ? <ActivityIndicator color="#fff" /> : <Text style={{ color: '#fff', fontWeight: '700', fontSize: 15 }}>Join Team</Text>}
          </TouchableOpacity>
        </BottomModal>
      </SafeAreaView>
    </View>
  );
}
