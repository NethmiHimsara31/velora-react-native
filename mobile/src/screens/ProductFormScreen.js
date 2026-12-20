import React, { useEffect, useLayoutEffect, useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Alert } from '../utils/alert';
import api, { errMsg } from '../api/client';
import Button from '../components/Button';
import Input from '../components/Input';
import { colors, radius } from '../theme';

export default function ProductFormScreen({ route, navigation }) {
  const editing = route.params?.product;
  const [form, setForm] = useState({
    name: editing?.name || '',
    description: editing?.description || '',
    price: editing ? String(editing.price) : '',
    stock: editing ? String(editing.stock) : '',
    image: editing?.image || '',
    category_id: editing?.category_id || null,
  });
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const set = (k) => (v) => setForm({ ...form, [k]: v });

  useLayoutEffect(() => {
    navigation.setOptions({ title: editing ? 'Edit product' : 'Add product' });
  }, [navigation, editing]);

  useEffect(() => {
    api.get('/products/categories').then(({ data }) => setCategories(data)).catch(() => {});
  }, []);

  const save = async () => {
    if (!form.name.trim()) return Alert.alert('Missing name', 'Enter the product name');
    if (form.price === '' || isNaN(Number(form.price)) || Number(form.price) < 0) return Alert.alert('Invalid price', 'Enter a valid price');
    if (form.stock === '' || !Number.isInteger(Number(form.stock)) || Number(form.stock) < 0) return Alert.alert('Invalid stock', 'Stock must be a whole number');
    const payload = { ...form, price: Number(form.price), stock: Number(form.stock) };
    setLoading(true);
    try {
      if (editing) await api.put(`/products/${editing.id}`, payload);
      else await api.post('/products', payload);
      navigation.goBack();
    } catch (e) {
      Alert.alert('Error', errMsg(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
        {form.image ? <Image source={{ uri: form.image }} style={styles.preview} resizeMode="cover" /> : null}
        <Input label="Product name" value={form.name} onChangeText={set('name')} />
        <Input label="Description" value={form.description} onChangeText={set('description')} multiline />
        <Input label="Price (Rs.)" value={form.price} onChangeText={set('price')} keyboardType="numeric" />
        <Input label="Stock quantity" value={form.stock} onChangeText={set('stock')} keyboardType="number-pad" />
        <Input label="Image URL" value={form.image} onChangeText={set('image')} autoCapitalize="none" placeholder="https://..." />

        <Text style={styles.label}>Category</Text>
        <View style={styles.chips}>
          {categories.map((c) => (
            <Pressable key={c.id} onPress={() => setForm({ ...form, category_id: c.id })} style={[styles.chip, form.category_id === c.id && styles.chipActive]}>
              <Text style={[styles.chipText, form.category_id === c.id && { color: '#fff' }]}>{c.name}</Text>
            </Pressable>
          ))}
        </View>

        <Button title={editing ? 'Update product' : 'Create product'} onPress={save} loading={loading} style={{ marginTop: 20 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  preview: { width: '100%', height: 200, borderRadius: radius.md, marginBottom: 14, backgroundColor: '#EEF0F3' },
  label: { fontSize: 13, fontWeight: '600', color: colors.text, marginBottom: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontWeight: '600', color: colors.text },
});
