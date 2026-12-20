import React, { useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Alert } from '../utils/alert';
import { Ionicons } from '@expo/vector-icons';
import api, { errMsg } from '../api/client';
import Button from '../components/Button';
import QuantityStepper from '../components/QuantityStepper';
import { Loader } from '../components/States';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { colors, font, radius } from '../theme';
import { money } from '../utils/format';

export default function ProductDetailsScreen({ route, navigation }) {
  const { id, product: initial } = route.params;
  const [product, setProduct] = useState(initial || null);
  const [qty, setQty] = useState(1);
  const { addToCart } = useCart();
  const { isFavourite, toggle } = useWishlist();

  useEffect(() => {
    api.get(`/products/${id}`).then(({ data }) => setProduct(data)).catch((e) => Alert.alert('Error', errMsg(e)));
  }, [id]);

  if (!product) return <Loader />;
  const out = product.stock <= 0;
  const fav = isFavourite(product.id);

  const add = () => {
    const res = addToCart(product, qty);
    if (!res.ok) return Alert.alert('Not enough stock', res.message);
    Alert.alert('Added to cart', `${qty} x ${product.name}`, [
      { text: 'Keep shopping', style: 'cancel' },
      { text: 'View cart', onPress: () => navigation.navigate('Tabs', { screen: 'Cart' }) },
    ]);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.card }}>
      <ScrollView>
        <View>
          {product.image ? (
            <Image source={{ uri: product.image }} style={styles.img} resizeMode="cover" />
          ) : (
            <View style={[styles.img, { alignItems: 'center', justifyContent: 'center' }]}><Ionicons name="image-outline" size={64} color={colors.muted} /></View>
          )}
          <Pressable style={styles.heart} onPress={() => toggle(product)}>
            <Ionicons name={fav ? 'heart' : 'heart-outline'} size={22} color={fav ? colors.accent : colors.text} />
          </Pressable>
        </View>

        <View style={styles.body}>
          {product.category ? <Text style={styles.cat}>{product.category.toUpperCase()}</Text> : null}
          <Text style={styles.name}>{product.name}</Text>
          <View style={styles.row}>
            <Text style={styles.price}>{money(product.price)}</Text>
            <View style={styles.rating}>
              <Ionicons name="star" size={16} color={colors.star} />
              <Text style={{ fontWeight: '700', marginLeft: 4 }}>{Number(product.rating).toFixed(1)}</Text>
            </View>
          </View>
          <Text style={[styles.stock, { color: out ? colors.danger : product.stock < 6 ? colors.warning : colors.success }]}>
            {out ? 'Out of stock' : product.stock < 6 ? `Only ${product.stock} left` : 'In stock'}
          </Text>
          <Text style={styles.sectionTitle}>Description</Text>
          <Text style={styles.desc}>{product.description || 'No description available.'}</Text>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        {!out && <QuantityStepper value={qty} onChange={(v) => setQty(Math.max(1, Math.min(v, product.stock)))} max={product.stock} />}
        <Button title={out ? 'Sold out' : 'Add to cart'} onPress={add} disabled={out} style={{ flex: 1, marginLeft: out ? 0 : 14 }} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  img: { width: '100%', aspectRatio: 1, backgroundColor: '#EEF0F3' },
  heart: { position: 'absolute', top: 14, right: 14, backgroundColor: '#fff', borderRadius: 999, padding: 10, elevation: 3 },
  body: { padding: 20, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, marginTop: -20, backgroundColor: colors.card },
  cat: { color: colors.muted, fontSize: font.small, fontWeight: '700', letterSpacing: 1 },
  name: { fontSize: 24, fontWeight: '800', color: colors.text, marginTop: 4 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 },
  price: { fontSize: 24, fontWeight: '900', color: colors.accent },
  rating: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FEF3C7', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  stock: { marginTop: 8, fontWeight: '700' },
  sectionTitle: { fontSize: font.heading, fontWeight: '700', marginTop: 20, marginBottom: 6, color: colors.text },
  desc: { color: colors.muted, lineHeight: 22, fontSize: font.body },
  footer: { flexDirection: 'row', alignItems: 'center', padding: 16, borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.card },
});
