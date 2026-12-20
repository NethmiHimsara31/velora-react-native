import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View, Pressable } from 'react-native';
import { Alert } from '../utils/alert';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Button from '../components/Button';
import Input from '../components/Input';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../api/client';
import { APP_NAME } from '../config';
import { colors, font } from '../theme';

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!email.trim() || !password) return Alert.alert('Missing details', 'Enter your email and password');
    setLoading(true);
    try {
      await login(email.trim(), password);
    } catch (e) {
      Alert.alert('Login failed', errMsg(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <View style={styles.logo}><Ionicons name="shirt" size={40} color="#fff" /></View>
          <Text style={styles.brand}>{APP_NAME}</Text>
          <Text style={styles.tag}>Fashion that moves with you</Text>

          <Input label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="you@example.com" />
          <Input label="Password" value={password} onChangeText={setPassword} secureTextEntry placeholder="Your password" />
          <Button title="Log in" onPress={submit} loading={loading} />

          <Pressable onPress={() => navigation.navigate('Register')} style={{ marginTop: 20 }}>
            <Text style={styles.link}>New here? <Text style={{ fontWeight: '800', color: colors.accent }}>Create an account</Text></Text>
          </Pressable>

          <View style={styles.demo}>
            <Text style={styles.demoTitle}>Demo accounts</Text>
            <Text style={styles.demoText}>Customer: demo@velora.com / Demo@123</Text>
            <Text style={styles.demoText}>Admin: admin@velora.com / Admin@123</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { padding: 24, paddingTop: 48 },
  logo: { alignSelf: 'center', width: 80, height: 80, borderRadius: 24, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  brand: { fontSize: 32, fontWeight: '900', textAlign: 'center', marginTop: 12, color: colors.text, letterSpacing: 3 },
  tag: { textAlign: 'center', color: colors.muted, marginBottom: 32, marginTop: 4 },
  link: { textAlign: 'center', color: colors.muted, fontSize: font.body },
  demo: { marginTop: 32, padding: 14, borderRadius: 12, backgroundColor: '#EEF0F3' },
  demoTitle: { fontWeight: '700', marginBottom: 4, color: colors.text },
  demoText: { color: colors.muted, fontSize: font.small + 1 },
});
