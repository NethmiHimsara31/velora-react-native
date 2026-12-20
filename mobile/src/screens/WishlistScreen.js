import React from 'react';
import { FlatList } from 'react-native';
import ProductCard from '../components/ProductCard';
import { EmptyState } from '../components/States';
import { useWishlist } from '../context/WishlistContext';
import { colors } from '../theme';

export default function WishlistScreen({ navigation }) {
  const { items } = useWishlist();
  return (
    <FlatList
      style={{ backgroundColor: colors.bg }}
      data={items}
      keyExtractor={(p) => String(p.id)}
      numColumns={2}
      contentContainerStyle={{ padding: 10, flexGrow: 1 }}
      ListEmptyComponent={<EmptyState icon="heart-outline" title="No favourites yet" subtitle="Tap the heart on any product to save it here" />}
      renderItem={({ item }) => (
        <ProductCard product={item} onPress={() => navigation.navigate('ProductDetails', { id: item.id, product: item })} />
      )}
    />
  );
}
