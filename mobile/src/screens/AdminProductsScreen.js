import React, { useCallback, useState } from 'react';
import { FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Alert } from '../utils/alert';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import api, { errMsg } from '../api/client';
import { EmptyState, Loader } from '../components/States';
import { colors, font, radius, shadow } from '../theme';
import { money } from '../utils/format';

export default function AdminProductsScreen({ navigation }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/products');
      setProducts(data);
    } catch (e) {
      Alert.alert('Error', errMsg(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const remove = (p) =>
    Alert.alert('Delete product', `Delete "${p.name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          try {
            await api.delete(`/products/${p.id}`);
            setProducts((list) => list.filter((x) => x.id !== p.id));
          } catch (e) {
            Alert.alert('Error', errMsg(e));
          }
        },
      },
    ]);

  if (loading) return <Loader />;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <FlatList
        data={products}
        keyExtractor={(p) => String(p.id)}
        contentContainerStyle={{ padding: 14, paddingBottom: 90 }}
        ListEmptyComponent={<EmptyState icon="shirt-outline" title="No products" subtitle="Tap + to add your first product" />}
        renderItem={({ item }) => (
          <View style={styles.row}>
            {item.image ? <Image source={{ uri: item.image }} style={styles.img} /> : <View style={styles.img} />}
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text numberOfLines={1} style={styles.name}>{item.name}</Text>
              <Text style={styles.muted}>{item.category || 'Uncategorised'} - Stock: {item.stock}</Text>
              <Text style={styles.price}>{money(item.price)}</Text>
            </View>
            <Pressable onPress={() => navigation.navigate('ProductForm', { product: item })} style={styles.iconBtn}>
              <Ionicons name="create-outline" size={22} color={colors.primary} />
            </Pressable>
            <Pressable onPress={() => remove(item)} style={styles.iconBtn}>
              <Ionicons name="trash-outline" size={22} color={colors.danger} />
            </Pressable>
          </View>
        )}
      />
      <Pressable style={styles.fab} onPress={() => navigation.navigate('ProductForm')}>
        <Ionicons name="add" size={30} color="#fff" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.card, borderRadius: radius.md, padding: 10, marginBottom: 10, ...shadow },
  img: { width: 60, height: 60, borderRadius: 8, backgroundColor: '#EEF0F3' },
  name: { fontWeight: '700', color: colors.text, fontSize: font.body },
  muted: { color: colors.muted, fontSize: font.small + 1, marginTop: 2 },
  price: { color: colors.accent, fontWeight: '800', marginTop: 2 },
  iconBtn: { padding: 8 },
  fab: { position: 'absolute', right: 20, bottom: 24, width: 58, height: 58, borderRadius: 29, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center', ...shadow },
});
