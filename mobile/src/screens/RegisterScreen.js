import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, Pressable } from 'react-native';
import { Alert } from '../utils/alert';
import { SafeAreaView } from 'react-native-safe-area-context';
import Button from '../components/Button';
import Input from '../components/Input';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../api/client';
import { colors } from '../theme';

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const set = (k) => (v) => setForm({ ...form, [k]: v });

  const submit = async () => {
    const { name, email, password, confirm } = form;
    if (!name.trim() || !email.trim() || !password) return Alert.alert('Missing details', 'Please fill in all fields');
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return Alert.alert('Invalid email', 'Enter a valid email address');
    if (password.length < 6) return Alert.alert('Weak password', 'Password must be at least 6 characters');
    if (password !== confirm) return Alert.alert('Passwords do not match', 'Please re-enter your password');
    setLoading(true);
    try {
      await register(name.trim(), email.trim(), password);
    } catch (e) {
      Alert.alert('Registration failed', errMsg(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ padding: 24 }} keyboardShouldPersistTaps="handled">
          <Text style={styles.title}>Create account</Text>
          <Text style={styles.sub}>Join Velora and start shopping</Text>
          <Input label="Full name" value={form.name} onChangeText={set('name')} placeholder="Your name" />
          <Input label="Email" value={form.email} onChangeText={set('email')} autoCapitalize="none" keyboardType="email-address" placeholder="you@example.com" />
          <Input label="Password" value={form.password} onChangeText={set('password')} secureTextEntry placeholder="At least 6 characters" />
          <Input label="Confirm password" value={form.confirm} onChangeText={set('confirm')} secureTextEntry placeholder="Repeat password" />
          <Button title="Sign up" onPress={submit} loading={loading} />
          <Pressable onPress={() => navigation.goBack()} style={{ marginTop: 20 }}>
            <Text style={{ textAlign: 'center', color: colors.muted }}>Already have an account? <Text style={{ fontWeight: '800', color: colors.accent }}>Log in</Text></Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 28, fontWeight: '900', color: colors.text },
  sub: { color: colors.muted, marginBottom: 24, marginTop: 4 },
});
