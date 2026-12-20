import React, { useCallback, useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import api, { errMsg } from '../api/client';
import { EmptyState, Loader } from '../components/States';
import { useAuth } from '../context/AuthContext';
import { colors, font, radius, shadow, STATUS_COLORS } from '../theme';
import { money, shortDate } from '../utils/format';

export default function OrdersScreen({ navigation }) {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    try {
      setError(null);
      const { data } = await api.get('/orders', { params: isAdmin ? { all: 1 } : {} });
      setOrders(data);
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [isAdmin]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  if (loading) return <Loader />;
  if (error) return <EmptyState icon="cloud-offline-outline" title="Connection problem" subtitle={error} />;

  return (
    <FlatList
      style={{ backgroundColor: colors.bg }}
      data={orders}
      keyExtractor={(o) => String(o.id)}
      contentContainerStyle={{ padding: 14, flexGrow: 1 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} />}
      ListHeaderComponent={isAdmin ? <Text style={styles.adminNote}>Admin view - all customer orders</Text> : null}
      ListEmptyComponent={<EmptyState icon="receipt-outline" title="No orders yet" subtitle="Your placed orders will appear here" />}
      renderItem={({ item }) => (
        <Pressable style={styles.card} onPress={() => navigation.navigate('OrderDetails', { id: item.id })}>
          <View style={styles.row}>
            <Text style={styles.id}>Order #{item.id}</Text>
            <View style={[styles.badge, { backgroundColor: STATUS_COLORS[item.status] + '22' }]}>
              <Text style={{ color: STATUS_COLORS[item.status], fontWeight: '700', fontSize: font.small }}>{item.status}</Text>
            </View>
          </View>
          {isAdmin && item.customer ? <Text style={styles.muted}>Customer: {item.customer}</Text> : null}
          <Text style={styles.muted}>{shortDate(item.created_at)} - {item.items.length} item(s)</Text>
          <Text style={styles.total}>{money(item.total)}</Text>
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  adminNote: { color: colors.muted, marginBottom: 10, fontWeight: '600' },
  card: { backgroundColor: colors.card, borderRadius: radius.md, padding: 14, marginBottom: 12, ...shadow },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  id: { fontWeight: '800', fontSize: font.body + 1, color: colors.text },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  muted: { color: colors.muted, marginTop: 2 },
  total: { fontWeight: '900', color: colors.accent, marginTop: 8, fontSize: font.heading },
});
