import React from 'react';
import { Linking, ScrollView, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { COLORS } from '../constants';

export default function HelpScreen({ navigation }) {
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text accessibilityRole="header" style={styles.title}>Learn CoreLedger</Text>
      <Text style={styles.body}>Practise recording a sale or expense and learn where to find inventory and credit balances.</Text>
      <TouchableOpacity accessibilityRole="button" style={styles.primary} onPress={() => navigation.push('AppTour')}>
        <Text style={styles.button}>Replay app tour</Text>
      </TouchableOpacity>
      <Text accessibilityRole="header" style={styles.title}>Contact support</Text>
      <Text accessibilityRole="link" style={styles.link} onPress={() => Linking.openURL('mailto:support@coreledger.app').catch(() => {})}>
        support@coreledger.app
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', maxWidth: 620, alignSelf: 'center', padding: 24, gap: 12 },
  title: { fontSize: 22, fontWeight: '900', color: COLORS.navy },
  body: { fontSize: 16, lineHeight: 24, color: COLORS.navy },
  primary: { backgroundColor: COLORS.gold, alignItems: 'center', borderRadius: 12, padding: 14, marginBottom: 14 },
  button: { color: COLORS.navy, fontSize: 16, fontWeight: '800' },
  link: { fontSize: 16, color: COLORS.teal, textDecorationLine: 'underline' },
});
