import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme';

export const Loader = () => (
  <View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /></View>
);

export const EmptyState = ({ icon = 'bag-outline', title, subtitle, children }) => (
  <View style={styles.center}>
    <Ionicons name={icon} size={64} color={colors.border} />
    <Text style={styles.title}>{title}</Text>
    {subtitle ? <Text style={styles.sub}>{subtitle}</Text> : null}
    {children}
  </View>
);

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  title: { fontSize: 18, fontWeight: '700', color: colors.text, marginTop: 12 },
  sub: { color: colors.muted, textAlign: 'center', marginTop: 6, marginBottom: 14 },
});
