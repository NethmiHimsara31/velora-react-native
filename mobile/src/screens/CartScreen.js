import React from 'react';
import { FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Alert } from '../utils/alert';
import { Ionicons } from '@expo/vector-icons';
import Button from '../components/Button';
import QuantityStepper from '../components/QuantityStepper';
import { EmptyState } from '../components/States';
import { useCart } from '../context/CartContext';
import { colors, font, radius, shadow } from '../theme';
import { money } from '../utils/format';

export default function CartScreen({ navigation }) {
  const { items, total, count, setQuantity, removeFromCart, clearCart } = useCart();

  if (!items.length) {
    return (
      <EmptyState icon="cart-outline" title="Your cart is empty" subtitle="Browse our collection and add something you love">
        <Button title="Start shopping" onPress={() => navigation.navigate('Home')} style={{ paddingHorizontal: 32 }} />
      </EmptyState>
    );
  }

  const confirmClear = () =>
    Alert.alert('Clear cart', 'Remove all items from your cart?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: clearCart },
    ]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <FlatList
        data={items}
        keyExtractor={(i) => String(i.product_id)}
        contentContainerStyle={{ padding: 14 }}
        ListHeaderComponent={
          <View style={styles.headRow}>
            <Text style={styles.count}>{count} item{count > 1 ? 's' : ''}</Text>
            <Pressable onPress={confirmClear}><Text style={{ color: colors.danger, fontWeight: '700' }}>Clear all</Text></Pressable>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.item}>
            {item.image ? <Image source={{ uri: item.image }} style={styles.img} /> : <View style={styles.img} />}
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text numberOfLines={2} style={styles.name}>{item.name}</Text>
              <Text style={styles.price}>{money(item.price)}</Text>
              <View style={styles.bottom}>
                <QuantityStepper value={item.quantity} max={item.stock} onChange={(q) => setQuantity(item.product_id, q)} />
                <Pressable onPress={() => removeFromCart(item.product_id)} hitSlop={10}>
                  <Ionicons name="trash-outline" size={22} color={colors.danger} />
                </Pressable>
              </View>
            </View>
          </View>
        )}
      />
      <View style={styles.footer}>
        <View style={styles.totalRow}>
          <Text style={{ color: colors.muted, fontSize: font.body }}>Total</Text>
          <Text style={styles.total}>{money(total)}</Text>
        </View>
        <Button title="Proceed to checkout" onPress={() => navigation.navigate('Checkout')} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  headRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  count: { fontWeight: '700', color: colors.text, fontSize: font.body },
  item: { flexDirection: 'row', backgroundColor: colors.card, borderRadius: radius.md, padding: 12, marginBottom: 12, ...shadow },
  img: { width: 88, height: 88, borderRadius: radius.sm, backgroundColor: '#EEF0F3' },
  name: { fontWeight: '600', color: colors.text, fontSize: font.body },
  price: { color: colors.accent, fontWeight: '800', marginTop: 2 },
  bottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  footer: { padding: 16, backgroundColor: colors.card, borderTopWidth: 1, borderTopColor: colors.border },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  total: { fontSize: 22, fontWeight: '900', color: colors.text },
});
