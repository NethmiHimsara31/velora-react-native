import React, { useCallback, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Alert } from '../utils/alert';
import { useFocusEffect } from '@react-navigation/native';
import api, { errMsg } from '../api/client';
import Button from '../components/Button';
import { Loader } from '../components/States';
import { useAuth } from '../context/AuthContext';
import { colors, font, radius, shadow, STATUS_COLORS } from '../theme';
import { money, shortDate } from '../utils/format';

const ADMIN_STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

export default function OrderDetailsScreen({ route, navigation }) {
  const { id } = route.params;
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [order, setOrder] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get(`/orders/${id}`);
      setOrder(data);
    } catch (e) {
      Alert.alert('Error', errMsg(e));
      navigation.goBack();
    }
  }, [id, navigation]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const run = async (fn) => {
    setBusy(true);
    try { await fn(); } catch (e) { Alert.alert('Error', errMsg(e)); } finally { setBusy(false); }
  };

  const cancel = () =>
    Alert.alert('Cancel order', 'Are you sure you want to cancel this order?', [
      { text: 'No', style: 'cancel' },
      { text: 'Yes, cancel', style: 'destructive', onPress: () => run(async () => { const { data } = await api.put(`/orders/${id}/cancel`); setOrder(data); }) },
    ]);

  const remove = () =>
    Alert.alert('Delete order', 'This permanently removes the order record.', [
      { text: 'No', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => run(async () => { await api.delete(`/orders/${id}`); navigation.goBack(); }) },
    ]);

  const setStatus = (status) => run(async () => { const { data } = await api.put(`/orders/${id}/status`, { status }); setOrder(data); });

  if (!order) return <Loader />;
  const color = STATUS_COLORS[order.status];

  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={{ padding: 16 }}>
      <View style={styles.card}>
        <Text style={styles.title}>Order #{order.id}</Text>
        <Text style={styles.muted}>{shortDate(order.created_at)}</Text>
        <View style={[styles.badge, { backgroundColor: color + '22' }]}>
          <Text style={{ color, fontWeight: '800' }}>{order.status}</Text>
        </View>
      </View>

      <Text style={styles.section}>Items</Text>
      <View style={styles.card}>
        {order.items.map((i) => (
          <View key={i.id} style={styles.item}>
            {i.image ? <Image source={{ uri: i.image }} style={styles.img} /> : <View style={styles.img} />}
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text numberOfLines={2} style={{ fontWeight: '600', color: colors.text }}>{i.name}</Text>
              <Text style={styles.muted}>{i.quantity} x {money(i.price)}</Text>
            </View>
            <Text style={{ fontWeight: '800' }}>{money(i.quantity * i.price)}</Text>
          </View>
        ))}
        <View style={styles.totalRow}>
          <Text style={{ fontWeight: '800', fontSize: font.heading }}>Total</Text>
          <Text style={{ fontWeight: '900', fontSize: font.heading, color: colors.accent }}>{money(order.total)}</Text>
        </View>
      </View>

      <Text style={styles.section}>Delivery</Text>
      <View style={styles.card}>
        <Text style={styles.bold}>{order.shipping_name}</Text>
        <Text style={styles.muted}>{order.shipping_phone}</Text>
        <Text style={styles.muted}>{order.shipping_address}</Text>
        <Text style={[styles.muted, { marginTop: 8 }]}>Payment: <Text style={styles.bold}>{order.payment_method}</Text></Text>
      </View>

      {isAdmin && (
        <>
          <Text style={styles.section}>Update status (admin)</Text>
          <View style={styles.statusWrap}>
            {ADMIN_STATUSES.map((s) => (
              <Button key={s} title={s} variant={order.status === s ? 'primary' : 'outline'} onPress={() => setStatus(s)} disabled={busy || order.status === s} style={styles.statusBtn} />
            ))}
          </View>
        </>
      )}

      {!isAdmin && order.status === 'Pending' && <Button title="Cancel order" variant="danger" onPress={cancel} loading={busy} style={{ marginTop: 20 }} />}
      {(isAdmin || order.status === 'Cancelled') && <Button title="Delete order" variant="outline" onPress={remove} loading={busy} style={{ marginTop: 14 }} />}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.card, borderRadius: radius.md, padding: 14, marginBottom: 6, ...shadow },
  title: { fontSize: 22, fontWeight: '900', color: colors.text },
  muted: { color: colors.muted, marginTop: 2 },
  bold: { fontWeight: '700', color: colors.text },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999, marginTop: 10 },
  section: { fontSize: font.heading, fontWeight: '800', color: colors.text, marginTop: 16, marginBottom: 8 },
  item: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  img: { width: 56, height: 56, borderRadius: 8, backgroundColor: '#EEF0F3' },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 12, marginTop: 6 },
  statusWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  statusBtn: { paddingVertical: 8, paddingHorizontal: 12 },
});
