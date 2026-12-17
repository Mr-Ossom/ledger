import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../constants';
import { TERMS_SECTIONS, TERMS_VERSION } from '../constants/terms';

export default function TermsScreen({ onAccept, onExit }) {
  const [checked, setChecked] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const accept = async () => {
    if (!checked || saving) return;
    setSaving(true);
    setError('');
    try {
      await onAccept();
    } catch {
      setError('We couldn’t save your acceptance. Check your connection and try again.');
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text accessibilityRole="header" style={styles.heading}>Terms &amp; Conditions</Text>
        <Text style={styles.body}>Version {TERMS_VERSION} · CoreLedger</Text>
        {TERMS_SECTIONS.map(section => (
          <View key={section.title} style={styles.section}>
            <Text accessibilityRole="header" style={styles.title}>{section.title}</Text>
            <Text style={styles.body}>{section.body}</Text>
          </View>
        ))}
        <TouchableOpacity
          accessibilityRole="checkbox"
          accessibilityState={{ checked, disabled: saving }}
          disabled={saving}
          onPress={() => setChecked(value => !value)}
          style={styles.checkboxRow}
        >
          <Text accessible={false} style={styles.checkbox}>{checked ? '☑' : '☐'}</Text>
          <Text style={[styles.body, styles.checkboxLabel]}>I agree to the CoreLedger Terms &amp; Conditions.</Text>
        </TouchableOpacity>
        {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityState={{ disabled: !checked || saving, busy: saving }}
          disabled={!checked || saving}
          onPress={accept}
          style={[styles.primary, (!checked || saving) && styles.disabled]}
        >
          <Text style={styles.buttonText}>{saving ? 'Saving…' : 'Accept and continue'}</Text>
        </TouchableOpacity>
        <TouchableOpacity accessibilityRole="button" disabled={saving} onPress={onExit} style={styles.secondary}>
          <Text style={styles.buttonText}>Sign out</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.cream },
  content: { padding: 24, width: '100%', maxWidth: 680, alignSelf: 'center' },
  heading: { fontSize: 28, fontWeight: '900', color: COLORS.navy, marginBottom: 6 },
  section: { marginTop: 20 },
  title: { fontSize: 17, fontWeight: '800', marginBottom: 5, color: COLORS.navy },
  body: { fontSize: 16, lineHeight: 24, color: COLORS.navy },
  checkboxRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 18 },
  checkbox: { fontSize: 26, color: COLORS.navy },
  checkboxLabel: { flex: 1 },
  primary: { backgroundColor: COLORS.gold, padding: 15, borderRadius: 12, alignItems: 'center' },
  secondary: { padding: 15, alignItems: 'center' },
  buttonText: { fontSize: 16, fontWeight: '800', color: COLORS.navy },
  disabled: { opacity: 0.55 },
  error: { color: COLORS.rust, marginBottom: 12 },
});
