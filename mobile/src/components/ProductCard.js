import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, font, radius, shadow } from '../theme';
import { money } from '../utils/format';
import { useWishlist } from '../context/WishlistContext';

export default function ProductCard({ product, onPress }) {
  const { isFavourite, toggle } = useWishlist();
  const fav = isFavourite(product.id);
  const out = product.stock <= 0;

  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View style={styles.imgWrap}>
        {product.image ? (
          <Image source={{ uri: product.image }} style={styles.img} resizeMode="cover" />
        ) : (
          <View style={[styles.img, styles.noImg]}><Ionicons name="image-outline" size={36} color={colors.muted} /></View>
        )}
        <Pressable style={styles.heart} onPress={() => toggle(product)} hitSlop={8}>
          <Ionicons name={fav ? 'heart' : 'heart-outline'} size={18} color={fav ? colors.accent : colors.text} />
        </Pressable>
        {out && <View style={styles.badge}><Text style={styles.badgeText}>Sold out</Text></View>}
      </View>
      <View style={{ padding: 10 }}>
        <Text numberOfLines={1} style={styles.name}>{product.name}</Text>
        <View style={styles.row}>
          <Text style={styles.price}>{money(product.price)}</Text>
          <View style={styles.rating}>
            <Ionicons name="star" size={12} color={colors.star} />
            <Text style={styles.ratingText}>{Number(product.rating).toFixed(1)}</Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, margin: 6, backgroundColor: colors.card, borderRadius: radius.md, overflow: 'hidden', ...shadow },
  imgWrap: { position: 'relative' },
  img: { width: '100%', aspectRatio: 1, backgroundColor: '#EEF0F3' },
  noImg: { alignItems: 'center', justifyContent: 'center' },
  heart: { position: 'absolute', top: 8, right: 8, backgroundColor: '#fff', borderRadius: 999, padding: 6 },
  badge: { position: 'absolute', left: 8, top: 8, backgroundColor: colors.danger, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  badgeText: { color: '#fff', fontSize: 10, fontWeight: '700' },
  name: { fontSize: font.body - 1, fontWeight: '600', color: colors.text },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  price: { fontSize: font.body - 1, fontWeight: '800', color: colors.accent },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  ratingText: { fontSize: font.small, color: colors.muted, fontWeight: '600' },
});
