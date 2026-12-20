import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api, { errMsg } from '../api/client';
import ProductCard from '../components/ProductCard';
import { EmptyState, Loader } from '../components/States';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';
import { KEYS } from '../utils/storage';
import { colors, font, radius } from '../theme';

const SORTS = [
  { key: '', label: 'Newest' },
  { key: 'price_asc', label: 'Price: Low' },
  { key: 'price_desc', label: 'Price: High' },
  { key: 'rating', label: 'Top rated' },
];

export default function HomeScreen({ navigation }) {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [category, setCategory] = useState(null);
  const [sort, setSort] = useState('');
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [recent, setRecent] = useState([]);
  const [focused, setFocused] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  // load recent searches (AsyncStorage)
  useEffect(() => {
    AsyncStorage.getItem(KEYS.RECENT_SEARCHES).then((v) => v && setRecent(JSON.parse(v)));
  }, []);

  // debounce the search box
  useEffect(() => {
    const t = setTimeout(() => setQuery(search.trim()), 400);
    return () => clearTimeout(t);
  }, [search]);

  const load = useCallback(async () => {
    try {
      setError(null);
      const { data } = await api.get('/products', { params: { search: query || undefined, category: category || undefined, sort: sort || undefined } });
      setProducts(data);
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [query, category, sort]);

  useEffect(() => { load(); }, [load]);
  // refresh when returning to this tab (e.g. stock changed after an order)
  useEffect(() => navigation.addListener('focus', load), [navigation, load]);

  useEffect(() => {
    api.get('/products/categories').then(({ data }) => setCategories(data)).catch(() => {});
  }, []);

  const saveRecent = async (term) => {
    if (!term) return;
    const next = [term, ...recent.filter((r) => r.toLowerCase() !== term.toLowerCase())].slice(0, 6);
    setRecent(next);
    await AsyncStorage.setItem(KEYS.RECENT_SEARCHES, JSON.stringify(next));
  };

  const clearRecent = async () => {
    setRecent([]);
    await AsyncStorage.removeItem(KEYS.RECENT_SEARCHES);
  };

  const Header = (
    <View>
      <View style={styles.top}>
        <View>
          <Text style={styles.hello}>Hello, {user?.name?.split(' ')[0]} 👋</Text>
          <Text style={styles.title}>Find your style</Text>
        </View>
      </View>

      <View style={styles.searchBox}>
        <Ionicons name="search" size={18} color={colors.muted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search products..."
          placeholderTextColor={colors.muted}
          value={search}
          onChangeText={setSearch}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 150)}
          onSubmitEditing={() => saveRecent(search.trim())}
          returnKeyType="search"
        />
        {search ? (
          <Pressable onPress={() => setSearch('')}><Ionicons name="close-circle" size={18} color={colors.muted} /></Pressable>
        ) : null}
      </View>

      {focused && !search && recent.length > 0 && (
        <View style={styles.recentBox}>
          <View style={styles.recentHead}>
            <Text style={styles.recentTitle}>Recent searches</Text>
            <Pressable onPress={clearRecent}><Text style={{ color: colors.accent, fontWeight: '700' }}>Clear</Text></Pressable>
          </View>
          {recent.map((r) => (
            <Pressable key={r} style={styles.recentRow} onPress={() => setSearch(r)}>
              <Ionicons name="time-outline" size={16} color={colors.muted} />
              <Text style={{ marginLeft: 8, color: colors.text }}>{r}</Text>
            </Pressable>
          ))}
        </View>
      )}

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        <Chip label="All" active={!category} onPress={() => setCategory(null)} />
        {categories.map((c) => (
          <Chip key={c.id} label={c.name} active={category === c.id} onPress={() => setCategory(c.id)} />
        ))}
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={[styles.chips, { paddingTop: 0 }]}>
        {SORTS.map((s) => (
          <Chip key={s.label} small label={s.label} active={sort === s.key} onPress={() => setSort(s.key)} />
        ))}
      </ScrollView>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {loading ? (
        <Loader />
      ) : error ? (
        <EmptyState icon="cloud-offline-outline" title="Connection problem" subtitle={error}>
          <Button title="Try again" onPress={() => { setLoading(true); load(); }} style={{ paddingHorizontal: 32 }} />
        </EmptyState>
      ) : (
        <FlatList
          data={products}
          keyExtractor={(p) => String(p.id)}
          numColumns={2}
          ListHeaderComponent={Header}
          contentContainerStyle={{ paddingHorizontal: 10, paddingBottom: 24 }}
          renderItem={({ item }) => (
            <ProductCard product={item} onPress={() => navigation.navigate('ProductDetails', { id: item.id, product: item })} />
          )}
          ListEmptyComponent={<EmptyState icon="search-outline" title="No products found" subtitle="Try a different search or category" />}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} />}
          keyboardShouldPersistTaps="handled"
        />
      )}
    </SafeAreaView>
  );
}

const Chip = ({ label, active, onPress, small }) => (
  <Pressable onPress={onPress} style={[styles.chip, small && { paddingVertical: 5 }, active && styles.chipActive]}>
    <Text style={[styles.chipText, small && { fontSize: font.small }, active && { color: '#fff' }]}>{label}</Text>
  </Pressable>
);

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  top: { paddingHorizontal: 6, paddingTop: 12 },
  hello: { color: colors.muted, fontSize: font.body },
  title: { fontSize: 28, fontWeight: '900', color: colors.text, marginTop: 2 },
  searchBox: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.card, borderRadius: radius.md,
    paddingHorizontal: 12, marginTop: 14, marginHorizontal: 6, borderWidth: 1, borderColor: colors.border,
  },
  searchInput: { flex: 1, paddingVertical: 11, paddingHorizontal: 8, fontSize: font.body, color: colors.text },
  recentBox: { backgroundColor: colors.card, marginHorizontal: 6, marginTop: 6, borderRadius: radius.md, padding: 12, borderWidth: 1, borderColor: colors.border },
  recentHead: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  recentTitle: { fontWeight: '700', color: colors.text },
  recentRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  chips: { paddingHorizontal: 6, paddingVertical: 12, gap: 8 },
  chip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: radius.pill, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontWeight: '600', color: colors.text },
});
