import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Alert } from '../utils/alert';
import Button from '../components/Button';
import Input from '../components/Input';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../api/client';
import { colors, font, radius, shadow } from '../theme';

export default function ProfileScreen({ navigation }) {
  const { user, updateProfile, logout } = useAuth();
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone || '');
  const [address, setAddress] = useState(user.address || '');
  const [loading, setLoading] = useState(false);

  const save = async () => {
    if (!name.trim()) return Alert.alert('Name required', 'Please enter your name');
    setLoading(true);
    try {
      await updateProfile({ name: name.trim(), phone: phone.trim(), address: address.trim() });
      Alert.alert('Saved', 'Your profile has been updated');
    } catch (e) {
      Alert.alert('Error', errMsg(e));
    } finally {
      setLoading(false);
    }
  };

  const confirmLogout = () =>
    Alert.alert('Log out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: logout },
    ]);

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <View style={styles.avatar}><Text style={styles.avatarText}>{user.name.charAt(0).toUpperCase()}</Text></View>
          <Text style={styles.name}>{user.name}</Text>
          <Text style={styles.email}>{user.email}</Text>
          {user.role === 'admin' && <Text style={styles.role}>ADMIN</Text>}
        </View>

        {user.role === 'admin' && (
          <Button title="Manage products" variant="outline" onPress={() => navigation.navigate('AdminProducts')} style={{ marginBottom: 18 }} />
        )}

        <Text style={styles.section}>My details</Text>
        <Input label="Full name" value={name} onChangeText={setName} />
        <Input label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
        <Input label="Delivery address" value={address} onChangeText={setAddress} multiline />
        <Button title="Save changes" onPress={save} loading={loading} />
        <Button title="Log out" variant="outline" onPress={confirmLogout} style={{ marginTop: 12 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  header: { alignItems: 'center', backgroundColor: colors.card, borderRadius: radius.lg, padding: 20, marginBottom: 18, ...shadow },
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#fff', fontSize: 30, fontWeight: '800' },
  name: { fontSize: 20, fontWeight: '800', marginTop: 10, color: colors.text },
  email: { color: colors.muted, marginTop: 2 },
  role: { marginTop: 8, backgroundColor: colors.accent, color: '#fff', fontWeight: '800', fontSize: 11, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 999, overflow: 'hidden' },
  section: { fontSize: font.heading, fontWeight: '800', marginBottom: 12, color: colors.text },
});
