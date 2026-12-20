import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Alert } from '../utils/alert';
import { Ionicons } from '@expo/vector-icons';
import api, { errMsg } from '../api/client';
import Button from '../components/Button';
import Input from '../components/Input';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { colors, font, radius, shadow } from '../theme';
import { money } from '../utils/format';

const PAYMENTS = [
  { key: 'Cash on Delivery', icon: 'cash-outline' },
  { key: 'Bank Transfer', icon: 'business-outline' },
];

export default function CheckoutScreen({ navigation }) {
  const { user } = useAuth();
  const { items, total, clearCart } = useCart();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState(user?.address || '');
  const [payment, setPayment] = useState(PAYMENTS[0].key);
  const [loading, setLoading] = useState(false);

  const placeOrder = async () => {
    if (!name.trim() || !phone.trim() || !address.trim()) {
      return Alert.alert('Missing details', 'Please fill in your name, phone and delivery address');
    }
    if (!/^[0-9+\s-]{9,15}$/.test(phone.trim())) return Alert.alert('Invalid phone', 'Enter a valid phone number');
    setLoading(true);
    try {
      const { data } = await api.post('/orders', {
        items: items.map((i) => ({ product_id: i.product_id, quantity: i.quantity })),
        shipping_name: name.trim(),
        shipping_phone: phone.trim(),
        shipping_address: address.trim(),
        payment_method: payment,
      });
      clearCart();
      Alert.alert('Order placed! 🎉', `Your order #${data.id} has been received.`, [
        { text: 'View order', onPress: () => navigation.replace('OrderDetails', { id: data.id }) },
      ]);
    } catch (e) {
      Alert.alert('Could not place order', errMsg(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
        <Text style={styles.section}>Delivery details</Text>
        <Input label="Full name" value={name} onChangeText={setName} />
        <Input label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
        <Input label="Delivery address" value={address} onChangeText={setAddress} multiline />

        <Text style={styles.section}>Payment method</Text>
        {PAYMENTS.map((p) => (
          <Pressable key={p.key} style={[styles.pay, payment === p.key && styles.payActive]} onPress={() => setPayment(p.key)}>
            <Ionicons name={p.icon} size={22} color={colors.text} />
            <Text style={styles.payText}>{p.key}</Text>
            <Ionicons name={payment === p.key ? 'radio-button-on' : 'radio-button-off'} size={22} color={payment === p.key ? colors.accent : colors.muted} />
          </Pressable>
        ))}

        <Text style={styles.section}>Order summary</Text>
        <View style={styles.summary}>
          {items.map((i) => (
            <View key={i.product_id} style={styles.line}>
              <Text numberOfLines={1} style={{ flex: 1, color: colors.text }}>{i.quantity} x {i.name}</Text>
              <Text style={{ fontWeight: '700' }}>{money(i.price * i.quantity)}</Text>
            </View>
          ))}
          <View style={[styles.line, { borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 10, marginTop: 6 }]}>
            <Text style={{ fontWeight: '800', fontSize: font.heading }}>Total</Text>
            <Text style={{ fontWeight: '900', fontSize: font.heading, color: colors.accent }}>{money(total)}</Text>
          </View>
        </View>

        <Button title="Place order" onPress={placeOrder} loading={loading} style={{ marginTop: 20 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  section: { fontSize: font.heading, fontWeight: '800', color: colors.text, marginTop: 8, marginBottom: 10 },
  pay: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.card, borderRadius: radius.md, padding: 14, marginBottom: 10, borderWidth: 1.5, borderColor: colors.border },
  payActive: { borderColor: colors.accent },
  payText: { flex: 1, marginLeft: 12, fontWeight: '600', color: colors.text },
  summary: { backgroundColor: colors.card, borderRadius: radius.md, padding: 14, ...shadow },
  line: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 4 },
});
