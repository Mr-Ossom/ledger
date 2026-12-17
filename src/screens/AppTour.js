import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../constants';

const titles = ['Record a sample sale', 'Find it in the Ledger', 'Record a sample expense', 'Manage stock and credit'];
const money = amount => 'GH₵ ' + amount.toFixed(2);

export default function AppTour({ navigation, route }) {
  const [step, setStep] = useState(0);
  const [amount, setAmount] = useState('35.00');
  const [sale, setSale] = useState(null);
  const [expense, setExpense] = useState(null);
  const [filter, setFilter] = useState('All');
  const [area, setArea] = useState('Inventory');
  const saleAmount = /^\d{1,7}(\.\d{1,2})?$/.test(amount.trim()) ? Number(amount) : 0;

  const close = () => {
    if (route.params?.afterSetup || !navigation.canGoBack()) navigation.replace('Main');
    else navigation.goBack();
  };

  const next = () => {
    if (step === 0 && saleAmount > 0) setSale(saleAmount);
    if (step === 2) setExpense(12);
    if (step === titles.length - 1) close();
    else setStep(step + 1);
  };
  const labels = ['Save sample sale', 'Continue', 'Save sample expense', 'Finish tour'];
  const blocked = step === 0 && saleAmount <= 0;

  return (
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <View style={styles.top}>
        <Text style={styles.kicker}>Practice mode · {step + 1} of {titles.length}</Text>
        <TouchableOpacity accessibilityRole="button" onPress={close} style={styles.skip}>
          <Text style={styles.buttonText}>Skip tour</Text>
        </TouchableOpacity>
      </View>
      <Text accessibilityRole="header" style={styles.title}>{titles[step]}</Text>
      <Text style={styles.body}>Sample entries stay in this tour. Your real ledger and stock are unaffected.</Text>
      <View style={styles.card}>
        {step === 0 && (
          <>
            <Text style={styles.heading}>Bread and Milo</Text>
            <Text style={styles.body}>In CoreLedger, choose Add → Record Sale. Try entering an amount for this cash sale.</Text>
            <Text style={styles.label}>Sale amount (GHS)</Text>
            <TextInput accessibilityLabel="Sample sale amount in Ghana cedis" style={styles.input}
              keyboardType="decimal-pad" value={amount} maxLength={10}
              onChangeText={value => setAmount(value.replace(',', '.'))} />
          </>
        )}
        {step === 1 && (
          <>
            <Text style={styles.heading}>Sample Ledger</Text>
            <Text style={styles.body}>Open Ledger to see recent entries. Try filtering by transaction type.</Text>
            <View style={styles.options}>
              {['All', 'Sales', 'Expenses'].map(value => (
                <Choice key={value} label={value} selected={filter === value} onPress={() => setFilter(value)} />
              ))}
            </View>
            {filter !== 'Expenses' && sale !== null && <Entry label="Bread and Milo · Cash sale" value={money(sale)} />}
            {filter !== 'Sales' && expense !== null && <Entry label="Delivery · Expense" value={money(expense)} />}
            {((filter === 'Expenses' && expense === null) || (filter === 'Sales' && sale === null)) &&
              <Text accessibilityLiveRegion="polite" style={styles.body}>No sample entries in this view.</Text>}
          </>
        )}
        {step === 2 && (
          <>
            <Text style={styles.heading}>Delivery</Text>
            <Text style={styles.body}>Choose Add → Record Expense to log business spending. Practise saving this delivery cost.</Text>
            <Entry label="Transport" value={money(12)} />
          </>
        )}
        {step === 3 && (
          <>
            <Text style={styles.heading}>Your other tools</Text>
            <Entry label="Sample sales less expenses" value={money((sale ?? 0) - (expense ?? 0))} />
            <View style={styles.options}>
              {['Inventory', 'Credit'].map(value => (
                <Choice key={value} label={value} selected={area === value} onPress={() => setArea(value)} />
              ))}
            </View>
            {area === 'Inventory' ? (
              <>
                <Entry label="Sample stock · Milo tins" value="3 left" />
                <Text style={styles.body}>Open Inventory to check quantities and low-stock alerts.</Text>
              </>
            ) : (
              <>
                <Entry label="Sample outstanding balance" value={money(25)} />
                <Text style={styles.body}>Open Add to find credit sales and mark customer balances as paid.</Text>
              </>
            )}
          </>
        )}
      </View>
      <TouchableOpacity accessibilityRole="button" accessibilityState={{ disabled: blocked }}
        disabled={blocked} onPress={next} style={[styles.primary, blocked && styles.disabled]}>
        <Text style={styles.buttonText}>{labels[step]}</Text>
      </TouchableOpacity>
      {step > 0 && (
        <TouchableOpacity accessibilityRole="button" onPress={() => setStep(step - 1)} style={styles.back}>
          <Text style={styles.buttonText}>Previous step</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

function Choice({ label, selected, onPress }) {
  return (
    <TouchableOpacity accessibilityRole="button" accessibilityState={{ selected }} onPress={onPress}
      style={[styles.choice, selected && styles.selected]}>
      <Text style={styles.buttonText}>{label}</Text>
    </TouchableOpacity>
  );
}

function Entry({ label, value }) {
  return (
    <View style={styles.entry}>
      <Text style={[styles.body, styles.entryLabel]}>{label}</Text>
      <Text style={styles.heading}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: 24, width: '100%', maxWidth: 620, alignSelf: 'center' },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  kicker: { color: COLORS.teal, fontWeight: '800', fontSize: 14 },
  skip: { paddingVertical: 12, paddingHorizontal: 8 },
  title: { color: COLORS.navy, fontSize: 28, fontWeight: '900', marginBottom: 8 },
  body: { color: COLORS.navy, fontSize: 16, lineHeight: 23 },
  card: { backgroundColor: COLORS.white, borderColor: COLORS.lightGray, borderWidth: 1, borderRadius: 16, padding: 18, marginVertical: 20, gap: 10 },
  heading: { fontSize: 16, fontWeight: '800', color: COLORS.navy },
  label: { color: COLORS.navy, fontSize: 14, fontWeight: '700' },
  input: { borderWidth: 1, borderColor: COLORS.navy, borderRadius: 10, padding: 12, fontSize: 18, color: COLORS.navy },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  choice: { borderRadius: 10, borderWidth: 1, borderColor: COLORS.lightGray, padding: 11 },
  selected: { backgroundColor: COLORS.cream, borderColor: COLORS.navy },
  entry: { backgroundColor: COLORS.cream, padding: 12, borderRadius: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  entryLabel: { flex: 1 },
  primary: { backgroundColor: COLORS.gold, borderRadius: 12, padding: 16, alignItems: 'center' },
  disabled: { opacity: 0.55 },
  back: { padding: 16, alignItems: 'center' },
  buttonText: { color: COLORS.navy, fontWeight: '800', fontSize: 16 },
});
