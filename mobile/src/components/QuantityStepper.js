import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme';

export default function QuantityStepper({ value, onChange, max = 99 }) {
  return (
    <View style={styles.wrap}>
      <Pressable style={styles.btn} onPress={() => onChange(value - 1)}>
        <Ionicons name="remove" size={18} color={colors.text} />
      </Pressable>
      <Text style={styles.value}>{value}</Text>
      <Pressable style={[styles.btn, value >= max && { opacity: 0.35 }]} disabled={value >= max} onPress={() => onChange(value + 1)}>
        <Ionicons name="add" size={18} color={colors.text} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.bg, borderRadius: 999, borderWidth: 1, borderColor: colors.border },
  btn: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center' },
  value: { minWidth: 28, textAlign: 'center', fontWeight: '700', color: colors.text },
});
